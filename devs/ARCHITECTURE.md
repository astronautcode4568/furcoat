# Architecture & Technical Guardrails

## 1. MV3 Manifest Blueprint (Target: Phase 2)
```json
{
  "manifest_version": 3,
  "name": "Furcoat",
  "version": "0.1.0",
  "description": "Clean, read-only visual modernization for U of A Bear Tracks.",
  "permissions": ["storage"],
  "host_permissions": ["https://*.beartracks.ualberta.ca/*"],
  "browser_specific_settings": {
    "gecko": {
      "id": "furcoat@local",
      "strict_min_version": "109.0"
    }
  },
  "action": {
    "default_popup": "src/popup/popup.html"
  },
  "content_scripts": [
    {
      "matches": ["https://*.beartracks.ualberta.ca/*"],
      "js": ["src/content.js"],
      "css": ["src/theme.css"],
      "run_at": "document_start",
      "all_frames": true
    }
  ]
}
```
- No `background` service worker needed for Phases 2–3.
- Use `globalThis.browser ?? globalThis.chrome` in JS for Chrome/Firefox compatibility.

## 2. CSS Token Strategy — Material Design 3 & Mobile-First
All rules are strictly scoped behind `:root[data-bt-modern="on"]` and default to following system preference (`prefers-color-scheme`) with user override via `[data-bt-theme="light"|"dark"]`.

**Zero external dependencies:** M3 tokens (color roles, 4/8dp spacing, shape radii, tonal elevation, state layers) are authored in pure local CSS—no Material UI JS/npm runtime, no remote fonts/CDNs.

**Mobile-first:** Base styles target narrow/touch viewports (minimum 44–48px touch targets, stacked spacing, full-width pill search, horizontally scrollable chips). `@media (min-width: 768px)` and `@media (min-width: 1024px)` progressively add the desktop left navigation rail and wider centered hero canvas.

| Layer | Scope / Selectors | Purpose |
|---|---|---|
| Tokens | `:root[data-bt-modern="on"]` | M3 roles (`--md-sys-color-surface`, `--md-sys-color-surface-container`, `--md-sys-color-primary` U of A Green `#007C41`, `--md-sys-color-on-surface`, `--md-sys-shape-corner-*`). |
| Home Layout | Bear Tracks Fluid Home | Mirror `myaccount.google.com` with M3 styling: quiet top app bar, left pill nav rail (desktop) / compact nav (mobile), centered hero greeting/avatar, full-pill search bar, assistive chips below. |
| Fluid UI | `.ps_header`, `.ps_box-group`, `.ps_apps_content`, `.ps_button`, `.psc_list` | Modernize PeopleSoft Fluid homepage tiles, header bar, and card grids. |
| Classic UI | `#ptifrmcontent`, `.PSPAGECONTAINER`, `.PSLEVEL1GRID`, `.PSPUSHBUTTON`, `.PSDROPDOWNLIST` | Flatten nested Classic tables, borders, and form controls without changing layout semantics. |
| Dark Mode | `:root[data-bt-modern="on"][data-bt-theme="dark"]` | Override token values only; zero duplicated component selectors. |

**Rule:** Prefer CSS custom properties and safe visual properties (`color`, `background`, `border`, `border-radius`, `box-shadow`, `font-family`, `padding`) over `display` / `position` / `overflow` overrides that can break PeopleSoft absolute/fixed calculations.

## 3. `data-bt-modern` Toggle Lifecycle
1. At `document_start`, `content.js` reads `storage.local` (`enabled`, `theme`).
2. Immediately sets `document.documentElement.dataset.btModern = enabled ? "on" : "off"` (and `dataset.btTheme`).
3. Subscribes to `storage.onChanged` to update `document.documentElement.dataset` live in every frame when toggled from the popup.
4. No page reload required; setting `data-bt-modern="off"` disables every CSS rule instantly.

## 4. Shadow DOM Isolation Plan (Phase 4)
Any injected UI widget (e.g., quick-jump drawer, read-only GPA summary):
- Creates a single host element (e.g., `<div id="bt-modern-root">`) appended to `document.body` (top frame only, `window === window.top`).
- Attaches `attachShadow({ mode: "open" })` so PeopleSoft stylesheets never leak in and extension styles never leak out.
- Never mounts inside `<form>` elements or near PeopleSoft postback containers.

## 5. PeopleSoft Silent-Failure Checklist
| Risk | Why It Breaks | Prevention |
|---|---|---|
| **Nested iframes** | Classic content renders inside `#ptifrmtgtframe` or cross-frame containers; root-only styles miss it. | `"all_frames": true` in manifest; `content.js` applies `data-bt-modern` in every frame. |
| **FOUC (Flash of Unstyled Content)** | Late injection causes stock PeopleSoft to flash before theme applies. | `"run_at": "document_start"` for both CSS and JS. |
| **AJAX partial DOM refreshes** | PeopleSoft swaps sections via `submitAction_win0` / XHR, replacing DOM nodes. | Pure CSS overrides apply automatically to new nodes; if Phase 4 adds observers, use a debounced `MutationObserver` scoped strictly to read-only containers and disconnect when toggled off. |
| **Form serialization** | Wrapping/reordering `<input>`, `<select>`, `<form>`, or hidden fields (`ICAction`, `ICSID`, `ICStateNum`) breaks postbacks silently. | Never mutate form DOM structure. CSS styling only. |
| **CCID SSO / MFA pages** | Redirects through `login.ualberta.ca` or MFA prompts could be disrupted. | Host permission is strictly `https://*.beartracks.ualberta.ca/*`. Never inject into SSO/MFA origins. |
| **CSS specificity wars** | PeopleSoft uses inline styles and deep ID selectors. | Keep selectors minimal and predictable; avoid blanket `* { ... !important }` resets. |
