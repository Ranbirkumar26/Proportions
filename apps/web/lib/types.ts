export const PROPORTIONS_APP_VERSION = "1.5.0" as const;
export const FIT_ENGINE_VERSION = "1.0.0" as const;

export type MeasurementSource = "manual" | "estimated" | "scan" | "hybrid";
export type GarmentMeasurementSource = "manual" | "brand_chart" | "url_extracted" | "estimated";
export type GarmentMeasurementType = "circumference" | "flat_width" | "length";
export type UnitPreference = "cm" | "in";
export type StretchLevel = "none" | "slight" | "medium" | "high";
export type IntendedFit = "slim" | "regular" | "relaxed" | "oversized";
export type FitClass = "very tight" | "tight" | "slim" | "regular" | "relaxed" | "oversized" | "very oversized";
export type DataQuality = "excellent" | "good" | "fair" | "needs_review";

export type GarmentCategory =
  | "t-shirt"
  | "shirt"
  | "polo"
  | "hoodie"
  | "jacket"
  | "trousers"
  | "jeans"
  | "shorts";

export type MeasurementDimension =
  | "height"
  | "weight"
  | "chest"
  | "waist"
  | "hips"
  | "shoulder"
  | "inseam"
  | "sleeve"
  | "neck"
  | "thigh"
  | "length";

export type BodyMeasurementValue = {
  valueCm: number;
  source: MeasurementSource;
  confidence?: number;
};

export type GarmentMeasurementValue = {
  valueCm: number;
  measurementType: GarmentMeasurementType;
  source: GarmentMeasurementSource;
  confidence?: number;
  convertedValueCm?: number;
  conversionMethod?: "none" | "flat_width_x2";
};

export type BodyMeasurements = Partial<Record<MeasurementDimension, BodyMeasurementValue>>;
export type GarmentMeasurements = Partial<Record<MeasurementDimension, GarmentMeasurementValue>>;

export type MeasurementQuality = {
  label: DataQuality;
  score: number;
  warnings: string[];
  missingRequired: MeasurementDimension[];
  missingRecommended: MeasurementDimension[];
};

export type BodyProfile = {
  id: string;
  label: string;
  unitPreference: UnitPreference;
  measurements: BodyMeasurements;
  measurementQuality?: MeasurementQuality;
};

export type Garment = {
  id: string;
  category: GarmentCategory;
  brand: string;
  name: string;
  fitDescription?: string;
  fabric?: string;
  stretchLevel: StretchLevel;
  intendedFit: IntendedFit;
};

export type GarmentSize = {
  id: string;
  garmentId: string;
  sizeLabel: string;
  sortOrder: number;
  measurements: GarmentMeasurements;
};

export type DimensionFitResult = {
  dimension: MeasurementDimension;
  bodyValueCm?: number;
  garmentValueCm?: number;
  easeCm?: number;
  score: number;
  confidence: number;
  status: "compatible" | "tight" | "loose" | "unknown";
  message: string;
};

export type SizeFitResult = {
  sizeLabel: string;
  fitClass: FitClass;
  fitScore: number;
  confidence: number;
  dimensions: DimensionFitResult[];
  whyThis: string[];
  whyNotPrevious?: string;
  whyNotNext?: string;
};

export type FitAnalysisResult = {
  fitEngineVersion: typeof FIT_ENGINE_VERSION;
  recommendedSize: string;
  selectedSizeResults: SizeFitResult[];
  fitScore: number;
  confidence: number;
  dataQuality: DataQuality;
};

export type VisualizationModel = {
  sizeLabel: string;
  shoulderRatio: number;
  chestRatio: number;
  waistRatio: number;
  hipRatio: number;
  lengthRatio: number;
  sleeveRatio: number;
  inseamRatio: number;
};
