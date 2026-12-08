# Screen Catalog (SRS Mapping)

## ABC Mobile (`mobile.html`)

| Module | Screen / View | Description |
| :--- | :--- | :--- |
| **M01 · Đăng ký** | `welcome`, `eligible`, `phone_input`, `otp`, `draft_ok` | Welcome, eligibility checklist, VN mobile validation, 6-digit SMS OTP with 120s countdown, draft creation/resume |
| **M02 · eKYC** | `cam_front`, `cam_back`, `ocr_wait`, `cam_face` | Front/back CCCD capture with shutter flash, OCR verification, 3-step face Liveness progress |
| **M03 · Xác nhận** | `confirm_id`, `contact_info`, `review`, `terms`, `result` | OCR review, contact/KYC form, full summary (`SCR-M03-04`), 3-checkbox consent, auto-approval or review result |
| **M07 · Theo dõi** | `track_auth`, `track_list`, `app_detail`, `supplement`, `cancel`, `noti`, `activate` | OTP lookup, application list, timeline detail, supplement submission, cancel flow, inbox, password activation |
| **Banking App** | `bank_home`, `pots`, `insights`, `profile`, `settings` | 4-tab native navigation: 3D flip card (masked by default), transfers + daily limit, top-up + push notifications, savings pots, net cashflow analytics, virtual card, trusted devices, dark mode |

## Operations Portal (`website.html`)

| SRS Code | Screen / Modal | Description |
| :--- | :--- | :--- |
| `SCR-B01-01` | Hàng đợi thẩm định | SLA queue, filters, bulk triage checkboxes, quick slide-over drawer |
| `SCR-B01-02` | Chi tiết hồ sơ | 2-column dossier, PII mask/unmask (`P`), Risk Score (0–100), inline CCCD Document Inspector (zoom/rotate/contrast), CIF diff table, analyst shortcuts (`A`/`S`/`R`/`P`) |
| `SCR-B02-01..06` | Processing Modals | Approve (BR-21), Reject (`R01`–`R04`), Request Supplement, Escalate Tier 2, Edit Info |
| `SCR-B02-08` | Chờ Core Banking | Pending Core confirmation table + `queryByRequestId` reconciliation |
| `SCR-B03-01` | Tra cứu hồ sơ | Multi-filter search, quick drawer, resend notification, real `.csv` export |
| `SCR-B04-01..03` | Dashboard & Reports | 4 KPI cards (animated count-up), 7-day SVG trend line chart + tooltip, queue backlog, conversion funnel |
| `SCR-B05-01..07` | System Administration | Users, RBAC matrix with SoD warning, Business Parameters, Catalog Manager, Visual Rule Engine, Read-only Audit Log, Integration API Log |
