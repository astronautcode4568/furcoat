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
├── manifest.json         # Cross-browser MV3 manifest
├── scripts/
│   └── build-userscript.mjs  # Builds standalone docs/downloads/furcoat.user.js for Safari
├── src/
│   ├── content.js        # Early toggle applicator, storage listener, restore FAB, userscript pill
│   ├── theme.css         # Scoped design tokens & overrides (:root[data-bt-modern="on"])
│   └── popup/
│       ├── popup.html    # Extension popup UI
│       ├── popup.js      # Toggle read/write via browser/chrome.storage.local
│       └── popup.css     # Popup styling
├── docs/
│   ├── downloads/furcoat.user.js  # Generated Safari userscript (iOS / iPadOS / macOS)
│   ├── install/ios.html           # Safari-gated 5-step install guide + live detection
│   └── assets/install/ios-step-*.svg  # Mobile-friendly step illustrations
└── icons/                # (Phase 2/3) Extension icons (16/48/128px)
```

## Safari Support (iOS, iPadOS & macOS — Userscript Mode)
To support **iOS, iPadOS, and macOS Safari** at **$0 cost** (no Xcode, no $99/yr Apple Developer Program fee, and **no reverse proxy**), Furcoat ships a generated single-file userscript for the free, open-source **Userscripts** Safari extension:

1. **Architecture:** `scripts/build-userscript.mjs` bundles `src/theme.css` + all 7 `src/*.js` content scripts (in `manifest.json` order) into `docs/downloads/furcoat.user.js` with:
   - `@match https://beartracks.ualberta.ca/*` and `https://*.beartracks.ualberta.ca/*`
   - `@match https://astronautcode4568.github.io/furcoat/*` (**install-detection probe only**)
   - `@run-at document-start` and `@grant none`
   - A lightweight `browser.storage.local` + `storage.onChanged` shim backed by origin-scoped `localStorage` (`fc_us_` prefix).
   - `globalThis.__FURCOAT_USERSCRIPT__ = true`, which enables the compact bottom-right **Furcoat** in-page pill (`syncUserscriptToggle()` in `src/content.js`) for ON/OFF and System/Light/Dark theme switching without a toolbar popup.
2. **Hard rule for the GitHub Pages probe:** On `astronautcode4568.github.io`, the userscript may **only** set `document.documentElement.setAttribute("data-furcoat-userscript", VERSION)` and dispatch `furcoat-userscript-ready`, then **immediately `return`**. Never inject Bear Tracks CSS, storage shims, or UI modules on non-Bear-Tracks hosts.
3. **Maintenance rule:** Whenever you modify `manifest.json`, `src/theme.css`, or any `src/*.js` content script, **always rebuild the userscript** before committing:
   ```bash
   node scripts/build-userscript.mjs
   node --check docs/downloads/furcoat.user.js
   ```
4. **iOS Safari UX rules (`docs/install/ios.html`):**
   - Detect real iOS/iPadOS Safari vs. Chrome (`CriOS`), Firefox (`FxiOS`), Edge (`EdgiOS`), and in-app WebViews; prompt non-Safari visitors to open the page in Safari first.
   - Keep the top hero/gate CTA pointing to `#ios-steps` (not directly to the raw `.user.js` file).
   - Explicitly tell users that seeing raw `.js` code in Step 4 is **normal** on iOS Userscripts — they must tap **Page Menu / Extensions icon → Userscripts → Tap to Install** (with a `download="furcoat.user.js"` Files-app fallback).
   - Step 5 uses the `data-furcoat-userscript` attribute / `furcoat-userscript-ready` event to display live installation status.
5. **macOS note:** The exact same `furcoat.user.js` + Userscripts extension works on macOS Safari at $0 cost (no App Store extension fee needed).

## Current Status
- **Phase:** Phase 3/4 — Mobile Section-Menu Flow & Persistent Stock-View Restore FAB (**v0.1.0 built & packaged**)
- **Completed:**
  - Verified live U of A Fluid Home DOM (`#PT_HEADER`, `#HOMEPAGE_SELECTOR$PIMG`, `.ps_grid-row.nuitile`, `.nuilp`, `[id^="PTNUI_LAND_REC_GROUPLET_LBL"]`).
  - Built `src/home.js` (Shadow DOM M3 Home shell, Google Account-style expanding search dropdown with grouped results + keyboard navigation + zero-flash M3 transition overlay).
  - Built `src/search-index.js` (local static student search index: classes, add/drop/swap, waitlist, schedule, exams, grades, transcripts, tuition/fees, T2202, awards, holds, alerts).
  - Packaged `furcoat.zip` for Flatpak/Snap Zen Browser loading.
- **Exact Next Action:**
  Reload `furcoat.zip` in Zen Browser, test search dropdown + zero-flash sidebar navigation, then share screenshots of inner pages to polish next.
