# LoginActions

**Type:** module (Next.js server actions)
**File:** `src/app/login/actions.ts`
**Layer:** Auth

## What it does
Server actions `login` and `signup` — handle Supabase email/password authentication from the login form.

## Key responsibilities
- `login` — `signInWithPassword`; on error redirect back to `/login?error=...`
- `signup` — `signUp`; on error redirect with a generic message
- Revalidate the layout and redirect to `/` on success

## Depends on
- [[SupabaseServerClient]] — `createClient`

## Used by
- [[LoginPage]] — bound to form buttons via `formAction`

## Notes
- `login` logs the raw Supabase error to the server console; `signup` does not
