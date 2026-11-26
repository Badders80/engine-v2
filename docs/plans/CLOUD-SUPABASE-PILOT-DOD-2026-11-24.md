# Cloud-backed Supabase Pilot — Definition of Done

Date: 2026-11-24

Status: Ready

## Done

The V2 DSL Engine and V2 Website run against one durable, reproducible cloud V2
Supabase pilot database containing the exact approved pilot records and Mulan
Published DSL, with no local-only source of truth, no production traffic switch
and no secrets committed.

## Current evidence

- Project root: `/home/evo/evolution/engine_v2/website`
- Current branch: `dsl-sidequest`
- Current commit: `630300d`
- The worktree is dirty with lifecycle wiring, legal-gate changes, tests,
  `engine/tsconfig.json` and `website/.impeccable/` work that must be reviewed
  before cloud replay.
- Local schema is `00033`; 33 migrations exist.
- Local counts: 6 horses, 4 parties, 5 party roles, 1 DSL, 1 Published DSL,
  0 sales and 0 checkouts.
- `supabase/config.toml` enables seeding from `./seed.sql`, but that file does
  not exist.
- The existing local database gate refuses hosted targets. A separate read-only
  cloud parity gate is required.
- The documented cloud V2 target is
  `rkcptsghxovoeaycabah.supabase.co`, but access from this environment was not
  available at the last wrap.
- Public horse images are stored in R2; the database stores image count, order
  and horse facts.

## Destination

- Dedicated V2 cloud pilot Supabase project, not the existing live production
  website database.
- DSL Engine writes through the service role.
- V2 Website reads published DSLs and the public horse projection through the
  anon role and RLS.
- V2 Website transactional actions call the V2 Engine API.
- Cloud pilot remains behind a non-production boundary and Cloudflare Access
  where applicable.

## Chunked execution protocol

This file is the execution contract. The executing agent must run exactly one
named chunk, stop at its exit gate and return an evidence packet. It must not
roll into the next chunk without a new human instruction.

### Executor rule

Use this instruction in the executing terminal:

```text
Execute CHUNK N only from docs/plans/CLOUD-SUPABASE-PILOT-DOD-2026-11-24.md.
Do not proceed to CHUNK N+1. Stop after writing the evidence packet and reporting
any blocker.
```

Every chunk ends with one of:

- `CHUNK N COMPLETE` with scope, changed files, commands and results, evidence
  path, commit if code changed, and any human approvals still required.
- `CHUNK N BLOCKED` with the failed gate, exact evidence and the smallest safe
  decision needed. No subsequent chunk may run.

Evidence belongs under the engine project root, specifically
`/home/evo/evolution/engine_v2/website/audits/cloud-supabase-pilot-2026-11-24/chunk-N/`.
A report written under `/home/evo/audits` is outside the agreed evidence root.
Cloud commands must print the project ref and refuse the wrong target before
writing. Secrets, connection strings and keys must never enter logs, commits or
review summaries.

### Review rule

After the executor reports complete, the founder passes that report and evidence
path to the review chat. The reviewer checks the chunk against this file and
answers `ACCEPT CHUNK N` or `RETURN CHUNK N` with specific findings. Only an
accepted chunk permits the next one.

### Chunk map

| Chunk | Scope | Tool budget | Exit gate |
|---|---|---|---|
| 0 | Read-only cloud feasibility and restore-capability probe | 10 | Target identified; branch/PITR/temp-project fallback proven or blocked; raw and normalized local reference hashes recorded |
| 1 | Release freeze and local gates | 15 | Reviewed commit; all application changes committed; allowlisted residual files recorded; `pnpm verify`; database gate via explicit invocation or URL override |
| 2 | Deterministic seed, parity manifest and R2 manifest | 18 | Disposable local reset/replay plus two seed runs reproduce the manifest; protected local source remains unchanged |
| 3 | Read-only cloud parity, R2 and RLS gate | 12 | Manifest, R2 URLs, Supabase RLS and service-role boundaries pass; gate fails a deliberately wrong fixture |
| 4 | Cloud migration replay and seed | 12 | Cloud schema `00033`; two seed runs; cloud gate passes; no sales/checkouts |
| 5 | Cloud-backed application pilot | 10 | Engine and website smoke walk pass; Mulan only; buy flow remains disabled |
| 6 | Isolated restore and reset proof | 15 | Disposable target restored and reset; parity reproduced; local checksum unchanged |
| 7 | Final audit, durability evidence and handoff | 8 | Tier A audit complete; every gate rerun; `CONTINUE.md` updated |

Global budget remains 120 minutes or 100 tool calls. A chunk must stop early if
its own budget is exhausted. Chunk 0 must be accepted before any cloud write.
Chunks 1-3 may run while the project is `COMING_UP`; Chunk 4 must assert
`ACTIVE_HEALTHY` before writing.

### Runner quick sheet

Use one executor instruction per run:

```text
Execute CHUNK N only from
/home/evo/sandbox/mvp/docs/plans/CLOUD-SUPABASE-PILOT-DOD-2026-11-24.md.
Do not run another chunk. Follow the evidence contract. Stop with COMPLETE or
BLOCKED after writing the evidence packet.
```

Every chunk writes exactly four review artifacts under its evidence directory, and
they must be generated by the executing command rather than hand-authored:

- `report.md` — concise human report.
- `commands.log` — exact commands and exit codes.
- `result.json` — `chunk`, `status`, `target`, `checks`, `artifacts`, `blockers`.
- `artifacts.sha256` — hashes of every evidence artifact, generated last.

Any additional log must be included in `artifacts.sha256`. A mixed PASS/FAIL or
stale artifact invalidates the chunk. `result.json` must be derived from the same
run as the final logs, and every check must show `PASS`, `FAIL` or `NOT RUN`.

Return only one line to the review chat:

```text
CHUNK N COMPLETE — evidence: <path>
```

or:

```text
CHUNK N BLOCKED — evidence: <path> — blocker: <one sentence>
```

Shared state lives at
`audits/cloud-supabase-pilot-2026-11-24/PILOT_STATE.json`. Read it with
`scripts/run-chunk.sh status`. Execute an implemented chunk with
`scripts/run-chunk.sh <N>`. Cross-chat dispatch to Gemma 4 is manual. This review
chat cannot dispatch into a different harness; it can only approve, return or
revise the one-chunk brief.

## Phase 0 — Release freeze

1. Review the current dirty worktree and separate unrelated changes from the
   cloud-pilot release.
2. Preserve the pre-existing `engine/tsconfig.json` and `website/.impeccable/`
   work without including unrelated files in the release commit.
3. Commit the lifecycle, legal-gate and test changes as one reviewed release
   checkpoint.
4. Run `pnpm verify`.
5. Start local Supabase and run `just verify-db`, or
   `VERIFY_DB_URL=... just verify-db` when CLI URL discovery is unavailable.
6. Record the exact commit, schema version, test counts, build result and the
   exact database-gate invocation, including any `VERIFY_DB_URL` override.

Exit gate: every application/source change is committed; remaining dirty
files are limited to the explicit allowlist `CONTINUE.md`, the cloud-pilot plan,
cloud-pilot evidence, `engine/tsconfig.json` and `website/.impeccable/`; `pnpm
verify` exits 0; and the local database gate passes with either `just verify-db`
or its supported `VERIFY_DB_URL=... just verify-db` override.

## Phase 1 — Confirm the cloud target

Before any cloud write, take a read-only local reference dump and the
approved parity manifest. Record both the raw dump hash and a normalized hash
created by removing only lines starting with `\restrict ` and `\unrestrict `.
The normalized hash is the stable source-of-truth checksum because PostgreSQL
changes the restriction token on every dump. Do not reset, migrate or seed the
local source of truth during this plan.

1. Confirm the intended project ref is the dedicated V2 pilot, not a production
   project.
2. Authenticate the Supabase CLI and verify project access.
3. Run `supabase migration list --linked`.
4. Export the target's current schema/data state before any write.
5. If the target contains unknown migration history or conflicting business
   rows, stop and provision a fresh V2 pilot project rather than resetting it.
6. Probe restore-isolation capability before planning Phase 6:
   - run `supabase branches list --project-ref "$V2_PILOT_REF"` and record
     whether preview branches are supported and creatable;
   - run the backup/PITR capability check and record list/restore permissions;
   - confirm whether this account can create a temporary project in the same
     organisation.
7. Record the selected restore strategy in this order: preview branch, then a
   temporary isolated project. Failure of both is a hard block; do not substitute
   an in-place restore.
8. Rotate exposed pilot keys before application cutover and store them outside
   git.

Exit gate: project identity, current migration state, branch/PITR/temp-project
capability, selected restore fallback, raw and normalized local reference hashes,
backup state and rollback path are recorded without printing secrets. Before any
cloud write, the project must report `ACTIVE_HEALTHY`; `COMING_UP` is acceptable
only while Chunks 1-3 remain local.

## Phase 2 — Create durable seed input

1. Create `supabase/seed.sql` as deterministic, idempotent pilot data.
2. Preserve stable UUIDs so horse, party, role and DSL relationships remain
   intact.
3. Seed only approved business/pilot records:
   - six horses;
   - four parties and five roles: three trainer roles, two owner roles;
   - approved soft content, pedigree, race summaries and gallery metadata;
   - Mulan DSL, including its Published/`published` state and approved terms.
4. Do not seed auth users, checkouts, sales, KYC records, Stripe objects or
   production investor data.
5. Make the seed safe to run twice. A second run must not change row counts,
   IDs, facts or hashes.
6. Generate a checked-in parity manifest from local data containing stable IDs,
   row counts, soft-content hashes, image counts/order, pedigree counts, party
   roles and Mulan DSL terms.
7. Write `r2_manifest.json` containing every expected real object key for images
   `01..image_count` on every horse. Chunk 3 verifies each key by public URL and
   records HTTP status and response identity.
8. Create a disposable local Supabase stack or equivalent isolated PostgreSQL
   target on separate ports and with a separate project identity. It must not
   share storage or schema with the protected local source.
9. Record target identity before any reset, then run migrations and the seed
   twice only against that disposable target. If isolated local execution cannot
   be proven, stop; never reset the protected source to test the seed.
10. The parity manifest must contain actual values, not fallback zeroes: every
    horse image count/order, at least 15 pedigree nodes, soft-content hashes, and
    the complete Mulan DSL record including `published=true` and its commercial
    terms.
11. Record the disposable target identity, migration result, both seed-run
    outputs, count queries and parity comparison in the evidence packet. A prose
    summary alone is not sufficient.

Exit gate: the disposable local target reports its own identity; the available
core migrations and two seed runs reproduce the parity manifest exactly; and the
protected local source is never reset, migrated or seeded. A bare PostgreSQL
target may prove table/trigger seed behaviour only. It is not proof of Supabase
roles, auth, policies or full schema parity; Chunk 3 must prove those.

## Phase 3 — Build the cloud gate

The current `verify-db` cannot prove a hosted target. Run the final gate with no
arguments; it manages its disposable stack and evidence atomically:

```text
bash scripts/verify-cloud-parity.sh
```

It must:

1. Refuse a missing or production target.
2. Require schema version `00033` from the migration history table, not a
   proxy column.
3. Compare counts and every stable horse fact, image order, pedigree count and
   complete DSL record with the parity manifest.
4. Compare all six horse soft-content hashes with carriage returns stripped, so
   browser CRLF saves and seed LF content compare under one canonical rule.
5. Verify every real R2 key, public URL and HTTP status.
6. Verify exactly one Published DSL and zero sales/checkouts.
7. Test actual anon REST access before cloud migration against a disposable
   full Supabase stack seeded from `seed.sql`: published listing visible;
   unpublished and private rows unavailable. Do not use the protected local
   source for write tests. A postgres `psql` count is not an anon test. The
   unseeded cloud target is allowed to fail only at the pre-migration
   schema/count gate.
8. Test service-role read and write boundaries through a real Supabase API on
   the disposable stack, loading keys from Supabase status or explicit
   environment variables and cleaning up test writes. Policy existence alone is
   not proof. Never hardcode a target key in the gate.
9. Prove one known-good pass and one deliberately wrong-fixture failure. Remove
   stale contradictory logs from the final evidence packet.
10. Generate `report.md`, `commands.log`, `result.json` and `artifacts.sha256`
    from the same execution. A check that did not run must be marked `NOT RUN`,
    never `PASS`. The pre-cloud cloud result must be recorded as an expected
    schema/count rejection, not as proof of cloud RLS. Remove or hash every
    additional log; no stale failure may remain beside a final PASS.

Exit gate: the cloud gate fails against a deliberately wrong fixture and passes
against the local reference database.

## Phase 4 — Replay to cloud

1. Link the CLI to the confirmed V2 pilot project.
2. Apply migrations in order to schema `00033`.
3. Run the seed once.
4. Run the seed a second time and prove idempotency.
5. Run the read-only cloud gate.
6. Capture schema history, counts, hashes and RLS results in the evidence report.
7. Confirm no direct local database dump was used as the source of truth.

Exit gate: migrations plus seed recreate the approved pilot state from an empty
pilot schema and the cloud gate passes twice.

## Phase 5 — Point applications at the pilot

1. Configure the engine with the cloud pilot URL and service-role secret.
2. Configure the website with the cloud pilot URL and anon key.
3. Keep `WEBSITE_BUY_ENABLED=false` for the first read-only pilot walk.
4. Start the engine and website in a separate pilot environment.
5. Verify homepage, Marketplace, Mulan horse page, Mulan term sheet and draft
   Investor Pack.
6. Confirm the website lists only Mulan, because it is the only Published DSL.
7. Verify that unpublished horses and operator routes cannot be read from the
   public surface.
8. Only after the read-only walk passes, enable the controlled checkout/API
   boundary if that is included in the next execution slice.

Exit gate: cloud-backed engine and website smoke tests return `200`; Mulan data
matches the manifest; public RLS behaviour matches the policy tests.

## Phase 6 — Durability and rollback

This is the highest-risk operational phase and a hard stop if isolation cannot
be proven.

1. Record cloud backup configuration and retention.
2. Take a post-seed backup of the active cloud pilot.
3. Provision the restore target selected by the Phase 1 capability probe: a
   cloud Supabase preview branch when supported, otherwise a temporary isolated
   project separate from both the active pilot and local Supabase.
4. Prove the target is isolated by checking its project ref, host and database
   identity before any restore or reset command.
5. Restore the active pilot backup into the disposable target.
6. Run the parity gate against the restored target and compare it with the
   approved manifest.
7. Separately reset the disposable target, replay migrations to `00033`, run
   the seed twice and prove the same known state is reproducible.
8. Record restore time, reset time, counts, hashes, RLS results and any manual
   steps.
9. Recalculate the normalized local reference checksum after every
   restore/reset test. It must match the pre-cloud normalized hash. The raw dump
   hash may differ because of PostgreSQL restriction tokens.
10. Keep the local environment and previous env files available for application
    rollback.
11. Document how to switch the pilot back to local or a previous cloud snapshot.
12. Confirm no production DNS, traffic or public listing is changed.

Hard rules:

- No `reset`, restore, seed replay or destructive migration runs against local
  Supabase.
- No restore proof runs in place against the active cloud pilot.
- A disposable restore target is mandatory. If neither a preview branch nor a
  temporary project can be provisioned, stop after Phase 5 and do not claim a
  durable cloud pilot.
- Branch availability is never assumed; plan and permission evidence is required
  before the cloud data migration starts.
- A command whose target resolves to the wrong project ref or local host fails
  before connecting.

Exit gate: one successful restore proof and one reproducible reset proof exist
on an isolated disposable target, the local reference checksum is unchanged and
an application rollback is documented and exercised.

## Phase 7 — Audit and handoff

1. Run the Tier A independent audit on the mergeable diff.
2. Resolve findings or record accepted residual risk.
3. Run every gate again from the final commit.
4. Save cloud parity, RLS, R2, restore and smoke-test evidence under
   `audits/cloud-supabase-pilot-2026-11-24/`.
5. Update `CONTINUE.md` with counts, commit, target identity, gate results,
   rollback state and remaining production-cutover work.

## Definition-of-done criteria

- Clean, reviewed release commit exists.
- Cloud pilot schema is `00033` with the expected migration history.
- `supabase/seed.sql` exists and is idempotent.
- The cloud pilot has 6 horses, 4 parties, 5 roles, 1 DSL, 1 Published DSL,
  0 sales and 0 checkouts.
- Stable IDs, soft-content hashes, image order, pedigree and Mulan DSL terms
  match the approved local manifest.
- R2 image references resolve.
- Anon access exposes only the intended published surface.
- Service-role writes remain server-side and secrets are not committed.
- Cloud-backed engine and website pass the pilot smoke walk.
- Restore-isolation capability and the selected branch/project fallback are
  recorded from the cloud project before migration.
- A backup and restore proof exists on an isolated disposable cloud target.
- A reset plus migrations/seed reproducibility proof exists on that same
  isolated target.
- The normalized local source-of-truth checksum is unchanged before and after
  every restore test; the raw and normalized hashes are both recorded.
- Application rollback is documented and exercised.
- No production traffic, DNS or live website data is changed.

## Gates

- `pnpm verify`
- `just verify-db`, or `VERIFY_DB_URL=... just verify-db` when CLI URL
  discovery is unavailable; automatic discovery must be repaired or proven
  before the cloud parity gate is accepted
- `bash scripts/verify-cloud-parity.sh --target "$V2_PILOT_DB_URL"`
- `supabase migration list --linked`
- Cloud-backed engine and website smoke tests
- RLS allow/deny probes
- R2 object verification
- Supabase branch/PITR/temp-project capability probe
- Disposable-target identity guard
- Isolated backup restore proof
- Isolated reset and idempotent-seed proof
- Raw and normalized local reference checksums before/after
- Tier A independent audit

## Out of scope

- Switching the live production website or DNS to V2.
- Publishing additional horse DSLs.
- Legal-copy changes or legal sign-off.
- Live Stripe payments and KYC execution.
- Creating a completed sale or executed Investor Pack.
- Production investor/account data migration.
- Building a public horse catalogue for horses without published DSLs.
- Any in-place destructive reset of local Supabase or the active cloud pilot.

## Operational slots

- Where: a clean worktree at
  `/home/evo/evolution/engine_v2/website-cloud-pilot-2026-11-24`, branched from
  the committed release checkpoint.
- Budget: 120 minutes or 100 tool calls; stop at 240 minutes or the mandatory
  150-call session flush, whichever comes first.

## Assurance

Tier A: schema migration, durable writes, RLS, auth boundary and public surface.
The special independent Kimi audit runs on the mergeable diff before cloud
replay and again on any material fix. No code tier is higher; any legal-copy
change requires separate human legal review and blocks this pilot.

## Tools

- Local database: Docker `psql`
- Cloud database and migrations: Supabase CLI
- Parity and RLS: `scripts/verify-cloud-parity.sh`
- Code gates: `pnpm verify` and `just verify-db`
- Browser/API walk: local and cloud pilot HTTP checks
- Image verification: R2/S3 listing plus manifest hashes
- Audit seat: `kimi-code-audit`
- Worktree: one clean cloud-pilot worktree
- Dispatch: none by default; one bounded parity reviewer only if the diff crosses
  an unexpected contract
