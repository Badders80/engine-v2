#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STATE="$ROOT/audits/cloud-supabase-pilot-2026-11-24/PILOT_STATE.json"
N="${1:-}"

usage() {
  echo "usage: $0 <chunk 0-7|status>" >&2
  exit 64
}

if [[ "$N" == "status" ]]; then
  jq '.' "$STATE"
  exit 0
fi

if ! [[ "$N" =~ ^[0-7]$ ]]; then usage; fi

case "$N" in
  3)
    exec "$ROOT/scripts/verify-cloud-parity.sh"
    ;;
  4)
    exec "$ROOT/scripts/run-cloud-replay.sh"
    ;;
  5)
    exec "$ROOT/scripts/run-chunk5.sh"
    ;;
  6)
    exec "$ROOT/scripts/run-chunk6.sh"
    ;;
  *)
    echo "CHUNK $N has no executable runner yet. Use its reviewed execution brief." >&2
    exit 2
    ;;
esac
