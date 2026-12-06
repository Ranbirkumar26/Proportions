import { categoryFitProfiles, humanDimension } from "./categories";
import type { BodyMeasurements, GarmentCategory, MeasurementQuality } from "./types";

const plausibleRanges: Partial<Record<keyof BodyMeasurements, [number, number]>> = {
  height: [120, 230],
  chest: [60, 170],
  waist: [50, 160],
  hips: [60, 180],
  shoulder: [30, 70],
  inseam: [45, 105],
  sleeve: [40, 95],
  neck: [25, 60],
  thigh: [35, 90],
};

export function validateBodyMeasurements(measurements: BodyMeasurements) {
  const warnings: string[] = [];

  for (const [dimension, value] of Object.entries(measurements)) {
    if (!value) continue;
    const range = plausibleRanges[dimension as keyof BodyMeasurements];
    if (!range) continue;
    const [min, max] = range;
    if (value.valueCm < min || value.valueCm > max) {
      warnings.push(`${humanDimension(dimension as keyof BodyMeasurements)} looks physically implausible.`);
    }
  }

  const chest = measurements.chest?.valueCm;
  const waist = measurements.waist?.valueCm;
  const hips = measurements.hips?.valueCm;

  if (chest && waist && Math.abs(chest - waist) > 45) {
    warnings.push("Chest and waist are unusually far apart. Recheck both measurements.");
  }
  if (waist && hips && Math.abs(hips - waist) > 45) {
    warnings.push("Waist and hips are unusually far apart. Recheck both measurements.");
  }

  return warnings;
}

export function qualityLabel(score: number): MeasurementQuality["label"] {
  if (score >= 90) return "excellent";
  if (score >= 75) return "good";
  if (score >= 55) return "fair";
  return "needs_review";
}

export function measureBodyQuality(category: GarmentCategory, measurements: BodyMeasurements): MeasurementQuality {
  const profile = categoryFitProfiles[category];
  const missingRequired = profile.required.filter((dimension) => !measurements[dimension]);
  const missingRecommended = profile.recommended.filter((dimension) => !measurements[dimension]);
  const warnings = validateBodyMeasurements(measurements);

  const requiredPenalty = missingRequired.length * 22;
  const recommendedPenalty = missingRecommended.length * 7;
  const warningPenalty = warnings.length * 6;
  const score = Math.max(0, Math.min(100, 100 - requiredPenalty - recommendedPenalty - warningPenalty));

  return {
    label: qualityLabel(score),
    score,
    warnings: [
      ...warnings,
      ...missingRequired.map((dimension) => `${humanDimension(dimension)} is required for ${profile.label}.`),
      ...missingRecommended.map((dimension) => `${humanDimension(dimension)} improves confidence for ${profile.label}.`),
    ],
    missingRequired,
    missingRecommended,
  };
}
