import type { GarmentCategory, MeasurementDimension, StretchLevel } from "./types";

export type CategoryFitProfile = {
  label: string;
  required: MeasurementDimension[];
  recommended: MeasurementDimension[];
  weights: Partial<Record<MeasurementDimension, number>>;
  idealEase: Partial<Record<MeasurementDimension, [number, number]>>;
};

export const categoryFitProfiles: Record<GarmentCategory, CategoryFitProfile> = {
  "t-shirt": {
    label: "T-shirt",
    required: ["chest", "shoulder"],
    recommended: ["waist", "length"],
    weights: { chest: 40, shoulder: 30, waist: 15, length: 15 },
    idealEase: { chest: [4, 10], shoulder: [0, 4], waist: [3, 12], length: [-3, 6] },
  },
  shirt: {
    label: "Shirt",
    required: ["chest", "shoulder"],
    recommended: ["waist", "sleeve", "length"],
    weights: { chest: 30, shoulder: 25, waist: 20, sleeve: 15, length: 10 },
    idealEase: { chest: [5, 12], shoulder: [0, 4], waist: [4, 12], sleeve: [-2, 3], length: [-3, 6] },
  },
  polo: {
    label: "Polo",
    required: ["chest", "shoulder"],
    recommended: ["waist", "length"],
    weights: { chest: 35, shoulder: 30, waist: 20, length: 15 },
    idealEase: { chest: [4, 10], shoulder: [0, 4], waist: [3, 10], length: [-3, 6] },
  },
  hoodie: {
    label: "Hoodie",
    required: ["chest", "shoulder"],
    recommended: ["sleeve", "length"],
    weights: { chest: 35, shoulder: 25, sleeve: 20, length: 20 },
    idealEase: { chest: [8, 18], shoulder: [2, 8], sleeve: [-1, 5], length: [-2, 8] },
  },
  jacket: {
    label: "Jacket",
    required: ["chest", "shoulder"],
    recommended: ["sleeve", "waist", "length"],
    weights: { chest: 35, shoulder: 30, sleeve: 20, waist: 10, length: 5 },
    idealEase: { chest: [8, 18], shoulder: [1, 6], sleeve: [-1, 4], waist: [6, 16], length: [-2, 8] },
  },
  trousers: {
    label: "Trousers",
    required: ["waist", "hips", "inseam"],
    recommended: ["thigh"],
    weights: { waist: 35, hips: 30, thigh: 15, inseam: 20 },
    idealEase: { waist: [0, 4], hips: [4, 10], thigh: [3, 8], inseam: [-2, 3] },
  },
  jeans: {
    label: "Jeans",
    required: ["waist", "hips", "inseam"],
    recommended: ["thigh"],
    weights: { waist: 35, hips: 30, thigh: 20, inseam: 15 },
    idealEase: { waist: [-1, 3], hips: [2, 8], thigh: [2, 7], inseam: [-2, 3] },
  },
  shorts: {
    label: "Shorts",
    required: ["waist", "hips"],
    recommended: ["thigh", "inseam"],
    weights: { waist: 40, hips: 35, thigh: 15, inseam: 10 },
    idealEase: { waist: [0, 4], hips: [4, 12], thigh: [4, 10], inseam: [-4, 4] },
  },
};

export const stretchTightnessRelief: Record<StretchLevel, number> = {
  none: 0,
  slight: 0.15,
  medium: 0.3,
  high: 0.45,
};

export function humanDimension(dimension: MeasurementDimension) {
  return dimension.charAt(0).toUpperCase() + dimension.slice(1);
}
