# Furcoat (Bear Tracks Modern) — Master Handoff & Context Anchor

> **Token-Saving Rule:** Read this file first. Only open other files explicitly relevant to your current task. Do not re-read the entire repo.

## Project Goal
Cross-browser Manifest V3 extension (Chrome + Firefox / Zen Browser) that visually modernizes U of A Bear Tracks (`https://*.beartracks.ualberta.ca/*`) with clean styling, optional dark mode, and safe read-only UX helpers.

## Non-Goals
- No enrollment, registration, or form automation.
- No scraping, polling, or background API requests.
- No server, telemetry, analytics, or remote assets.

## Hard Safety Rules (Never Violate)
1. **100% client-side, read-only DOM enhancement.** Zero external network calls, zero `fetch()`/`XHR`, zero remote scripts/CSS.
2. **Minimal permissions:** `storage` + `https://*.beartracks.ualberta.ca/*` only.
3. **Never touch auth, forms, or postbacks.** Do not alter CCID SSO, MFA pages, cookies, tokens, or hidden PeopleSoft fields (`ICAction`, `ICSID`, `ICStateNum`).
4. **Never mutate form structure.** Do not reorder, wrap, detach, or replace `<input>`, `<select>`, `<form>`, or PeopleSoft buttons—style via scoped CSS only.
5. **Frame-aware & instant fallback.** Use `"all_frames": true` and `"run_at": "document_start"`. Scope all CSS under `:root[data-bt-modern="on"]` so toggling off restores stock Bear Tracks instantly without reload.
6. **Cross-browser MV3.** Include `browser_specific_settings.gecko` (with `data_collection_permissions.required: ["none"]`). Wrap any injected UI in Shadow DOM.

## Git, Versioning & Release Rules
1. **Never push to GitHub without explicit instruction.** Keep changes local until the user explicitly asks to push.
2. **Never create or push a new release/version tag (e.g., `v0.1.1`) without explicit instruction.** Do not bump `version` in `manifest.json` or push `v*` tags on your own.
3. **Pushing to `main` ≠ cutting a release.** Features and fixes are added incrementally on `main`; only tag a new release when the user explicitly says so.
4. **Release automation:** Pushing a `v*` tag triggers `.github/workflows/firefox-release.yml` to lint, package `furcoat.zip`, and submit the update to Firefox Add-ons (AMO). In the future, Chrome Web Store and Edge Add-ons submission workflows should follow the same tag-triggered release pattern so every store updates together from one release tag.

## Directory Layout & Responsibilities
```text
beartracks-skin/
├── devs/
│   ├── AGENT.md          # This file: context anchor, rules, status, next action
│   ├── ARCHITECTURE.md   # MV3 blueprint, CSS strategy, Shadow DOM, PeopleSoft guardrails
│   ├── PHASES.md         # Phased roadmap (Phase 1–4)
│   └── CHANGELOG.md      # Concise session-to-session change log
├── manifest.json         # (Phase 2) Cross-browser MV3 manifest
├── src/
│   ├── content.js        # (Phase 2) Early toggle applicator + storage listener
│   ├── theme.css         # (Phase 2) Scoped design tokens & overrides (:root[data-bt-modern="on"])
│   └── popup/
│       ├── popup.html    # (Phase 2) Extension popup UI
│       ├── popup.js      # (Phase 2) Toggle read/write via browser/chrome.storage.local
│       └── popup.css     # (Phase 2) Popup styling
└── icons/                # (Phase 2/3) Extension icons (16/48/128px)
```

## Current Status
- **Phase:** Phase 3/4 — Mobile Section-Menu Flow & Persistent Stock-View Restore FAB (**v0.1.0 built & packaged**)
- **Completed:**
  - Verified live U of A Fluid Home DOM (`#PT_HEADER`, `#HOMEPAGE_SELECTOR$PIMG`, `.ps_grid-row.nuitile`, `.nuilp`, `[id^="PTNUI_LAND_REC_GROUPLET_LBL"]`).
  - Built `src/home.js` (Shadow DOM M3 Home shell, Google Account-style expanding search dropdown with grouped results + keyboard navigation + zero-flash M3 transition overlay).
  - Built `src/search-index.js` (local static student search index: classes, add/drop/swap, waitlist, schedule, exams, grades, transcripts, tuition/fees, T2202, awards, holds, alerts).
  - Packaged `furcoat.zip` for Flatpak/Snap Zen Browser loading.
- **Exact Next Action:**
  Reload `furcoat.zip` in Zen Browser, test search dropdown + zero-flash sidebar navigation, then share screenshots of inner pages to polish next.
