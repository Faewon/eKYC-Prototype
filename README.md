<div align="center">

<img src="assets/banner.png" alt="eKYC-Prototype Banner" width="100%"/>

# eKYC-Prototype: ABC Bank Digital Account Opening

**Interactive Client-Side Prototype for Mobile eKYC Onboarding & Back-Office Operations Portal**

*Open a payment account on ABC Mobile, route exceptions through a live Rule Engine, and review or approve applications in real time on Operations Portal.*

<br/>

<p align="center">
  <a href="https://faewon.github.io/eKYC-Prototype/"><img src="https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0B4F8F.svg?style=for-the-badge" alt="Live Demo"/></a>
  <a href="https://github.com/Faewon/eKYC-Prototype/actions/workflows/ci.yml"><img src="https://img.shields.io/badge/CI-Node%20Tests%20%2B%20Checks-15803D.svg?style=for-the-badge" alt="CI Checks"/></a>
  <a href="docs/design-system.md"><img src="https://img.shields.io/badge/Stack-Vanilla%20HTML%2FCSS%2FJS-111827.svg?style=for-the-badge" alt="Zero Dependencies"/></a>
  <a href="docs/screen-catalog.md"><img src="https://img.shields.io/badge/Channels-Mobile%20%2B%20Web%20Portal-334155.svg?style=for-the-badge" alt="Mobile and Web"/></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-059669.svg?style=for-the-badge" alt="MIT License"/></a>
</p>

[Live Demo](https://faewon.github.io/eKYC-Prototype/) •
[Feature Overview](#feature-overview-prototype-scope) •
[Architecture](#system-architecture) •
[Quick Start](#quick-start) •
[Verification](#verification--tests) •
[Docs Index](docs/README.md)

</div>

---

> [!IMPORTANT]
> **WHAT THIS PROTOTYPE SHOWCASES**
>
> **eKYC-Prototype** models an end-to-end digital retail banking account-opening system for a fictional Vietnamese bank (**Ngân hàng ABC**). It connects two real-time interactive surfaces — **ABC Mobile (`mobile.html`)** and **Operations Portal (`website.html`)** — over a shared browser state engine (`app-db.js`) with zero build tools or backend setup.

> [!WARNING]
> **Prototype Scope & Limitations**
> - All state, transactions, audit logs, and integration logs persist in browser `localStorage` (`abc_bank_live_v1`). Clearing site data resets the demo.
> - SMS OTP codes are generated locally and displayed in a clickable in-app SMS banner; no real SMS gateway is called.
> - CCCD capture, OCR, liveness verification, AML screening, and Core Banking account issuance (`openAccount` / `queryByRequestId`) are client-side simulations designed for BA/UX walkthroughs and requirements validation.
> - Default demo login for the activated mobile account is `0912345678` / `AbcBank@2026`.

---

## Screenshots

### Live Product Showcase (`index.html`)
<img src="assets/screenshot-showcase.png" alt="ABC Bank Product Showcase" width="100%"/>

### ABC Mobile — Home, Savings Pots & Cashflow Analytics (`mobile.html`)
<img src="assets/screenshot-mobile.png" alt="ABC Mobile 3-Screen Gallery" width="100%"/>

### Operations Portal — Case Detail Workbench & Document Inspector (`website.html`)
<img src="assets/screenshot-portal.png" alt="Operations Portal Case Detail" width="100%"/>

### Operations Portal — 7-Day Trend Dashboard (`website.html`)
<img src="assets/screenshot-dashboard.png" alt="Operations Portal Dashboard" width="100%"/>

---

## Feature Overview (Prototype Scope)

| Capability | What the code actually does |
| :--- | :--- |
| **Live Showcase (`index.html`)** | Embeds interactive `Operations Portal` and `ABC Mobile` side-by-side with live telemetry counts, Light/Dark theme sync, and 1-click demo reset. |
| **5-Step Mobile eKYC (`mobile.html`)** | Validates VN mobile regex, generates 6-digit OTP with 120s countdown, creates/resumes `DRAFT` records, simulates 2-sided CCCD shutter capture & 3-step Liveness, reviews data (`SCR-M03-04`), and evaluates the Rule Engine on submit. |
| **Post-Login Banking App (`mobile.html`)** | 4-tab native navigation (*Trang chủ, Tiết kiệm, Thống kê, Cá nhân*) + dedicated *Cài đặt* screen: 3D flip debit card (masked by default), top-up & transfers with push notification banners, daily eKYC limit enforcement, savings pots, external-only net cashflow analytics, transaction receipts, virtual card, and trusted device revocation. |
| **Operations Workbench (`website.html`)** | Live SLA exception queue, bulk triage actions, right slide-over quick drawer, `Ctrl+K` Command Palette, 2-column case detail with PII mask/unmask (`P`), keyboard shortcuts (`A`/`S`/`R`/`P`), Consolidated Risk Score (0–100), and inline CCCD Document Inspector (zoom/rotate/high contrast). |
| **Core, Reports & Admin (`website.html`)** | Core Banking `queryByRequestId` reconciliation, multi-filter search with real `.csv` export, 7-day SVG trend line chart + hover tooltip, User management, RBAC matrix with live Segregation-of-Duties (SoD) warning, Business Parameters, Catalog Manager, Visual Rule Engine, Audit Log, and Integration Log. |

---

## System Architecture

```mermaid
flowchart TD
    subgraph Customer_Channel["ABC MOBILE (mobile.html · 390x844)"]
        Onboard["5-Step eKYC Onboarding\n(OTP · CCCD · Liveness · Review · Terms)"]
        Track["Application Tracking\n(Status · Supplement · Activate)"]
        BankApp["4-Tab Banking App\n(3D Card · Pots · Cashflow · Profile & Settings)"]
    end

    subgraph Shared_Engine["CLIENT-SIDE ENGINE (app-db.js · localStorage)"]
        RuleEngine["Live Rule Engine\n(eKYC Threshold · CIF Conflict · AML Tier 2)"]
        StateStore[("Persisted State\nApplications · CIFs · Audit & API Logs · Notifications")]
    end

    subgraph Ops_Channel["OPERATIONS PORTAL (website.html · 1440x900)"]
        Queue["SLA Queue & Bulk Triage\n(Slide-over Drawer · Ctrl+K Palette)"]
        Dossier["Case Detail Workbench\n(Risk Score · Document Inspector · CIF Diff)"]
        Admin["Dashboard, Reports & Admin\n(7d Trend · CSV · RBAC SoD · Rules · Logs)"]
    end

    Onboard -->|"submitApplication"| RuleEngine
    RuleEngine --> StateStore
    StateStore -->|"storage event + push banner"| Track
    StateStore -->|"storage event + push banner"| BankApp
    StateStore -->|"live sync + toast"| Queue
    Queue --> Dossier
    Dossier -->|"approve / reject / supplement / reconcile"| StateStore
    Admin -->|"update rules / params / catalogs"| StateStore
```

---

## Quick Start

No build step or server installation is required.

1. Clone the repository:
   ```bash
   git clone https://github.com/Faewon/eKYC-Prototype.git
   cd eKYC-Prototype
   ```
2. Open `index.html` directly in your browser (or serve locally):
   ```bash
   python3 -m http.server 8080
   ```
   Then visit `http://localhost:8080`.
3. Follow the 3-minute walkthrough in [docs/demo.md](docs/demo.md).

---

## Verification & Tests

Run the automated business-logic test suite (`app-db.js`) using Node's built-in test runner:

```bash
node --test tests/test_app_db.mjs
```

Run static syntax, link, and design-hygiene verification:

```bash
python3 scripts/check_project.py
```

Regenerate `assets/banner.png` (requires Pillow):

```bash
python3 scripts/build_banner.py
```

---

## Repository Structure

```text
eKYC-Prototype/
├── index.html                  # Product Showcase (Live Dual Preview)
├── mobile.html                 # ABC Mobile app (eKYC + 4-tab Banking + Settings)
├── website.html                # Operations Portal (Queue, Workbench, Reports, Admin)
├── styles.css                  # Shared Ink Light / Ink Dark design tokens
├── icons.js                    # Unified 16/18px SVG line icons + theme sync
├── app-db.js                   # Shared state machine, Rule Engine & risk scoring
├── assets/banner.png           # Repository banner
├── docs/                       # Architecture, design system, SRS screen catalog, demo
├── scripts/                    # Banner generator and static project verification
├── tests/                      # Automated unit tests for app-db.js
└── .github/workflows/ci.yml    # GitHub Actions CI
```

See [docs/README.md](docs/README.md) for full documentation.
