"use client";

import { Activity, Database, Ruler, Save, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { analyzeFit, buildVisualizationModel } from "@/lib/fit-engine";
import { sampleBodyProfile, sampleGarment, sampleSizes } from "@/lib/sample-data";
import { measureBodyQuality } from "@/lib/validation";
import { FIT_ENGINE_VERSION, PROPORTIONS_APP_VERSION } from "@/lib/types";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--surface)] p-3">
      <div className="text-xs font-semibold uppercase text-[color:var(--muted)]">{label}</div>
      <div className="mt-1 text-xl font-semibold">{value}</div>
    </div>
  );
}

function FitIllustration({ model }: { model: ReturnType<typeof buildVisualizationModel> }) {
  const chestWidth = 84 * model.chestRatio;
  const shoulderWidth = 74 * model.shoulderRatio;
  const waistWidth = 66 * model.waistRatio;
  const length = 122 * model.lengthRatio;

  return (
    <svg viewBox="0 0 220 220" className="h-full min-h-[260px] w-full" role="img" aria-label="Relative fit illustration">
      <path d="M110 34 C95 44 87 65 86 93 C86 128 94 162 110 190 C126 162 134 128 134 93 C133 65 125 44 110 34Z" fill="none" stroke="var(--muted)" strokeWidth="2" strokeDasharray="4 6" />
      <path d={`M${110 - shoulderWidth / 2} 58 L${110 - chestWidth / 2} 88 L${110 - waistWidth / 2} ${58 + length} L${110 + waistWidth / 2} ${58 + length} L${110 + chestWidth / 2} 88 L${110 + shoulderWidth / 2} 58`} fill="color-mix(in srgb, var(--accent) 18%, transparent)" stroke="var(--accent)" strokeWidth="3" />
      <line x1="52" y1="88" x2="168" y2="88" stroke="var(--border)" strokeWidth="1" />
      <line x1="66" y1="132" x2="154" y2="132" stroke="var(--border)" strokeWidth="1" />
      <text x="110" y="210" textAnchor="middle" fill="var(--muted)" fontSize="11">relative fit illustration, not photorealistic</text>
    </svg>
  );
}

export function ProportionsApp() {
  const [selectedSize, setSelectedSize] = useState("L");
  const result = useMemo(() => analyzeFit(sampleBodyProfile, sampleGarment, sampleSizes), []);
  const quality = useMemo(() => measureBodyQuality(sampleGarment.category, sampleBodyProfile.measurements), []);
  const selectedResult = result.selectedSizeResults.find((size) => size.sizeLabel === selectedSize) ?? result.selectedSizeResults[0];
  const selectedGarmentSize = sampleSizes.find((size) => size.sizeLabel === selectedResult.sizeLabel) ?? sampleSizes[0];
  const visualization = buildVisualizationModel(sampleBodyProfile, selectedGarmentSize);

  return (
    <main className="min-h-screen px-4 py-5 md:px-8">
      <section className="mx-auto max-w-7xl">
        <header className="flex items-center justify-between gap-4 border-b border-[color:var(--border)] pb-5">
          <Brand />
          <ThemeToggle />
        </header>

        <div className="grid gap-5 py-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--panel)] p-4 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-[color:var(--muted)]">
                <ShieldCheck size={17} />
                V1.5 staging gate
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <p>App version: {PROPORTIONS_APP_VERSION}</p>
                <p>Fit Engine: {FIT_ENGINE_VERSION}</p>
                <p>Supabase staging is next required gate before pilot.</p>
              </div>
            </div>

            <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--panel)] p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2 font-semibold">
                <Ruler size={18} />
                Body quality
              </div>
              <Metric label="Data quality" value={quality.label.replace("_", " ")} />
              <div className="mt-3 text-sm text-[color:var(--muted)]">{quality.score}/100 confidence basis for this category.</div>
            </div>
          </aside>

          <section className="space-y-5">
            <div className="warli-band rounded-md border border-[color:var(--border)] bg-[color:var(--panel)] p-5 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="text-sm font-semibold uppercase text-[color:var(--accent-strong)]">{sampleGarment.brand}</div>
                  <h1 className="mt-1 text-3xl font-semibold tracking-[0px]">{sampleGarment.name}</h1>
                  <p className="mt-2 max-w-2xl text-[color:var(--muted)]">{sampleGarment.fitDescription}</p>
                </div>
                <button className="focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-[color:var(--accent)] px-4 py-2 font-semibold text-white">
                  <Save size={17} />
                  Save this fit
                </button>
              </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
              <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--panel)] p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold uppercase text-[color:var(--muted)]">Recommended</div>
                    <div className="text-4xl font-semibold">{result.recommendedSize}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Metric label="Fit score" value={`${selectedResult.fitScore}/100`} />
                    <Metric label="Confidence" value={`${selectedResult.confidence}%`} />
                  </div>
                </div>

                <div className="flex gap-2">
                  {result.selectedSizeResults.map((size) => (
                    <button
                      key={size.sizeLabel}
                      className={`focus-ring h-11 min-w-14 rounded-md border px-4 font-semibold ${
                        selectedSize === size.sizeLabel
                          ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-white"
                          : "border-[color:var(--border)] bg-[color:var(--surface)]"
                      }`}
                      onClick={() => setSelectedSize(size.sizeLabel)}
                      type="button"
                    >
                      {size.sizeLabel}
                    </button>
                  ))}
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {selectedResult.dimensions.map((dimension) => (
                    <div key={dimension.dimension} className="rounded-md border border-[color:var(--border)] bg-[color:var(--surface)] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-semibold capitalize">{dimension.dimension}</span>
                        <span className="text-sm text-[color:var(--muted)]">{dimension.status}</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-[color:var(--soft)]">
                        <div className="h-2 rounded-full bg-[color:var(--accent)]" style={{ width: `${dimension.score}%` }} />
                      </div>
                      <p className="mt-2 text-sm text-[color:var(--muted)]">{dimension.message}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--panel)] p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <Activity size={18} />
                  Fit visualization
                </div>
                <FitIllustration model={visualization} />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--panel)] p-5 shadow-sm">
                <h2 className="text-lg font-semibold">Why this size?</h2>
                <ul className="mt-3 space-y-2 text-sm text-[color:var(--muted)]">
                  {selectedResult.whyThis.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--panel)] p-5 shadow-sm">
                <h2 className="text-lg font-semibold">Why not neighboring sizes?</h2>
                <div className="mt-3 space-y-2 text-sm text-[color:var(--muted)]">
                  <p>{selectedResult.whyNotPrevious ?? "No smaller size in this garment."}</p>
                  <p>{selectedResult.whyNotNext ?? "No larger size in this garment."}</p>
                </div>
              </div>
            </div>

            <div className="rounded-md border border-[color:var(--border)] bg-[color:var(--panel)] p-5 shadow-sm">
              <div className="mb-2 flex items-center gap-2 font-semibold">
                <Database size={18} />
                Persistence model
              </div>
              <p className="text-sm text-[color:var(--muted)]">
                Interactive scoring is local. Supabase stores body profiles, garments, saved immutable fit analyses, and feedback after the user chooses to save.
              </p>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
