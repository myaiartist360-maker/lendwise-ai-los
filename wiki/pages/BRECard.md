# BRECard

**Type:** component (React, inner)
**File:** `src/components/chat-area.tsx` (defined inside, ~line 46)
**Layer:** API

## What it does
The visual eligibility-result card shown in chat. Renders a `BREResult`: verdict badge, 0–100 score bar, per-rule PASS/FAIL/WARN list, an EMI summary block, and a button to request the optional AI narrative.

## Key responsibilities
- Display all six BRE rules with status icons and detail text
- Color the score bar (green ≥80, amber ≥50, red below)
- Show EMI / interest rate / total interest when available
- Expose `onNarrate` callback to trigger the LLM summary

## Depends on
- [[BREEngine]] — consumes the `BREResult` shape

## Used by
- [[ChatArea]] — rendered for each `system-bre` message

## Notes
- Purely presentational; all data comes from [[ChatArea]] state
