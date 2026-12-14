import type { Metadata } from 'next'
import Link from 'next/link'

import { PageContainer, PageIntro, PageShell } from '../../components/PagePrimitives'
import { LegalMarkdown } from '../../components/purchase/legalMarkdown'
import { resolveAccountFirstName } from '../../lib/accountDisplayName'
import { authOverlayPath } from '../../lib/authOverlay'
import { readMyStable, type SaleRecord } from '../../lib/mystable'
import { formatMoney, formatStake } from '../../lib/purchasePreview'
import { createSupabaseServerClient } from '../../utils/supabase/server'

/**
 * Screen 5 — Return / MyStable (`/mystable`). PLAN.md step 8 (`PLAN.md:238`, `:316`).
 *
 * Server-rendered (`force-dynamic`) under the signed-in investor's session.
 * Reads `accounts` and `sales` through `website/src/lib/mystable.ts`.
 *
 * If returning from Stripe Checkout (`?session_id=...`) before the webhook has
 * written the matching `sales` row, renders the pending state and never claims
 * the stake is owned (`PLAN.md:222`, `:238`). Once the `sales` row exists,
 * renders the stake, the amount paid, and both frozen documents (`pds_markdown`,
 * `sa_markdown`) with their SHA-256 hashes (`pds_hash`, `sa_hash`).
 */

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'MyStable — Evolution Stables',
  robots: { index: false },
}

function formatNzMonthYear(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-NZ', {
    month: 'short',
    year: 'numeric',
    timeZone: 'Pacific/Auckland',
  }).format(date)
}

function FrozenSaleCard({ sale }: { sale: SaleRecord }) {
  return (
    <article className="mt-12 rounded-lg border border-border bg-surface p-8 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="label-eyebrow text-gold">Recorded Leasehold Sale</p>
          <h2 className="mt-2 text-card-heading font-medium text-heading">{sale.printedName}</h2>
        </div>
        <span className="label-spec break-all text-muted-foreground">Session {sale.stripeSessionId}</span>
      </div>

      <dl className="mt-6 grid gap-8 sm:grid-cols-3">
        <div>
          <dt className="label-eyebrow text-muted-foreground">Contract ID</dt>
          <dd className="mt-2 font-mono text-body-small break-all text-heading">
            {sale.contractId}
          </dd>
        </div>
        <div>
          <dt className="label-eyebrow text-muted-foreground">Stake</dt>
          <dd className="mt-2 text-card-heading font-medium tabular-nums text-heading">
            {formatStake(sale.stake)}
          </dd>
        </div>
        <div>
          <dt className="label-eyebrow text-muted-foreground">Initial amount paid (NZD)</dt>
          <dd className="mt-2 text-card-heading font-medium tabular-nums text-heading">
            {formatMoney(sale.amount)}
          </dd>
        </div>
        <div>
          <dt className="label-eyebrow text-muted-foreground">Recorded at</dt>
          <dd className="mt-2 font-mono text-body-small text-ink">{sale.createdAt}</dd>
        </div>
        {sale.subscription ? (
          <div>
            <dt className="label-eyebrow text-muted-foreground">Monthly billing</dt>
            <dd className="mt-2 text-body-small font-medium tabular-nums text-heading">
              {formatMoney(sale.subscription.monthlyAmountNzd)}/month · {sale.subscription.status}
            </dd>
            <dd className="mt-1 text-micro font-light text-muted-foreground">
              Billed 1st of each month from {formatNzMonthYear(sale.subscription.billingStartsAt)}
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-md border border-border bg-raised p-5">
        <div className="min-w-0">
          <p className="label-eyebrow text-muted-foreground">Executed Investor Pack (PDF)</p>
          <p className="mt-1 font-mono text-micro break-all text-heading">
            SHA-256: {sale.executedPackPdfHash}
          </p>
        </div>
        <Link
          href={`/api/mystable/pack?session_id=${encodeURIComponent(sale.stripeSessionId)}`}
          className="label-action inline-flex min-h-11 items-center justify-center rounded-pill bg-heading px-6 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
        >
          Download Investor Pack
        </Link>
      </div>

      <div className="mt-6 rounded-md border border-border bg-surface p-5">
        <p className="label-eyebrow text-muted-foreground">Delivery follow-ups</p>
        {sale.followups.length === 0 ? (
          <p className="mt-2 text-body-small text-muted-foreground">No follow-up rows recorded yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-body-small text-ink">
            {sale.followups.map((followup) => (
              <li key={followup.kind} className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-medium text-heading">{followup.kind}</span>
                <span className="text-micro text-muted-foreground">{followup.status}</span>
                {followup.resendMessageId ? (
                  <span className="font-mono text-micro text-muted-foreground">
                    resend {followup.resendMessageId}
                  </span>
                ) : null}
                {followup.operator ? (
                  <span className="text-micro text-muted-foreground">
                    operator {followup.operator}
                  </span>
                ) : null}
                {followup.evidencePath ? (
                  <span className="font-mono text-micro break-all text-muted-foreground">
                    evidence {followup.evidencePath}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="legal-doc rounded-md border border-legal-border bg-legal-surface p-6 text-legal-ink">
          <div className="border-b border-legal-border pb-3">
            <p className="label-eyebrow text-legal-ink">Product Disclosure Statement (Frozen)</p>
            <p className="mt-1 font-mono text-micro break-all text-legal-ink">
              SHA-256: {sale.pdsHash}
            </p>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label="Product Disclosure Statement frozen document"
            className="mt-4 max-h-96 overflow-y-auto pr-2 text-legal-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            <LegalMarkdown markdown={sale.pdsMarkdown} />
          </div>
        </div>

        <div className="legal-doc rounded-md border border-legal-border bg-legal-surface p-6 text-legal-ink">
          <div className="border-b border-legal-border pb-3">
            <p className="label-eyebrow text-legal-ink">Syndicate Agreement (Frozen)</p>
            <p className="mt-1 font-mono text-micro break-all text-legal-ink">
              SHA-256: {sale.saHash}
            </p>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label="Syndicate Agreement frozen document"
            className="mt-4 max-h-96 overflow-y-auto pr-2 text-legal-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            <LegalMarkdown markdown={sale.saMarkdown} />
          </div>
        </div>
      </div>
    </article>
  )
}

export default async function MyStablePage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const params = await searchParams
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Slice D: the signed-in Supabase session is the only identity source.
  const view = user
    ? await readMyStable({ client: supabase, checkoutSessionId: params.session_id ?? null })
    : await readMyStable({ checkoutSessionId: params.session_id ?? null })
  const accountDisplayName = view.account ? resolveAccountFirstName(view.account) : null

  return (
    <PageShell>
      <PageIntro
        title="MyStable"
        actions={
          <>
            <Link href="/marketplace" className="label-action text-muted-foreground hover:text-heading">
              Marketplace
            </Link>
            {!view.account ? (
              <Link
                href={authOverlayPath('/mystable', 'signin')}
                className="label-action min-h-11 inline-flex items-center rounded-pill border border-border bg-surface px-5 py-2 text-heading"
              >
                Sign in
              </Link>
            ) : (
              <span className="label-eyebrow text-muted-foreground">
                Welcome, {accountDisplayName ?? 'Investor'}
              </span>
            )}
          </>
        }
      />

      <PageContainer className="pb-32">
        {view.pendingNotice ? (
          <div
            role="status"
            className="mt-10 rounded-lg border border-gold bg-raised p-6 text-heading"
          >
            <p className="label-eyebrow text-gold">Checkout Return — Pending Confirmation</p>
            <p className="mt-3 text-body text-heading">{view.pendingNotice}</p>
            <p className="mt-2 break-all font-mono text-micro text-muted-foreground">
              Stripe Session: {view.pendingSessionId}
            </p>
          </div>
        ) : null}

        {view.account?.kycStatus === 'failed' ? (
          <div
            role="status"
            className="mt-10 rounded-lg border border-gold/40 bg-raised p-6 text-heading"
          >
            <p className="label-eyebrow text-gold">Identity verification</p>
            <h2 className="mt-2 text-card-heading font-light leading-heading text-heading">
              Your identity check needs attention
            </h2>
            <p className="mt-3 text-body-small font-light leading-body text-ink">
              {view.account.kycFailureNotifiedAt !== null
                ? 'Evolution Stables has been notified and will follow up. No new ownership is shown until identity and payment records are complete.'
                : 'No new ownership is shown until identity and payment records are complete. Contact support if you need help continuing.'}
            </p>
            <a
              href="mailto:info@evolutionstables.nz?subject=Identity%20check%20help"
              className="mt-4 inline-flex min-h-11 items-center text-body-small font-medium text-heading underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              Have Evolution Stables get in touch
            </a>
          </div>
        ) : null}

        {view.sales.length === 0 && !view.pendingNotice ? (
          <div className="mt-12 rounded-lg border border-border bg-surface p-8">
            <p className="text-body text-ink">
              No recorded syndicate stakes yet. Visit the{' '}
              <Link href="/marketplace" className="text-gold underline">
                Marketplace
              </Link>{' '}
              to view offerings.
            </p>
          </div>
        ) : null}

        {view.sales.map((sale) => (
          <FrozenSaleCard key={sale.id} sale={sale} />
        ))}
      </PageContainer>
    </PageShell>
  )
}
