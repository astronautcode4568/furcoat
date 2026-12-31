<div align="center">

<img src="docs/assets/furcoat-logo.svg" alt="Furcoat logo" width="96" height="96" />

# Furcoat

**UAlberta BearTracks Wrapper** — a clean, read-only Material 3 modernization for University of Alberta Bear Tracks.

<img src="demo/flow-frames/07-end-card.png" alt="Furcoat — Material 3 modernization for U of A Bear Tracks" width="100%" />

Fast, privacy-first, mobile-friendly, and 100% client-side.

<p>
  <a href="https://github.com/astronautcode4568/furcoat/releases/latest">
    <img src="https://img.shields.io/github/v/release/astronautcode4568/furcoat?include_prereleases&style=for-the-badge&color=005229&label=release" alt="Latest Release" />
  </a>
  <img src="https://img.shields.io/badge/Manifest-V3-1a73e8?style=for-the-badge" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Browsers-Chrome%20%7C%20Firefox%20%7C%20Zen-4285F4?style=for-the-badge" alt="Browsers" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-0f9d58?style=for-the-badge" alt="Zero Telemetry" />
</p>

[Website](https://astronautcode4568.github.io/furcoat/) · [Download Latest](https://github.com/astronautcode4568/furcoat/releases/latest) · [SHA-256 Checksums](docs/downloads/SHA256SUMS.txt) · [Features](#whats-inside) · [Install](#install-furcoat) · [Tutorials](#tutorials) · [Privacy](#privacy--safety) · [FAQ](#faq)

</div>

---

> [!NOTE]
> **Unofficial student project.** Furcoat is not affiliated with, endorsed by, or maintained by the University of Alberta. It runs purely in your browser and never modifies your enrollment, registration, grades, or PeopleSoft form submissions.

## Before & After

| Stock Bear Tracks | Furcoat (Material 3) |
| :---: | :---: |
| ![Stock Bear Tracks dashboard](demo/flow-frames/01-stock-dashboard.png) | ![Furcoat Material 3 dashboard](demo/screenshots/02-furcoat-home.png) |
| Classic PeopleSoft tiles & headers | Clean Material 3 shell with instant search & one-click fallback |

---

## What's Inside

### Modern Home & Unified Navigation
- **Material 3 dashboard** inspired by Google Account (`myaccount.google.com`), wrapped in isolated Shadow DOM so it never breaks PeopleSoft internals.
- **Inner-page app bar** with consistent Back, Home, section title, live sidebar tab search, and Sign Out controls across every Bear Tracks section.
- **Unified active sidebar pills** across *Profile*, *Academic Records*, *Financial Account*, *Manage Classes*, and *Schedule*.
- **Light, Dark, & System themes** configurable directly from the extension popup.
- **9 U of A-themed animated SVG avatars** (Golden Bear, Evergreen Pine, River Valley, Grad Cap, Northern Lights, CCIS Lab, Library Owl, Alberta Rockies, Study Mug) with a **Shuffle avatar** option.

### Visual Weekly Schedule & Calendar Export
<p align="center">
  <img src="demo/screenshots/03-furcoat-schedule.png" alt="Furcoat weekly schedule view with Add to Calendar (.ics) button" width="95%" />
</p>

- **Proportional Google Calendar-style week view** rendered strictly read-only from your existing Bear Tracks schedule table.
- **One-click `.ics` export** (RFC 5545 compliant) so you can drop your classes directly into Google Calendar, Apple Calendar, or Outlook.
- **Day & Agenda view** on mobile with bottom-sheet class details.
- The original PeopleSoft schedule table always stays intact underneath — switch back anytime.

### Instant Keyboard-First Search
<p align="center">
  <img src="demo/screenshots/04-furcoat-search.png" alt="Furcoat instant quick search dropdown" width="95%" />
</p>

- Press `Ctrl+K` (or click the search bar) to search Bear Tracks tasks, classes, add/drop/swap, grades, transcripts, tuition, T2202, awards, holds, and live sidebar tabs.
- Keyboard navigation with arrow keys, `Enter`, and `Esc`.
- Runs completely offline against a local static index — zero network calls.

### Designed for Mobile Too
<p align="center">
  <img src="demo/screenshots/05-furcoat-mobile.png" alt="Furcoat mobile layout in light mode (390x844)" width="340" />
</p>

- Responsive **Home → Section Menu → Page** mobile navigation flow modeled after mobile Google Account.
- Safe-area `100dvh` search sheets, touch-friendly controls, and horizontal table scrolling.
- Automatic mobile detection across phone browsers and narrow windows (`≤ 680px`).

### Built-In Safety & Instant Fallback

- **One-click fallback to Stock Bear Tracks** with zero page reload.
- Whenever Stock view is active, a discreet floating **Enable Furcoat** button appears in the bottom-right corner so you can jump right back in.
- **reCAPTCHA and SSO pages are untouched** so authentication and MFA always work normally.

---

## Install Furcoat

Download the latest **`furcoat.zip`** from the [Releases page](https://github.com/astronautcode4568/furcoat/releases/latest) (or clone this repo).

### Chrome, Edge, Brave & Arc (Chromium)

1. Download **`furcoat.zip`** from the [latest release](https://github.com/astronautcode4568/furcoat/releases/latest) and **unzip** it into a folder you'll keep (for example, `~/Extensions/furcoat`).
2. Open your browser's extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. Toggle **Developer mode** **ON** (top-right corner).
4. Click **Load unpacked**.
5. Select the unzipped folder containing `manifest.json`.
6. Open [beartracks.ualberta.ca](https://beartracks.ualberta.ca) and enjoy.

### Firefox & Zen Browser

#### Temporary load (quickest for testing)
1. Download **`furcoat.zip`** from the [latest release](https://github.com/astronautcode4568/furcoat/releases/latest).
2. Open `about:debugging#/runtime/this-firefox` in your browser.
3. Click **Load Temporary Add-on…**.
4. Select `furcoat.zip` (or the `manifest.json` file inside the unzipped folder).
5. Open [beartracks.ualberta.ca](https://beartracks.ualberta.ca).

> [!TIP]
> On Flatpak or Snap builds of Zen Browser / Firefox, loading the single `furcoat.zip` archive works smoothly without folder permission issues.

### Load From Source

```bash
git clone https://github.com/astronautcode4568/furcoat.git
cd furcoat
```

Then load the repository folder as an unpacked extension using the steps above.

---

## Tutorials

### 1. Export your class schedule to Google Calendar / Apple Calendar

1. Sign in to Bear Tracks and open **My Schedule & Exams**.
2. Furcoat automatically displays your classes in the modern proportional week view.
3. Click **Export `.ics`** in the top-right corner of the schedule header.
4. Import the downloaded `.ics` file:
   - **Google Calendar:** Settings → *Import & export* → Select file → *Import*
   - **Apple Calendar:** File → *Import…* → Select the `.ics` file
   - **Outlook:** Calendar → *Add calendar* → *Upload from file*

### 2. Switch between Light, Dark, and System themes

1. Click the **Furcoat** icon in your browser toolbar.
2. Under **Theme**, choose **System**, **Light**, or **Dark**.
3. The change applies immediately with no reload.

### 3. Revert to Stock Bear Tracks anytime

Need the original interface for screen sharing, a screenshot, or troubleshooting?

1. Click the **Furcoat** icon in your browser toolbar and toggle the switch **OFF** — Bear Tracks immediately returns to stock with zero reload.
2. When you're ready to come back, either toggle it back **ON** or click the floating **Enable Furcoat** pill in the bottom-right corner of the page.

### 4. Enable the optional local greeting (Name & `@ualberta.ca` email)

By default, Furcoat does **not** read or cache your name or email.

1. On the Furcoat Home screen, use the opt-in prompt (or click the **`?`** icon in the header).
2. Choose **Enable & open Profile**.
3. When you visit your Profile page, Furcoat passively saves your visible display name and `@ualberta.ca` email inside your browser's **local storage only** (`storage.local`).
4. You can clear that cached data and opt out anytime from the same **`?`** popover.

### 5. Use Quick Search like a power user

1. Click the search bar or press **`Ctrl+K`**.
2. Type what you need — e.g. `swap`, `transcript`, `t2202`, `waitlist`, `holds`, or a tab name inside the current section.
3. Use `↑` / `↓` to highlight a result and press `Enter` to jump straight there.

---

## Privacy & Safety

Furcoat is built around strict, non-negotiable guardrails:

| Rule | Guarantee |
| :--- | :--- |
| **100% client-side** | Zero backend servers, zero analytics, zero telemetry, zero remote scripts or fonts. |
| **Zero network requests** | No `fetch()`, no `XMLHttpRequest`, no background scraping or polling. |
| **Minimal permissions** | Requests only `storage` and `https://*.beartracks.ualberta.ca/*`. |
| **Auth & forms untouched** | Never modifies CCID SSO, MFA, cookies, reCAPTCHA, or hidden PeopleSoft fields (`ICAction`, `ICSID`, `ICStateNum`). |
| **Read-only DOM styling** | Never wraps, detaches, or alters form controls. All CSS is scoped under `:root[data-bt-modern="on"]`. |
| **Instant opt-out** | Turning Furcoat off restores stock Bear Tracks immediately without reloading. |

---

## FAQ

**Does Furcoat send my Bear Tracks data anywhere?**
No. There is no server, no analytics, and no external network code anywhere in the extension.

**Can Furcoat accidentally enroll me in or drop a class?**
No. Furcoat is strictly visual and read-only — it has no enrollment, registration, or form automation logic.

**What if Bear Tracks updates and something looks weird?**
Toggle Furcoat off from the toolbar popup (or click **Revert to Stock UI**). You're instantly back on stock Bear Tracks without losing your session.

**Why doesn't Furcoat style Visual Schedule Builder or reCAPTCHA?**
Embedded third-party apps and verification pages are intentionally detected and left untouched so they always render and behave properly.

**What browsers are supported?**
Any Chromium browser supporting Manifest V3 (Chrome, Edge, Brave, Arc, Opera) and Firefox-based browsers with MV3 support (Firefox 109+, Zen Browser).

---

## Project Structure

```text
furcoat/
├── manifest.json          # Cross-browser Manifest V3 configuration
├── src/
│   ├── content.js         # Early toggle applicator, frame detection, restore FAB
│   ├── theme.css          # Scoped Material 3 design tokens & overrides
│   ├── home.js            # Shadow DOM M3 Home dashboard
│   ├── header.js          # Site-wide inner-page app bar & mobile menu flow
│   ├── schedule.js        # Read-only weekly schedule view & .ics exporter
│   ├── search-index.js    # Local static student search index
│   ├── avatars.js         # 9 U of A-themed animated SVG avatars
│   ├── landing.js         # Modernized landing page
│   └── popup/             # Toolbar toggle & theme selector popup
├── demo/                  # Demo mock dashboard & screenshots used in README
└── devs/                  # Architecture notes, roadmap, & changelog
```

---

## Changelog

See [devs/CHANGELOG.md](devs/CHANGELOG.md) for the full release history, starting from **`v0.1.0`**.
