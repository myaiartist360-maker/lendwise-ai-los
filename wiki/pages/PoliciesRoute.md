# PoliciesRoute

**Type:** module (Next.js API route)
**File:** `src/app/api/policies/route.ts`
**Layer:** API

## What it does
CRUD endpoint for credit-policy markdown files stored under `public/policies/`. Supports listing the policy tree, reading one file, updating, and creating. Backs the [[PolicyManager]] UI.

## Key responsibilities
- `GET` — return the recursive policy tree, or read one file via `?path=`
- `PUT` — overwrite an existing policy file
- `POST` — create a new policy file (409 if it exists)
- `getPolicyTree` — recursively walk `public/policies/` building a typed directory/file tree

## Depends on
- `fs`, `path` — direct filesystem access on the server

## Used by
- [[PolicyManager]] — loads the tree, reads/saves/creates policies

## Design rationale
Policies live as editable `.md` files so non-developers can revise credit rules through the UI.

## Notes
- Path-traversal guard: all routes check `fullPath.startsWith(POLICIES_DIR)`. GET/PUT compute `fullPath` from user input before the check — the `startsWith` test still catches `../` escapes, but the guard is the only line of defense
- These markdown policies are **documentation only** — [[BREEngine]] hard-codes its own `POLICIES` table and does not read these files
