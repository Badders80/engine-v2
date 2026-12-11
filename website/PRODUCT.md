# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Investor:** a logged-in adult in New Zealand evaluating and buying a fractional
  leasehold stake in one thoroughbred. They need to understand the offer, legal
  terms, identity requirement, payment schedule and proof of purchase without
  losing context across redirects.
- **Operator:** Evolution Stables staff maintaining horse records, published DSL
  offers and the sales ledger. The private operator surface supports the public
  purchase path; it is not a general-purpose admin product.

## Product Purpose

Evolution Stables sells digital syndication lease stakes in thoroughbred
racehorses. The V2 pilot proves one complete public purchase: discover a horse,
understand the terms, accept the legal pack, verify identity, pay, and receive
provable documents and a MyStable holding. Success means the public experience is
clear, the money path is safe, and the record agrees with the payment.

## Positioning

The product combines an editorial horse story with a precise, auditable financial
contract. Its mechanism is a single authoritative DSL offer connected to a frozen
legal pack, identity evidence, an atomic payment record and a recoverable investor
document. A conventional marketplace listing or generic checkout could not
reproduce that chain.

## Operating Context

- One pilot horse, Mulan The Brave, is the first published offer.
- The public website reads published offers from Supabase and renders each horse
  and investment decision server-side.
- The engine owns pricing, legal compilation, identity sessions, Stripe Checkout,
  webhook processing and the immutable sales ledger.
- Legal acceptance occurs before identity and payment. A checkout hold reserves
  inventory; the webhook writes the sale; MyStable exposes the result.
- Local development uses a local Supabase stack. The accepted cloud pilot is the
  engine source of truth. Production deployment and live payment configuration are
  later launch gates.

## Capabilities and Constraints

- Public marketplace, horse story, gallery, pedigree, race record, trainer and
  offer surfaces exist.
- Checkout includes stake selection, quote, PDS and SA acceptance, declarations,
  typed legal name, Stripe Identity and hosted Stripe Checkout.
- Sale records are append-only and must remain idempotent. Inventory must never be
  oversold.
- The buyer must receive one recoverable Investor Pack containing the PDS and SA.
- The website must not calculate prices, compile legal prose or hold private Stripe
  secrets.
- One horse, one offer and one first sale remain the pilot scope. Multiple live
  horses, automated billing, payouts and broad operator features are deferred.

## Brand Commitments

- Name: Evolution Stables.
- Voice: quiet, precise and factual. No crypto, token, Web3 or ownership-
  solicitation language.
- The locked visual authority is `website/DESIGN.md`.

## Evidence on Hand

- Live local V2 implementation in this repository.
- Published Mulan DSL data and approved horse content in Supabase.
- Real PDS and SA templates plus a draft Investor Pack PDF pipeline.
- Existing purchase endpoints for quote, documents, identity, checkout and Stripe
  webhook.
- Sale, inventory, acceptance and ledger tests.
- Visual and purchase-flow rules enforced by `website/DESIGN.md`, `scripts/assert-design-tokens.sh` and `website/tests/purchase-*.test.*`.

No testimonials, investor counts, market-performance claims or production
conversion figures are available and none may be invented.

## Product Principles

1. Show the complete investment decision before asking for identity or payment.
2. Make the server authoritative for price, inventory, acceptance and sale state.
3. Keep the buyer oriented across redirects, refreshes and asynchronous webhooks.
4. Treat legal documents and the ledger as evidence, not downloadable decoration.
5. Prefer a clear, resilient purchase path over feature breadth.

## Accessibility & Inclusion

- Keyboard operation and visible focus are required throughout the purchase path.
- Interactive targets must be at least 44px.
- Content and state changes must remain complete under reduced motion.
- Errors must explain the next action without relying on colour alone.
