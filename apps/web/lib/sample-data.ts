import type { BodyProfile, Garment, GarmentSize } from "./types";

export const sampleBodyProfile: BodyProfile = {
  id: "sample-body",
  label: "Pilot profile",
  unitPreference: "cm",
  measurements: {
    height: { valueCm: 180, source: "manual", confidence: 100 },
    chest: { valueCm: 100, source: "manual", confidence: 100 },
    waist: { valueCm: 84, source: "manual", confidence: 100 },
    hips: { valueCm: 98, source: "manual", confidence: 100 },
    shoulder: { valueCm: 46, source: "manual", confidence: 95 },
    sleeve: { valueCm: 64, source: "manual", confidence: 92 },
    inseam: { valueCm: 82, source: "manual", confidence: 96 },
    thigh: { valueCm: 58, source: "manual", confidence: 90 },
  },
};

export const sampleGarment: Garment = {
  id: "sample-shirt",
  category: "shirt",
  brand: "Proportions Lab",
  name: "Oxford shirt",
  fitDescription: "Clean regular shirt block for deterministic size scoring.",
  fabric: "Cotton poplin",
  stretchLevel: "slight",
  intendedFit: "regular",
};

export const sampleSizes: GarmentSize[] = [
  {
    id: "sample-shirt-m",
    garmentId: sampleGarment.id,
    sizeLabel: "M",
    sortOrder: 1,
    measurements: {
      chest: { valueCm: 104, measurementType: "circumference", source: "manual" },
      shoulder: { valueCm: 45, measurementType: "length", source: "manual" },
      waist: { valueCm: 98, measurementType: "circumference", source: "manual" },
      sleeve: { valueCm: 63, measurementType: "length", source: "manual" },
      length: { valueCm: 73, measurementType: "length", source: "manual" },
    },
  },
  {
    id: "sample-shirt-l",
    garmentId: sampleGarment.id,
    sizeLabel: "L",
    sortOrder: 2,
    measurements: {
      chest: { valueCm: 110, measurementType: "circumference", source: "manual" },
      shoulder: { valueCm: 47, measurementType: "length", source: "manual" },
      waist: { valueCm: 104, measurementType: "circumference", source: "manual" },
      sleeve: { valueCm: 65, measurementType: "length", source: "manual" },
      length: { valueCm: 75, measurementType: "length", source: "manual" },
    },
  },
  {
    id: "sample-shirt-xl",
    garmentId: sampleGarment.id,
    sizeLabel: "XL",
    sortOrder: 3,
    measurements: {
      chest: { valueCm: 116, measurementType: "circumference", source: "manual" },
      shoulder: { valueCm: 49, measurementType: "length", source: "manual" },
      waist: { valueCm: 112, measurementType: "circumference", source: "manual" },
      sleeve: { valueCm: 66, measurementType: "length", source: "manual" },
      length: { valueCm: 77, measurementType: "length", source: "manual" },
    },
  },
];
