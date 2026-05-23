# LoginPage

**Type:** page (Next.js server component)
**File:** `src/app/login/page.tsx`
**Layer:** Auth

## What it does
The `/login` screen — an email/password card with Login and Sign up buttons, plus inline error display.

## Key responsibilities
- Render the auth form
- Wire buttons to the `login` / `signup` server actions via `formAction`
- Show `searchParams.error` returned by failed actions

## Depends on
- [[LoginActions]] — `login` and `signup` server actions

## Used by
- (entry point — reached by redirect from [[HomePage]] / [[Middleware]] when unauthenticated)

## Notes
- Errors are surfaced through the `?error=` query param set by [[LoginActions]] redirects
