# Proportions

Proportions is a measurement-first clothing fit web app. It compares a person's saved body measurements with garment size measurements, produces a deterministic size recommendation, and explains fit quality without using AI try-on or body photos in V1.

Current app version: `1.5.0`.
Current Fit Engine version: `1.0.0`.

## Architecture

```text
Next.js static client
  -> Supabase Auth
  -> Supabase Postgres with RLS
  -> local deterministic Fit Engine
  -> fit explanation and relative SVG visualization
```

The Fit Engine runs in the browser after profile and garment data are fetched. Slider and size comparison interactions stay local. Saving an analysis writes an immutable snapshot with `fit_engine_version`.

## Repository layout

```text
apps/web/
  app/                 Next.js app shell
  components/          Brand, theme, workspace UI
  lib/                 Fit Engine contracts, validation, sample data
  scripts/             Supabase staging helpers
  supabase/migrations/ Database schema and RLS policies
  tests/               Vitest tests
docs/
  v2-visual-measurement-estimation.md
GarmentCodeV2/         FitVTON garment-code research dependency
NvidiaWarp-GarmentCode/ NVIDIA Warp research dependency snapshot
conda-hooks/           Remote CUDA environment helper hooks
scripts/
  sync_fitvton_remote.sh
system.json            FitVTON checkpoint configuration
```

## Commands

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
```

Run from app folder if preferred:

```bash
cd apps/web
npm install
npm run dev
```

## Configuration

Frontend env lives in `apps/web/.env.example`.

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | yes for staging | Supabase project URL, for example `https://vchvjpikcdauztirzgfu.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes for staging | Supabase anon or publishable frontend key |

Staging scripts additionally read these from `apps/web/.env.staging` or shell env:

| Variable | Required | Purpose |
|---|---:|---|
| `SUPABASE_URL` | yes | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | yes | Public client key |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Service role key for migration and RLS verification only |
| `SUPABASE_DB_URL` | yes for migration | Postgres connection string used by `psql` |
| `SUPABASE_TEST_USER_A_EMAIL` | yes for RLS test | First authenticated test user |
| `SUPABASE_TEST_USER_A_PASSWORD` | yes for RLS test | First test user password |
| `SUPABASE_TEST_USER_B_EMAIL` | yes for RLS test | Second authenticated test user |
| `SUPABASE_TEST_USER_B_PASSWORD` | yes for RLS test | Second test user password |

Never commit `.env.staging` or real Supabase keys.

## Supabase staging gate

```bash
cd apps/web
cp .env.example .env.local
cp .env.staging.example .env.staging

set -a
source .env.staging
set +a

npm run stage:supabase
```

If the migration already exists on staging:

```bash
SUPABASE_SKIP_MIGRATION=1 npm run stage:supabase
```

Pass criteria:

- user A can create, read, update, and delete own rows
- user B cannot read, update, or delete user A rows
- `user_id` reassignment fails
- `garment_sizes` cannot attach to another user's garment
- `fit_feedback` cannot attach to another user's analysis

## Fit Engine rules

- deterministic and React-independent
- all internal measurements use centimeters
- category-specific weights drive fit score
- fit score and confidence are separate
- missing dimensions reduce confidence, not fit score by invention
- saved analyses are immutable snapshots
- Fit Engine version is persisted with each saved analysis
- V2 visual measurement estimation must output a reviewed `BodyProfile`
- V3 try-on remains separate from V1.5 and V2

## Gotchas

- Main app code is under `apps/web`, not root.
- GitHub root looked sparse before this README because the repo is structured as a small monorepo.
- Some old iCloud placeholders in `NvidiaWarp-GarmentCode` could not be materialized from terminal. Readable R&D files are committed; remaining placeholders are listed locally at `/tmp/proportions_remaining_dataless.txt` on the original machine.
- Do not commit model weights, checkpoints, `.env` files, `.next`, or `out`.
- FitVTON is research evidence only. It should not be wired into V1.5 UI.
