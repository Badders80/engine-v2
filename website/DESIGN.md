---
version: 2
posture: "Dark, quiet, editorial."
source_of_truth: "The live landing page for values; this document for rulings."

colors:
  # Surfaces
  canvas:          "#030303"
  surface:         "#0a0a0a"
  raised:          "#111111"
  # Structure
  border:          "rgba(255,255,255,0.1)"
  edge:            "#9a9aa0"
  disabled:        "#62666d"
  # Text
  heading:         "#f8fafc"
  ink:             "rgba(255,255,255,0.5)"
  hover:           "#b9b3a9"
  muted-foreground: "#7c7c7c"
  # Accent
  gold:            "#d4a964"
  gold-hover:      "#c39853"
  on-gold:         "#0a0a0a"
  on-light:        "#0a0a0a"
  spot-mint:       "#00e599"
  # Semantic — never adjacent to mint
  status-active:   "#10b981"
  status-pending:  "#f59e0b"
  status-closed:   "#738396"
  destructive:     "#ef4444"
  # Legal document surface — scoped to .legal-doc
  legal-surface:     "#ffffff"
  legal-ink:         "#111111"
  legal-surface-alt: "#f5f5f5"
  legal-border:      "#dddddd"
  legal-checkbox:    "#b98a2f"

typography:
  sans:  "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
  mono:  "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  serif: "var(--font-instrument-serif)"   # italic only; never var(--font-serif)
  scale:
    micro: 10px
    label: 11px
    caption: 13px
    body-small: 15px
    body: 16px
    card-heading: 18px
    section-heading: 36px
    section-heading-wide: 48px
    display: 64px
  weights: [300, 400, 500]       # 600 maps to 500
  leading:
    none: 1              # single-line controls, badges, pills
    display: 1.05        # every major heading — 64px page heading and 36/48px section headings
    heading: 1.25        # card and panel headings
    body: 1.625          # all prose
  tracking:
    label:   0.2em
    nav:     0.15em
    tag:     0.05em
    display: -0.04em

rounded:
  bare: 8px     # -> --radius, alias onto sm
  xs: 8px       # alias onto sm
  sm: 8px
  md: 16px
  lg: 24px
  xl: 24px      # alias onto lg
  "2xl": 24px   # alias onto lg
  "3xl": 24px   # alias onto lg
  "4xl": 24px   # alias onto lg
  pill: 9999px

spacing:
  section: 224px              # marketing sections, fixed
  app-header-top: 128px       # functional headers (pt-32)
  app-header-bottom: 96px     # functional headers (pb-24)

motion:
  ease-enter: cubic-bezier(0.16, 1, 0.3, 1)
  ease-modal: cubic-bezier(0.32, 0.72, 0, 1)
  duration-micro: 140ms
  duration-hover: 200ms
  duration-step: 220ms
  duration-collapse: 300ms
  duration-reveal: 750ms
  duration-modal-enter: 240ms
  duration-modal-exit: 160ms
  duration-shimmer: 2000ms
  scale-press: 0.98
  scale-lift: 1.02

z:
  local: [0, 10, 20]          # intra-component only
  grain: -1
  sticky: 30
  nav: 40
  drawer: 50
  modal: 60

elevation:
  panel:        "0 0 60px rgba(0,0,0,0.6)"
  modal:        "0 0 120px rgba(0,0,0,0.98)"
  float:        "0 30px 80px rgba(0,0,0,0.6)"
  card-hover:   "0 20px 40px rgba(0,0,0,0.45)"
  bevel:        "inset 0 1px 0 rgba(255,255,255,0.05)"
  glow-success: "0 0 8px rgba(16,185,129,0.6)"
  glow-gold:    "0 0 12px rgba(212,169,100,0.25)"

layout:
  container: max-w-6xl        # 1152px, every page surface and all chrome
  gutter: [px-12, md:px-16, lg:px-20]
  chrome_collapse: 768px
  touch_target: 44px

components:
  listing-card:     { variants: [standard, featured] }
  status-badge:     { variants: [active, pending, settled] }
  navigation:       { variants: [transparent, solid] }
  footer:           { variants: [with-tagline, links-only] }
  mobile-bar:       { variants: [default] }
  menu-drawer:      { variants: [default] }
  button:           { variants: [solid, ghost], treatments: [SolidPill, GhostPill, GlowPill] }
  figure-row:       { variants: [default, heading, action-heading, return, detail], unit: [inline] }
  form-field:       { variants: [field, capsule] }
  auth-dialog:      { variants: [signin, signup, forgot] }
---

# Evolution Stables — Design System

## 1 · Overview

**Dark, quiet, editorial.** A near-black stage, a restrained typographic hierarchy, and one warm accent spent carefully so a horse — a photograph, a name, a figure — is the brightest thing on the page.

- **Three surfaces and no fourth:** `canvas → surface → raised`. Depth comes from surface stepping and hairlines, not drop shadows everywhere.
- **One chromatic accent:** Gold (`--color-gold`) carries **3–5% of the viewport**. Never a surface, never a button fill, never a focus ring.
- **Mono is machine output:** Geist Mono carries hashes, session and contract IDs, version strings and one-line machine metadata. Tables are the only numeric exception: mono may style numeric headers and cells. Figures, percentages, steppers, category labels and prose use the inherited UI face with `tabular-nums`.
- **One serif word per page:** Instrument Serif, italic, gold (`type-accent`). Nothing else.
- **One container, everywhere:** `max-w-6xl` with `px-12 md:px-16 lg:px-20` on every page and all chrome.
- **One focus ring:** `2px` outline, `4px` offset, `--color-edge`.
- **Zero debt:** No raw colour/radius/duration literals at call sites, no stock Tailwind palettes, no second component for the same job. YAML frontmatter and `globals.css` are parity-checked in CI (`scripts/assert-design-tokens.sh`).

---

## 2 · Colours

Every colour is a named token in `src/app/globals.css`. No hex, `rgb()`, `rgba()` or stock Tailwind palette utility appears outside `globals.css`.

| Group | Tokens & Roles |
|---|---|
| **Surfaces** | `--color-canvas` (`#030303`, page stage) · `--color-surface` (`#0a0a0a`, cards/panels/modals) · `--color-raised` (`#111111`, elevated/inset panels) |
| **Structure** | `--color-border` (`rgba(255,255,255,0.1)`, translucent hairline) · `--color-edge` (`#9a9aa0`, 3:1 control floor & sole focus ring) · `--color-disabled` (`#62666d`, non-text borders/structure only) |
| **Text** | `--color-heading` (`#f8fafc`) · `--color-ink` (`rgba(255,255,255,0.5)`, body copy) · `--color-hover` (`#b9b3a9`, warm hover tone) · `--color-muted-foreground` (`#7c7c7c`, static dim metadata) |
| **Accent** | `--color-gold` (`#d4a964`) · `--color-gold-hover` (`#c39853`) · `--color-on-gold` (`#0a0a0a`) · `--color-on-light` (`#0a0a0a`, dark text on white pills) · `--color-spot-mint` (`#00e599`, quantitative/offer labels; never adjacent to status colours) |
| **Semantic** | `--color-status-active` (`#10b981`, live/verified/complete — never return figures) · `--color-status-pending` (`#f59e0b`, `FULLY ALLOCATED` & calm recovery warnings) · `--color-status-closed` (`#738396`, terminal slate) · `--color-destructive` (`#ef4444`) |
| **Legal reader** | `--color-legal-surface` (`#ffffff`) · `--color-legal-ink` (`#111111`) · `--color-legal-surface-alt` (`#f5f5f5`) · `--color-legal-border` (`#dddddd`) · `--color-legal-checkbox` (`#b98a2f`) — scoped strictly to `.legal-doc` |

**Retired & Traps:**
- Retired tokens (`ash #575757`, `smoke #454545`, `hairline #050505`, `stage-black #000000`, `l1–l4`) are banned in CI.
- **Beware `text-muted`:** `--color-muted` aliases the raised surface `#111111` and is surface-only. Dim text is always `text-muted-foreground`.

---

## 3 · Typography & Label Roles

`body` owns the UI sans stack; components never set `font-sans` or `font-serif`. Bw Gradual ships strictly as an SVG wordmark, never a web font.

| Role Utility | Size | Weight | Tracking | Face | Job |
|---|---|---|---|---|---|
| `.label-eyebrow` | `11px` | `300` | `0.2em` | sans | Section eyebrows, secondary ghost buttons, muted labels |
| `.label-action` | `11px` | `500` | `0.2em` | sans | Primary clickable caps and promoted quantitative labels |
| `.label-spec` | `10px` | `400` | `0.2em` | mono | Machine metadata (hashes, IDs, versions) and numeric table cells |
| `.label-badge` | `10px` | `500` | `0.05em` | sans | Status pills and highlight tags |
| `.type-accent` | *inherit* | *inherit* | *inherit* | Instrument Serif italic | One gold italic word inside a page headline |

- **Scale:** `micro` `10px` · `label` `11px` · `caption` `13px` · `body-small` `15px` · `body` `16px` · `card-heading` `18px` · `section-heading` `36px` (`section-heading-wide` `48px` at `md:`) · `display` `64px` (`weight 300`, `tracking -0.04em`, `leading 1.05`).
- **Weights:** `300 · 400 · 500` (`600` maps to `500`; no semibold). Size carries hierarchy; weight (`500` vs `300`) carries action.
- **Leading:** `none` (`1`) · `display` (`1.05`) · `heading` (`1.25`) · `body` (`1.625`).
- **Purchase percentage precision:** stake percentages and the per-1% price basis use `formatStake` / `formatPercent` with two decimals (`1.00%`, `3.60%`). Investor Return and investor split use `formatWholePercent` with zero decimals (`75%`). This applies from the Step 0 offer rail through Step 5 and MyStable; never format purchase percentages ad hoc.
- **Purchase vocabulary:** the investor purchase workflow uses `Monthly fee`, `Initial payment`, `Lease expiry`, `Investor return`, and `Stake` during purchase / `Holding` once recorded. The Step 0 rail uses `Monthly fee`, `Investor return`, and `Lease expiry`; Steps 1–5 carry the same terms consistently.

---

## 4 · Layout, Elevation & Shapes

- **Container:** `max-w-6xl` (`1152px`) with `px-12 md:px-16 lg:px-20` (`PageContainer` in `PagePrimitives.tsx`). Dialogs and sheets are overlays, not pages, and take explicit caps (`512px` purchase modal, `520px` auth dialog).
- **Vertical rhythm:** Marketing sections run fixed `py-section` (`224px`). Functional headers run `pt-32 pb-24` (`128px / 96px`).
- **Chrome collapse & tap floor:** Navigation, drawer, and mobile bar share the `768px` (`md`) chrome boundary. Interactive targets are `>= 44px` (`min-h-11`); the Step 1 stake `−` / `+` controls are the explicit exception: compact `28px` dark-filled `rounded-sm` buttons inside the equal-width Monthly fee / Your stake cards.
- **Elevation (closed set of 7):** `--shadow-panel`, `--shadow-modal`, `--shadow-float`, `--shadow-card-hover`, `--shadow-bevel` (composed as `shadow-[var(--shadow-panel),var(--shadow-bevel)]`), `--shadow-glow-success`, `--shadow-glow-gold`. Stock Tailwind `shadow-sm/md/xl/2xl` utilities are banned.
- **Radius & Borders:** `sm` `8px` (`bare` / `xs` pinned to `8px`) · `md` `16px` · `lg` `24px` (`xl`–`4xl` pinned to `24px`) · `pill` `9999px`. Arbitrary `rounded-[...]` is banned. Border opacity steps are `/20`, `/40`, `/60`.
- **Z-ladder:** `z-grain` (`-1`) · local (`0, 10, 20`) · `z-sticky` (`30`) · `z-nav` (`40`) · `z-drawer` (`50`) · `z-modal` (`60`).

---

## 5 · Components

Ten closed components define the interface vocabulary; new variants require a system ruling.

| Component | Implementation | Rulings |
|---|---|---|
| **Listing card** | `MarketplaceBrowser.tsx` | Status badge top-right · `.listing-aperture` + `.listing-aperture-stage` frame (`210px` fixed height × `clamp(210px, 36%, 360px)` fluid width at `md+`, full-width `16:9` below `md`) · name · hook · single `<Link>` stretched via `after:absolute after:inset-0` · optional highlight tags (zero to four, `rounded-pill`). Hover lifts `-translate-y-1` with `shadow-card-hover`. No financials inside cards. |
| **Status badge** | `StatusBadge.tsx` | Closed map (`draft` settled/private · `coming_soon` & `coming_soon_details` active+glow · `listed` → `AVAILABLE` active+glow · `fully_subscribed` → `FULLY ALLOCATED` pending · `completed` settled). Unknown status throws. |
| **Navigation** | `NavBar.tsx` | SVG monogram/wordmark · 2–5 links (`11px / 300 / 0.15em` uppercase) · `GlowPill` or account trigger · mobile disclosure toggle below `768px`. `transparent` / `solid` variants. |
| **Footer** | `Footer.tsx` | Asymmetric vertical padding (`pt-16 pb-12` / `md:pt-24 md:pb-16`); `with-tagline` and route-determined `links-only`. |
| **Mobile bar & drawer** | `PurchaseModalTrigger.tsx`, `NavBar.tsx` | Conversion bar compensates `env(safe-area-inset-bottom)` and reserves body padding; menu drawer is a non-modal disclosure. |
| **Button** | `components/ui/Button.tsx` | Primary CTA is white (`solid` / `SolidPill`: `bg-heading text-on-light`, `.label-action` weight `500`), never gold. Secondary is `ghost` (`GhostPill`: `border-border/60 -> hover:border-heading/60`, `.label-eyebrow` weight `300`). Hover lift (`scale-lift`) rides the inner label span, never the button box; `:active` applies `scale-press`; `disabled` uses `opacity-45`. `GlowPill` is chrome-only (never inside purchase steps). |
| **Figure row** | `components/ui/FigureRow.tsx` | `MoneyFigure` (`display` 36px light or `inline` 16px medium) + `FigureRow` (`default` muted eyebrow · `heading` white eyebrow · `action-heading` white action label · `return` mint `.label-action` · `detail` sentence-case white medium label, top-aligned value, `13px` caption description). `$` sits inside the figure with `tabular-nums` and no trailing `NZD`; qualifiers (`Gross Stakes`) sit muted beside the value. |
| **Form field** | `components/ui/FormField.tsx` | `field` (bordered `bg-raised` input with explicit label/`aria-label`, focus ring on `--color-edge`, never a gold focus border) and `capsule` (inline pill above `768px`, stacked input + `ghost` button below `768px`). |
| **Auth dialog** | `components/auth/` | Global centred `max-w-[520px]` modal card (`signin` · `signup` · `forgot`) over any active route with four-colour Google mark and email/password `FormField`s. |

### Horse page — gallery, pedigree and offer rail

Two-column desktop layout (`lg:grid-cols-[minmax(0,1fr)_340px]`):
- **Gallery & tabs:** `16:10` `object-contain` stage, 5-fact strip (`Age · Sex · Colour · Sire · Dam`), brightness-active thumbnails (never a gold border), and a reactive `flex-wrap` 5-tab strip (`Overview`, `Pedigree`, `Trainer`, `Race record`, `Documents` — no scrollbars).
- **Sticky offer rail (`HorseConversion.tsx`):** `lg:sticky lg:top-28` surface panel with `StatusBadge`, mint `Monthly fee` and `Investor return` labels, lease expiry, benefits, and white `SolidPill` trigger paired with the mobile conversion bar. Monthly fee stacks the `$` figure above a single `per month · per 1.00%` line; Investor return is a whole percentage (`75%`), and the term is labelled `Lease expiry`.

### Purchase sheet — modal & mobile bottom-sheet drawer

- **Shell:** Desktop (`sm+`) opens a centred `max-w-[512px]` `h-[calc(100dvh-3rem)]` surface dialog; mobile (`< 640px`) rises from the bottom edge as a `94dvh` `rounded-t-lg` bottom-sheet drawer with a top handle cue over the blurred horse page (`overscroll-contain`). The shell never outer-scrolls: on desktop (`sm+`) both `SheetHeader` (sticky top) and `SheetFooter` (pinned bottom) carry borderless feathered `bg-canvas/85 backdrop-blur-2xl` fades (matching `NavBar`'s gradient `maskImage`) over one scrolling body pane; on mobile (`< 640px`), `SheetHeader` scrolls away naturally with the body for maximum vertical breathing room while `SheetFooter` stays sticky at the bottom above safe-area clearance (`pb-36` inner content clearance so bottom cards scroll fully past the CTA). While a Step 3 legal document is open, header and footer shift in-flow so the reader stays cleanly inset. Recovery/exception states across Steps 2, 4 and 5 share the `PendingAlertSeal` (`64px` amber ring + ambient halo matching Step 5 Complete's emerald check seal).
- **Header & column:** Single utility row (`← Back`, `Sign out`, `✕`), single-line sans horse title (`text-2xl font-light`), micro `label-eyebrow` eyebrow (`STEP X OF 5 · ...`), and 5-segment `h-0.5` track (on Steps 1–4, segments through the current step fill in `bg-status-active` emerald, the next segment cues ahead in `bg-gold`, and remaining segments stay `bg-border`; on Step 5, segment 5 stays `bg-gold` while settling and all five turn `bg-status-active` once complete). Steps 1–5 share a centred `max-w-[416px]` content column (`Step 3` expands to full pane width while a legal document is open, and while open the sheet pane does not scroll).
- **Step rules:** Conversational step headings, intros and state copy sit unboxed directly on the sheet surface; structured data cards and the `Powered by Stripe` provider block (`StripeAttribution` in `purchaseUi.tsx`) sit in `rounded-md border border-border bg-raised p-4` panels. Step 1 (`Terms`) presents equal-width `rounded-md` `Monthly fee` + `Your stake` cards with muted `label-eyebrow` headers, `36px` display figures, `13px` muted captions, and compact dark-filled `28px` `+`/`−` `scale-press` controls with click-to-type two-decimal `%` editing; below them sit four `border-y` `FigureRow` (`detail`) rows with sentence-case white medium labels, `13px` muted descriptions, and top-aligned `16px` medium tabular values (with `Investor return` showing `75% Gross Stakes` in `spot-mint`), followed by `Syndicate Governance` (no duplicate summary banner on Steps 2–5). Step 2 (`Identity`) renders the centred gate where all identity state copy sits unboxed above the single boxed `StripeAttribution` panel (calm `status-pending` amber on failure with `Return to Marketplace` to `/marketplace`). Step 3 (`Terms & Conditions`) renders the three-part Term Sheet unboxed directly on the sheet surface across the full `416px` width (unified white `Term Sheet – Horse` title + non-breaking asset strip, ruled `border-y` commercials ledger with tracked uppercase `muted-foreground` labels, crisp `heading` values, and `spot-mint` reserved exclusively for `INVESTOR RETURN` and its percentage, plus three labeled `Distributions` / `Early retirement` / `Exits & defaults` points above a hairline divider), followed by the `Review your Investor Pack` prompt and numbered single-line PDS/SA cards with uniform `w-28` pill badges (gold `REVIEW →` when actionable, muted disabled `REVIEW →` while SA awaits PDS acceptance, and `status-active` `ACCEPTED` once signed), with a new-tab `/marketplace#ownership-faq` link tucked beneath the pinned footer CTA; SA stays disabled until PDS is read and accepted; an actionable `Review` label may carry the one-shot `document-review-shimmer`, and an accepted row reads `Accepted` in `status-active`. Both PDS and SA cards stay single-line; the Step 3 footer carries only the ownership FAQ link. Step 4 (`Payment`) uses small white context rows for stake, investor return and lease expiry above a two-column block reserving mint labels and display-size money figures for `Initial payment` (`GST incl.`) and `Monthly thereafter` (`starting 1st <next month> <year>`), then pairs the summary with the boxed `StripeAttribution` panel; on cancelled, declined, or failed checkout it switches to a focused centred amber recovery screen without repeating the summary or Stripe card. Step 5 (`Confirmation`) renders the `64px` emerald check seal + ambient halo, `You’re in.`, a `Holding record` card with muted eyebrow and sentence-case rows (`Contract reference`, `Your stake`, `Initial payment`) at uniform `16px` medium figures, a separate collapsible `Document hashes (SHA-256)` bar beneath it, and ranked `Go to MyStable` + `Return to Marketplace` footer exits.

---

## 6 · Motion

**Motion is CSS-first** — no motion library or JS physics engine. Transitions on `opacity`, `translate`, and `scale` keep motion on the compositor thread.

- **Tokens:** `--ease-enter` (`cubic-bezier(0.16, 1, 0.3, 1)`), `--ease-modal` (`cubic-bezier(0.32, 0.72, 0, 1)`), `--duration-micro` (`140ms`), `--duration-hover` (`200ms`), `--duration-step` (`220ms`), `--duration-collapse` (`300ms`), `--duration-reveal` (`750ms` — scroll reveals via `ScrollReveal.tsx`), `--duration-modal-enter` (`240ms`), `--duration-modal-exit` (`160ms` — faster exit than entrance), `--duration-shimmer` (`2000ms`), `scale-press` (`0.98`), `scale-lift` (`1.02`).
- **Step & dialog choreography:** Purchase steps key on active stage (`starting:translate-y-1.5 starting:opacity-0 duration-step ease-enter`) for a `6px` upward settle. The 2s one-shot `document-review-shimmer` on Step 3 is the sole keyframe exception inside the purchase flow (marquee drift is landing-only).
- **Hard rules:** Never hold LCP invisible; collapse with CSS grid rows (`0fr ↔ 1fr`), never JS height measurement; never gate conversion behind artificial timers; zero all motion under `@media (prefers-reduced-motion: reduce)`.

---

## 7 · Do / Don't (Stable Citation Rules 1–32)

**1 · Don't** take a colour outside the locked token set or stock Tailwind palettes. **Do** use semantic `@theme` tokens.
**2 · Don't** write a hex as a text colour. **Do** use `--color-on-light` on light fills.
**3 · Don't** declare tokens nothing consumes. **Do** keep every token wired or delete it.
**4 · Don't** ship decorative gradients invisible against `--color-canvas`. **Do** verify contrast on `#030303`.
**5 · Don't** pick status colours by eye. **Do** use `StatusBadge` (`FULLY ALLOCATED` stays amber).
**6 · Don't** name a font family inside a component. **Do** let `body` own the face and use role utilities.
**7 · Don't** declare a second serif face. **Do** use `type-accent` (`--font-instrument-serif`, italic, one word per page).
**8 · Don't** use `font-semibold` or weights off `[300, 400, 500]`. **Do** map `600` to `500`.
**9 · Don't** hand-type tracking values. **Do** use the four named tracking tokens.
**10 · Don't** use arbitrary radii. **Do** use `sm` (`8px`), `md` (`16px`), `lg` (`24px`), or `pill`.
**11 · Don't** invent border opacities. **Do** use `/20`, `/40`, `/60`.
**12 · Don't** write call-site shadows or stock `shadow-xl`. **Do** use the seven elevation tokens.
**13 · Don't** build a job twice. **Do** reuse `Button`, `FigureRow`, `FormField`, `StatusBadge`, and `PagePrimitives`.
**14 · Don't** give pages custom gutters. **Do** use `max-w-6xl` with `px-12 md:px-16 lg:px-20`.
**15 · Don't** fix column widths in rigid pixels without fluid parents. **Do** use `w-full` + `max-w-*` caps.
**16 · Don't** size tappable controls below `44px` (`min-h-11`).
**17 · Don't** strand mobile purchase CTAs at page bottom. **Do** keep the sticky mobile conversion bar.
**18 · Don't** `transform: scale()` DOM tables to fit narrow screens. **Do** scroll containers or scale SVG `viewBox`.
**19 · Don't** invent a third vertical page rhythm. **Do** use `py-section` or `pt-32 pb-24`.
**20 · Don't** write no-op hover states. **Do** change border, colour, or inner label `scale-lift`.
**21 · Don't** ship unguarded hover effects to touch screens. **Do** rely on `@media (hover: hover)` (Tailwind v4 `hover:`).
**22 · Don't** hold LCP invisible behind entrance delays. **Do** render hero content on first paint.
**23 · Don't** measure `scrollHeight` in JS for accordions. **Do** animate `grid-template-rows: 0fr ↔ 1fr`.
**24 · Don't** hold conversion steps behind artificial minimum timers. **Do** bound waits strictly by real API responses.
**25 · Don't draw a rule between page-level sections.** Do create separation with rhythm, whitespace and content hierarchy.
**26 · Don't shrink or crop horse cutouts on marketplace card resize.** Do use the `.listing-aperture` fixed-height fluid-width frame (`md+`) with a full-width `16:9` fallback below `md`.
**27 · Don't put scrollbars or horizontal slide-bars on navigation controls** (tablists, filter bars). Do lay them out as reactive `flex-wrap` strips so every control stays visible and tappable.
**28 · Don't** put page-scale `<h1>`s or duplicate summary banners inside the purchase sheet. **Do** keep the pinned header, scrolling pane, and pinned footer.
**29 · Don't** render raw markdown in `.legal-doc` or open both legal docs at once. **Do** parse HTML/tables and open one panel at a time.
**30 · Don't** style KYC failure as `destructive` red or use listing `StatusBadge`s on KYC states. **Do** use `status-pending` amber.
**31 · Don't** dump wrapping SHA-256 hashes or duplicate exits on Step 5, or show `MyStable` while settling. **Do** collapse hashes and keep one ranked footer exit pair.
**32 · Don't** route sign-in to a separate full-screen mobile page during browsing. **Do** open the centred account dialog overlay.
