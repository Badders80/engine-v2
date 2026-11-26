# Chunk 4 Execution Plan — Cloud Migration Replay & Seed

**Date**: 2026-11-24
**Scope**: Complete Chunk 4 only — establish fresh V2 Supabase pilot, run migrations to 00033, seed twice, verify cloud parity, produce atomic evidence. Do not start Chunk 5.

## Done Definition
Chunk 4 COMPLETE when:
- Fresh V2 pilot project created/linked and reports `ACTIVE_HEALTHY`
- Migrations applied contiguously to schema `00033` with no remote-only migrations
- Seed runs twice idempotently (6 horses, 4 parties, 5 roles, 1 DSL, 1 Published DSL, 0 sales, 0 checkouts)
- Cloud parity gate passes: counts, Mulan DSL facts, anon published visibility, private-row denial, R2 objects
- Clean-room evidence written to `audits/cloud-supabase-pilot-2026-11-24/chunk-4/` with `result.json`, `report.md`, `commands.log`, `artifacts.sha256`
- `PILOT_STATE.json` updated atomically with new `project_ref`, `project_status=ACTIVE_HEALTHY`, `chunks["4"].status=READY`

## Out of Scope
- Chunk 5 (application pilot), Chunk 6 (restore proof), Chunk 7 (final audit)
- Production traffic/DNS switch
- Any write to old `rkcptsghxovoeaycabah` project
- Local database reset/seed/migrate

## Budget
- Tool calls: ≤12 (per DOD chunk budget)
- Time: ~15 minutes

## Gates (must all pass)
1. `supabase projects create` or `supabase link --project-ref <NEW_REF>` — project exists and accessible
2. `supabase projects list --output-format json` — `ACTIVE_HEALTHY`, non-production name
3. `supabase migration list --linked` — contiguous history 1..33, no remote-only
4. `scripts/run-chunk.sh 4` — exits 0, writes evidence
5. `jq '.status,.summary' audits/.../chunk-4/result.json` — `PASS`, 0 fail
6. `sha256sum -c audits/.../chunk-4/artifacts.sha256` — OK

## Assurance
- **Tier A** — money path, data writes, schema migration, public surface
- **Special kimi audit** on mergeable diff (default for Tier A)
- **Tools**: Supabase CLI, `verify-cloud-parity.sh`, `run-cloud-replay.sh`, `run-chunk.sh`, `jq`, `sha256sum`

## Operational Slot
- Where: `/home/evo/evolution/engine_v2/website` (existing worktree)
- Budget: 12 tool calls, ~15 min

## Execution Sequence (after fresh project confirmed)
1. **Fix preflight** in `run-cloud-replay.sh` — treat absent public tables as zero rows
2. **Update PILOT_STATE.json** atomically with new project ref + `ACTIVE_HEALTHY` + `READY`
3. **Link & inspect** fresh project — verify preconditions
4. **Run Chunk 4** via `scripts/run-chunk.sh 4`
5. **Verify evidence** from disk
6. **Return one line**: `CHUNK 4 COMPLETE — evidence: <path>` or `CHUNK 4 BLOCKED — evidence: <path>`

## Questions for Founder (max 5, one at a time)
1. Fresh project: have or create?
2. If create: Organization ID?
3. If create: Region? (recommend: ap-southeast-2 / Sydney)
4. If create: Project name? (recommend: evolution-engine-v2-pilot)
5. If create: Database password? (required for `supabase projects create`)
