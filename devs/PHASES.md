# Phased Roadmap

## Phase 1: Context Docs & Safety Spec *(Current)*
- [x] Inspect workspace (confirmed empty).
- [x] Create `devs/AGENT.md`, `devs/ARCHITECTURE.md`, `devs/PHASES.md`, `devs/CHANGELOG.md`.
- [ ] User reviews and approves plan + answers open questions.

## Phase 2: Core MV3 Skeleton & Local Load Test *(Scaffolded)*
- [x] Create `manifest.json` (with `browser_specific_settings.gecko`, `all_frames: true`, `run_at: document_start`).
- [x] Create `src/content.js` (read/listen `storage.local`, toggle `data-bt-modern` and `data-bt-theme`).
- [x] Create `src/theme.css` (minimal M3 token foundation scoped under `:root[data-bt-modern="on"]`).
- [x] Create `src/popup/` (`popup.html`, `popup.js`, `popup.css`) with instant enable/disable toggle and theme selector.
- [ ] Manual load test in Chrome (`chrome://extensions`) and Firefox / Zen Browser (`about:debugging`).
- [ ] Verify zero console errors, no SSO interference, and instant stock fallback on toggle off.

## Phase 3: Visual Polish & U of A Design Tokens *(v0.2.0 Built)*
- [x] Verified real Bear Tracks Fluid Home selectors (`.nuitile`, `.nuilp`, `#PT_HEADER`, `#HOMEPAGE_SELECTOR$PIMG`).
- [x] Build mobile-first Material 3 `myaccount.google.com`-style Home shell in isolated Shadow DOM (`src/home.js`).
- [x] Update `src/theme.css` with real U of A Fluid selectors (light/dark tokens).
- [x] Add `https://beartracks.ualberta.ca/*` match pattern alongside wildcard subdomain.
- [ ] Verify live in Zen Browser / Chrome (toggle on/off, dark/light, tile navigation, inner pages).
- [ ] Add crisp icons (`16/48/128px`).

## Phase 4 (Optional): Read-Only Client-Side Helpers
- Inject only in top frame inside an isolated Shadow DOM (`#bt-modern-root`).
- Candidate helpers (no network requests, pure DOM reads):
  - Quick-jump navigation drawer.
  - Read-only GPA / credit summary parser.
  - Schedule exporter (client-side `.ics` download).
