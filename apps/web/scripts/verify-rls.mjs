import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1);
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv(resolve(".env.staging"));

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const userAEmail = process.env.SUPABASE_TEST_USER_A_EMAIL;
const userAPassword = process.env.SUPABASE_TEST_USER_A_PASSWORD;
const userBEmail = process.env.SUPABASE_TEST_USER_B_EMAIL;
const userBPassword = process.env.SUPABASE_TEST_USER_B_PASSWORD;

const missing = Object.entries({
  SUPABASE_URL: url,
  SUPABASE_PUBLISHABLE_KEY: anonKey,
  SUPABASE_SERVICE_ROLE_KEY: serviceKey,
  SUPABASE_TEST_USER_A_EMAIL: userAEmail,
  SUPABASE_TEST_USER_A_PASSWORD: userAPassword,
  SUPABASE_TEST_USER_B_EMAIL: userBEmail,
  SUPABASE_TEST_USER_B_PASSWORD: userBPassword,
}).filter(([, value]) => !value).map(([key]) => key);

if (missing.length) {
  console.error(`Missing RLS env: ${missing.join(", ")}`);
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

async function clientFor(email, password) {
  const client = createClient(url, anonKey, { auth: { persistSession: false } });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`Could not sign in ${email}: ${error.message}`);
  return { client, userId: data.user.id };
}

async function ensureUser(email, password) {
  const { data } = await admin.auth.admin.listUsers();
  const existing = data.users.find((user) => user.email === email);
  if (existing) return existing.id;
  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw new Error(`Could not create ${email}: ${error.message}`);
  return created.user.id;
}

function expectDenied(label, response) {
  if (!response.error && Array.isArray(response.data) && response.data.length > 0) {
    throw new Error(`${label} was allowed`);
  }
  if (!response.error && response.count && response.count > 0) {
    throw new Error(`${label} was allowed`);
  }
}

async function main() {
  await ensureUser(userAEmail, userAPassword);
  await ensureUser(userBEmail, userBPassword);
  const userA = await clientFor(userAEmail, userAPassword);
  const userB = await clientFor(userBEmail, userBPassword);

  const profileInsert = await userA.client.from("body_profiles").insert({
    user_id: userA.userId,
    label: "RLS profile A",
    unit_preference: "cm",
    measurements: { chest: { valueCm: 100, source: "manual" } },
    measurement_quality: { label: "good" },
  }).select("id").single();
  if (profileInsert.error) throw profileInsert.error;

  const garmentInsert = await userA.client.from("garments").insert({
    user_id: userA.userId,
    category: "shirt",
    brand: "RLS",
    name: "Guard shirt",
    stretch_level: "none",
    intended_fit: "regular",
  }).select("id").single();
  if (garmentInsert.error) throw garmentInsert.error;

  const sizeInsert = await userA.client.from("garment_sizes").insert({
    user_id: userA.userId,
    garment_id: garmentInsert.data.id,
    size_label: "L",
    sort_order: 1,
    measurements: { chest: { valueCm: 110, measurementType: "circumference", source: "manual" } },
  }).select("id").single();
  if (sizeInsert.error) throw sizeInsert.error;

  const analysisInsert = await userA.client.from("fit_analyses").insert({
    user_id: userA.userId,
    body_profile_id: profileInsert.data.id,
    garment_id: garmentInsert.data.id,
    fit_engine_version: "1.0.0",
    recommended_size: "L",
    fit_class: "regular",
    fit_score: 91,
    confidence: 86,
    body_snapshot: {},
    garment_snapshot: {},
    results_json: {},
  }).select("id").single();
  if (analysisInsert.error) throw analysisInsert.error;

  const feedbackInsert = await userA.client.from("fit_feedback").insert({
    user_id: userA.userId,
    fit_analysis_id: analysisInsert.data.id,
    overall_feedback: "perfect",
    dimension_feedback: {},
  }).select("id").single();
  if (feedbackInsert.error) throw feedbackInsert.error;

  const ownSelect = await userA.client.from("body_profiles").select("id").eq("id", profileInsert.data.id);
  if (ownSelect.error || ownSelect.data.length !== 1) throw new Error("User A own select failed");

  expectDenied("User B profile select", await userB.client.from("body_profiles").select("id").eq("id", profileInsert.data.id));
  expectDenied("User B garment select", await userB.client.from("garments").select("id").eq("id", garmentInsert.data.id));
  expectDenied("User B size select", await userB.client.from("garment_sizes").select("id").eq("id", sizeInsert.data.id));
  expectDenied("User B analysis select", await userB.client.from("fit_analyses").select("id").eq("id", analysisInsert.data.id));
  expectDenied("User B feedback select", await userB.client.from("fit_feedback").select("id").eq("id", feedbackInsert.data.id));

  const reassignment = await userA.client.from("body_profiles").update({ user_id: userB.userId }).eq("id", profileInsert.data.id);
  if (!reassignment.error) throw new Error("user_id reassignment was allowed");

  const crossSize = await userB.client.from("garment_sizes").insert({
    user_id: userB.userId,
    garment_id: garmentInsert.data.id,
    size_label: "B",
    sort_order: 9,
    measurements: {},
  });
  if (!crossSize.error) throw new Error("cross-user garment size attach was allowed");

  const crossFeedback = await userB.client.from("fit_feedback").insert({
    user_id: userB.userId,
    fit_analysis_id: analysisInsert.data.id,
    overall_feedback: "too tight",
    dimension_feedback: {},
  });
  if (!crossFeedback.error) throw new Error("cross-user feedback attach was allowed");

  await userA.client.from("fit_feedback").delete().eq("id", feedbackInsert.data.id);
  await userA.client.from("fit_analyses").delete().eq("id", analysisInsert.data.id);
  await userA.client.from("garment_sizes").delete().eq("id", sizeInsert.data.id);
  await userA.client.from("garments").delete().eq("id", garmentInsert.data.id);
  await userA.client.from("body_profiles").delete().eq("id", profileInsert.data.id);

  console.log("RLS matrix passed");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
