# SupabaseServerClient

**Type:** module
**File:** `src/utils/supabase/server.ts`
**Layer:** Auth

## What it does
`createClient` — factory for a Supabase client usable in server components and server actions, reading auth from Next.js `cookies()`.

## Key responsibilities
- Wrap `createServerClient` with `next/headers` cookie access
- Swallow cookie `set`/`remove` errors thrown when called from a server component (middleware handles refresh)

## Depends on
- `@supabase/ssr`, `next/headers`
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Used by
- [[HomePage]], [[AdminDashboard]], [[LoginActions]]

## Notes
- Sibling factories: [[SupabaseBrowserClient]] (client components) and [[SupabaseMiddleware]] (edge middleware)
