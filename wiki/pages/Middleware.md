# Middleware

**Type:** module (Next.js middleware)
**File:** `src/middleware.ts`
**Layer:** Auth

## What it does
Next.js edge middleware that runs on (almost) every request and refreshes the Supabase auth session via cookies.

## Key responsibilities
- Delegate to [[SupabaseMiddleware]]'s `updateSession`
- `matcher` config excludes static assets and images

## Depends on
- [[SupabaseMiddleware]] — `updateSession`

## Used by
- (Next.js runtime — invoked automatically per request)

## Notes
- This file only refreshes the token; it does not itself redirect unauthenticated users — page-level guards in [[HomePage]] / [[AdminDashboard]] do that
