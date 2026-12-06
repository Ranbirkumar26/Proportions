import { categoryFitProfiles, humanDimension, stretchTightnessRelief } from "./categories";
import { measureBodyQuality, qualityLabel } from "./validation";
import type {
  BodyProfile,
  DimensionFitResult,
  FitAnalysisResult,
  FitClass,
  Garment,
  GarmentMeasurementValue,
  GarmentSize,
  MeasurementDimension,
  SizeFitResult,
  VisualizationModel,
} from "./types";
import { FIT_ENGINE_VERSION } from "./types";

function normalizeGarmentValue(measurement?: GarmentMeasurementValue) {
  if (!measurement) return undefined;
  if (measurement.convertedValueCm) return measurement.convertedValueCm;
  if (measurement.measurementType === "flat_width") return measurement.valueCm * 2;
  return measurement.valueCm;
}

function scoreEase(easeCm: number, ideal: [number, number], stretchRelief: number) {
  const [min, max] = ideal;
  if (easeCm >= min && easeCm <= max) return 100;
  if (easeCm < min) {
    const adjustedDeficit = (min - easeCm) * (1 - stretchRelief);
    return Math.max(0, 100 - adjustedDeficit * 18);
  }
  return Math.max(0, 100 - (easeCm - max) * 8);
}

function classifyWeightedEase(weightedEase: number): FitClass {
  if (weightedEase <= -4) return "very tight";
  if (weightedEase <= 0) return "tight";
  if (weightedEase <= 4) return "slim";
  if (weightedEase <= 8) return "regular";
  if (weightedEase <= 14) return "relaxed";
  if (weightedEase <= 22) return "oversized";
  return "very oversized";
}

function dimensionResult(
  dimension: MeasurementDimension,
  body: BodyProfile,
  size: GarmentSize,
  garment: Garment,
): DimensionFitResult {
  const bodyValue = body.measurements[dimension]?.valueCm;
  const garmentValue = normalizeGarmentValue(size.measurements[dimension]);
  const profile = categoryFitProfiles[garment.category];
  const ideal = profile.idealEase[dimension] ?? [0, 8];

  if (!bodyValue || !garmentValue) {
    return {
      dimension,
      bodyValueCm: bodyValue,
      garmentValueCm: garmentValue,
      score: 0,
      confidence: 0,
      status: "unknown",
      message: `${humanDimension(dimension)} unknown.`,
    };
  }

  const easeCm = garmentValue - bodyValue;
  const score = scoreEase(easeCm, ideal, stretchTightnessRelief[garment.stretchLevel]);
  const status = score >= 78 ? "compatible" : easeCm < ideal[0] ? "tight" : "loose";

  return {
    dimension,
    bodyValueCm: bodyValue,
    garmentValueCm: garmentValue,
    easeCm,
    score: Math.round(score),
    confidence: Math.min(body.measurements[dimension]?.confidence ?? 100, size.measurements[dimension]?.confidence ?? 100),
    status,
    message: `${humanDimension(dimension)} ${easeCm >= 0 ? "+" : ""}${easeCm.toFixed(1)} cm.`,
  };
}

export function analyzeSize(body: BodyProfile, garment: Garment, size: GarmentSize): SizeFitResult {
  const profile = categoryFitProfiles[garment.category];
  const dimensions = Object.keys(profile.weights).map((dimension) =>
    dimensionResult(dimension as MeasurementDimension, body, size, garment),
  );

  let weightedScore = 0;
  let confidenceWeight = 0;
  let weightedEase = 0;
  let usedWeight = 0;

  for (const dimension of dimensions) {
    const weight = profile.weights[dimension.dimension] ?? 0;
    if (dimension.status === "unknown") continue;
    weightedScore += dimension.score * weight;
    confidenceWeight += dimension.confidence * weight;
    weightedEase += (dimension.easeCm ?? 0) * weight;
    usedWeight += weight;
  }

  const fitScore = usedWeight ? Math.round(weightedScore / usedWeight) : 0;
  const confidence = Math.round((usedWeight / 100) * 70 + (usedWeight ? confidenceWeight / usedWeight : 0) * 0.3);
  const fitClass = usedWeight ? classifyWeightedEase(weightedEase / usedWeight) : "regular";
  const compatible = dimensions.filter((dimension) => dimension.status === "compatible").slice(0, 4);
  const unknown = dimensions.filter((dimension) => dimension.status === "unknown");

  return {
    sizeLabel: size.sizeLabel,
    fitClass,
    fitScore,
    confidence,
    dimensions,
    whyThis: [
      ...compatible.map((dimension) => `${humanDimension(dimension.dimension)} fits well (${dimension.message})`),
      ...unknown.map((dimension) => `${humanDimension(dimension.dimension)} was not available.`),
    ].slice(0, 5),
  };
}

export function analyzeFit(body: BodyProfile, garment: Garment, sizes: GarmentSize[]): FitAnalysisResult {
  const selectedSizeResults = [...sizes]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((size) => analyzeSize(body, garment, size));

  for (let index = 0; index < selectedSizeResults.length; index += 1) {
    const current = selectedSizeResults[index];
    const previous = selectedSizeResults[index - 1];
    const next = selectedSizeResults[index + 1];
    current.whyNotPrevious = previous
      ? `${previous.sizeLabel} scores ${previous.fitScore}/100 and trends ${previous.fitClass}.`
      : undefined;
    current.whyNotNext = next ? `${next.sizeLabel} scores ${next.fitScore}/100 and trends ${next.fitClass}.` : undefined;
  }

  const recommended = selectedSizeResults.reduce((best, candidate) =>
    candidate.fitScore > best.fitScore ? candidate : best,
  );
  const quality = measureBodyQuality(garment.category, body.measurements);

  return {
    fitEngineVersion: FIT_ENGINE_VERSION,
    recommendedSize: recommended.sizeLabel,
    selectedSizeResults,
    fitScore: recommended.fitScore,
    confidence: Math.min(recommended.confidence, quality.score),
    dataQuality: qualityLabel(Math.min(recommended.confidence, quality.score)),
  };
}

function ratio(garmentValue?: number, bodyValue?: number) {
  if (!garmentValue || !bodyValue) return 1;
  return Math.max(0.82, Math.min(1.24, garmentValue / bodyValue));
}

export function buildVisualizationModel(body: BodyProfile, size: GarmentSize): VisualizationModel {
  return {
    sizeLabel: size.sizeLabel,
    shoulderRatio: ratio(normalizeGarmentValue(size.measurements.shoulder), body.measurements.shoulder?.valueCm),
    chestRatio: ratio(normalizeGarmentValue(size.measurements.chest), body.measurements.chest?.valueCm),
    waistRatio: ratio(normalizeGarmentValue(size.measurements.waist), body.measurements.waist?.valueCm),
    hipRatio: ratio(normalizeGarmentValue(size.measurements.hips), body.measurements.hips?.valueCm),
    lengthRatio: ratio(normalizeGarmentValue(size.measurements.length), body.measurements.height?.valueCm ? body.measurements.height.valueCm * 0.42 : undefined),
    sleeveRatio: ratio(normalizeGarmentValue(size.measurements.sleeve), body.measurements.sleeve?.valueCm),
    inseamRatio: ratio(normalizeGarmentValue(size.measurements.inseam), body.measurements.inseam?.valueCm),
  };
}
