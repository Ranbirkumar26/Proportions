import { describe, expect, it } from "vitest";
import { measureBodyQuality, validateBodyMeasurements } from "@/lib/validation";
import { sampleBodyProfile } from "@/lib/sample-data";

describe("measurement quality", () => {
  it("labels complete profile as high quality for shirts", () => {
    const quality = measureBodyQuality("shirt", sampleBodyProfile.measurements);
    expect(quality.label).toBe("excellent");
  });

  it("warns on physically implausible measurements", () => {
    const warnings = validateBodyMeasurements({
      height: { valueCm: 20, source: "manual" },
      chest: { valueCm: 300, source: "manual" },
    });
    expect(warnings.length).toBeGreaterThanOrEqual(2);
  });

  it("penalizes missing required category measurements", () => {
    const quality = measureBodyQuality("trousers", {
      waist: { valueCm: 82, source: "manual" },
    });
    expect(quality.score).toBeLessThan(75);
    expect(quality.warnings.some((warning) => warning.includes("Hips"))).toBe(true);
  });
});
