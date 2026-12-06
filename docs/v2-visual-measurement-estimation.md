# V2 Visual Measurement Estimation

## Purpose

V2 estimates body measurements from front and side images, then asks the user to review and correct every value before saving a `BodyProfile`.

V2 does not replace the Fit Engine. It produces a better body input for the existing Fit Engine 1.0.0 contract.

## MVP Boundary

Inputs:

- front image
- side image
- known height in centimeters

Outputs:

- height
- chest
- waist
- hips
- shoulder
- inseam
- sleeve
- per-measurement confidence

Required review step:

- User can edit every estimated value.
- Confirmed measurements become source of truth.
- Corrected values use `source: "hybrid"`.

## Non-Goals

- No 3D body scan.
- No virtual try-on.
- No Fit Engine weight or threshold changes.
- No automatic replacement of manual measurements without user confirmation.
- No use of body weight as a dominant fit variable.

## Architecture

```text
Front image + side image
  -> person detection
  -> pose / landmark extraction
  -> segmentation
  -> pixel measurements
  -> height-based scale calibration
  -> measurement estimates
  -> user review
  -> BodyProfile
  -> existing Fit Engine
```

## Benchmark

Compare estimates with manual measurements:

- MAE per dimension
- median absolute error per dimension
- p90 absolute error per dimension
- percentage within tolerance

Initial tolerances:

- chest, waist, hips: within 3 cm
- shoulder, inseam, sleeve: within 2 cm
- height: user-provided, not estimated

Product test:

1. Fit Engine with manual measurements.
2. Fit Engine with visual estimates.
3. Fit Engine with visual estimates plus user correction.

Only ship V2 if user-corrected visual estimates improve or preserve size accuracy.

## Implementation Gate

Start V2 only after:

- `npm run stage:supabase` passes against staging.
- At least 30 real pilot observations exist.
- FitVTON smoke remains separate from V2.
