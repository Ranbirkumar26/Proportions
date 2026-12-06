import { z } from "zod";

export const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional().or(z.literal("")),
});

export const bodyMeasurementSchema = z.object({
  valueCm: z.number().finite().positive(),
  source: z.enum(["manual", "estimated", "scan", "hybrid"]),
  confidence: z.number().min(0).max(100).optional(),
});

export const garmentMeasurementSchema = z.object({
  valueCm: z.number().finite().positive(),
  measurementType: z.enum(["circumference", "flat_width", "length"]),
  source: z.enum(["manual", "brand_chart", "url_extracted", "estimated"]),
  confidence: z.number().min(0).max(100).optional(),
  convertedValueCm: z.number().finite().positive().optional(),
  conversionMethod: z.enum(["none", "flat_width_x2"]).optional(),
});
