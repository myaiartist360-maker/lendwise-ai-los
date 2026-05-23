# AppSidebar

**Type:** component (React, client)
**File:** `src/components/sidebar.tsx`
**Layer:** API

## What it does
Left navigation rail for the authenticated app. Switches between the five dashboard modes, toggles light/dark theme, shows the user avatar/email, and handles logout.

## Key responsibilities
- Render mode buttons and call `onModeChange`
- Theme toggle via `next-themes`
- Logout: `supabase.auth.signOut()` then redirect to `/login`

## Depends on
- [[SupabaseBrowserClient]] — `createClient` for `signOut`
- [[MainDashboard]] — receives `currentMode` / `onModeChange` props
- `next-themes` — theme state

## Used by
- [[MainDashboard]] — always rendered alongside the active panel

## Notes
- Avatar image src is empty; falls back to the first letter of the email
