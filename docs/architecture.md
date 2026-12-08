# System Architecture

`eKYC-Prototype` is a zero-dependency client-side prototype simulating a two-channel digital banking onboarding system: **ABC Mobile** (`mobile.html`) and **Operations Portal** (`website.html`), synchronized live across browser tabs via `app-db.js` and `window.localStorage` (`storage` events).

## High-Level Flow

```mermaid
flowchart LR
    M["ABC Mobile (mobile.html)"] -->|"createDraft / submitApplication"| DB[("Shared State Store\napp-db.js + localStorage")]
    DB -->|"storage event + live notifications"| M
    DB -->|"storage event + queue badge"| W["Operations Portal (website.html)"]
    W -->|"portalAction / bulkPortalAction / saveRules"| DB
```

## Application Lifecycle States

| State | Meaning | Triggered By |
| :--- | :--- | :--- |
| `DRAFT` | Phone verified via OTP; saved for 7 days | `ABC_DB.createDraft` |
| `UNDER_REVIEW` | Routed to manual queue (CIF conflict, low eKYC score, or AML rule) | `ABC_DB.submitApplication` |
| `NEED_MORE_INFO` | Returned to customer for ID retake / address update | `ABC_DB.portalAction(..., "supplement")` |
| `PENDING_CORE_CONFIRMATION` | Core Banking timeout awaiting `queryByRequestId` reconciliation | Seed / Core retry flow |
| `COMPLETED` | Account number `1019xxxxxx` issued; ready to activate | Auto STP or Portal `approve` / `reconcile` |
| `REJECTED` | Declined with mapped rejection code (`R01`–`R04`) | Portal `reject` |
| `CANCELLED` | Cancelled by customer before completion | `ABC_DB.cancelApplication` |

## Rule Engine (`SCR-B05-07`)

Configured in `website.html` under **Quản trị → Luật phân luồng** and evaluated live on every submission from `mobile.html`:
- `ekycMinScore` (default `0.85`): Applications below threshold route to `KYC – Định danh`.
- `routeCifConflict` (default `true`): Existing CIF with same CCCD but different phone routes to `KYC – Định danh`.
- `routeFreelanceAml` (default `true`): Self-employed applicants route to `AML / Rủi ro`.
- `requireTier2ForAml` (default `true`): Flags AML cases for Maker-Checker Tier 2 approval.
