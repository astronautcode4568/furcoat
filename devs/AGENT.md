# Furcoat (Bear Tracks Modern) — Master Handoff & Context Anchor

> **Token-Saving Rule:** Read this file first. Only open other files explicitly relevant to your current task. Do not re-read the entire repo.

## Project Goal
Cross-browser Manifest V3 extension (Chrome + Firefox / Zen Browser) that visually modernizes U of A Bear Tracks (`https://*.beartracks.ualberta.ca/*`) with clean styling, optional dark mode, and safe read-only UX helpers.

## Non-Goals
- No enrollment, registration, or form automation.
- No scraping, polling, or background API requests.
- No server, telemetry, analytics, or remote assets.

## Hard Safety Rules (Never Violate)
1. **100% client-side, read-only DOM enhancement.** Zero analytics, zero telemetry, zero remote scripts/CSS, and zero user-data uploads. The **only** permitted network request inside the extension is the anonymous, read-only version check against `https://astronautcode4568.github.io/furcoat/downloads/version.json` (cached 6 hours) to surface update notifications.
2. **Minimal permissions:** `storage` + `https://*.beartracks.ualberta.ca/*` only.
3. **Never touch auth, forms, or postbacks.** Do not alter CCID SSO, MFA pages, cookies, tokens, or hidden PeopleSoft fields (`ICAction`, `ICSID`, `ICStateNum`).
4. **Never mutate form structure.** Do not reorder, wrap, detach, or replace `<input>`, `<select>`, `<form>`, or PeopleSoft buttons—style via scoped CSS only.
5. **Frame-aware & instant fallback.** Use `"all_frames": true` and `"run_at": "document_start"`. Scope all CSS under `:root[data-bt-modern="on"]` so toggling off restores stock Bear Tracks instantly without reload.
6. **Cross-browser MV3.** Include `browser_specific_settings.gecko` (with `data_collection_permissions.required: ["none"]`). Wrap any injected UI in Shadow DOM.

## Git, Versioning & Release Rules
1. **Never push to GitHub without explicit instruction.** Keep changes local until the user explicitly asks to push.
2. **Never create or push a new release/version tag (e.g., `v0.1.1`) without explicit instruction.** Do not push `v*` tags on your own.
3. **Pushing to `main` ≠ cutting a release.** Features and fixes are added incrementally on `main`; only tag a new release when the user explicitly says so.
4. **Release automation:** Pushing a `v*` tag triggers `.github/workflows/firefox-release.yml` to lint, package `furcoat.zip`, and submit the update to Firefox Add-ons (AMO). In the future, Chrome Web Store and Edge Add-ons submission workflows should follow the same tag-triggered release pattern so every store updates together from one release tag.
5. **AMO `0.1.2` note:** The plain version number `0.1.2` was previously uploaded and deleted on Mozilla AMO, and AMO does not allow reusing deleted version numbers. When releasing `0.1.2`, use **`0.1.2-beta`** for that release.

## Issue Tracking, Cross-Platform & Quality Rules (Mandatory)
1. **GitHub Issue for every bug, issue, or feature:**
   - Before implementing any bug fix, issue, or new feature, create a GitHub Issue in `astronautcode4568/furcoat`.
   - Post concise progress comments on that issue at every meaningful step of the work.
   - Close the issue once the change is implemented, verified, and ready.
2. **Cross-platform / multi-version parity:**
   - Every feature change or bug fix MUST be applied consistently across **all** supported targets: Chrome, Edge, Firefox/Zen (MV3 extension) **and** Safari iOS/iPadOS/macOS (`docs/downloads/furcoat.user.js`).
   - Always keep the Safari userscript base version synced with `manifest.json` (`<manifest.version>-s<n>`, e.g. `0.1.1-s2`).
   - Always repackage `furcoat.zip` after any change to `manifest.json` or `src/` so desktop/Zen testing stays in sync (using `python3` `zipfile` — `zip` CLI may not be installed).
3. **Mobile-friendly & responsive:**
   - Every UI change MUST be mobile-friendly and responsive across phone (`≤ 680px`), tablet (`681–1024px`), and desktop viewports with touch-friendly controls (`≥ 44px` tap targets where practical).
4. **Zero regressions:**
   - Changes MUST NOT break any previous functionality, authentication/SSO/MFA, PeopleSoft form controls, or the instant stock-view fallback.

## Strict Browser Access & Read-Only Policy (Bear Tracks Sessions)
Whenever granted temporary access to a user's Bear Tracks browser session:
1. **Manual Login Gate:** Open `https://www.beartracks.ualberta.ca/` and immediately pause for manual CCID/MFA login. Never type credentials, interact with SSO/MFA fields, or read/store cookies, tokens, or session storage.
2. **Allowlist-Only Navigation:** Only visit the exact Bear Tracks pages/URLs explicitly named or navigated to by the user. Never follow links to other portals, tabs, sub-menus, or tiles outside the approved list.
3. **Zero State-Changing or Private Interactions:** Never click or alter any settings (including language/locale, notification, display, accessibility, or profile settings), never interact with classes/courses/enrollment/carts/swaps/drops/waitlists or finances/payments, and never modify form inputs or submit write/postback actions.
4. **Zero Personal Data Storage/Logging:** Never view, copy, log, screenshot, or store private/personal info (grades, transcripts, student ID, CCID, email, phone, address, SIN, banking/payment info, holds, or advising notes). Record only sanitized structural DOM/CSS/frame/network-domain metadata.
5. **Immediate Hard Stop:** If any click or navigation triggers a confirmation dialog, warns about unsaved changes, opens an unexpected/private page, or appears to alter state in any way, STOP immediately and report what happened.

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
│   ├── downloads/furcoat.user.js      # Generated Safari userscript (iOS / iPadOS / macOS)
│   ├── install/ios.html               # Safari-gated 5-step install guide + live detection
│   └── assets/install/ios-step-*.svg  # Mobile-friendly step illustrations
└── icons/                # (Phase 2/3) Extension icons (16/48/128px)
```

## Safari Support (iOS, iPadOS & macOS — Userscript Mode)
To support **iOS, iPadOS, and macOS Safari** at **$0 cost** (no Xcode, no $99/yr Apple Developer Program fee, and **no reverse proxy**), Furcoat ships a generated single-file userscript for the free, open-source **Userscripts** Safari extension:

1. **Architecture:** `scripts/build-userscript.mjs` bundles `src/theme.css` + the PeopleSoft `src/*.js` content scripts into `docs/downloads/furcoat.user.js` with:
   - `@match https://beartracks.ualberta.ca/*` and `https://*.beartracks.ualberta.ca/*`
   - `@match https://astronautcode4568.github.io/furcoat/*` (**install-detection probe only**)
   - `@noframes`, `@run-at document-start`, and `@grant none`
   - A lightweight `browser.storage.local` + `storage.onChanged` shim backed by origin-scoped `localStorage` (`fc_us_` prefix).
   - `globalThis.__FURCOAT_USERSCRIPT__ = true`, which enables the compact bottom-right **Furcoat** in-page pill (`syncUserscriptToggle()` in `src/content.js`) for ON/OFF and System/Light/Dark theme switching without a toolbar popup.
2. **Homepage (`src/landing.js`) excluded on Safari Userscript (Hard Stability Rule):**
   - `src/landing.js` is **intentionally excluded** from `furcoat.user.js` because its full-viewport `position: fixed; height: 100dvh` Shadow DOM (`backdrop-filter`, animated double `42px` `drop-shadow`, and 10+ animated SVG avatars) triggers iOS Safari WebKit tab crashes (*"A problem repeatedly occurred"*) on the public Bear Tracks landing page.
   - PeopleSoft modules (`src/home.js`, `src/header.js`, `src/schedule.js`) and `src/theme.css` are also gated to `/psc/` and `/psp/` routes (`globalThis.__FURCOAT_IS_PEOPLESOFT__`) so the public landing & SSO pages remain untouched and lightweight.
   - Never add `backdrop-filter` to fixed Shadow DOM overlays in userscript mode (`src/content.js` pill/panel uses opaque dark surfaces).
3. **Mandatory Userscript Version Rule (Update After EVERY Edit):**
   - `USERSCRIPT_VERSION` in `scripts/build-userscript.mjs` tracks `manifest.json`'s base version with a `-s<n>` suffix (e.g., `0.1.1-s2`, displayed as `v0.1.1-s2` in the header comment and `@version 0.1.1-s2` in the userscript metadata).
   - **After EVERY edit** that affects `furcoat.user.js` (no matter how big or small — any change to `scripts/build-userscript.mjs`, `src/theme.css`, or any bundled `src/*.js`), you **MUST**:
     1. Increment the `-s<n>` counter (and keep the base version synced with `manifest.json`, e.g. `0.1.1-s2` → `0.1.1-s3`).
     2. Update the `?v=<USERSCRIPT_VERSION>` cache-busting query param and label on `docs/install/ios.html` so iOS Safari never serves a stale cached script.
     3. Rebuild and syntax-check:
        ```bash
        node scripts/build-userscript.mjs
        node --check docs/downloads/furcoat.user.js
        ```
4. **Hard Rule for the GitHub Pages Probe:** On `astronautcode4568.github.io`, the userscript may **only** set `document.documentElement.setAttribute("data-furcoat-userscript", VERSION)` and dispatch `furcoat-userscript-ready`, then set `globalThis.__FURCOAT_SKIP_MODULES__ = true` and **immediately `return`**. Never inject Bear Tracks CSS, storage shims, or UI modules on non-Bear-Tracks hosts.
5. **iOS Safari UX Rules (`docs/install/ios.html`):**
   - Detect real iOS/iPadOS Safari vs. Chrome (`CriOS`), Firefox (`FxiOS`), Edge (`EdgiOS`), and in-app WebViews; prompt non-Safari visitors to open the page in Safari first.
   - Keep the top hero/gate CTA pointing to `#ios-steps` (not directly to the raw `.user.js` file).
   - Explicitly tell users that seeing raw `.js` code in Step 4 is **normal** on iOS Userscripts — they must tap **Page Menu / Extensions icon → Userscripts → Tap to Install** (with a `download="furcoat.user.js"` Files-app fallback).
   - Step 5 uses the `data-furcoat-userscript` attribute / `furcoat-userscript-ready` event to display live installation status.
6. **macOS Note:** The exact same `furcoat.user.js` + Userscripts extension works on macOS Safari at $0 cost (no App Store extension fee needed).

## Current Status
- **Phase:** Phase 3/4 — Mobile Section-Menu Flow & Persistent Stock-View Restore FAB (**v0.1.0 built & packaged**)
- **Completed:**
  - Verified live U of A Fluid Home DOM (`#PT_HEADER`, `#HOMEPAGE_SELECTOR$PIMG`, `.ps_grid-row.nuitile`, `.nuilp`, `[id^="PTNUI_LAND_REC_GROUPLET_LBL"]`).
  - Built `src/home.js` (Shadow DOM M3 Home shell, Google Account-style expanding search dropdown with grouped results + keyboard navigation + zero-flash M3 transition overlay).
  - Built `src/search-index.js` (local static student search index: classes, add/drop/swap, waitlist, schedule, exams, grades, transcripts, tuition/fees, T2202, awards, holds, alerts).
  - Packaged `furcoat.zip` for Flatpak/Snap Zen Browser loading.
- **Exact Next Action:**
  Reload `furcoat.zip` in Zen Browser, test search dropdown + zero-flash sidebar navigation, then share screenshots of inner pages to polish next.
