#!/usr/bin/env bash
# Step 6a design-enforcement check.
#
# The theme file is the ONE place raw colour is allowed, because it is where the
# tokens are defined. Everything else in the website app must reach for a token.
# A raw colour, a stock Tailwind palette utility, or a generic font utility in a
# component means someone bypassed the theme, and this makes that fail the build
# rather than survive review.
#
# Scope note: this scans TEXT source only (.tsx/.ts/.css). A recursive grep would
# also walk binaries and font files, and a corrupted binary will happily match a
# colour value inside it.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$ROOT/website/src"
THEME="$SRC/app/globals.css"

# Temporary 12A migration list. Each file is owned by Slice 12C, which must remove
# its heading-scale font-mono uses and then delete this allowlist before Block 1
# closes. Allowed mono is limited to machine output such as hash|session|contract|version
# metadata and numeric table cells; figures, prose and category labels stay sans.
MONO_MIGRATION_FILES=(
  "website/src/app/mystable/page.tsx"
  "website/src/components/BuyFlowModal.tsx"
  "website/src/components/purchase/Step1Terms.tsx"
  "website/src/components/purchase/Step4Checkout.tsx"
  "website/src/components/HorseDetailsTabs.tsx"
  "website/src/components/HorseConversion.tsx"
)

is_mono_migration_file() {
  local candidate="$1"
  local allowed
  for allowed in "${MONO_MIGRATION_FILES[@]}"; do
    [ "$candidate" = "$allowed" ] && return 0
  done
  return 1
}

RED=$'\033[31m'; GREEN=$'\033[32m'; DIM=$'\033[2m'; OFF=$'\033[0m'
fail=0
scanned=0

if [ ! -f "$THEME" ]; then
  printf '%sFAIL%s theme file missing: %s\n' "$RED" "$OFF" "$THEME"
  exit 1
fi

if ! grep -q '@theme' "$THEME"; then
  printf '%sFAIL%s theme file carries no @theme block: %s\n' "$RED" "$OFF" "$THEME"
  fail=1
fi

# The theme file may DOCUMENT the retired names (it carries the ban as a comment)
# but may never DECLARE one as a token. Bare names in prose are documentation.
for retired in ash smoke hairline stage-black; do
  if grep -nE "^[[:space:]]*--[a-z-]*${retired}[[:space:]]*:" "$THEME" >/dev/null; then
    printf '%sFAIL%s theme declares retired token %s in %s\n' "$RED" "$OFF" "$retired" "${THEME#"$ROOT"/}"
    grep -nE "^[[:space:]]*--[a-z-]*${retired}[[:space:]]*:" "$THEME" | head -3
    fail=1
  fi
done

while IFS= read -r f; do
  [ "$f" = "$THEME" ] && continue
  scanned=$((scanned + 1))
  rel="${f#"$ROOT"/}"

  # Retired names and values, in component text only.
  if grep -nE '\b(ash|smoke|hairline|stage-black)\b|#575757|#454545|#050505' "$f" >/dev/null; then
    printf '%sFAIL%s retired token in %s\n' "$RED" "$OFF" "$rel"
    grep -nE '\b(ash|smoke|hairline|stage-black)\b|#575757|#454545|#050505' "$f" | head -3
    fail=1
  fi

  if grep -nE '#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|oklch\(' "$f" >/dev/null; then
    printf '%sFAIL%s raw colour literal in %s\n' "$RED" "$OFF" "$rel"
    grep -nE '#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|oklch\(' "$f" | head -3
    fail=1
  fi

  if grep -nE '\b(bg|text|border|from|to|via|ring|fill|stroke)-(slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b' "$f" >/dev/null; then
    printf '%sFAIL%s stock Tailwind palette utility in %s\n' "$RED" "$OFF" "$rel"
    grep -nE '\b(bg|text|border|from|to|via|ring|fill|stroke)-(slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b' "$f" | head -3
    fail=1
  fi

  if grep -nE '\bfont-(sans|serif)\b' "$f" >/dev/null; then
    printf '%sFAIL%s generic font utility in %s — use a named role\n' "$RED" "$OFF" "$rel"
    grep -nE '\bfont-(sans|serif)\b' "$f" | head -3
    fail=1
  fi

  # D7: mono is machine output, never the figure/heading voice.
  if grep -nE '\bfont-mono\b.*\btext-(section|card)-heading\b|\btext-(section|card)-heading\b.*\bfont-mono\b' "$f" >/dev/null; then
    if ! is_mono_migration_file "$rel"; then
      printf '%sFAIL%s font-mono on figure-scale type in %s — use the UI face with tabular-nums\n' "$RED" "$OFF" "$rel"
      grep -nE '\bfont-mono\b.*\btext-(section|card)-heading\b|\btext-(section|card)-heading\b.*\bfont-mono\b' "$f" | head -3
      fail=1
    fi
  fi

  # text-muted renders the raised SURFACE (#111111) as type. Near-black on near-black.
  if grep -nE '\btext-muted([^-a-z]|$)' "$f" >/dev/null; then
    printf '%sFAIL%s text-muted in %s — dim type is text-muted-foreground\n' "$RED" "$OFF" "$rel"
    grep -nE '\btext-muted([^-a-z]|$)' "$f" | head -3
    fail=1
  fi

  if grep -nE '\b(rounded|scale|duration|z)-\[[^]]+\]' "$f" >/dev/null; then
    printf '%sFAIL%s arbitrary theme-bypassing value in %s\n' "$RED" "$OFF" "$rel"
    grep -nE '\b(rounded|scale|duration|z)-\[[^]]+\]' "$f" | head -3
    fail=1
  fi
done < <(find "$SRC" -type f \( -name '*.tsx' -o -name '*.ts' -o -name '*.css' \) | sort)

# The engine app's own console theme (DSL side quest U13, 2026-11-09).
#
# One narrow rule, because the engine is a different app with a different
# palette: `border-black` / `border-white` may never appear. The legal sheet is
# white on purpose, so `bg-white` and `text-white` stay legal and are not
# touched. Scan the whole engine/src tree, never a hardcoded file list.
#
# Proven RED against the pre-sweep tree (10 files, 36 hits) and GREEN after.
# A guard that cannot fail is decorative.
ENGINE_SRC="$ROOT/engine/src"
if [ -d "$ENGINE_SRC" ]; then
  while IFS= read -r f; do
    scanned=$((scanned + 1))
    rel="${f#"$ROOT"/}"

    if grep -nE '\bborder-(black|white)(/[0-9]+)?\b' "$f" >/dev/null; then
      printf '%sFAIL%s border-black/white in %s — use the line token\n' "$RED" "$OFF" "$rel"
      grep -nE '\bborder-(black|white)(/[0-9]+)?\b' "$f" | head -3
      fail=1
    fi
  done < <(find "$ENGINE_SRC" -type f \( -name '*.tsx' -o -name '*.ts' -o -name '*.css' \) | sort)
fi

if [ "$fail" -ne 0 ]; then
  printf '%sdesign enforcement: FAILED%s (%d files scanned)\n' "$RED" "$OFF" "$scanned"
  exit 1
fi

printf '%sdesign enforcement: clean%s %s(%d files scanned, theme file exempt)%s\n' "$GREEN" "$OFF" "$DIM" "$scanned" "$OFF"
