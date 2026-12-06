import type {
  BodyProfile,
  FitAnalysisResult,
  Garment,
  GarmentSize,
  SizeFitResult,
  VisualizationModel,
} from "./types";
import { FIT_ENGINE_VERSION, PROPORTIONS_APP_VERSION } from "./types";

export { FIT_ENGINE_VERSION, PROPORTIONS_APP_VERSION };

export type BodyProfileInput = BodyProfile;
export type GarmentInput = Garment;
export type GarmentSizeInput = GarmentSize;
export type FitEngineOutput = FitAnalysisResult;
export type VisualizationEngineOutput = VisualizationModel;
export type { FitAnalysisResult, SizeFitResult };
