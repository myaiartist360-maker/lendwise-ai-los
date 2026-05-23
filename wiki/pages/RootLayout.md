# RootLayout

**Type:** page (Next.js layout)
**File:** `src/app/layout.tsx`
**Layer:** Config

## What it does
The top-level Next.js layout. Loads the Geist fonts, sets page metadata, and wraps the whole app in the theme provider.

## Key responsibilities
- Local Geist Sans / Mono font setup
- App metadata ("LOS Assistant")
- Wrap children in `ThemeProvider` (system default, class-based dark mode)

## Depends on
- `ThemeProvider` (`src/components/theme-provider.tsx`) — next-themes wrapper

## Used by
- All pages — [[HomePage]], [[LoginPage]], [[AdminDashboard]]

## Notes
- `ThemeProvider` is a thin next-themes wrapper, not given its own page
