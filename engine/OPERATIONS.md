# Operations

The how-to for running v2. Settled 2026-10-13. This is the one operator guide.

It lives here until the build starts. On step 1 it moves to `engine/OPERATIONS.md` inside `Badders80/engine-v2`, whose local path is `evolution/engine_v2/website`. It does not go in the parent `evolution/engine_v2/` folder, and that folder is not made into a git repo. The website app does not get a second copy.

`OUTCOME.md` is the product law. `PLAN.md` is the build law. This file is the operating law. If this file and `OUTCOME.md` disagree, `OUTCOME.md` wins and this file is corrected. Each build step adds the click-path for the thing it just made. A procedure is not written twice.

The public host is `https://www.evolutionstables.nz`. Stripe stays in test mode until the buy path is flipped.

## Payments

The buyer pays by hosted Stripe Checkout, on the existing Evolution Stables Limited account. The website never holds a Stripe secret. The engine creates the Checkout session and returns the URL. The webhook on the engine writes the sale: stake, amount, Stripe session id, Identity id, both documents, both hashes. A card decline writes no sale and sends no founder email. Cancelling Checkout returns the buyer to the horse page and writes no sale. An our-fault failure of Checkout or the webhook sends the founder email and leaves no sale.

The first payment is the one the webhook records. Later monthly charges, failed invoices, and default handling are done by hand. "Billed monthly on the 1st" is a label on the buy screen. It is not an automated charge job.

The price is the rules module, copied from `sandbox/rebuild/src/lib/pricing.ts`. Listed price is wholesale cost multiplied by 1 plus the summed expense rates, rounded up to the next whole dollar. The current rates are 5% Evolution margin + 3% platform fee, so the multiplier is 1.08. Rates are additive against wholesale, not compounded. The first payment is five months: 3 months reserve plus 2 months prepaid. Refunds follow the Refund section of `OUTCOME.md`.

## Payment models

Two models, locked 2026-10-20. `upfront` collects 100% of the lease term at checkout and charges nothing after. `subscription_float` collects five months upfront (3 months deposit reserve + 2 months prepaid) and then bills monthly. `upfront` is available for any term. A term of 5 months or less must use `upfront`, because the five-month initial payment already covers the whole term. A term of 6 months or more may use either, defaulting to `subscription_float`.

The rule is enforced from one inclusive-month count, defined in `engine/src/lib/term.ts` and mirrored by `public.dsl_term_months`:

- the save gate, `checkCommercialTerms` in `engine/src/lib/dsl.ts`, shared by create and edit;
- the payment field, `engine/src/app/dsl/PaymentModelField.tsx`, which forces and locks `upfront` at 5 months or less;
- the database, the trigger in `supabase/migrations/00010_payment_model_eligibility.sql`;
- the compiler, `engine/src/lib/legal/compile.ts`, which refuses to produce a document for an illegal combination.

A legal term starts on the **1st** of a month and ends on the **last day** of a month, and it must end after it starts. The templates count the lease term in full calendar months, so a mid-month date is not a term. The form warns on a bad pair (`TermDatesField`), the save refuses it, and migration `00011` refuses it at the database. Ruling of 2026-10-20.

The field is a convenience, not the gate. With JavaScript off, the save still refuses the illegal combination, and the database refuses it even if the application gate is bypassed.

### Recorded probe, 2026-10-20 — migration 00010

Applied with `supabase migration up --local`, then run with `psql` against `127.0.0.1:54422`. One seeded horse, three writes, fixture removed in the same session:

```
5-month subscription_float  -> ERROR: a 5-month term must use upfront; subscription_float requires 6 months or more
5-month upfront             -> INSERT 0 1
6-month subscription_float  -> INSERT 0 1
```

After cleanup, `dsls` and `horses` both returned to 0 rows.

### Recorded probe, 2026-10-20 — migration 00011

Applied with `supabase migration up --local`, then run with `psql` against `127.0.0.1:54422` on one seeded horse, fixture removed in the same session:

```
2026-01-15 -> 2026-06-30, upfront            -> ERROR: a term starts on the 1st and ends on the last day of a month, and the end must follow the start
2026-01-01 -> 2026-06-15, upfront            -> ERROR: a term starts on the 1st and ends on the last day of a month, and the end must follow the start
2026-03-20 -> 2026-03-01, upfront            -> ERROR: a term starts on the 1st and ends on the last day of a month, and the end must follow the start
2026-06-01 -> 2026-05-31, upfront            -> ERROR: a term starts on the 1st and ends on the last day of a month, and the end must follow the start
2026-01-01 -> 2026-05-31, subscription_float -> ERROR: a 5-month term must use upfront; subscription_float requires 6 months or more
2026-01-01 -> 2026-05-31, upfront            -> INSERT 0 1
2026-01-01 -> 2026-06-30, subscription_float -> INSERT 0 1
```

After cleanup, `dsls` and `horses` both returned to 0 rows.

## Identity and private files

Signup and login are Supabase Auth, Google or email. Account entry is one centred overlay over the current route; `/login` is only a compatibility redirect into that overlay. Email signup collects no name. A Google profile name may populate the account's display fields; the legal contract name comes only from KYC (`accounts.kyc_verified_name`).

KYC is Stripe Identity on that account. It is not an NZTR membership check. A buyer who is already verified confirms their name and continues. A buyer who is not verified is sent to Stripe Identity before Checkout. A failure stops the sale, sends the buyer the KYC-failed email, and does not open Checkout.

KYC files and proof-of-address files stay in private Supabase Storage. They do not go in R2.

## Adding a horse

The only operator screen is the DSL page on the engine. Horse, trainer, and owner do not get their own screens. The engine writes those rows, and the DSL page picks them.

A registered horse starts from a loveracing.nz link: load, confirm or edit, save, then fill the three soft slots (`aboutHorse`, `racingOutlookAndPedigree`, `raceExpectation`). The load also captures NZTR's aggregate race summary — starts, wins, seconds, thirds and stakes — and stores it inside `race_record`. Runner-by-runner result lines come from the Performance Profile and remain deferred. An unregistered horse is typed by hand. It cannot be published past Coming Soon.

The slug is derived from the legal name when the horse is saved. A second horse that produces the same slug is refused. A rename changes the slug and the image folder. There is no redirect table. The legal-name slug is chosen before a horse is first published.

One DSL per horse per end date. Status sits on the DSL: Coming Soon, Available, Fully Allocated, Completed. Published is a separate flag. An unpublished DSL stays off the marketplace and out of the sitemap. Coming Soon is visible and cannot be bought. Available means Buy Now, and it requires a complete record and at least three images.

Prudentia, Hottathanafantasy, and First Gear stay finished static pages. They are not rows. I Stole A Manolo stays Coming Soon. Lady Ketchikan and Mulan The Brave are the two that can become Available.

The commercial terms typed on the DSL, from the owner's deal, are payment style (`subscription_float` or `upfront`), close style (`fourteen_day` or `three_x_remaining`), investor split, wholesale cost, listed stake, step size, term start, end date, and distribution schedule. The investor split must sit between 50% and 85%. 75% is what an empty form shows. It is not a horse's split. The engine calculates the retail price and the monthly amount.

### Click-path: adding a horse

1. Open `/dsl/new` on the engine.
2. Paste the loveracing.nz link and press Load. The page reads the link, shows the fields it found, and shows the race record it will store as one blob.
3. Correct anything the load got wrong. Sire and dam are names on the horse. The three soft slots are yours to write.
4. Save. One save writes the horse, the trainer, and the owner, and the slug comes from the legal name. You land on the read view.
5. Fill the soft slots, add the images, then open the edit page to set the commercial terms and the status. The read view is `/dsl/<id>`; the edit view is `/dsl/<id>/edit`.

An unregistered horse is typed by hand on the same page, with its sire and dam entered by hand. It saves at Coming Soon and no further. The engine refuses every status past that until the horse is registered. Branding choices on the page are shown to you and are not stored: those controls carry no field name, so nothing about them reaches the database.

## Images

Public horse images go in the R2 bucket `evolution-v2-horse-images`, in a folder named from the horse slug, files named `01` upward, with no file extension. So Lady Ketchikan's first image is the key `lady-ketchikan/01`. The database stores `image_count` and nothing else: there is no path column, no slug-to-path lookup, and no redirect table. A rename moves the folder, and nothing else has to be updated.

Three is the minimum before a DSL can be Available. More are allowed. The old bucket and the old media keys are not reused. The landing page's own background art stays as static files in the website app.

KYC files and proof-of-address files never come here. They stay in private Supabase Storage. The uploader refuses a content type that is not an image, and refuses a key under a reserved private prefix, so a passport scan or a rates bill cannot reach the public bucket by mistake.

The storage module is `engine/src/lib/storage.ts`. It reads the five `R2_*` variables from `engine/.env.local` at call time. Every one of them is required and none is defaulted: a missing value stops the upload and names what is missing, rather than publishing a dead link. The key and URL builders are pure functions; the client is built per call, so importing the module needs no credentials.

### Click-path: uploading a horse's images

1. In Cloudflare: R2 → Manage R2 API Tokens → Create API Token, permission **Object Read & Write**, scoped to `evolution-v2-horse-images`. Copy the Access Key ID and Secret Access Key into `engine/.env.local`. They are shown once.
2. In Cloudflare: R2 → `evolution-v2-horse-images` → Settings. Public access must be allowed for the r2.dev subdomain, or the images will not load on the site. Copy the public URL shown there into `R2_PUBLIC_URL`. r2.dev subdomains are per bucket, so this is the value for this bucket and not one copied from another.
3. Name the files in order on disk. `01` is the lead image, and the number you upload under is the order on the page.
4. Upload each file, one at a time, with the content type set to `image/webp`. The key carries no extension, so nothing can infer the type: without the flag the browser is handed a download instead of an image.
5. Open `{R2_PUBLIC_URL}/{slug}/01` in a browser. If it renders, the public access and the content type are both right.
6. Write `image_count` on the horse row. It is the length of the run you uploaded, and it is what the Available gate reads.

The five variables, as they appear in `engine/.env.local`:

```
R2_ACCOUNT_ID="4a90e0c2bf572bab73cb6fbb38d49577"
R2_ACCESS_KEY_ID="<Object Read & Write token>"
R2_SECRET_ACCESS_KEY="<shown once>"
R2_BUCKET_NAME="evolution-v2-horse-images"
R2_PUBLIC_URL="https://<bucket subdomain>.r2.dev"
```

Uploading three images for Lady Ketchikan, with the S3 keys exported into the shell as `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`:

```bash
BUCKET="evolution-v2-horse-images"
ENDPOINT="https://4a90e0c2bf572bab73cb6fbb38d49577.r2.cloudflarestorage.com"

for n in 01 02 03; do
  aws s3api put-object \
    --bucket "$BUCKET" \
    --key "lady-ketchikan/$n" \
    --body "./lady-ketchikan/$n.webp" \
    --content-type image/webp \
    --endpoint-url "$ENDPOINT"
done
```

`wrangler r2 object put` does the same job if you are signed in to wrangler instead:

```bash
wrangler r2 object put "evolution-v2-horse-images/lady-ketchikan/01" \
  --file "./lady-ketchikan/01.webp" --content-type image/webp --remote
```

Setting the count on the horse, after the upload, and publishing the DSL:

```sql
update horses set image_count = 3 where slug = 'lady-ketchikan';

update dsls set status = 'available', published = true
where horse_id = (select id from horses where slug = 'lady-ketchikan');
```

The second statement only succeeds when the run is complete: the constraint trigger refuses `available` unless `published = true`, the split is set, the wholesale rate is above zero, the horse is `registered`, and `image_count >= 3`.

Check the run before writing the count. A folder must be `01..NN` with no gap and no repeat, because that is what `image_count` means. `imageCountFromKeys(slug, keys)` in the storage module does that check over a listing: a stray `03` with no `02` is refused rather than counted, so the row cannot drift from the bucket.

## Soft content

The three PDS horse paragraphs are drafted outside the engine. Open the reusable brief at `/soft-content-guide.md` or `engine/public/soft-content-guide.md`, give it to a drafting chat with the horse record, pedigree snapshot, race summary and trainer details, and ask it to write the three blocks plus a separate `Facts used` list.

Paste only the three plain-text blocks into **Soft content** on `/horses/<id>`. The save gate refuses empty fields, Markdown formatting and the legal compiler's banned terms. Section-length targets produce a warning after saving; they do not block a shorter true paragraph. The three columns are `about_horse`, `racing_outlook_and_pedigree` and `race_expectation`; the trainer bio remains on the trainer record.

## Documents

The engine compiles the PDS and the SA as markdown from the horse, the trainer, and the DSL. The promoter line on every document is Alex Baddeley, Evolution Stables Ltd. The buyer accepts both in the buy flow, including the four declarations named in `PLAN.md`. The webhook stores the markdown and the hashes on the sale. A later edit to the horse does not change a document already sold.

The legal check is the principles note in the repo, cited to the September 2026 Rules of Racing PDF and the Fixed Monthly pro-forma. The Word files are not filled in.

The compiler lives in `engine/src/lib/legal/`. It loads `SA.template.md`, `PDS.template.md`, and the four files under `engine/src/templates/blocks/`, substitutes every `{{token}}` from `tokens.ts`, and returns both Markdown strings with their SHA-256. It writes no prose: every sentence comes from a file under `engine/src/templates/`. A missing required value, an unknown token, a dangling brace, or a banned term stops the compile with the column or token named.

### Click-path: previewing the documents

1. Open `/dsl/<id>` on the engine.
2. Follow **Legal preview**.
3. Set the stake, the buyer name, and the execution date, then press Compile.
4. The page shows both documents and their SHA-256.

The preview writes no sale row, stores no document, and creates no PDF. Step 8 replaces the three inputs with the real account and the sale write.


### Draft vs executed pack PDFs (Option A, 2026-12-01)

Every PDF render must carry `document_status`:

- **`draft`** — cover badge **MOCK — NOT EXECUTED**, footer `{contract} · MOCK — NOT EXECUTED`, title suffix `(MOCK)`. Used by `renderDraftLegalPdf` (legal preview).
- **`executed`** — cover badge **EXECUTED — <date>**, footer `{contract} · EXECUTED <date>`, no `(MOCK)`. Used by checkout execution (`purchase.ts`) and `buildLegalPackage`. The `legal-package` CLI defaults to executed; pass `--document-status=draft` for a proof pack that must stay MOCK.

The renderer refuses a missing or unknown status (`render-legal-pdf.py`), and `tests/pack-banner.test.ts` asserts both modes: draft contains `MOCK — NOT EXECUTED`; executed contains `EXECUTED` plus the contract id and **no** `MOCK`.

**Audit rule — the historical pilot sale is not a bug to "fix".** Sale `ES-DSL-2026-900020` (2026-12-01) stored the MOCK-stamped pack because it was compiled before this mode flag. `sales` is append-only (`00024_ledger.sql` refuses UPDATE, DELETE and TRUNCATE), so that pack must not be rewritten. It is evidence for money → sale → hash, not evidence of the executed banner. Audit the renderer with:

```
pnpm --filter ./engine exec vitest run tests/pack-banner.test.ts
# and inspect evidence/banner/executed.txt (EXECUTED, contract id, no MOCK)
```

The signed PDS markdown still contains the template line `Contract ID: DRAFT — NOT ASSIGNED`. It is kept verbatim because the buyer signed that exact markdown; the cover and footer carry execution status and the assigned contract id. Removing the phrase from the PDS itself is a versioned legal-pack change (new template hash and fresh acceptance), not a renderer edit.

### Changing a legal template

The six prose files are pinned in `engine/src/templates/SHA256SUMS`. An edit is deliberate or it is drift:

1. Edit the prose file under `engine/src/templates/`.
2. Run `pnpm test:legal-templates`. The hash check fails, which is the point.
3. Re-pin the manifest with the six paths in this order:

```
sha256sum engine/src/templates/PDS.template.md engine/src/templates/SA.template.md \
  engine/src/templates/blocks/pds-costs-summary.float.md \
  engine/src/templates/blocks/pds-costs-summary.upfront.md \
  engine/src/templates/blocks/pds-close-style.fourteen-day.md \
  engine/src/templates/blocks/pds-close-style.three-x-remaining.md \
  > engine/src/templates/SHA256SUMS
```

4. Run `pnpm verify`. The static gate, the compiler tests, and the build must pass.

## Emails

The engine sends five, and no others (`engine/src/lib/email.ts`, `EMAIL_KINDS`):

- **Sale written (`buyer_sale_written`)**: sent to the buyer (`sale.email`) by `recordWebhookEvent` (`engine/src/lib/purchase.ts`) when a new `checkout.session.completed` writes the `sales` row and updates `dsls.stake_remaining` (`idempotentReplay === false`). Includes the purchased `stake`, the paid `amount`, and the canonical link to MyStable (`https://www.evolutionstables.nz/mystable`).
- **KYC failed (`buyer_kyc_failed`)**: sent to the buyer (`account.email`) by `recordWebhookEvent` when `identity.verification_session.requires_input` stores `last_error` and flips `accounts.kyc_status` to `'failed'`. A cancelled session resets the account to `unverified` restartable state and sends no failure email.
- **KYC lead needs review (`founder_kyc_failed`)**: sent to the founder (`ENGINE_FOUNDER_EMAIL`) when `identity.verification_session.requires_input` occurs. Includes the account name/email/id, horse, stake, Stripe VerificationSession id, `last_error.code`, `last_error.reason`, a Stripe dashboard reference and the notification timestamp. It never includes identity images, documents or selfies.
- **Sale succeeded (`founder_sale_succeeded`)**: sent to the founder (`ENGINE_FOUNDER_EMAIL`) alongside `buyer_sale_written` on a new `checkout.session.completed` (`idempotentReplay === false`). Includes the buyer's printed name, buyer email, horse legal name, `stake`, `amount`, and `stripeSessionId`.
- **Checkout or webhook failed for a reason that is ours (`founder_our_fault_failure`)**: sent to the founder (`ENGINE_FOUNDER_EMAIL`) with `stage` (`'checkout'` or `'webhook'`) and `reason` when `stripe.createCheckoutSession` throws in `openCheckoutSession` or when `recordWebhookEvent` fails on missing metadata, document compilation failure, missing DSL, or store write failure (after rolling back any inserted `sales` row via `deleteSaleById` so zero `sales` rows remain).

What sends **no** email:
- Card decline (`payment_intent.payment_failed`) and expired/cancelled Checkout (`checkout.session.expired`) write no `sales` row and send zero emails.
- Idempotent webhook replay (`idempotentReplay === true` on an existing `sales.stripe_session_id`) sends zero duplicate emails.
- Buyer-fault validation rejections in `openCheckoutSession` (unaccepted documents, unverified KYC, or invalid stake) send zero founder emails.

Required environment variables in `engine/.env.local` for `createEmailSenderFromEnv()` (`POST /api/purchase/checkout` and `POST /api/stripe/webhook`):

```
ENGINE_EMAIL_API_URL="https://api.resend.com/emails"
ENGINE_EMAIL_API_KEY="re_..."
ENGINE_EMAIL_FROM="Evolution Stables <no-reply@evolutionstables.nz>"
ENGINE_FOUNDER_EMAIL="alex@evolutionstables.nz"
```

The HTTP API sender configured via `ENGINE_EMAIL_API_URL` and `ENGINE_EMAIL_API_KEY` replaces Gmail SMTP (`nodemailer` / `smtp.gmail.com` are forbidden across the repo). `website/` holds none of these variables and never sends emails.

To verify the email module and fences locally:

```bash
bash scripts/assert-email-fences.sh
pnpm --filter engine test
pnpm verify
```

## Buy flow, as the buyer sees it

One surface. The same five screens on a phone and on a desktop. The layout reflows. There is no second mobile flow.

1. Terms. Stake chosen from that DSL's minimum and step.
2. Documents. PDS, then SA, both accepted.
3. Identity. Stripe Identity only if the account is not verified.
4. Pay. The browser goes to Stripe Checkout.
5. Return. MyStable. Pending until the sale row exists. The stake is not called owned before that.

### Engine purchase and webhook endpoints (step 8a)

The engine serves five JSON routes for the purchase flow and Stripe webhook:

- `POST /api/purchase/quote` — calls `computeQuote` (`engine/src/lib/purchase.ts`), which wires `effectiveMinStake(dsl.minStake, dsl.stakeRemaining)` (`engine/src/lib/pricing.ts:120`) so a remainder below `min_stake` can be bought whole without leaving orphan inventory, checks `stake % step === 0` in basis points, reads the DSL's stored/generated retail rate (`monthlyRetailPerPercent`) without recomputing the additive `wholesale × 1.08` uplift, and reads the DSL's `investorSplit` (refusing `null` with no `75` fallback).
- `POST /api/purchase/documents` — calls `compileBuyerDocuments` (`engine/src/lib/purchase.ts`), which validates stake and calls `compileLegalPack` with the verified legal name from `accounts.kyc_verified_name`, returning the PDS and SA Markdown and their SHA-256 hashes.
- `POST /api/purchase/identity` — calls `beginOrConfirmIdentity` (`engine/src/lib/purchase.ts`) before the legal documents exist. Verified accounts with a captured legal name skip Stripe Identity; unverified accounts create a Stripe Identity `VerificationSession` (`type: 'document'`); pending and recoverable-failure accounts retrieve the retained session; cancelled sessions reset to `unverified`. Documents and Checkout remain blocked until the account is verified with a legal name.
- `POST /api/purchase/checkout` — calls `openCheckoutSession` (`engine/src/lib/purchase.ts`), requiring `account.kycStatus === 'verified'`, `dsl.status === 'available'`, and `dsl.published === true`, creating a hosted Stripe Checkout session in `payment` mode, and writing no `sales` row at session creation. It compiles the PDS and SA first and writes them to `public.checkout_sessions`, then calls `reserve_checkout_stake` — one transaction that decrements `dsls.stake_remaining` and inserts the binding row — so the stake is held before the buyer reaches Stripe.
- `POST /api/purchase/expire` — calls `expireCheckoutSessions`, returning every `open` hold past its `expires_at` to its listing. Guarded by `ENGINE_EXPIRE_SECRET` in an `Authorization: Bearer` header, compared in constant time; with no secret configured the route refuses. Called every five minutes by `.github/workflows/expire-checkouts.yml`, and lazily at the top of `openCheckoutSession`.
- `POST /api/stripe/webhook` — reads the raw request body, verifies `Stripe-Signature` with HMAC-SHA256 and a 300-second tolerance (`verifyStripeSignature` in `engine/src/lib/stripe.ts`), and calls `recordWebhookEvent` (`engine/src/lib/purchase.ts`). Idempotent on `sales.stripe_session_id`. On `checkout.session.completed` it reads the `public.checkout_sessions` row named in `metadata.checkout_id` and **never** recompiles: the frozen `pds_markdown`, `sa_markdown`, `pds_hash`, `sa_hash`, stake, amount, and executed date are the ones the buyer was shown at Checkout. An event with no binding row is refused and emails the founder; no sale is written. Before anything is written it reconciles Stripe's own numbers against the bound row: `payment_status` must be `paid`, `amount_total` must equal `amount_nzd × 100`, and `currency` must be `nzd`. A mismatch writes no sale, alerts the founder with both figures, and marks the row `paid_unfulfilled` when money was taken (so a cron never releases stock that has been paid for); a session Stripe has not marked paid is refused and left `open` for expiry. The charged `amount_total` and `currency` are then recorded on `sales.stripe_amount_total` and `sales.stripe_currency`, so the sale says what Stripe did rather than what we expected. It then claims the row (`open` → `completed`, a conditional update, so only one delivery can win), writes the sale, decrements `dsls.stake_remaining`, and flips `dsls.status` to `'fully_allocated'` when `stake_remaining` reaches `0`. Card-decline events (`payment_intent.payment_failed`) write no `sales` row. Later edits or renames via `updateDsl` leave existing `sales` rows untouched.

Required environment variables in `engine/.env.local` for live/test Stripe calls:

```
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
ENGINE_EXPIRE_SECRET="<random, 32+ bytes>"
```

**Where the keys live, and how they rotate.** `engine/.env.example` carries the names with no values and is committed; `engine/.env.local` carries the values and is gitignored by `.env.*`. The Stripe test key is copied from the Stripe CLI profile (`stripe config --list`, profile "evolution stables limited", `test_mode_api_key`) — it is never typed into a tracked file. `scripts/assert-purchase-fences.sh` fails the gate if any tracked file contains a `sk_test_`, `sk_live_`, `rk_test_`, or `rk_live_` literal, so a key pasted into source is caught before it is pushed. `STRIPE_WEBHOOK_SECRET` is not a stored credential: `stripe listen` prints a fresh one on every start, so it is pasted into `.env.local` per session. Production reads the same names from the host's environment; the live keys are created there at cutover, never here.

**Verified 2026-11-07:** the test key from the CLI profile answers `GET https://api.stripe.com/v1/balance` with HTTP 200, `livemode: false`, `currency: nzd`.

### Checkout holds (B6)

A Checkout attempt holds its stake for `CHECKOUT_HOLD_SECONDS` (600, ten minutes; founder ruling 2026-11-07 — Stripe Identity is the slow step and five minutes did not cover a real completion). `reserve_checkout_stake` decrements `dsls.stake_remaining` and inserts the `checkout_sessions` row in one transaction, so a second buyer cannot take the same last percent: the conditional UPDATE matches no row and the reserve raises `23514`.

Three things release a hold, and all three are safe to race:

1. `release_checkout_stake` — Checkout failed before Stripe returned a session. Updates `open` → `released` and returns the stake. A second call returns `0` and credits nothing.
2. `expire_checkout_stakes` — the cron and the lazy call in `openCheckoutSession`. Updates overdue `open` rows to `expired` and returns their stake, capped at `listed_stake`.
3. The webhook — the only path that moves stake forward. A live hold is claimed with a conditional `open` → `completed` and nothing is decremented. A lapsed hold falls to `sell_stake_atomically`, which decrements conditionally and refuses an overdraw; when even that fails, the sale is not written, the row is marked `paid_unfulfilled`, and the founder is emailed.

A listing whose remaining stake is fully held stays `available`; the website hides Buy Now when `stakeRemaining` is `0` (`canRenderBuyNow` in `website/src/lib/engineClient.ts`), and Checkout refuses the stake anyway.

**Operator note.** Ten minutes covers reading, signing, Identity, and card entry. The cost of a longer hold is that an abandoned Checkout ties up stock for up to the TTL plus one cron interval, so about fifteen minutes on a listing with nothing else in flight. That is the intended trade: a buyer who lapses mid-Identity should not be pushed onto the webhook's backstop path.

### Website buy flow, signup trigger, and MyStable (step 8b)

- Migration `00012_accounts_signup.sql` defines `public.handle_auth_user_created()` and the `on_auth_user_created` trigger on `auth.users`; `00036_account_names.sql` replaces it so email signup needs no name and Google names remain display-only. Migration `00044_kyc_identity_name.sql` stores the KYC contract name separately in `accounts.kyc_verified_name`, which is the only legal name used by PDS/SA compilation.
- `website/src/components/BuyFlowModal.tsx` renders the five screens (`Terms` → `Documents` → `Identity` → `Pay` → `Return`) on `/marketplace/[slug]`. It renders only on `available` listings and only when `WEBSITE_BUY_ENABLED=true` in `website/.env.local`; `coming_soon`, `fully_allocated`, and `completed` listings never show a Buy Now control.
- `website/src/lib/mystable.ts` is the sole module in `website/src/` permitted to query `accounts` and `sales` (enforced by `scripts/assert-purchase-fences.sh` and `website/tests/listings.test.ts`). `/mystable` (`force-dynamic`) displays a pending notice when returning from Stripe Checkout (`?session_id=...`) before the webhook writes the matching `sales` row, and displays the stake, amount paid, and frozen `pds_markdown`, `sa_markdown`, `pds_hash`, and `sa_hash` once written.

## Horse images (B7)

Images live in the public R2 bucket under `{horse-slug}/01`, `/02`, … with no file extension. The number **is** the order: `01` is the hero, and the website shows the first eight. Nothing stores an ordering anywhere else.

All four controls are on the DSL detail page (`/dsl/[id]`), which is the horse's page in practice — a horse is created with its DSL, so there is no separate horse screen.

| Control | What it does |
|---|---|
| Upload | Writes `{slug}/{NN}`. Leave the number blank to add the next one; give an existing number to replace that image. |
| Remove | Deletes the object and copies the later ones down, so the folder still runs `01..NN`. A gap is refused by `imageCountFromKeys`. |
| Recount | Reads the bucket and writes `horses.image_count` from what is actually there. |
| (automatic) | Upload and remove both recount. The stored figure is never incremented or decremented by hand. |

`image_count` used to be a typed field on the DSL form. It is gone: the form no longer reads it, so an edit preserves the stored value and only the bucket can change it.

Checkout rechecks the bucket (`createR2HorseImageSource` in `engine/src/lib/purchase.ts`) and refuses when the listing has fewer than `max(MIN_IMAGES_FOR_AVAILABLE, horses.image_count)`. `MIN_IMAGES_FOR_AVAILABLE` stays **3** — the founder ruled on 2026-11-07 that three is the minimum to sell, even though the site will render one.

Private material (KYC, proof of address, legal documents) never comes through this path: `assertPublicImageKey` refuses a reserved prefix, and `uploadPublicImage` refuses a non-image content type.

### Recorded probe, 2026-11-07 — the real bucket

Read-only `ListObjectsV2` against the configured bucket, from `engine/.env.local`:

| Slug | Objects | `horses.image_count` |
|---|---|---|
| `mulan-the-brave` | `01`, `02`, `03` | 3 — agrees |
| `hottathanafantasy` | `01`, `02` | 0 — **drift**, fixed by Recount |

That drift is the reason Recount exists: the operator uploaded outside the app, and nothing else would have noticed.

### Recorded probe, 2026-11-07 — migration 00017 (reservation and backstop)

Applied with `supabase migration up --local`, then run with `psql` against `127.0.0.1:54422` inside one transaction that was rolled back. The fixture was one `auth.users` row (which produced one `accounts` row) and the existing `available` DSL: 5.00% listed, 5.00% remaining. Each state read is its own statement, so it reflects the write.

| # | Question | Answer |
|---|---|---|
| 1 | Does a reserve take the stake and write an `open` hold? | `held 2.50`, `status open`, TTL inside 4:50–5:10; remaining `2.50` |
| 2 | Can a second buyer take the rest? | Yes — `open`, remaining `0.00` |
| 3 | Is a third reserve refused? | `23514`, `no stake available on dsl …` |
| 4 | Does release return the stake exactly once? | First call `1`, second `0`; remaining `2.50` |
| 5 | Does expiry release only overdue holds? | `expired_count 1`; remaining `5.00`; second sweep `0` |
| 6 | Does the backstop decrement and flip the status? | remaining `0.00`, `status fully_allocated`; a further call is refused `23514` |
| 7 | Can `anon` execute the functions? | No — `permission denied for function expire_checkout_stakes` |

Rolled back; the two existing DSLs are unchanged.

### Recorded probe, 2026-11-07 — migration 00016 (checkout binding)

Applied with `supabase migration up --local`, then run with `psql` against `127.0.0.1:54422` inside one transaction that was rolled back. The fixture was one `auth.users` row carrying `full_name` metadata (the `00012` trigger refuses otherwise), which produced one `public.accounts` row, plus the two existing DSLs.

| # | Question | Answer |
|---|---|---|
| 1 | Does a checkout row insert, and does it default to `open`? | `status = open`, `expires_at > now()` — yes |
| 2 | May a sale point at it? | `sales.checkout_session_id` accepted; `bound = t` |
| 3 | Is a duplicate `stripe_session_id` refused? | `23505`, `checkout_sessions_stripe_session_id_key` |
| 4 | Is a sixth status refused? | `23514`, `checkout_sessions_status_check` |
| 5 | Can a bound row be deleted under a sale? | No — `23503`, `sales_checkout_session_id_fkey` |
| 6 | Can `anon` read the table? | No — `permission denied`; no grant, and RLS is on |

Rows left behind: `checkout_sessions` 0, `sales` 0, `accounts` 0, `auth.users` 0.

**Local history drift found while applying this migration.** `00014` and `00015` were absent from `supabase_migrations.schema_migrations`, yet `dsls.owner_id` existed locally: `00015` had been half-applied by hand — the column move and backfill were done, the `assert_dsl_available()` replacement was not. The missing function body was applied from the file, `supabase migration repair --status applied 00015 --local` recorded it, and `00016` then applied cleanly. A fresh database is unaffected; this was local-only state.

### Recorded probe, 2026-10-21 — migration 00012 and sales

Applied with `supabase migration up --local`, then run with `psql` against `127.0.0.1:54422`. Fixture removed in the same session:

```
auth.users insert without full_name          -> ERROR: signup requires full_name in user metadata
auth.users insert with full_name             -> public.accounts row created (Aroha Williams, aroha@example.co.nz, unverified)
sales insert (cs_test_probe_00012, 5%, 1775) -> INSERT 0 1
duplicate stripe_session_id insert           -> ERROR: duplicate key value violates unique constraint "sales_stripe_session_id_key"
authenticated (sub = owner) select accounts  -> 1 row
authenticated (sub = owner) select sales     -> 1 row (5.00, 1775.00, cs_test_probe_00012, pds_hash, sa_hash)
authenticated (sub = other) select accounts  -> 0 rows
authenticated (sub = other) select sales     -> 0 rows
```

After cleanup, `sales`, `accounts`, `dsls`, `horses`, and `auth.users` all returned to 0 rows.

## Read policies, and what the public site can see

Migration `00009_website_read_policies.sql` is the whole of what the public site can read. Before it, every table was deny-by-default and the site could read nothing at all.

### Click-path: applying the policies

1. From the repo root, run `supabase migration up --local`. This applies the pending migrations to the local stack on 544xx and leaves whatever is already loaded alone.
2. Do **not** run `supabase db reset`. It reapplies the whole series from empty and discards local rows.

### The grants are part of the policies

A policy with no matching `GRANT` is inert, and this caught us. Supabase sets default privileges on schema `public` twice — once for `supabase_admin`, once for `postgres` — and the `postgres` set gives `anon` and `authenticated` only `Dxtm`: truncate, references, trigger, maintain. No `r`. Every table in this series was created by `postgres`, so an anon read answered

```
{"code":"42501","message":"permission denied for table dsls",
 "hint":"Grant the required privileges to the current role with: GRANT SELECT ON public.dsls TO anon;"}
```

rather than returning rows — and it did so before the policies landed as well as after. `00009` therefore grants select on the four public tables to `anon` and `authenticated`, and on `accounts` and `sales` to `authenticated` only. `scripts/assert-read-policies.sh` fails the build if any of the six grants disappears.

### Recorded probe, 2026-10-17

Local stack, REST at `127.0.0.1:54421`, as `anon`. The database held one fixture horse, two DSLs of which one was published, one account and one sale. The fixture was removed afterwards; the database is empty again and the six policies remain.

| Request | Observed |
|---|---|
| `dsls?select=id,published` | `[{"id":"00000000-0000-0000-0000-0000000000d1","published":true}]` — the published row only |
| `dsls?select=id&published=is.false` | `[]` |
| `horses?select=id,slug` | `[{"id":"00000000-0000-0000-0000-0000000000c1","slug":"fixture-probe-horse"}]` |
| `accounts?select=id` | `42501 permission denied for table accounts` |
| `sales?select=id` | `42501 permission denied for table sales` |
| `dsls?select=id,status,horses(slug,legal_name)` | the published row, with its horse embedded |

`accounts` and `sales` answer with a permission error rather than `[]`, and that is intended: `anon` holds no grant on either and no visitor path reads them. Their policies are for the signed-in owner, proven the same day by assuming `authenticated` with `sub` set to the fixture account id — the owner read 1 account and 1 sale, a different account id read 0 of each.

### What an operator has to know when listing

`published` is what puts a DSL on the site. An unpublished DSL is absent from the marketplace, absent from the sitemap, and rendered nowhere. And because the site reads `dsls` and joins outward, a horse with no DSL has no public page however complete it is.

### Historical completed records

A registered horse that raced and retired before the DSL catalogue existed may be imported as a completed historical record under migration `00041`. This is not a second publishing route for an active offer: the database function requires a non-empty provenance note and closer, inserts `status = completed`, `published = true` and `closed_at` in one transaction, and writes no commercial terms. The public site renders it as a completed record with no price or buy control.

Recorded 2026-12-08 for `Prudentia (NZ)` and `First Gear (NZ)`:

```bash
cd engine
SUPABASE_URL=<production-url> SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
  pnpm exec tsx scripts/create-historical-completed-listing.ts \
  --operator Owner \
  --horse "Prudentia (NZ)" \
  --horse "First Gear (NZ)"
```

The import refuses a horse that already has any DSL and refuses a direct completed insert without the historical note.

### Profile-only Coming Soon

A registered horse with all three profile narrative sections but no DSL may be published as profile-only Coming Soon under migration `00042`. This is not an offer: the separate `horse_profile_publications` row creates no commercial terms, no DSL and no buy path. The public site reads only published profile rows and renders `COMING SOON`, blurred pricing/return placeholders and `KEEP ME POSTED`.

```bash
cd engine
SUPABASE_URL=<production-url> SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
  pnpm exec tsx scripts/publish-horse-profile-coming-soon.ts \
  --horse "Lady Ketchikan (NZ)" \
  --operator Owner
```

The publish function refuses an unregistered horse, a profile missing one of the three narrative sections, and any horse that already has a DSL. Published 2026-12-08 for Lady Ketchikan; no DSL exists.

## The availability trigger, and the marketplace

`00008_dsl_availability_trigger.sql` is a constraint trigger: a DSL may only sit at `available` when it is complete — published, priced, split assigned, and backed by a registered horse with at least three images. `image_count` and `registered` live on the horse, so it cannot be a CHECK constraint.

**Nothing in this repo had ever executed it.** No test imports a database driver, no test opens a connection, and CI runs the suite with no database service, so every mention of `00008` across `engine/` was prose in a comment. `PLAN.md:333` parks the check "against the local stack before the first listing goes live", and step 6b-ii ships that listing — so it is this step's gate. It is recorded here rather than in `engine/tests/`, which must stay hermetic.

### Recorded probe, 2026-10-17 — the trigger

Local stack, Postgres at `127.0.0.1:54422`. A fixture was seeded first, because a probe against an empty database answers `[]` to every question and proves nothing — the vacuous green that let the missing `GRANT` survive step 6b-i's first draft. The fixture was one horse at `image_count = 2` and `registered = true`, two published DSLs on that horse with different end dates, one unpublished DSL, and a second horse carrying no DSL at all. It was removed afterwards and the database is empty again.

| What was attempted | Observed |
|---|---|
| `update dsls set status = 'available'`, horse at 2 images | **Refused** — `cannot be available: horse … has 2 image(s), three is the minimum` |
| the same update again after `image_count = 3` | **Accepted** — `status = 'available'` |
| `status = 'available'` on the unpublished DSL | **Refused** — `cannot be available: published is false` |
| `status = 'available'` with `investor_split` null | **Refused** — `cannot be available: investor_split is null` |

Both directions are recorded deliberately. A trigger that refuses everything and a trigger that allows everything look identical when only one of them is tested.

### Recorded probe, 2026-10-17 — the marketplace's own query

The same fixture read as `anon`, through the exact select the site issues, so the page's query is proven rather than approximated. Two published DSLs sharing one slug is the state `PLAN.md:297` describes, and it is here on purpose.

| Request | Observed |
|---|---|
| `dsls?select=<the site's select>&published=eq.true` | two rows, both `horses.slug = probe-horse` — the reader returns every published DSL on a horse, not just the first |
| `dsls?select=id`, unfiltered | the two published rows only; the unpublished one is absent |
| `dsls?…&horses.slug=eq.probe-unpublished` | `[]` — a slug with no published DSL resolves to no page |
| `accounts?select=id` | `42501 permission denied for table accounts` |
| `sales?select=id` | `42501 permission denied for table sales` |

The two money figures came back as stored — `108` against a wholesale of `100`, and `130` against `120` — which is the site reading generated columns rather than computing them.

### What an operator has to know when listing

Three images minimum, the horse registered, the split assigned, and `published` true, or the DSL cannot sit at Available.

The trigger fires on `dsls` writes only. Clearing a horse's `registered`, or dropping `image_count` below three, leaves an already-Available DSL standing — the gap parked in `PLAN.md` § Parked, which closes when the horse editor is built.

## Not operated yet

These attach to the same rows later. They are not part of the first sale: a fuller investor profile, reservations, a race-by-race table, a payout engine, and automated monthly charges. Payment default, prize freeze, and forfeiture are printed procedures. A system that runs them is not part of this outcome.

## Email sender — Resend (set up 2026-11-07)

The engine sends the five transactional emails through Resend's HTTP API. No
SDK: `engine/src/lib/email.ts` posts `{ from, to, subject, text, kind }` to
`ENGINE_EMAIL_API_URL`. Resend ignores the extra `kind` field, so the payload
needs no adapter.

**Domain.** `evolutionstables.nz` is verified in Resend. DNS is hosted at
Metaname (not Route 53 — Resend's provider detection is stale). Three records
live on the `send` subdomain and on `resend._domainkey`:

- `resend._domainkey` TXT — the DKIM public key
- `send` MX 10 — `feedback-smtp.ap-northeast-1.amazonses.com.`
- `send` TXT — `v=spf1 include:amazonses.com ~all`

The apex SPF (`include:_spf.google.com`) and the apex MX records are Google
Workspace. Do not change them.

**Metaname's DNS form rejects underscores in new record names**, so the DKIM
record cannot be added through the UI. Use `create_dns_record` on
`https://metaname.net/api/1.1` (JSON-RPC; params are
`account_reference, api_key, domain_name, {name,type,aux,ttl,data}`). An MX
target needs a trailing dot, or Metaname appends the zone name.

**Required env** (in `engine/.env.local`, gitignored):

```
ENGINE_EMAIL_API_URL=https://api.resend.com/emails
ENGINE_EMAIL_API_KEY=...
ENGINE_EMAIL_FROM="Evolution Stables <stable@evolutionstables.nz>"
ENGINE_FOUNDER_EMAIL=alex@evolutionstables.nz
```

**Verified 2026-11-07:** a real send returned HTTP 200 with a message id.

## Recovery and launch assurance

The Owner is the recovery operator. Keep all connection strings and keys in the
gitignored `engine/.env.local` or protected process environment; never paste them
into this guide, command output or sprint evidence.

### Retrieve the archived Investor Pack

The immutable legal archive is the private R2 bucket named by
`ARCHIVE_R2_BUCKET_NAME`. Retrieve an executed pack through its six-field manifest:

```bash
cd engine
pnpm exec tsx scripts/recovery/fetch-archive-pack.ts \
  --contract-id ES-DSL-2026-900022 \
  --output /protected/path/ES-DSL-2026-900022.pdf
sha256sum /protected/path/ES-DSL-2026-900022.pdf
```

Require the output to match the hash recorded in the manifest and sale row. Do not
render a replacement PDF during recovery.

### Verify the offsite database backup

```bash
cd engine
pnpm exec tsx scripts/recovery/fetch-offsite-backup.ts \
  --evidence-dir /protected/evidence
```

Require the fetched dump to be 1,115,691 bytes with SHA-256
`aa3d8ddffdaad4ba5fcaab199bb545b1f6b3adc7926373a5e1c6bfaf85278a8f`, then compare
it byte-for-byte with the protected source dump.

### Restore into a disposable target

The target must be a separate Supabase project or preview branch. Never restore
over either active project. With `RECOVERY_TARGET_REF` and
`RECOVERY_TARGET_DB_URL` set in `engine/.env.local`, run:

```bash
cd engine
pnpm exec tsx scripts/recovery/restore-backup.ts \
  --dump /protected/evidence/slice-b-offsite.dump \
  --evidence-log /protected/evidence/slice-c-restore.log
```

The script validates the target ref and runs four stages without `--clean`:
`public` pre-data, `auth.users` data, `public` data, then `public` post-data.
The target must be reset and empty before this command. Do not rerun it over an
already restored target.

### Verify the restored sale and term freeze

```bash
cd engine
pnpm exec tsx scripts/recovery/check-term-freeze.ts \
  --evidence-dir /protected/evidence
```

Require `UPDATE`, `DELETE` and `TRUNCATE` against `public.sales` to be refused,
the non-identity DSL offer edit to succeed, and the sale snapshot before/after the
edit to remain identical.

### Verify MyStable

Point the local website at the restored target with
`WEBSITE_SUPABASE_URL` and the target project's anon key, with
`WEBSITE_BUY_ENABLED=false`. Start it on port 3002, sign in as the protected test
owner, open `/mystable`, and download the executed pack. Compare the downloaded
bytes with the archived pack, restored database bytes, displayed hash and response
header. Require all hashes to equal `b85360b0ea455abb7e429bb547a3c525ef17a29544ada29f7ebf706da63304bc`.

```bash
cd engine
pnpm exec tsx scripts/recovery/verify-recovered-sale.ts \
  --archive /protected/evidence/slice-a-executed-pack.pdf \
  --mystable /protected/evidence/slice-c-mystable-pack.pdf \
  --evidence /protected/evidence/slice-c-recovery-verify.json
```

A synthetic sale address uses the Owner-controlled receipt inbox substitution.
Record the intended sale address and actual test recipient; never claim delivery to
a non-deliverable `example.com` address.

### Failure handling and cleanup

- A hash mismatch, wrong target ref or successful sale mutation is a hard stop.
- If `pg_restore` fails, reset only the disposable target and follow the staged
  order above; never use `--clean` against the Supabase project.
- Keep the target and evidence until the independent audit accepts the recovery.
- After audit, remove temporary local downloads and pause or destroy the disposable
  target. Retain the protected backup, archive manifest and recovery evidence.
