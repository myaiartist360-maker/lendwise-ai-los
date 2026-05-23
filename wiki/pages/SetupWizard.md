# SetupWizard

**Type:** component (React, client)
**File:** `src/components/setup-wizard.tsx`
**Layer:** Config

## What it does
"Setup" mode — a tabbed configuration screen that consolidates everything the LOS needs to run. Replaces the standalone Settings nav item.

## Tabs
- **AI Models** — embeds [[SettingsPanel]] unchanged
- **Loan Products** — editable eligibility thresholds per product (min income, credit score, base rate, max FOIR)
- **API Connectors** — connector list with endpoint URLs and enable toggles
- **Branding & Consent** — org name, logo initial, support email, default consent text

## Key responsibilities
- Tab state and layout shell
- Persist each tab's config to `localStorage` (`los_products_config`, `los_connectors_config`, `los_branding_config`)

## Depends on
- [[SettingsPanel]] — rendered as the AI Models tab

## Used by
- [[MainDashboard]] — rendered when `mode === 'setup'`
- [[AppSidebar]] — the "Setup" nav button selects this mode

## Notes
- Products/connectors/branding config is stored but not yet consumed elsewhere — [[BREEngine]] still hard-codes its `POLICIES`. The tabs are a config surface, not yet a live source of truth.
