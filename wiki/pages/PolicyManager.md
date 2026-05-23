# PolicyManager

**Type:** component (React, client)
**File:** `src/components/policy-manager.tsx`
**Layer:** API

## What it does
"Credit Policies" mode — a file-tree browser and markdown editor for the credit-policy documents under `public/policies/`. Lets staff view, edit, and create policy files.

## Key responsibilities
- Load and render the recursive policy tree (collapsible directories)
- Load a file into a textarea editor; track dirty state
- Save (PUT) and create (POST) policy files
- Scaffold new policies from a markdown template

## Depends on
- [[PoliciesRoute]] — `GET/PUT/POST /api/policies`

## Used by
- [[MainDashboard]] — rendered when `mode === 'policies'`

## Design rationale
The empty-state hint reads "These policies guide the AI assistant during loan processing."

## Notes
- That hint is misleading: the policy `.md` files are not consumed by [[BREEngine]] (which hard-codes its rules) nor injected into [[ChatRoute]]'s prompts. Editing them currently has no effect on decisioning.
