# MainDashboard

**Type:** component (React, client)
**File:** `src/components/main-dashboard.tsx`
**Layer:** API

## What it does
The authenticated app shell. Holds the active-mode state and renders the sidebar plus one of five mode panels. Every logged-in screen is reached through here.

## Key responsibilities
- Track current mode: `chat | form | applications | policies | settings`
- Render [[AppSidebar]] + the selected panel

## Depends on
- [[AppSidebar]] — navigation
- [[ChatArea]] — chat mode
- [[StructuredForm]] — form mode
- [[MyApplications]] — applications mode
- [[PolicyManager]] — policies mode
- [[SettingsPanel]] — settings mode

## Used by
- [[HomePage]] — rendered after the auth check, passed `userEmail`

## Notes
- Mode is local component state — not in the URL, so navigation is not deep-linkable or back-button aware
