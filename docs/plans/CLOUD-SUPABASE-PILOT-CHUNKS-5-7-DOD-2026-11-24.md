# Cloud Supabase Pilot — Chunks 5–7

Date: 2026-11-24
Status: Ready

## Done

The V2 Engine and Website run against the accepted cloud pilot, the pilot is
proven durable on an isolated target, and the final cloud-backed pilot is
audited and handed off without production traffic or secret exposure.

## Preconditions

- Chunk 4 is accepted. Founder accepted the PASS evidence on 2026-11-24.
- Cloud target: `sjzhbssggonojtodcuzb`, `ACTIVE_HEALTHY`, Sydney.
- Chunk 4 evidence: `audits/cloud-supabase-pilot-2026-11-24/chunk-4/`.
- Protected local normalized checksum remains
  `87022bbd77b62fff4a17926d0b09fed05b1f7fc4906ce366e576d12232450ee1`.
- Rejected projects `rkcptsghxovoeaycabah` and `cavhkhnaurgqhojopfdt` remain
  untouched and inactive.

## Execution Protocol

Execute one chunk per run. Write atomic, runner-generated evidence under
`audits/cloud-supabase-pilot-2026-11-24/chunk-N/`. Stop after that chunk and
return exactly one COMPLETE or BLOCKED line. The next chunk starts only after
the review chat accepts the prior chunk.

Every evidence packet contains `report.md`, `commands.log`, `result.json`, and
`artifacts.sha256`; every additional artifact is hashed. No secret, key, database
password, or connection string may enter evidence or chat.

## Chunk 5 — Cloud-backed application pilot

### Scope

1. Retrieve the cloud service-role and publishable keys securely from Supabase;
   keep them outside git and never print them.
2. Start the Engine on port `3001` with cloud `SUPABASE_URL` and
   `SUPABASE_SERVICE_ROLE_KEY`.
3. Start the Website on port `3000` with cloud `WEBSITE_SUPABASE_URL`,
   `WEBSITE_SUPABASE_ANON_KEY`, `WEBSITE_ENGINE_URL=http://127.0.0.1:3001`, and
   `WEBSITE_BUY_ENABLED=false`.
4. Verify by HTTP and rendered content:
   - Website `/` returns `200`.
   - Website `/marketplace` returns `200` and lists only Mulan.
   - Website `/marketplace/mulan-the-brave` returns `200` and shows Mulan.
   - Engine `/dsl/ff316bf4-dce2-4160-b502-c89b58adf632` returns `200`.
   - Engine `/dsl/ff316bf4-dce2-4160-b502-c89b58adf632/legal` returns `200`.
   - Draft Investor Pack PDF endpoint returns `200`, `application/pdf`, and a
     `%PDF` payload.
5. Verify anon REST visibility: one Published DSL, zero unpublished DSLs, and no
   private operator data.
6. Confirm `WEBSITE_BUY_ENABLED=false` and that no buy control is rendered.
7. Run `pnpm verify` from the project root.

### Exit gate

All smoke checks and `pnpm verify` pass; evidence is checksummed; the local
normalized checksum is unchanged. No production DNS or traffic changes.

## Chunk 6 — Durability proof

### Scope

1. Probe preview branches, physical backup availability, PITR, and temporary
   project capability without assuming entitlement.
2. If available, create a post-seed backup and restore it into an isolated
   preview branch or disposable temporary project.
3. Run cloud parity against the restored target.
4. Separately reset that disposable target, replay migrations to `00033`, seed
   twice, and run cloud parity again.
5. Recompute the protected local normalized checksum before and after.

### Exit gate

One restore proof and one reset/replay proof pass on an isolated target; parity
matches; the protected local checksum is unchanged.

### Hard stop

Current research: `pitr_enabled=false`, no physical backups, and no preview
branches. If neither a branch nor a temporary isolated project can be
provisioned, write BLOCKED evidence and stop. Never substitute an in-place reset
of the active pilot.

## Chunk 7 — Final audit and handoff

### Scope

1. Run every final gate: `pnpm verify`, cloud parity, RLS allow/deny probes, and
   the accepted Chunk 5 smoke walk.
2. Run the independent Kimi audit on the mergeable diff and cloud claims.
3. Resolve findings or record accepted residual risk.
4. Update `CONTINUE.md` with target, counts, gates, audit outcome, rollback, and
   remaining production-cutover work.
5. Write and checksum the final evidence packet.

### Exit gate

Tier A audit passes; all gates pass from the final state; `CONTINUE.md` is
accurate; no production traffic, DNS, payments, or additional DSL publication
occurred.

## Out of Scope

- Chunk 5 before Chunk 4 acceptance.
- Chunk 6 before Chunk 5 acceptance.
- Chunk 7 before Chunk 6 acceptance.
- Production traffic, DNS, live payments, KYC, or additional horse/DSL publication.
- Resetting, seeding, or migrating the protected local database.
- Touching the rejected old project or the paused contaminated project.
- Printing or committing keys, passwords, or connection strings.

## Budget

- Chunk 5: 20 minutes or 20 tool calls; 2× stop.
- Chunk 6: 30 minutes or 30 tool calls; 2× stop.
- Chunk 7: 20 minutes or 20 tool calls; 2× stop.
- Overall: 70 minutes or 70 tool calls; stop at 140 or any hard gate.

## Decision Policy

Use agent-mode policy 1–9. Take the house-consistent option, preserve unrelated
dirty work, fix the source of a defect, and stop rather than weaken verification.
Ask only when founder taste or a contract change is required.

## Assurance

Tier A: public surface, auth boundary, data writes, and durability. The
independent Kimi audit is mandatory in Chunk 7. Any schema, RLS, key, or restore
proof weakness blocks completion.

## Tools

- Gate: `pnpm verify`
- Cloud parity: `scripts/verify-cloud-parity.sh`
- Supabase CLI with secure local credentials
- HTTP smoke via `curl` and browser walk via `agent-browser`
- Independent audit via `kimi-code-audit`
- Evidence checks: `jq` and `sha256sum -c`

## Operational Slots

- Where: `/home/evo/evolution/engine_v2/website` on `dsl-sidequest`; preserve all
  unrelated dirty work.
- Budget: defined above.
- Gates owned by founder/review: accept each chunk before the next begins.
