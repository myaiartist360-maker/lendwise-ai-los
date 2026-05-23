# SupabaseMiddleware

**Type:** module
**File:** `src/utils/supabase/middleware.ts`
**Layer:** Auth

## What it does
`updateSession` — builds a Supabase server client bound to request/response cookies and calls `getUser()` to refresh the auth token on each request.

## Key responsibilities
- Create a `createServerClient` with cookie get/set/remove handlers
- Keep the auth cookie fresh so server components see a valid session

## Depends on
- `@supabase/ssr` — `createServerClient`
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Used by
- [[Middleware]] — calls `updateSession`

## Notes
- One of three Supabase client factories — see also [[SupabaseServerClient]] and [[SupabaseBrowserClient]]
