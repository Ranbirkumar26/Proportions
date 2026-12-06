import { execFileSync } from "node:child_process";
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

const required = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SERVICE_ROLE_KEY"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing staging env: ${missing.join(", ")}`);
  process.exit(1);
}

if (process.env.SUPABASE_SKIP_MIGRATION !== "1") {
  if (!process.env.SUPABASE_DB_URL) {
    console.error("Missing SUPABASE_DB_URL for migration. Set SUPABASE_SKIP_MIGRATION=1 to run RLS verification only.");
    process.exit(1);
  }
  execFileSync("psql", [
    process.env.SUPABASE_DB_URL,
    "-v",
    "ON_ERROR_STOP=1",
    "-f",
    "supabase/migrations/20260816000000_create_proportions_v1.sql",
  ], { stdio: "inherit" });
}

execFileSync("node", ["scripts/verify-rls.mjs"], { stdio: "inherit" });
