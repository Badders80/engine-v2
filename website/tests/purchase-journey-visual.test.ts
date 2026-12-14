import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import {
  purchaseShellCopy,
  step1Copy,
  step2Copy,
  step3Copy,
  step4Copy,
  step5Copy,
} from '../src/content/purchase'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(resolve(APP_ROOT, path), 'utf8')
const count = (source: string, needle: string) => source.split(needle).length - 1

const journey = read('src/components/purchase/PurchaseJourney.tsx')
const page = read('src/app/marketplace/[slug]/invest/page.tsx')
const preview = read('src/lib/purchasePreview.ts')

describe('purchase journey 09A foundation contract', () => {
  it('uses the dedicated route and one five-stage single-column tree', () => {
    expect(page).toContain("export const dynamic = 'force-dynamic'")
    expect(page).toContain('<PurchaseJourney')
    expect(preview).toContain("PURCHASE_STAGES = ['terms', 'kyc', 'accept', 'pay', 'confirm']")

    const retiredToggle = ['DevViewport', 'Toggle'].join('')
    expect(journey).not.toContain(retiredToggle)
    expect(journey).not.toContain("viewport === 'desktop'")
    expect(count(journey, '<Shell className=')).toBe(1)
    expect(journey).toContain('PURCHASE_STAGE_LABELS = purchaseShellCopy.stages')
    expect(purchaseShellCopy.stages).toEqual([
      'Investment terms',
      'Identity verification',
      'Terms & Conditions',
      'Payment',
      'Confirmation',
    ])
    expect(journey).toContain('<StageProgress stage={stage} finalState={finalState} />')
  })

  it('enters Step 2 through view=kyc without rewriting a modal horse URL', () => {
    expect(journey).toContain('function verifyReturnPath(): string')
    expect(journey).toContain("params.set('view', 'kyc')")
    expect(journey).toContain("setView('kyc')")
    expect(journey).toContain("stage !== 'accept' && stage !== 'pay'")
    // The desktop modal keeps the horse route; only the mobile route is an
    // `/invest` path, so the modal URL is never overwritten with `/invest`.
    expect(journey).toContain("params.set('buy', '1')")
    expect(journey).toContain('${window.location.pathname}?${params.toString()}')
    const retiredVerifyView = ['view', 'verify'].join('=')
    expect(journey).not.toContain(retiredVerifyView)
  })

  it('uses view=kyc for identity return and consolidates every active stage', () => {
    expect(journey).toContain("purchaseStatePath('kyc'")
    expect(journey).toContain("case 'terms':")
    expect(journey).toContain("case 'accept':")
    expect(journey).toContain("case 'kyc':")
    expect(journey).toContain("case 'pay':")
    expect(journey).toContain("case 'confirming':")
    expect(journey).toContain("stage === 'confirm'")
    for (const state of [
      'accept',
      'kyc',
      'kyc-pending',
      'kyc-verified',
      'kyc-failed',
      'pay',
      'payment-declined',
      'payment-cancelled',
      'confirming',
      'complete',
      'exception',
    ]) {
      expect(journey).toContain(`value="${state}"`)
    }
    expect(journey).not.toContain('value="pending"')
  })

  it('retains the reusable foundation surfaces for later step slices', () => {
    for (const component of [
      'Step1Terms',
      'Step2Kyc',
      'Step3Documents',
      'Step4Checkout',
      'Step5Confirm',
      'StageProgress',
      'SheetHeader',
      'SheetFooter',
    ]) {
      expect(journey).toContain(component)
    }
    expect(journey).not.toContain('NameConfirmation')
    expect(journey).toContain("stage === 'kyc' ? (")
    expect(journey).toContain('horseName: serverQuote.horseLegalName')
    expect(journey).toContain('slug: preview.horse.slug')
  })

  it('renders Steps 1-5 in one single 512px column', () => {
    expect(journey).not.toContain('lg:grid-cols-[minmax(0,1fr)_340px]')
    expect(journey).not.toContain('lg:hidden')
    expect(journey).not.toContain('fixed inset-x-0 bottom-0')
    expect(journey).toContain('max-w-[512px]')
    // The footer is pinned by the sheet, not by a sticky offset inside a
    // scrolling page.
    expect(journey).not.toContain('sticky bottom-0')
    expect(journey).toContain('flex min-h-0 flex-1 flex-col')
    expect(journey).toContain('overflow-y-auto')
    expect(journey).toContain('data-purchase-stage-stack')
    expect(journey).toContain('duration-step')
  })

  it('keeps the progress track compact with every stage label accessible', () => {
    expect(journey).toContain('PURCHASE_STAGE_LABELS')
    expect(journey).toContain('sr-only')
    expect(journey).not.toContain('flex-wrap items-center gap-x-6 gap-y-3')
    // Current/completed segments fill emerald and the next segment cues in gold.
    expect(journey).toContain("const finalStage = stage === 'confirm'")
    expect(journey).toContain("const finalComplete = finalStage && finalState === 'complete'")
    expect(journey).toContain('const complete = finalComplete || index < activeIndex')
    expect(journey).toContain(
      'const filled = finalComplete || (finalStage ? index < activeIndex : index <= activeIndex)',
    )
    expect(journey).toContain(
      'const nextUp = finalStage ? !finalComplete && index === activeIndex : index === activeIndex + 1',
    )
    expect(journey).toContain("'bg-status-active'")
    expect(journey).toContain("'bg-gold'")
    expect(journey).toContain('h-0.5 rounded-pill')
    expect(purchaseShellCopy.stages.at(-1)).toBe('Confirmation')
  })

  it('extracts the pure Step 1 terms view', () => {
    const step1 = read('src/components/purchase/Step1Terms.tsx')
    expect(journey).toContain("import { Step1Terms } from './Step1Terms'")
    expect(journey).not.toContain('function TermsStep')
    expect(step1).toContain('export function Step1Terms')
    expect(step1).toContain('aria-labelledby="investment-terms-heading"')
    expect(step1).toContain('step1Copy.decreaseStakeAria')
    expect(step1).toContain('step1Copy.increaseStakeAria')
    expect(step1Copy.initialPaymentLabel).toBe('Initial payment of 5 months upfront')
    expect(step1Copy.monthlyThereafterLabel).toBe('Monthly thereafter')
    expect(step1Copy.leaseExpiryLabel).toBe('Lease expiry')
    expect(step1Copy.investorReturnLabel).toBe('Investor return')
    expect(step1Copy.governanceHeading).toBe('Syndicate Governance · How it works')
    expect(step1Copy.governanceAuthority).toBe('Evolution Stables is an NZTR-authorised syndicator.')
    // The two-up card grid replaces the page-scale display number.
    expect(step1).toContain('sm:grid-cols-2')
    expect(step1).toContain('step1Copy.monthlyFeeLabel')
    expect(step1).toContain('step1Copy.stakeLabel')
    expect(step1).toContain('step1Copy.perMonthForStake(formattedStake)')
    expect(step1Copy.minimumStake('1.00%')).toBe('Min 1.00%')
    expect(step1).toContain('step1Copy.minimumStake(')
    expect(step1).not.toContain('Quick stake choices')
  })

  it('syncs the selected stake and step into the URL on both entry paths', () => {
    expect(journey).toContain("params.set('stake'")
    expect(journey).toContain("params.set('view'")
    expect(journey).toContain("params.set('buy'")
    expect(journey).toContain('window.history.replaceState')
    expect(journey).toContain('presentation === \'modal\'')
  })

  it('drops the persistent summary banner from every step', () => {
    // DESIGN.md: Steps 2–5 never repeat a horse/pricing card above the step.
    expect(journey).not.toContain('PurchaseSummary')
    expect(journey).not.toContain("stage !== 'terms'")
    expect(journey).not.toContain('<aside')
  })

  it('preserves design-system mechanics and removes theme bypasses', () => {
    expect(journey).toContain('bg-gold')
    expect(journey).toContain('min-h-11')
    expect(journey).toContain('focus-visible:outline-2')
    expect(journey).toContain('focus-visible:outline-offset-4')
    expect(journey).toContain('focus-visible:outline-edge')
    expect(journey).not.toContain('font-sans')
    expect(journey).not.toContain('font-serif')
    expect(journey).not.toContain('overflow-x-auto')
    expect(journey).not.toContain('rounded-[')
    expect(journey).not.toContain('shadow-[')
    expect(journey).not.toContain('z-[')
    expect(journey).not.toMatch(/rgba?\(/)
  })
})

describe('Sprint 11 Slice 1 — pinned sheet and Step 1 composition', () => {
  const journey = read('src/components/purchase/PurchaseJourney.tsx')
  const modal = read('src/components/purchase/PurchaseModalTrigger.tsx')
  const step1 = read('src/components/purchase/Step1Terms.tsx')

  it('never outer-scrolls: the shell pins a header, one scrolling pane and a footer', () => {
    expect(modal).toContain('flex h-[94dvh] w-full flex-col overflow-hidden')
    expect(modal).toContain('sm:h-[calc(100dvh-3rem)]')
    expect(modal).not.toContain('overflow-y-auto')
    expect(journey).toContain('data-purchase-pane=""')
    expect(journey).toContain('data-purchase-footer=""')
    expect(journey).toContain('flex min-h-0 flex-1 flex-col')
    expect(journey).toContain('overflow-y-auto')
    expect(journey).toContain('backdrop-blur-2xl')
    expect(journey).toContain('maskImage:')
    expect(journey).not.toContain('border-b border-border bg-surface')
    expect(journey).not.toContain('border-t border-border bg-surface')
  })

  it('carries one compact header: utility row, horse title, eyebrow and track', () => {
    expect(journey).toContain('function SheetHeader')
    expect(journey).toContain('purchaseShellCopy.stepProgress(')
    expect(journey).toContain('text-2xl font-light leading-heading text-heading')
    expect(journey).not.toContain('text-section-heading')
    expect(journey).not.toContain('type-accent')
    expect(journey).not.toContain('Back to legal documents')
    expect(journey).toContain('function goBack()')
  })

  it('locks the footer action and caption slots across every step', () => {
    expect(journey).toContain('data-purchase-footer-action=""')
    expect(journey).toContain('data-purchase-footer-caption=""')
    expect(journey).toContain('h-12 min-h-12')
    expect(journey).toContain('min-h-8')
  })

  it('gives the sheet exactly one back control and one close control', () => {
    expect(journey).toContain("setView('terms')")
    expect(journey).toContain("setView('accept')")
    expect(journey).toContain("setView('kyc')")
    expect(journey).toContain('aria-label={purchaseShellCopy.close}')
    expect(journey).toContain('onRequestClose?.()')
  })

  it('gives Step 1 the two-up card grid, the four-row figure list and the governance card', () => {
    expect(step1).toContain('sm:grid-cols-2')
    expect(step1).toContain('bg-raised')
    expect(step1).toContain('MoneyFigure')
    expect(step1).toContain('FigureRow')
    expect(step1Copy.investorReturnValue('75%')).toBe('75% Gross Stakes')
    expect(step1Copy.investorReturnDescription).toBe(
      'Proportionate to investment & based on NZTR results',
    )
    expect(step1).toContain('step1Copy.investorReturnValue(')
    expect(step1).toContain('step1Copy.monthlyFeeLabel')
    expect(step1).toContain('step1Copy.stakeLabel')
    expect(step1).toContain('label={step1Copy.investorReturnLabel}')
    expect(step1).toContain('label={step1Copy.initialPaymentLabel}')
    expect(step1).toContain('label={step1Copy.monthlyThereafterLabel}')
    expect(step1).toContain('label={step1Copy.leaseExpiryLabel}')
    expect(step1).toContain('step1Copy.finishesIn(remainingLeaseMonths)')
    expect(step1).toContain('step1Copy.editStakeAria')
    expect(step1).not.toContain('text-status-active')
    expect(step1).toContain('step1Copy.governanceHeading')
  })

  it('shows only the FAQ link in the Step 3 footer and keeps legal pack acceptance on Step 4', () => {
    expect(journey).not.toContain('step3Copy.bothAccepted(packVersion)')
    expect(journey).not.toContain('step3Copy.legalPack(packVersion)')
    expect(journey).toContain('href="/marketplace#ownership-faq"')
    expect(journey).toContain('step3Copy.faqAction')
    expect(journey).toContain('step4Copy.legalAccepted(packVersion)')
    expect(journey).not.toContain('Your acceptance is recorded before payment.')
  })

  it('keeps the footer on every step and points Step 1 fine print at the documents', () => {
    expect(journey).toContain('footerSlot={footerSlot}')
    expect(step1Copy.reviewAfterIdentity).toContain('Product Disclosure Statement')
    expect(step1Copy.reviewAfterIdentity).toContain('Syndicate Agreement')
    expect(journey).toContain('label: signedIn ? step1Copy.signedInAction : step1Copy.signedOutAction')
  })
})

describe('purchase journey 09D — Step 3 documents contract', () => {
  const step3Docs = read('src/components/purchase/Step3Documents.tsx')
  const journey = read('src/components/purchase/PurchaseJourney.tsx')

  it('extracts the Step 3 documents view with conditional disclosure panels', () => {
    expect(journey).toContain("import { Step3Documents } from './Step3Documents'")
    expect(journey).not.toContain('function VerifyStep')
    expect(step3Docs).toContain('export function Step3Documents')
    expect(step3Copy.productDisclosureStatement).toBe('Product Disclosure Statement')
    expect(step3Copy.syndicateAgreement).toBe('Syndicate Agreement')
    expect(step3Docs).toContain('step3Copy.productDisclosureStatement')
    expect(step3Docs).toContain('step3Copy.syndicateAgreement')
    expect(step3Docs).toContain('legal-doc')
    expect(step3Docs).toContain("openDocument === 'pds' ?")
    expect(step3Docs).toContain("openDocument === 'sa' ?")
    expect(step3Docs).not.toContain('grid-rows-[0fr]')
  })

  it('keeps the SA locked until the PDS is read and accepted', () => {
    expect(step3Docs).toContain('saLocked')
    expect(step3Docs).toContain('disabled={saLocked}')
    expect(step3Docs).toContain("disabled={openDocument === 'pds' ? !pdsRead : !saRead}")
  })

  it('renders the compiled declarations individually inside the SA', () => {
    expect(journey).toContain('documents?.declarations')
    expect(step3Docs).toContain('step3Copy.declarationsHeading')
    expect(step3Docs).toContain('declarations.map')
    expect(step3Docs).toContain('onToggleDeclaration(declaration)')
    expect(step3Docs).not.toContain('Select all')
    expect(step3Docs).not.toContain('onSelectAllDeclarations')
    expect(journey).not.toContain('selectAllDeclarations')
  })

  it('signs name-bound from the KYC-verified legal name', () => {
    expect(journey).not.toContain('Type your full legal name to sign')
    expect(journey).toContain('const confirmedFullName = previewMode')
    expect(journey).toContain(": account?.kycVerifiedName ?? ''")
    expect(journey).toContain('typedSignature: confirmedFullName')
    expect(step3Docs).not.toContain('Legal name from identity')
  })

  it('returns the desktop buyer to the horse route after the name confirmation', () => {
    expect(journey).toContain('function verifyReturnPath(): string')
    expect(journey).toContain("params.set('buy', '1')")
    expect(journey).toContain('/marketplace/${preview.horse.slug}?${params.toString()}')
  })

  it('keeps the acceptance CTA disabled until the pack is accepted', () => {
    expect(journey).toContain('label: legalComplete ? step3Copy.continueToPayment : step3Copy.acceptAndContinue')
    expect(journey).toContain('disabled: !legalComplete')
  })
})

describe('purchase journey 09E — Step 2 identity gate', () => {
  const step3 = read('src/components/purchase/Step2Kyc.tsx')
  const journey = read('src/components/purchase/PurchaseJourney.tsx')

  it('re-runs Identity for legacy verified accounts without a legal name', () => {
    expect(journey).toContain('label: purchaseShellCopy.rerunIdentity')
    expect(journey).toContain('onClick: startIdentity')
    expect(step2Copy.missingName).toContain('Stripe verified your identity but did not return a legal name')
    expect(step3).toContain('step2Copy.missingName')
  })

  it('extracts the Step 2 identity gate with its four states', () => {
    expect(journey).toContain("import { Step2Kyc } from './Step2Kyc'")
    expect(journey).not.toContain('function IdentityGate')
    expect(step3).toContain('export function Step2Kyc')
    expect(step2Copy.handoffAction).toBe('Open Stripe Identity')
    expect(step3).toContain('step2Copy.handoffAction')
    expect(step3).not.toContain('StatusBadge')
    // One action per state, and it lives in the journey's sticky footer.
    expect(journey).toContain('label: step2Copy.startAction')
    expect(journey).toContain('label: step2Copy.checkStatusAction')
  })

  it('starts Stripe Identity only from the landing CTA', () => {
    expect(journey).toContain("fetch('/api/purchase/identity'")
    // The identity start is a handoff, not a navigation. Only the checkout
    // (Step 4) may still redirect the browser to Stripe.
    expect(journey).not.toContain('window.location.assign(data.outcome.verificationUrl)')
  })

  it('confirms a returning KYC legal name before documents unlock', () => {
    expect(step2Copy.verifiedConfirmation('ALEXANDER BADDELEY')).toContain('I confirm I am ALEXANDER BADDELEY')
    expect(step3).toContain('step2Copy.verifiedConfirmationPrefix')
    expect(step3).toContain('step2Copy.verifiedConfirmationSuffix')
    expect(step3).toContain('identityConfirmed')
    expect(journey).toContain('const [identityConfirmed, setIdentityConfirmed]')
    expect(journey).toContain('label: step2Copy.continueAction(confirmedFullName)')
    expect(journey).toContain('disabled: !identityConfirmed')
  })

  it('keeps the provider failure honest and returns the buyer to the marketplace', () => {
    expect(step3).not.toContain('An operator resolves this manually')
    expect(step2Copy.failureBody).toContain('Someone from Evolution Stables will be in touch shortly')
    expect(journey).toContain('label: purchaseShellCopy.returnToMarketplace')
    expect(journey).toContain("href: '/marketplace'")
    expect(journey).toContain('horseLegalName: preview.horse.legalName')
    expect(journey).toContain('stake: quote.stake')
  })

  it('returns the identity to view=kyc with the stake and the modal context', () => {
    expect(journey).toContain("purchaseStatePath('kyc'")
    const retiredVerifyView = ['view', 'verify'].join('=')
    expect(journey).not.toContain(retiredVerifyView)
  })

  it('hydrates the signed acceptance on the documents and pay steps', () => {
    expect(journey).toContain("stage !== 'accept' && stage !== 'pay'")
    expect(journey).toContain('window.localStorage.setItem(key')
    expect(journey).toContain('ACCEPTANCE_TTL_MS')
    expect(journey).toContain('parsed.accountId !== matching.accountId')
    expect(journey).toContain('allDeclarationsMatched')
    expect(journey).toContain('label: step2Copy.continueAction(confirmedFullName)')
    expect(journey).toContain("onClick: () => setView('accept')")
    // The step's own Back row is gone; the sheet header owns the way back.
    expect(journey).toContain('function goBack()')
  })
})

describe('purchase journey 09F — Step 4 checkout gate', () => {
  const step4 = read('src/components/purchase/Step4Checkout.tsx')
  const journey = read('src/components/purchase/PurchaseJourney.tsx')
  const checkoutRoute = read('src/app/api/purchase/checkout/route.ts')
  const timing = read('src/lib/beatTiming.ts')

  it('extracts the Step 4 checkout gate and Stripe provider trust block', () => {
    const ui = read('src/components/purchase/purchaseUi.tsx')
    expect(journey).toContain("import { Step4Checkout } from './Step4Checkout'")
    expect(journey).not.toContain('function PayStep')
    expect(step4).toContain('export function Step4Checkout')
    expect(step4Copy.providerHeading).toBe('Powered by')
    expect(step4).toContain('step4Copy.providerHeading')
    expect(step4).toContain('<StripeAttribution')
    expect(ui).toContain('/brand/providers/stripe-wordmark-blurple.svg')
    expect(step4).not.toContain('Secure Checkout by Stripe')
    expect(step4).not.toContain('256-bit')
  })

  it('puts Pay and recovery actions in the pinned footer', () => {
    expect(journey).toContain('step4Copy.payAction(formatMoney(quote.initialNzd))')
    expect(journey).toContain('label: step4Copy.openingAction')
    expect(journey).toContain('label: step4Copy.retryAction')
  })

  it('starts hosted checkout only from the CTA with a validated cancel path', () => {
    expect(journey).toContain("fetch('/api/purchase/checkout'")
    expect(journey).toContain("purchaseStatePath('payment-cancelled'")
    expect(checkoutRoute).toContain('cancelPath')
    expect(checkoutRoute).toContain('resolvePurchaseReturnPath')
    // The success URL belongs to Slice 09G; the cancel path stays as it was.
    expect(checkoutRoute).toContain('cancelPath')
  })

  it('uses REDIRECT_GRACE_MS only as a stalled-navigation fallback', () => {
    expect(journey).toContain('REDIRECT_GRACE_MS')
    expect(journey).toContain('setCheckoutStalled(true)')
    expect(timing).toContain('export const REDIRECT_GRACE_MS = 8000')
    expect(timing).not.toContain('MIN_BEAT_MS')
    expect(timing).not.toContain('holdBeat')
  })

  it('keeps the editable name card out of the purchase flow', () => {
    expect(journey).not.toContain('NameConfirmation')
    expect(journey).toContain('legalName={previewMode ? confirmedFullName : account?.kycVerifiedName ?? null}')
  })
})

describe('purchase journey 09G — Step 5 in-flow confirmation', () => {
  const step5 = read('src/components/purchase/Step5Confirm.tsx')
  const journey = read('src/components/purchase/PurchaseJourney.tsx')
  const statusRoute = read('src/app/api/purchase/status/route.ts')
  const checkoutRoute = read('src/app/api/purchase/checkout/route.ts')

  it('extracts the Step 5 confirmation and its footer-owned exits', () => {
    expect(journey).toContain('Step5CompletionActions')
    expect(journey).toContain("from './Step5Confirm'")
    expect(journey).not.toContain('function OutcomeStep')
    expect(step5).toContain('export function Step5Confirm')
    expect(step5).toContain('export function Step5CompletionActions')
    expect(step5Copy.myStableAction).toBe('Go to MyStable')
    expect(step5Copy.marketplaceAction).toBe('Return to Marketplace')
    expect(step5).toContain('step5Copy.myStableAction')
    expect(step5).toContain('step5Copy.marketplaceAction')
    expect(journey).toContain('label: step5Copy.refreshAction')
    expect(step5).toContain('font-mono')
  })

  it('shows the whole-dollar amount paid so Step 5 matches MyStable and the ledger', () => {
    const money = read('src/lib/purchasePreview.ts')
    expect(step5).toContain('function formatAmount')
    expect(step5).toContain('return formatMoney(value)')
    expect(money).toContain('minimumFractionDigits: 0')
    expect(money).toContain('maximumFractionDigits: 0')
    expect(money).toContain("currency: 'NZD'")
  })

  it('never claims ownership while the sale row is missing', () => {
    expect(step5).toContain("state: 'confirming' | 'complete' | 'settling' | 'exception'")
    expect(step5).toContain("if (state === 'complete' && sale !== null)")
    expect(step5).toContain("if (state === 'settling')")
    expect(journey).toContain("setSettlementState('settling')")
    expect(journey).toContain("setSettlementState('complete')")
  })

  it('reads the live settlement only through readMyStable', () => {
    expect(journey).toContain('/api/purchase/status?session_id=')
    expect(statusRoute).toContain('readMyStable')
    expect(statusRoute).not.toContain('.from(')
    expect(statusRoute).toContain("state: sale === null ? 'settling' : 'complete'")
  })

  it('returns a successful payment into Step 5 with a server-appended session id', () => {
    expect(journey).toContain("successPath: purchaseStatePath('confirming'")
    expect(checkoutRoute).toContain('resolvePurchaseReturnPath(body.successPath, slug)')
    expect(checkoutRoute).toContain('the success path must not carry a session id')
    expect(checkoutRoute).toContain('session_id={CHECKOUT_SESSION_ID}')
    // The placeholder must stay literal — Stripe will not substitute an
    // encoded form.
    expect(checkoutRoute).not.toContain('%7BCHECKOUT_SESSION_ID%7D')
  })
})


describe('Sprint 12 Block 1 — shared content width', () => {
  const step2 = read('src/components/purchase/Step2Kyc.tsx')
  const step3 = read('src/components/purchase/Step3Documents.tsx')
  const step4 = read('src/components/purchase/Step4Checkout.tsx')
  const step5 = read('src/components/purchase/Step5Confirm.tsx')
  const design = read('DESIGN.md')

  it('centres Steps 1–5 on the shared 416px column', () => {
    expect(step2).toContain('max-w-[416px]')
    expect(step3).toContain("documentOpen ? 'min-h-0 flex-1' : 'min-h-full'")
    expect(step3).toContain("documentOpen ? 'w-full max-w-none' : 'mx-auto w-full max-w-[416px]'")
    expect(step4).toContain('max-w-[416px]')
    expect(step5).toContain('max-w-[416px]')
    expect(design).not.toContain('max-w-[340px]')
  })

  it('keeps the open legal reader full-pane and the Step 1 grid full width', () => {
    expect(step3).toContain('w-full max-w-none')
    expect(step3).not.toContain('max-w-[416px] max-h-[55dvh]')
    expect(read('src/components/purchase/Step1Terms.tsx')).toContain('sm:grid-cols-2')
    expect(read('src/components/purchase/Step1Terms.tsx')).toContain('max-w-[416px]')
  })
})
