# SupabaseBrowserClient

**Type:** module
**File:** `src/utils/supabase/client.ts`
**Layer:** Auth

## What it does
`createClient` — factory for a browser-side Supabase client used by client components for auth and database queries.

## Key responsibilities
- Wrap `createBrowserClient` with the public env vars

## Depends on
- `@supabase/ssr` — `createBrowserClient`
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Used by
- [[AppSidebar]] — logout
- [[StructuredForm]] — save application
- [[MyApplications]] — query applications

## Notes
- Sibling factories: [[SupabaseServerClient]] and [[SupabaseMiddleware]]
