# HomePage

**Type:** page (Next.js server component)
**File:** `src/app/page.tsx`
**Layer:** API

## What it does
The app root (`/`). A server component that verifies the Supabase session and either redirects to `/login` or renders the dashboard.

## Key responsibilities
- `supabase.auth.getUser()` server-side auth gate
- Redirect unauthenticated users to `/login`
- Render [[MainDashboard]] with the user's email

## Depends on
- [[SupabaseServerClient]] — `createClient`
- [[MainDashboard]] — the authenticated shell

## Used by
- (entry point — the route itself)

## Notes
- Auth is enforced both here and by [[Middleware]] (defense in depth)
