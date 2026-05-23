# AdminDashboard

**Type:** page (Next.js server component)
**File:** `src/app/admin/page.tsx`
**Layer:** API

## What it does
The `/admin` page — a static overview of LOS configuration areas (products, BRE rules, API connectors, OCR mappings, system prompts, logs) shown as metric cards.

## Key responsibilities
- Auth gate via Supabase; redirect to `/login` if unauthenticated
- Look up the user's role from `user_roles` → `roles`
- Render six configuration summary cards

## Depends on
- [[SupabaseServerClient]] — `createClient`, role lookup

## Used by
- (entry point — `/admin` route, not linked from [[AppSidebar]])

## Notes
- The ADMIN role check is **commented out** — `redirect('/')` is disabled, so any authenticated user can view `/admin`
- All card numbers are hard-coded; the cards are not interactive
- The "API Connectors" / "OCR Mappings" cards correspond to the stubbed [[OrchestratorRoute]] and [[OcrRoute]]
