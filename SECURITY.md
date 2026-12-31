# Security Policy

Furcoat is designed to be a **strictly client-side, privacy-first, read-only** visual modernization for University of Alberta Bear Tracks.

## Supported Versions

| Target | Version | Supported |
| :--- | :--- | :---: |
| MV3 Browser Extension (Chrome, Edge, Firefox, Zen, Brave, Arc) | `0.1.1.2` | Yes |
| Safari Userscript (iOS, iPadOS, macOS) | `0.1.1.2-s2` | Yes |
| Older versions | `< 0.1.1` | No |

## Privacy & Security Guarantees

### 1. Client / Browser-Only Architecture
- Furcoat runs **100% inside your browser**.
- There is **no backend server, no database, no proxy, and no third-party hosting** of user data.
- No remote scripts, remote stylesheets, remote fonts, or external images are loaded inside Bear Tracks.

### 2. Offline-First & Zero Telemetry
- All core features — Material 3 dashboard, inner-page navigation bar, quick search (`Ctrl+K`), weekly schedule view, `.ics` calendar export, avatars, and seasonal homepage themes — operate **completely offline**.
- **Zero telemetry, zero analytics, zero crash reporting, and zero tracking.**
- **Zero data collected** — declared in `manifest.json` via `browser_specific_settings.gecko.data_collection_permissions.required: ["none"]`.
- **Single read-only update check (transparent exception):** The extension performs only one anonymous, read-only HTTP request to `https://astronautcode4568.github.io/furcoat/downloads/version.json` (cached every 6 hours) solely to check whether a newer version is available. No Bear Tracks data, cookies, CCID info, or identifiers are ever sent.

### 3. Minimal Permissions
Furcoat requests only:
- `storage` — to store your local preferences (enabled/disabled toggle, theme, avatar ID, seasonal themes toggle, and optional opt-in cache).
- `https://beartracks.ualberta.ca/*` and `https://*.beartracks.ualberta.ca/*` — to apply visual styling on Bear Tracks only.
- On the Safari Userscript (`furcoat.user.js`), an additional read-only probe match (`https://astronautcode4568.github.io/furcoat/*`) is used solely so the install guide can detect whether the script is installed; no CSS, storage shim, or UI modules ever run on non-Bear-Tracks hosts.

### 4. Opt-In Local Caching Only
- By default, Furcoat does **not** read, parse, or cache your name, `@ualberta.ca` email, program, or major.
- Profile greeting and program/major caching are strictly **opt-in**.
- When enabled, data is stored **only on your own device** inside `browser.storage.local` / `chrome.storage.local` (or origin-scoped `localStorage` with the `fc_us_` prefix in Safari Userscript mode).
- You can clear cached data and opt out anytime from the **Profile** or **`?`** menu with one click.

### 5. Authentication, Forms & Read-Only DOM Safety
- Furcoat **never** modifies, intercepts, or reads CCID SSO logins, MFA prompts, cookies, session tokens, or reCAPTCHA challenges.
- Furcoat **never** alters, wraps, detaches, or submits PeopleSoft form controls or hidden fields (`ICAction`, `ICSID`, `ICStateNum`).
- All injected UI is isolated inside **Shadow DOM**, and visual CSS is scoped under `:root[data-bt-modern="on"]` so toggling Furcoat off restores stock Bear Tracks instantly without reloading.
- Decorative seasonal overlays are strictly homepage-only, non-interactive (`pointer-events: none`), and can be toggled off anytime under the Profile menu.
- Safe DOM APIs (`document.createElement`, `textContent`, and `DOMParser` with `image/svg+xml`) are used for dynamic UI elements and inline SVGs.

### 6. Optional Telemetry Blocker
- Furcoat includes an optional, **off-by-default** toggle to block third-party analytics inside Bear Tracks. It is never enabled automatically.

## Reporting a Vulnerability

If you discover a security or privacy issue in Furcoat:

1. **Do not** post sensitive details, Bear Tracks URLs containing session tokens, or personal student data in a public issue.
2. Open a private report via GitHub **Security Advisories**:  
   https://github.com/astronautcode4568/furcoat/security/advisories/new
3. Include a concise description, affected browser/OS, Furcoat version, and reproduction steps (using sanitized/redacted data only).

We aim to acknowledge reports promptly and release fixes without compromising Bear Tracks authentication or student privacy.
