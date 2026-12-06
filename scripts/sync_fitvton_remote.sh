#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEIGHTS_DIR="${WEIGHTS_DIR:-/Users/tarry/Desktop/Proportions/checkpoints}"
REMOTE_ROOT="${REMOTE_ROOT:-~/proportions-fitvton-smoke}"

: "${FITVTON_REMOTE:?Set FITVTON_REMOTE as user@host for the CUDA machine.}"

if [[ ! -f "$WEIGHTS_DIR/default_lora_weights.safetensors" ]]; then
  echo "Missing fitting LoRA: $WEIGHTS_DIR/default_lora_weights.safetensors" >&2
  exit 1
fi

if [[ ! -f "$WEIGHTS_DIR/texture_lora_weights.safetensors" ]]; then
  echo "Missing texture LoRA: $WEIGHTS_DIR/texture_lora_weights.safetensors" >&2
  exit 1
fi

rsync -az --delete \
  --exclude ".git/" \
  --exclude "apps/web/node_modules/" \
  --exclude "apps/web/.next/" \
  --exclude "apps/web/out/" \
  --exclude "apps/web/test-results/" \
  --exclude "node_modules/" \
  --exclude "outputs/" \
  --exclude "wandb/" \
  "$ROOT_DIR/" "$FITVTON_REMOTE:$REMOTE_ROOT/"

rsync -az --delete "$WEIGHTS_DIR/" "$FITVTON_REMOTE:$REMOTE_ROOT/checkpoints/"

cat <<EOF
Synced FitVTON smoke assets.

Remote root:
  $REMOTE_ROOT

Next command on remote:
  cd $REMOTE_ROOT
  PERSON_IMAGE=/path/to/person.jpg REFERENCE_IMAGE=/path/to/garment.jpg ./scripts/fitvton_smoke_remote.sh
EOF
