# Design System

Both `ABC Mobile` and `Operations Portal` share a single token stylesheet ([styles.css](../styles.css)) and a unified line-icon library ([icons.js](../icons.js)), refined with the `unslop` design process.

## Color Ramps (Ink Light & Ink Dark)

| Role | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| Page background (`--bg`) | `#F5F7FA` | `#0B0D14` |
| Card surface (`--surface`) | `#FFFFFF` | `#11141C` |
| Raised surface (`--raised`) | `#ECEFF4` | `#1A1E28` |
| Primary text (`--ink-1`) | `#111827` | `#EEF0F5` |
| Secondary text (`--ink-2`) | `#4B5565` | `#A3A9B8` |
| Muted text (`--ink-3`) | `#6B7487` | `#7A8296` |
| Brand accent (`--accent`) | `#0B4F8F` | `#3B82F6` |

## Typography & Spacing Rules

- **Font families:** `Be Vietnam Pro` (UI) + `JetBrains Mono` (`tabular-nums` for balances, account numbers, timestamps, and IDs).
- **Weights:** `400`, `500`, and `600` only (`font-weight >= 700` is enforced to `0` by `scripts/check_project.py`).
- **Casing:** Sentence case across all labels and navigation headers (`text-transform: uppercase` is enforced to `0`).
- **Grid:** 4px spacing scale (`4, 8, 12, 16, 20, 24, 32, 48, 64, 80`).
- **Icons:** Unified 16px/18px `stroke-width="1.5"` SVG icons in `icons.js` (zero emoji icons).
- **Motion:** Single curve `cubic-bezier(0.22, 1, 0.36, 1)` animating `transform` and `opacity` only, with `prefers-reduced-motion` support.
