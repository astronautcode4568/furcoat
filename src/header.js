/*
 * Furcoat — Site-Wide Material Design 3 Inner-Page App Bar (Shadow DOM)
 * Mirrors myaccount.google.com's header across all inner Bear Tracks pages:
 *   Left:   M3 Back button + Bear Tracks / current section title
 *   Center: Expanding M3 pill search bar (filters live side-tabs on current page)
 *   Right:  M3 Home icon button + M3 Sign Out button (replaces 3-dots menu)
 *
 * 100% read-only & client-side. Never mutates PeopleSoft forms or postbacks.
 */
(() => {
  if (window !== window.top) return;

  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const HOST_ID = "furcoat-header-host";

  const ICONS = {
    back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
    home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
    logout: "M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z",
    search: "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
    tab: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z",
    help: "M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z",
    academic: "M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3 1 9l11 6 9-4.91V17h2V9L12 3z",
    trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
    restore: "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18z",
    apps: "M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z",
    schedule: "M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z",
    mail: "M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z",
    drive: "M7.71 3.5 1.15 15l3.43 6 6.55-11.5L7.71 3.5zm8.58 0H9.42l6.55 11.5h6.88L16.29 3.5zM9.73 15 6.3 21h13.12l3.43-6H9.73z",
    book: "M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z",
    link: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"
  };

  let profileState = {
    profileName: "",
    profileEmail: "",
    profileProgram: "",
    profilePlan: "",
    profileSyncConsent: null,
    programSyncConsent: null,
    theme: "system",
    avatarId: null
  };
  if (api?.storage?.local) {
    api.storage.local
      .get(profileState)
      .then((res) => {
        let avatarId = res.avatarId;
        if (!Number.isInteger(avatarId) && globalThis.FURCOAT_AVATARS) {
          avatarId = globalThis.FURCOAT_AVATARS.randomId();
          api.storage.local.set({ avatarId }).catch(() => {});
        }
        profileState = {
          profileName: (res.profileName || "").trim(),
          profileEmail: (res.profileEmail || "").trim(),
          profileProgram: (res.profileProgram || "").trim(),
          profilePlan: (res.profilePlan || "").trim(),
          profileSyncConsent: res.profileSyncConsent ?? null,
          programSyncConsent: res.programSyncConsent ?? null,
          theme: res.theme || "system",
          avatarId: Number.isInteger(avatarId) ? avatarId : 0
        };
      })
      .catch(() => {});

    api.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      const keys = ["profileName", "profileEmail", "profileProgram", "profilePlan", "profileSyncConsent", "programSyncConsent", "theme", "avatarId"];
      if (!keys.some((k) => changes[k])) return;
      keys.forEach((k) => {
        if (!changes[k]) return;
        const v = changes[k].newValue;
        profileState[k] = typeof v === "string" ? v.trim() : v ?? null;
      });
      if (document.getElementById(HOST_ID)) scheduleRender();
    });
  }

  function svgEl(d, size = 20) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    p.setAttribute("fill", "currentColor");
    svg.appendChild(p);
    return svg;
  }

  function isInnerFluidPage() {
    if (root.dataset.btModern !== "on") return false;
    if (root.dataset.btEngine !== "peoplesoft") return false;
    if (root.dataset.btHomeShell === "ready") return false;
    if (document.getElementById("furcoat-home-host")) return false;
    if (document.querySelector('iframe[src*="recaptcha"]')) return false;
    if (!document.querySelector("#PT_HEADER, .ps_header, #PT_HEADER_PANEL, #pthdr2container, .ps_header_bar, header")) return false;
    // Do not mount on Fluid Home tile grid
    if (document.querySelector('.ps_grid-row.nuitile, [id^="PTNUI_LAND_REC"][class*="nuitile"]')) {
      return false;
    }
    return true;
  }

  function readSectionTitle() {
    const el = document.querySelector(
      "#PT_HEADER .ps_header-title, #PT_HEADER .ps_pagetitle, #PT_HEADER [id*='PAGETITLE'], #PT_HEADER h1"
    );
    const txt = el?.textContent?.trim();
    return txt && txt.length <= 48 ? txt : "";
  }

  function readSideTabs() {
    const docs = [document];
    for (const frame of Array.from(document.querySelectorAll("iframe"))) {
      try {
        if (frame.contentDocument) docs.push(frame.contentDocument);
      } catch {
        // Cross-origin frame — safely skip
      }
    }

    const selector = [
      ".ps_vtab .ps_grid-row",
      ".ps_vtab li",
      ".ps_panel_side .ps_grid-row",
      ".ps_panel_side li",
      ".ps_side_panel .ps_grid-row",
      ".ps_side_panel li",
      ".ps_side1 .ps_grid-row",
      ".ps_side1 li",
      ".ps_side_container .ps_grid-row",
      ".ps_side_container li",
      ".ps_pspagecontainer_side .ps_grid-row",
      ".ps_pspagecontainer_side li",
      ".ps_panel-left .ps_grid-row",
      ".ps_left_panel .ps_grid-row",
      ".ps_left_panel li",
      ".psc_list-has-icon .ps_grid-row",
      ".psc_list-has-icon li",
      ".ps_ag-step-item",
      ".ps_ag-step"
    ].join(", ");

    const seen = new Set();
    const items = [];

    const firstText = (el) => (el?.textContent || "").split("\n")[0].trim();

    for (const doc of docs) {
      const rows = Array.from(doc.querySelectorAll(selector));
      for (const row of rows) {
        // Strict priority order: Activity Guide step label first so hidden "Step ID" .ps-label never shadows it
        const label =
          firstText(row.querySelector(".ps_ag-step-link-label .ps_box-value")) ||
          (row.querySelector("[steplabel]")?.getAttribute("steplabel") || "").trim() ||
          (row.getAttribute("steplabel") || "").trim() ||
          firstText(row.querySelector(".ps_ag-step-title")) ||
          Array.from(row.querySelectorAll("a.ps-link, a, .ps-text, .ps-label"))
            .filter((el) => !el.closest(".psc_hidden"))
            .map(firstText)
            .find(Boolean) ||
          firstText(row);
        if (!label || label.length > 60 || seen.has(label.toLowerCase())) continue;
        seen.add(label.toLowerCase());

        const target =
          row.querySelector('.ps_ag-step-button') ||
          row.querySelector('a, [role="link"], [role="button"], [onclick]') ||
          row;
        items.push({ title: label, target });
      }
    }
    return items;
  }

  function readOnPageActions(existingTitles) {
    const candidates = Array.from(
      document.querySelectorAll(
        '.ps_apps_content a.ps-link, .ps_apps_content a.ps-button, .ps_apps_content input.PSPUSHBUTTON, .ps_apps_content .ps_header-group a, .ps_apps_content .PSHYPERLINK'
      )
    );
    const items = [];
    for (const el of candidates) {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const raw = (el.tagName === "INPUT" ? el.value : el.textContent || "").trim().replace(/\s+/g, " ");
      if (!raw || raw.length < 3 || raw.length > 56) continue;
      const key = raw.toLowerCase();
      if (existingTitles.has(key)) continue;
      existingTitles.add(key);
      items.push({ title: raw, subtitle: "On this page", target: el, kind: "action" });
    }
    return items;
  }

  function findBackButton() {
    return document.querySelector(
      '#PT_HEADER a[id*="BUTTON_BACK"], #PT_HEADER a[id*="BACK"], #PT_HEADER a[id*="EXIT"], #PT_HEADER button[id*="BACK"], #PT_HEADER a[aria-label*="Back"], #PT_HEADER a[aria-label*="Return"], #PT_HEADER a[title*="Back"], #PT_HEADER a[title*="Return"], #PT_HEADER a[title*="Exit"], #PT_HEADER .ps_header_back a, #PT_HEADER .psc_back a'
    );
  }

  function findHomeButton() {
    return document.querySelector(
      '#PT_HEADER a[id*="PT_HOME"], #PT_HEADER a[id*="HOME"]:not([id*="HOMEPAGE_SELECTOR"]), #PT_HEADER button[id*="HOME"], #PT_HEADER a[aria-label*="Home"], #PT_HEADER a[title*="Home"], #PT_HEADER .ps_header_home a'
    );
  }

  function navigateHome() {
    const nativeHome = findHomeButton();
    if (nativeHome) {
      nativeHome.click();
      return;
    }
    // Safe fallback to the standard Fluid Home landing page on the same origin/portal path.
    const match = location.pathname.match(/^(\/(?:psc|psp)\/[^/]+\/[^/]+\/[^/]+)\//i);
    if (match) {
      location.href = `${location.origin}${match[1]}/c/NUI_FRAMEWORK.PT_LANDINGPAGE.GBL`;
    } else {
      window.history.back();
    }
  }

  function triggerSignOut() {
    const direct = document.querySelector(
      '#PT_LOGOUT_MENU, a[id*="LOGOUT"], a[href*="cmd=logout"]'
    );
    if (direct) {
      direct.click();
      return;
    }

    const menuBtn = document.querySelector(
      '#PT_HEADER #PT_ACTION_MENU, #PT_HEADER [id*="ACTION_MENU"], #PT_HEADER a[title*="Actions"]'
    );
    if (!menuBtn) return;

    menuBtn.click();
    // Wait briefly for PeopleSoft's popup menu to render the Sign Out link.
    setTimeout(() => {
      const signOutLink =
        document.querySelector('#PT_LOGOUT_MENU, a[id*="LOGOUT"], a[href*="cmd=logout"]') ||
        Array.from(document.querySelectorAll("a")).find(
          (a) => a.textContent.trim().toLowerCase() === "sign out"
        );
      if (signOutLink) signOutLink.click();
    }, 180);
  }

  function buildStyles() {
    return `
      :host {
        all: initial;
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 64px;
        z-index: 2147482000;
        font-family: "Roboto", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        --surface: #f8faf9;
        --surface-high: #e5eae7;
        --surface-card: #ffffff;
        --surface-hover: #dde4e0;
        --on-surface: #191c1a;
        --on-surface-variant: #4f5750;
        --primary: #007c41;
        --accent-bar: #007c41;
        --outline: #c4ccc5;
        --divider: #d6ddd8;
        --shadow: 0 8px 28px rgba(0, 0, 0, 0.14);
      }

      :host([data-theme="dark"]) {
        --surface: #131314;
        --surface-high: #282a2c;
        --surface-card: #1e1f20;
        --surface-hover: #2d2f31;
        --on-surface: #e8eaed;
        --on-surface-variant: #9aa0a6;
        --primary: #6fdba0;
        --accent-bar: #a8c7fa;
        --outline: #3c4043;
        --divider: #333537;
        --shadow: 0 10px 32px rgba(0, 0, 0, 0.5);
      }

      * { box-sizing: border-box; }

      .bar {
        position: relative;
        z-index: 30;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        height: 64px;
        padding: 0 16px;
        background: var(--surface);
        color: var(--on-surface);
        border-bottom: 1px solid var(--outline);
      }

      .left {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex-shrink: 0;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 18px;
        font-weight: 500;
        letter-spacing: -0.01em;
        white-space: nowrap;
      }

      .brand-mark {
        width: 22px;
        height: 22px;
        flex-shrink: 0;
        display: block;
      }

      .section-sep {
        color: var(--on-surface-variant);
        font-weight: 400;
        font-size: 15px;
      }

      .section-name {
        color: var(--on-surface-variant);
        font-weight: 400;
        font-size: 15px;
        max-width: 190px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .icon-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--on-surface);
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        transition: background-color 140ms ease;
      }

      .icon-btn:hover {
        background: var(--surface-high);
      }

      .signout-btn {
        appearance: none;
        border: 1px solid var(--outline);
        background: transparent;
        color: var(--on-surface);
        height: 36px;
        padding: 0 14px;
        border-radius: 9999px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 140ms ease, border-color 140ms ease;
      }

      .signout-btn:hover {
        background: var(--surface-high);
        border-color: var(--primary);
      }

      .center {
        flex: 1;
        max-width: 560px;
        position: relative;
        height: 44px;
      }

      .search-box {
        width: 100%;
        background: var(--surface-high);
        border-radius: 22px;
        border: 1px solid transparent;
        transition: background-color 140ms ease, box-shadow 140ms ease;
      }

      .center.open .search-box {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        background: var(--surface-card);
        border-color: var(--outline);
        border-radius: 20px;
        box-shadow: var(--shadow);
      }

      .search-row {
        position: relative;
        display: flex;
        align-items: center;
      }

      .search-icon {
        position: absolute;
        left: 14px;
        color: var(--on-surface-variant);
        display: flex;
        pointer-events: none;
      }

      .search-input {
        width: 100%;
        height: 42px;
        border: none;
        background: transparent;
        color: var(--on-surface);
        font-family: inherit;
        font-size: 14px;
        padding: 0 16px 0 42px;
        outline: none;
      }

      .search-input::placeholder {
        color: var(--on-surface-variant);
      }

      .dropdown {
        display: none;
        border-top: 1px solid var(--divider);
        max-height: min(440px, 70vh);
        overflow-y: auto;
        padding: 6px 0 8px;
      }

      .group-divider {
        height: 1px;
        background: var(--divider);
        margin: 6px 0;
      }

      .center.open .dropdown {
        display: block;
      }

      .group-label {
        font-size: 12px;
        font-weight: 500;
        color: var(--on-surface-variant);
        padding: 8px 16px 4px;
      }

      .result-row {
        appearance: none;
        width: 100%;
        border: none;
        border-left: 3px solid transparent;
        background: transparent;
        color: var(--on-surface);
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 9px 16px 9px 13px;
        text-align: left;
        cursor: pointer;
        font-family: inherit;
      }

      .result-row:hover,
      .result-row.active {
        background: var(--surface-hover);
      }

      .result-row.active {
        border-left-color: var(--accent-bar);
      }

      .result-icon {
        color: var(--on-surface-variant);
        display: inline-flex;
        flex-shrink: 0;
      }

      .result-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .result-title {
        font-size: 14px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .result-sub {
        font-size: 12px;
        color: var(--on-surface-variant);
      }

      .empty {
        font-size: 13px;
        color: var(--on-surface-variant);
        padding: 12px 16px;
        text-align: center;
      }

      .right {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .help-wrap {
        position: relative;
      }

      .help-dot {
        position: absolute;
        top: 8px;
        right: 8px;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--primary);
      }

      .help-pop {
        display: none;
        position: absolute;
        top: 46px;
        right: 0;
        width: 290px;
        background: var(--surface-card);
        border: 1px solid var(--outline);
        border-radius: 16px;
        box-shadow: var(--shadow);
        padding: 14px;
        z-index: 40;
      }

      .help-wrap.open .help-pop {
        display: block;
      }

      .help-title {
        font-size: 13px;
        font-weight: 600;
        margin: 0 0 8px;
      }

      .help-task {
        appearance: none;
        width: 100%;
        text-align: left;
        border: 1px solid var(--outline);
        background: var(--surface);
        color: var(--on-surface);
        border-radius: 12px;
        padding: 10px 12px;
        cursor: pointer;
        font-family: inherit;
        margin-bottom: 10px;
      }

      .help-task:hover {
        background: var(--surface-high);
        border-color: var(--primary);
      }

      .help-task-title {
        display: block;
        font-size: 13px;
        font-weight: 500;
      }

      .help-task-sub {
        display: block;
        font-size: 12px;
        color: var(--on-surface-variant);
        margin-top: 2px;
      }

      .help-note {
        font-size: 11px;
        color: var(--on-surface-variant);
        margin: 0;
        line-height: 1.4;
      }

      /* Google-style Profile Avatar & Account Menu */
      .acct-wrap {
        position: relative;
      }

      .acct-btn {
        appearance: none;
        border: none;
        padding: 2px;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: linear-gradient(135deg, #007c41 0%, #3b82f6 55%, #ffdb05 100%);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 120ms ease, filter 140ms ease;
      }

      .acct-btn:hover { filter: brightness(1.08); }
      .acct-btn:active { transform: scale(0.96); }

      .acct-avatar-inner {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: var(--surface-high);
        color: var(--on-surface);
        font-size: 15px;
        font-weight: 500;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }

      .acct-avatar-inner svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .acct-menu {
        display: none;
        position: absolute;
        top: 46px;
        right: 0;
        width: 316px;
        background: var(--surface-card);
        color: var(--on-surface);
        border: 1px solid var(--outline);
        border-radius: 24px;
        box-shadow: var(--shadow);
        padding: 16px;
        z-index: 45;
      }

      .acct-wrap.open .acct-menu {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .acct-head {
        text-align: center;
        padding: 4px 6px 8px;
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .acct-head-avatar {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        padding: 2px;
        background: linear-gradient(135deg, #007c41 0%, #3b82f6 55%, #ffdb05 100%);
        margin-bottom: 8px;
      }

      .acct-head-avatar-inner {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        overflow: hidden;
        background: var(--surface-high);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .acct-head-avatar-inner svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .acct-name {
        font-size: 15px;
        font-weight: 500;
        margin: 0;
      }

      .acct-email {
        font-size: 12px;
        color: var(--on-surface-variant);
        margin: 2px 0 0;
      }

      .acct-group {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .acct-item {
        appearance: none;
        width: 100%;
        border: none;
        background: var(--surface);
        color: var(--on-surface);
        padding: 11px 14px;
        display: flex;
        align-items: center;
        gap: 12px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        text-align: left;
        cursor: pointer;
        border-radius: 6px;
        transition: background-color 130ms ease;
      }

      .acct-item:first-child { border-top-left-radius: 16px; border-top-right-radius: 16px; }
      .acct-item:last-child { border-bottom-left-radius: 16px; border-bottom-right-radius: 16px; }
      .acct-item:hover { background: var(--surface-hover); }

      .acct-item-icon {
        color: var(--on-surface-variant);
        display: inline-flex;
        flex-shrink: 0;
      }

      .theme-row {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        background: var(--surface);
        border: 1px solid var(--outline);
        border-radius: 9999px;
        overflow: hidden;
      }

      .theme-opt {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--on-surface-variant);
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        padding: 7px 4px;
        cursor: pointer;
      }

      .theme-opt.active {
        background: var(--surface-high);
        color: var(--on-surface);
      }

      .acct-foot {
        text-align: center;
        padding-top: 6px;
        border-top: 1px solid var(--divider);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .acct-local {
        font-size: 11px;
        color: var(--on-surface-variant);
        line-height: 1.4;
      }

      .acct-links {
        display: flex;
        justify-content: center;
        gap: 10px;
        font-size: 11px;
      }

      .acct-link {
        color: var(--on-surface-variant);
        text-decoration: none;
      }

      .acct-link:hover {
        color: var(--on-surface);
        text-decoration: underline;
      }

      /* Google-style Apps Launcher */
      .apps-wrap { position: relative; }

      .apps-pop {
        display: none;
        position: absolute;
        top: 46px;
        right: 0;
        width: 312px;
        background: var(--surface-card);
        color: var(--on-surface);
        border: 1px solid var(--outline);
        border-radius: 24px;
        box-shadow: var(--shadow);
        padding: 14px;
        z-index: 45;
      }

      .apps-wrap.open .apps-pop {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .apps-hero {
        appearance: none;
        width: 100%;
        border: none;
        background: #005229;
        color: #c5f7d8;
        border-radius: 14px;
        padding: 12px 14px;
        display: flex;
        align-items: center;
        gap: 12px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        text-align: left;
      }

      :host(:not([data-theme="dark"])) .apps-hero {
        background: #b8f0cd;
        color: #00210e;
      }

      .apps-hero:hover { filter: brightness(1.08); }

      .apps-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
      }

      .app-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 10px 4px;
        border-radius: 14px;
        text-decoration: none;
        color: var(--on-surface);
        font-size: 12px;
        text-align: center;
      }

      .app-tile:hover { background: var(--surface-high); }

      .app-icon {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .apps-div { height: 1px; background: var(--divider); }

      /* Google-style top linear progress bar + subtle screen dim on navigation */
      .nav-dim {
        position: fixed;
        inset: 0;
        z-index: 2147483600;
        display: none;
        background: rgba(0, 0, 0, 0.34);
      }

      .nav-dim.visible { display: block; }

      .nav-bar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        overflow: hidden;
      }

      .nav-bar::before {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: -40%;
        width: 40%;
        background: var(--primary);
        border-radius: 9999px;
        animation: fc-h-linear 1.1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }

      @keyframes fc-h-linear {
        0% { left: -40%; width: 35%; }
        50% { left: 30%; width: 55%; }
        100% { left: 100%; width: 25%; }
      }

      .mob-search-trigger { display: none; }

      .mob-search-sheet {
        display: none;
        position: fixed;
        inset: 0;
        height: 100dvh;
        z-index: 2147483500;
        background: var(--surface);
        color: var(--on-surface);
        flex-direction: column;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
      }

      .mob-search-sheet.open { display: flex; }

      .mob-search-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        border-bottom: 1px solid var(--divider);
      }

      .mob-search-input {
        flex: 1;
        height: 44px;
        border: none;
        background: transparent;
        color: var(--on-surface);
        font-family: inherit;
        font-size: 16px;
        outline: none;
      }

      .mob-search-results {
        flex: 1;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 6px 0 calc(16px + env(safe-area-inset-bottom, 0px));
      }

      /* Google Account-Style Mobile Section Menu Page (Home -> Section Menu -> Page) */
      .mob-menu-page {
        display: none;
        position: fixed;
        top: 64px;
        left: 0;
        right: 0;
        bottom: 0;
        height: calc(100dvh - 64px);
        z-index: 10;
        background: var(--surface);
        color: var(--on-surface);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 12px 14px calc(24px + env(safe-area-inset-bottom, 0px));
      }

      .mob-menu-page.open { display: block; }

      @media (min-width: 1025px) {
        .mob-menu-page,
        .mob-menu-page.open {
          display: none !important;
        }
      }

      .mob-menu-head {
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 680px;
        margin: 0 auto;
        padding: 4px 2px 14px;
      }

      .mob-menu-title {
        font-size: 22px;
        font-weight: 400;
        margin: 0;
        letter-spacing: -0.02em;
      }

      .mob-menu-list {
        display: flex;
        flex-direction: column;
        gap: 3px;
        max-width: 680px;
        margin: 0 auto;
      }

      .mob-menu-row {
        appearance: none;
        width: 100%;
        border: none;
        background: var(--surface-card);
        color: var(--on-surface);
        padding: 14px 16px;
        min-height: 58px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        text-align: left;
        cursor: pointer;
        font-family: inherit;
        font-size: 15px;
        font-weight: 500;
        border-radius: 6px;
        transition: background-color 130ms ease;
      }

      .mob-menu-row:first-child { border-top-left-radius: 22px; border-top-right-radius: 22px; }
      .mob-menu-row:last-child { border-bottom-left-radius: 22px; border-bottom-right-radius: 22px; }
      .mob-menu-row:hover, .mob-menu-row:active { background: var(--surface-high); }

      .mob-menu-row.active {
        background: #005229;
        color: #c5f7d8;
      }

      :host(:not([data-theme="dark"])) .mob-menu-row.active {
        background: #b8f0cd;
        color: #00210e;
      }

      .mob-menu-row-left {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .mob-menu-row-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .mob-menu-chev {
        color: var(--on-surface-variant);
        font-size: 18px;
        flex-shrink: 0;
      }

      :host([data-device="mobile"]) .bar { padding: 0 8px; gap: 4px; }
      :host([data-device="mobile"]) .left { gap: 4px; min-width: 0; flex: 1; }
      :host([data-device="mobile"]) .brand { font-size: 16px; gap: 6px; min-width: 0; overflow: hidden; }
      :host([data-device="mobile"]) .section-sep,
      :host([data-device="mobile"]) .section-name,
      :host([data-device="mobile"]) .center { display: none; }
      :host([data-device="mobile"]) .mob-search-trigger { display: inline-flex; }
      :host([data-device="mobile"]) .icon-btn { width: 36px; height: 36px; }
      :host([data-device="mobile"]) .acct-btn { width: 34px; height: 34px; }
      :host([data-device="mobile"]) .right { gap: 2px; }
      :host([data-device="mobile"]) .help-pop,
      :host([data-device="mobile"]) .apps-pop,
      :host([data-device="mobile"]) .acct-menu {
        position: fixed;
        top: calc(58px + env(safe-area-inset-top, 0px));
        left: 12px;
        right: 12px;
        width: auto;
        max-height: calc(100dvh - 76px - env(safe-area-inset-bottom, 0px));
        overflow-y: auto;
      }

      @media (max-width: 680px) {
        .bar { padding: 0 8px; gap: 4px; }
        .left { gap: 4px; min-width: 0; flex: 1; }
        .brand { font-size: 16px; gap: 6px; min-width: 0; overflow: hidden; }
        .section-sep, .section-name, .center { display: none; }
        .mob-search-trigger { display: inline-flex; }
        .icon-btn { width: 36px; height: 36px; }
        .acct-btn { width: 34px; height: 34px; }
        .right { gap: 2px; }
        .help-pop, .apps-pop, .acct-menu {
          position: fixed;
          top: calc(58px + env(safe-area-inset-top, 0px));
          left: 12px;
          right: 12px;
          width: auto;
          max-height: calc(100dvh - 76px - env(safe-area-inset-bottom, 0px));
          overflow-y: auto;
        }
      }

      @media (max-width: 400px) {
        .home-icon-btn { display: none; }
      }
    `;
  }

  function removeHeader() {
    const existing = document.getElementById(HOST_ID);
    if (existing) existing.remove();
    delete root.dataset.btInnerHeader;
  }

  function syncTheme(host) {
    host.dataset.theme = root.dataset.btTheme === "dark" ? "dark" : "light";
    host.dataset.device =
      root.dataset.btDevice || (window.innerWidth <= 680 ? "mobile" : window.innerWidth <= 1024 ? "tablet" : "desktop");
    if (host.dataset.device === "desktop" || window.innerWidth > 1024) {
      host.shadowRoot?.querySelector(".mob-menu-page")?.classList.remove("open");
    }
  }

  let mobUserPickedTab = false;
  let mobAutoOpened = false;
  let openMobMenuFn = null;

  function renderHeader() {
    if (!isInnerFluidPage()) {
      removeHeader();
      return;
    }

    let host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement("div");
      host.id = HOST_ID;
      host.attachShadow({ mode: "open" });
      document.body.appendChild(host);
    }

    syncTheme(host);
    root.dataset.btInnerHeader = "ready";

    const sectionTitle = readSectionTitle();
    const shadow = host.shadowRoot;
    shadow.innerHTML = "";

    const style = document.createElement("style");
    style.textContent = buildStyles();
    shadow.appendChild(style);

    const bar = document.createElement("header");
    bar.className = "bar";

    const navDim = document.createElement("div");
    navDim.className = "nav-dim";
    const navBar = document.createElement("div");
    navBar.className = "nav-bar";
    navDim.appendChild(navBar);
    shadow.appendChild(navDim);

    function showNavLoading() {
      navDim.classList.add("visible");
      setTimeout(() => navDim.classList.remove("visible"), 3000);
    }

    // Left: Back button + Brand + Section name
    const left = document.createElement("div");
    left.className = "left";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "icon-btn";
    backBtn.title = "Back";
    backBtn.setAttribute("aria-label", "Back");
    backBtn.appendChild(svgEl(ICONS.back, 22));
    backBtn.addEventListener("click", () => {
      const isCompactSidebar =
        (root.dataset.btDevice === "mobile" || root.dataset.btDevice === "tablet") &&
        window.innerWidth <= 1024;
      if (isCompactSidebar && mobMenuPage && !mobMenuPage.classList.contains("open") && readSideTabs().length >= 2) {
        renderMobMenu();
        mobMenuPage.classList.add("open");
        return;
      }
      mobMenuPage.classList.remove("open");
      showNavLoading();
      const nativeBack = findBackButton();
      if (nativeBack) nativeBack.click();
      else navigateHome();
    });
    left.appendChild(backBtn);

    const brand = document.createElement("div");
    brand.className = "brand";
    brand.innerHTML = `<svg class="brand-mark" viewBox="0 0 128 128" aria-hidden="true"><defs><linearGradient id="fc-hdr-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#008a4a"/><stop offset="100%" stop-color="#005229"/></linearGradient><linearGradient id="fc-hdr-fur" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#ffd966"/><stop offset="100%" stop-color="#e5aa2b"/></linearGradient><linearGradient id="fc-hdr-ear" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#f7c848"/><stop offset="100%" stop-color="#d99a1f"/></linearGradient><clipPath id="fc-hdr-sq"><rect width="128" height="128" rx="30"/></clipPath></defs><g clip-path="url(#fc-hdr-sq)"><rect width="128" height="128" fill="url(#fc-hdr-bg)"/><circle cx="40" cy="28" r="56" fill="#6fdba0" opacity="0.10"/></g><circle cx="34" cy="40" r="18" fill="url(#fc-hdr-ear)"/><circle cx="34" cy="40" r="10.5" fill="#ffdb05"/><circle cx="94" cy="40" r="18" fill="url(#fc-hdr-ear)"/><circle cx="94" cy="40" r="10.5" fill="#ffdb05"/><path d="M64 31 C90 31 104 49 104 71 C104 92 87 104 64 104 C41 104 24 92 24 71 C24 49 38 31 64 31 Z" fill="url(#fc-hdr-fur)"/><ellipse cx="64" cy="80" rx="22" ry="16" fill="#fff4d1"/><circle cx="48" cy="64" r="5.5" fill="#14241b"/><circle cx="46.2" cy="62.2" r="1.8" fill="#ffffff"/><circle cx="80" cy="64" r="5.5" fill="#14241b"/><circle cx="78.2" cy="62.2" r="1.8" fill="#ffffff"/><path d="M55.5 72.5 C55.5 69 72.5 69 72.5 72.5 C72.5 76.5 67.8 80.5 64 80.5 C60.2 80.5 55.5 76.5 55.5 72.5 Z" fill="#14241b"/><path d="M55 86.5 Q64 93 73 86.5" fill="none" stroke="#14241b" stroke-width="4" stroke-linecap="round"/></svg><span>Bear Tracks</span>`;
    if (sectionTitle && sectionTitle.toLowerCase() !== "bear tracks") {
      const sep = document.createElement("span");
      sep.className = "section-sep";
      sep.textContent = "·";
      const sec = document.createElement("span");
      sec.className = "section-name";
      sec.textContent = sectionTitle;
      brand.appendChild(sep);
      brand.appendChild(sec);
    }
    left.appendChild(brand);
    bar.appendChild(left);

    // Center: M3 Pill Search Bar
    const center = document.createElement("div");
    center.className = "center";

    const searchBox = document.createElement("div");
    searchBox.className = "search-box";

    const searchRow = document.createElement("div");
    searchRow.className = "search-row";
    const sIcon = document.createElement("span");
    sIcon.className = "search-icon";
    sIcon.appendChild(svgEl(ICONS.search, 19));
    searchRow.appendChild(sIcon);

    const input = document.createElement("input");
    input.type = "search";
    input.className = "search-input";
    input.placeholder = "Search Bear Tracks";
    input.setAttribute("aria-label", "Search Bear Tracks");
    input.setAttribute("autocomplete", "off");
    searchRow.appendChild(input);
    searchBox.appendChild(searchRow);

    const dropdown = document.createElement("div");
    dropdown.className = "dropdown";
    dropdown.setAttribute("role", "listbox");
    searchBox.appendChild(dropdown);
    center.appendChild(searchBox);
    bar.appendChild(center);

    let flatResults = [];
    let activeIdx = -1;

    function updateActive() {
      const rows = Array.from(dropdown.querySelectorAll(".result-row"));
      rows.forEach((r, i) => r.classList.toggle("active", i === activeIdx));
    }

    function closeDropdown() {
      center.classList.remove("open");
      activeIdx = -1;
    }

    function renderDropdown(rawQuery = "") {
      dropdown.innerHTML = "";
      flatResults = [];
      const q = rawQuery.trim().toLowerCase();
      const tabs = readSideTabs();
      const seen = new Set(tabs.map((t) => t.title.toLowerCase()));
      const pageActions = readOnPageActions(seen);
      const searchIndex = Array.isArray(globalThis.FURCOAT_SEARCH_INDEX)
        ? globalThis.FURCOAT_SEARCH_INDEX
        : [];

      const tabMatches = q
        ? tabs.filter((t) => t.title.toLowerCase().includes(q))
        : tabs.slice(0, 8);

      const actionMatches = q
        ? pageActions.filter((a) => a.title.toLowerCase().includes(q)).slice(0, 6)
        : pageActions.slice(0, 4);

      const globalMatches = q
        ? searchIndex
            .filter((entry) => {
              const hay = [entry.title, entry.subtitle, ...(entry.keywords || [])]
                .join(" ")
                .toLowerCase();
              return hay.includes(q);
            })
            .slice(0, 5)
        : [];

      if (!tabMatches.length && !actionMatches.length && !globalMatches.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = q
          ? `No results for "${rawQuery.trim()}"`
          : "Type to search tabs, page actions, or Bear Tracks tasks";
        dropdown.appendChild(empty);
        activeIdx = -1;
        return;
      }

      function addGroup(labelText, items, iconPath, hasDividerBefore) {
        if (!items.length) return;
        if (hasDividerBefore) {
          const div = document.createElement("div");
          div.className = "group-divider";
          dropdown.appendChild(div);
        }
        const gLabel = document.createElement("div");
        gLabel.className = "group-label";
        gLabel.textContent = labelText;
        dropdown.appendChild(gLabel);

        items.forEach((item) => {
          const idx = flatResults.length;
          flatResults.push(item);

          const row = document.createElement("button");
          row.type = "button";
          row.className = "result-row";
          row.setAttribute("role", "option");

          const icon = document.createElement("span");
          icon.className = "result-icon";
          icon.appendChild(svgEl(iconPath, 18));
          row.appendChild(icon);

          const text = document.createElement("span");
          text.className = "result-text";
          const tEl = document.createElement("span");
          tEl.className = "result-title";
          tEl.textContent = item.title;
          text.appendChild(tEl);

          const sEl = document.createElement("span");
          sEl.className = "result-sub";
          sEl.textContent = item.subtitle;
          text.appendChild(sEl);

          row.appendChild(text);
          row.addEventListener("mouseenter", () => {
            activeIdx = idx;
            updateActive();
          });
          row.addEventListener("click", () => {
            closeDropdown();
            item.run();
          });
          dropdown.appendChild(row);
        });
      }

      let renderedAny = false;

      if (tabMatches.length) {
        addGroup(
          sectionTitle || "In this section",
          tabMatches.map((t) => ({
            title: t.title,
            subtitle: sectionTitle || "Navigation",
            run: () =>
              t.target.dispatchEvent(
                new MouseEvent("click", { bubbles: true, cancelable: true, view: window })
              )
          })),
          ICONS.tab,
          false
        );
        renderedAny = true;
      }

      if (actionMatches.length) {
        addGroup(
          "On this page",
          actionMatches.map((a) => ({
            title: a.title,
            subtitle: a.subtitle,
            run: () => a.target.click()
          })),
          ICONS.search,
          renderedAny
        );
        renderedAny = true;
      }

      if (globalMatches.length) {
        addGroup(
          "More in Bear Tracks",
          globalMatches.map((g) => {
            // If a matching side-tab already exists on this page, click it directly!
            const localTab = tabs.find(
              (t) =>
                t.title.toLowerCase().includes(g.tileMatch) ||
                g.title.toLowerCase().includes(t.title.toLowerCase())
            );
            return {
              title: g.title,
              subtitle: localTab ? `${localTab.title} (this section)` : `${g.subtitle} · Home`,
              run: () => {
                if (localTab) {
                  localTab.target.dispatchEvent(
                    new MouseEvent("click", { bubbles: true, cancelable: true, view: window })
                  );
                } else {
                  navigateHome();
                }
              }
            };
          }),
          ICONS.home,
          renderedAny
        );
      }

      activeIdx = flatResults.length ? 0 : -1;
      updateActive();
    }

    input.addEventListener("focus", () => {
      center.classList.add("open");
      renderDropdown(input.value);
    });
    input.addEventListener("input", () => {
      center.classList.add("open");
      renderDropdown(input.value);
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!flatResults.length) return;
        activeIdx = (activeIdx + 1) % flatResults.length;
        updateActive();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!flatResults.length) return;
        activeIdx = (activeIdx - 1 + flatResults.length) % flatResults.length;
        updateActive();
      } else if (e.key === "Enter") {
        const pick = flatResults[activeIdx] || flatResults[0];
        if (pick) {
          e.preventDefault();
          closeDropdown();
          pick.run();
        }
      } else if (e.key === "Escape") {
        closeDropdown();
        input.blur();
      }
    });

    document.addEventListener("click", (e) => {
      if (e.target !== host && !host.contains(e.target)) {
        closeDropdown();
      }
    });

    // Right: Mobile Search + "?" Tasks + Home + 9-Dot + Profile Avatar
    const right = document.createElement("div");
    right.className = "right";

    const mobSearchBtn = document.createElement("button");
    mobSearchBtn.type = "button";
    mobSearchBtn.className = "icon-btn mob-search-trigger";
    mobSearchBtn.title = "Search Bear Tracks";
    mobSearchBtn.setAttribute("aria-label", "Search Bear Tracks");
    mobSearchBtn.appendChild(svgEl(ICONS.search, 20));
    right.appendChild(mobSearchBtn);

    const helpWrap = document.createElement("div");
    helpWrap.className = "help-wrap";
    const helpBtn = document.createElement("button");
    helpBtn.type = "button";
    helpBtn.className = "icon-btn";
    helpBtn.style.position = "relative";
    helpBtn.title = "Tips & Personalization";
    helpBtn.setAttribute("aria-label", "Tips & Personalization");
    helpBtn.appendChild(svgEl(ICONS.help, 21));

    const isOptedIn = profileState.profileSyncConsent === "allow";
    const isProgramOptedIn = profileState.programSyncConsent === "allow";
    const needsSync = !isOptedIn || !profileState.profileName;
    const needsProgramSync = !isProgramOptedIn || !profileState.profileProgram;
    if (needsSync || needsProgramSync) {
      const dot = document.createElement("span");
      dot.className = "help-dot";
      helpBtn.appendChild(dot);
    }

    const helpPop = document.createElement("div");
    helpPop.className = "help-pop";
    const hTitle = document.createElement("div");
    hTitle.className = "help-title";
    hTitle.textContent = "Furcoat Tasks";
    helpPop.appendChild(hTitle);

    if (needsSync) {
      const taskBtn = document.createElement("button");
      taskBtn.type = "button";
      taskBtn.className = "help-task";
      taskBtn.innerHTML = `<span class="help-task-title">Display your Name &amp; Email on Home</span><span class="help-task-sub">Visit Profile once to cache locally — 100% on-device.</span>`;
      taskBtn.addEventListener("click", () => {
        helpWrap.classList.remove("open");
        api?.storage?.local?.set({ profileSyncConsent: "allow" });
        navigateHome();
      });
      helpPop.appendChild(taskBtn);
    }

    if (needsProgramSync) {
      const progBtn = document.createElement("button");
      progBtn.type = "button";
      progBtn.className = "help-task";
      progBtn.innerHTML = `<span class="help-task-title">Display your Program &amp; Major on Home</span><span class="help-task-sub">Visit Academic Information once to cache locally.</span>`;
      progBtn.addEventListener("click", () => {
        helpWrap.classList.remove("open");
        api?.storage?.local?.set({ programSyncConsent: "allow" });
        navigateHome();
      });
      helpPop.appendChild(progBtn);
    }

    if (!needsSync && !needsProgramSync) {
      const doneNote = document.createElement("p");
      doneNote.className = "help-note";
      doneNote.style.marginBottom = "8px";
      doneNote.textContent = "All caught up! No pending tasks.";
      helpPop.appendChild(doneNote);
    }

    const hNote = document.createElement("p");
    hNote.className = "help-note";
    hNote.textContent = "Zero background requests. Nothing leaves your browser.";
    helpPop.appendChild(hNote);

    helpBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      appsWrap.classList.remove("open");
      acctWrap.classList.remove("open");
      helpWrap.classList.toggle("open");
    });
    helpWrap.appendChild(helpBtn);
    helpWrap.appendChild(helpPop);
    right.appendChild(helpWrap);

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "icon-btn home-icon-btn";
    homeBtn.title = "Home";
    homeBtn.setAttribute("aria-label", "Home");
    homeBtn.appendChild(svgEl(ICONS.home, 22));
    homeBtn.addEventListener("click", () => {
      showNavLoading();
      navigateHome();
    });
    right.appendChild(homeBtn);

    // 9-Dot U of A + Google Apps Launcher
    const appsWrap = document.createElement("div");
    appsWrap.className = "apps-wrap";
    const appsBtn = document.createElement("button");
    appsBtn.type = "button";
    appsBtn.className = "icon-btn";
    appsBtn.title = "U of A & Google Apps";
    appsBtn.setAttribute("aria-label", "U of A & Google Apps");
    appsBtn.appendChild(svgEl(ICONS.apps, 21));

    const appsPop = document.createElement("div");
    appsPop.className = "apps-pop";

    const heroApp = document.createElement("button");
    heroApp.type = "button";
    heroApp.className = "apps-hero";
    heroApp.appendChild(svgEl(ICONS.schedule, 20));
    heroApp.appendChild(document.createTextNode("My Schedule"));
    heroApp.addEventListener("click", () => {
      appsWrap.classList.remove("open");
      const tabs = readSideTabs().filter((t) => {
        const low = (t.title || "").toLowerCase();
        const href = (t.target?.getAttribute?.("href") || "").toLowerCase();
        return !low.includes("builder") && !href.includes("register.beartracks");
      });
      const schedTab =
        tabs.find((t) => {
          const low = t.title.toLowerCase();
          return low.includes("my schedule - calendar") || low.includes("schedule - calendar");
        }) ||
        tabs.find((t) => {
          const low = t.title.toLowerCase();
          return low.includes("class schedule") || low === "my schedule";
        });
      showNavLoading();
      if (schedTab) {
        const href = schedTab.target.getAttribute?.("href");
        if (href && /^https?:/i.test(href) && !/register\.beartracks\.ualberta\.ca/i.test(href)) {
          location.href = href;
        } else {
          schedTab.target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
        }
        return;
      }
      if (api?.storage?.local) {
        api.storage.local.get({ scheduleCalendarUrl: "" }).then((res) => {
          const url = res.scheduleCalendarUrl || "";
          if (
            /^https:\/\/[^/]*beartracks\.ualberta\.ca\//i.test(url) &&
            !/register\.beartracks\.ualberta\.ca/i.test(url)
          ) {
            location.href = url;
          } else {
            navigateHome();
          }
        }).catch(navigateHome);
      } else {
        navigateHome();
      }
    });
    appsPop.appendChild(heroApp);

    function makeAppGrid(list) {
      const grid = document.createElement("div");
      grid.className = "apps-grid";
      list.forEach(({ name, url, icon, bg, fg }) => {
        const a = document.createElement("a");
        a.className = "app-tile";
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        const ic = document.createElement("span");
        ic.className = "app-icon";
        ic.style.background = bg;
        ic.style.color = fg;
        ic.appendChild(svgEl(icon, 20));
        a.appendChild(ic);
        a.appendChild(document.createTextNode(name));
        grid.appendChild(a);
      });
      return grid;
    }

    appsPop.appendChild(
      makeAppGrid([
        { name: "Canvas", url: "https://canvas.ualberta.ca/", icon: ICONS.academic, bg: "#f9dedc", fg: "#8c1d18" },
        { name: "eClass", url: "https://eclass.srv.ualberta.ca/", icon: ICONS.book, bg: "#c4eed0", fg: "#005229" },
        { name: "Calendar", url: "https://calendar.ualberta.ca/", icon: ICONS.schedule, bg: "#d3e3fd", fg: "#041e49" },
        { name: "Deadlines", url: "https://www.ualberta.ca/en/registrar/registration-and-courses/registration-dates-and-deadlines/index.html", icon: ICONS.tab, bg: "#ffdf9e", fg: "#4d3500" },
        { name: "Bookstore", url: "https://bookstore.ualberta.ca/", icon: ICONS.book, bg: "#eaddff", fg: "#21005d" },
        { name: "Student Svc", url: "https://www.ualberta.ca/en/services/student-service-centre/index.html", icon: ICONS.link, bg: "#c2f0eb", fg: "#003731" }
      ])
    );

    const divEl = document.createElement("div");
    divEl.className = "apps-div";
    appsPop.appendChild(divEl);

    appsPop.appendChild(
      makeAppGrid([
        { name: "Gmail", url: "https://mail.google.com/", icon: ICONS.mail, bg: "#fce8e6", fg: "#c5221f" },
        { name: "Drive", url: "https://drive.google.com/", icon: ICONS.drive, bg: "#e6f4ea", fg: "#137333" },
        { name: "Classroom", url: "https://classroom.google.com/", icon: ICONS.academic, bg: "#fef7e0", fg: "#b06000" }
      ])
    );

    appsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      helpWrap.classList.remove("open");
      acctWrap.classList.remove("open");
      appsWrap.classList.toggle("open");
    });
    appsWrap.appendChild(appsBtn);
    appsWrap.appendChild(appsPop);
    right.appendChild(appsWrap);

    // Google-style Profile Avatar button + Account menu
    const acctWrap = document.createElement("div");
    acctWrap.className = "acct-wrap";
    const acctBtn = document.createElement("button");
    acctBtn.type = "button";
    acctBtn.className = "acct-btn";
    acctBtn.title = "Furcoat & Account";
    acctBtn.setAttribute("aria-label", "Furcoat & Account");
    const acctInner = document.createElement("span");
    acctInner.className = "acct-avatar-inner";
    if (globalThis.FURCOAT_AVATARS?.getElement) {
      acctInner.appendChild(globalThis.FURCOAT_AVATARS.getElement(profileState.avatarId ?? 0));
    } else {
      acctInner.appendChild(svgEl(ICONS.academic, 18));
    }
    acctBtn.appendChild(acctInner);

    const acctMenu = document.createElement("div");
    acctMenu.className = "acct-menu";

    const acctHead = document.createElement("div");
    acctHead.className = "acct-head";
    const headAv = document.createElement("div");
    headAv.className = "acct-head-avatar";
    const headAvIn = document.createElement("div");
    headAvIn.className = "acct-head-avatar-inner";
    if (globalThis.FURCOAT_AVATARS?.getElement) {
      headAvIn.appendChild(globalThis.FURCOAT_AVATARS.getElement(profileState.avatarId ?? 0));
    } else {
      headAvIn.appendChild(svgEl(ICONS.academic, 28));
    }
    headAv.appendChild(headAvIn);
    acctHead.appendChild(headAv);
    const aName = document.createElement("p");
    aName.className = "acct-name";
    aName.textContent = (isOptedIn && profileState.profileName) || "Bear Tracks";
    const aEmail = document.createElement("p");
    aEmail.className = "acct-email";
    aEmail.textContent = (isOptedIn && profileState.profileEmail) || "Furcoat · University of Alberta";
    acctHead.appendChild(aName);
    acctHead.appendChild(aEmail);
    acctMenu.appendChild(acctHead);

    // Theme selector (System / Light / Dark)
    const themeRow = document.createElement("div");
    themeRow.className = "theme-row";
    [
      ["system", "System"],
      ["light", "Light"],
      ["dark", "Dark"]
    ].forEach(([val, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `theme-opt${profileState.theme === val ? " active" : ""}`;
      b.textContent = label;
      b.addEventListener("click", () => {
        api?.storage?.local?.set({ theme: val });
      });
      themeRow.appendChild(b);
    });
    acctMenu.appendChild(themeRow);

    const acctGroup = document.createElement("div");
    acctGroup.className = "acct-group";

    function addMenuItem(iconPath, label, onClick) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "acct-item";
      const ic = document.createElement("span");
      ic.className = "acct-item-icon";
      ic.appendChild(svgEl(iconPath, 18));
      btn.appendChild(ic);
      btn.appendChild(document.createTextNode(label));
      btn.addEventListener("click", () => {
        acctWrap.classList.remove("open");
        onClick();
      });
      acctGroup.appendChild(btn);
    }

    const meta = globalThis.FURCOAT_META;
    const currentVer = meta?.version || "0.1.1";
    const updateInfo = meta?.getUpdateInfo?.();
    const privacyUrl = meta?.privacyUrl || "https://astronautcode4568.github.io/furcoat/privacy.html";
    const updateUrl = meta?.updateGuideUrl || "https://astronautcode4568.github.io/furcoat/update.html";

    if (updateInfo?.available) {
      addMenuItem(ICONS.help, `Furcoat Task: Update to v${updateInfo.latest}`, () => {
        window.open(updateUrl, "_blank", "noopener,noreferrer");
      });
    }

    const telOn = Boolean(meta?.isTelemetryBlocked?.());
    addMenuItem(ICONS.help, `Block telemetry: ${telOn ? "ON" : "OFF"}`, () => {
      api?.storage?.local?.set({ blockTelemetry: !telOn }).catch(() => {});
      setTimeout(() => scheduleRender(), 80);
    });

    addMenuItem(ICONS.home, "Bear Tracks Home", () => {
      showNavLoading();
      navigateHome();
    });

    addMenuItem(ICONS.restore, "Shuffle avatar", () => {
      if (!globalThis.FURCOAT_AVATARS) return;
      const nextId = globalThis.FURCOAT_AVATARS.randomId(profileState.avatarId ?? 0);
      api?.storage?.local?.set({ avatarId: nextId });
    });

    addMenuItem(ICONS.restore, "Stock Bear Tracks view", () => {
      root.dataset.btModern = "off";
      removeHeader();
      api?.storage?.local?.set({ enabled: false });
    });

    if (profileState.profileName || profileState.profileEmail || profileState.profileProgram || isOptedIn || isProgramOptedIn) {
      addMenuItem(ICONS.trash, "Clear cached profile info", () => {
        api?.storage?.local?.set({
          profileSyncConsent: "decline",
          programSyncConsent: "decline",
          profileName: "",
          profileEmail: "",
          profileProgram: "",
          profilePlan: ""
        });
      });
    }

    addMenuItem(ICONS.logout, "Sign out", triggerSignOut);
    acctMenu.appendChild(acctGroup);

    const acctFoot = document.createElement("div");
    acctFoot.className = "acct-foot";
    const acctLocal = document.createElement("span");
    acctLocal.className = "acct-local";
    acctLocal.textContent = `Furcoat v${currentVer} · 100% local (only checks version.json).`;
    const acctLinks = document.createElement("div");
    acctLinks.className = "acct-links";
    for (const [label, href] of [["Privacy Policy", privacyUrl], ["How to Update", updateUrl]]) {
      const a = document.createElement("a");
      a.className = "acct-link";
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = label;
      acctLinks.appendChild(a);
    }
    acctFoot.appendChild(acctLocal);
    acctFoot.appendChild(acctLinks);
    acctMenu.appendChild(acctFoot);

    acctBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      helpWrap.classList.remove("open");
      appsWrap.classList.remove("open");
      acctWrap.classList.toggle("open");
    });
    acctWrap.appendChild(acctBtn);
    acctWrap.appendChild(acctMenu);
    right.appendChild(acctWrap);

    document.addEventListener("click", (e) => {
      if (e.target !== host && !host.contains(e.target)) {
        closeDropdown();
        helpWrap.classList.remove("open");
        appsWrap.classList.remove("open");
        acctWrap.classList.remove("open");
      }
    });

    // Clicking inside an embedded PeopleSoft iframe (e.g. Manage Classes) blurs the top window
    window.addEventListener("blur", () => {
      closeDropdown();
      helpWrap.classList.remove("open");
      appsWrap.classList.remove("open");
      acctWrap.classList.remove("open");
    });

    bar.appendChild(right);
    shadow.appendChild(bar);

    // Full-screen 100dvh Mobile Search Sheet
    const mobSheet = document.createElement("div");
    mobSheet.className = "mob-search-sheet";
    const mobBar = document.createElement("div");
    mobBar.className = "mob-search-bar";
    const mobClose = document.createElement("button");
    mobClose.type = "button";
    mobClose.className = "icon-btn";
    mobClose.setAttribute("aria-label", "Close search");
    mobClose.appendChild(svgEl(ICONS.back, 22));
    const mobInput = document.createElement("input");
    mobInput.type = "search";
    mobInput.className = "mob-search-input";
    mobInput.placeholder = "Search Bear Tracks";
    mobInput.setAttribute("autocomplete", "off");
    mobBar.appendChild(mobClose);
    mobBar.appendChild(mobInput);
    const mobRes = document.createElement("div");
    mobRes.className = "mob-search-results";
    mobSheet.appendChild(mobBar);
    mobSheet.appendChild(mobRes);
    shadow.appendChild(mobSheet);

    function renderMobSheet(rawQ = "") {
      renderDropdown(rawQ);
      mobRes.innerHTML = "";
      if (!flatResults.length) {
        const em = document.createElement("div");
        em.className = "empty";
        em.textContent = rawQ.trim() ? `No results for "${rawQ.trim()}"` : "Type to search tabs or tasks";
        mobRes.appendChild(em);
        return;
      }
      flatResults.forEach((item) => {
        const r = document.createElement("button");
        r.type = "button";
        r.className = "result-row";
        r.style.minHeight = "52px";
        const ic = document.createElement("span");
        ic.className = "result-icon";
        ic.appendChild(svgEl(ICONS.tab, 18));
        const tx = document.createElement("span");
        tx.className = "result-text";
        const tl = document.createElement("span");
        tl.className = "result-title";
        tl.textContent = item.title;
        const sl = document.createElement("span");
        sl.className = "result-sub";
        sl.textContent = item.subtitle;
        tx.appendChild(tl);
        tx.appendChild(sl);
        r.appendChild(ic);
        r.appendChild(tx);
        r.addEventListener("click", () => {
          mobSheet.classList.remove("open");
          item.run();
        });
        mobRes.appendChild(r);
      });
    }

    mobSearchBtn.addEventListener("click", () => {
      helpWrap.classList.remove("open");
      appsWrap.classList.remove("open");
      acctWrap.classList.remove("open");
      mobSheet.classList.add("open");
      mobInput.value = "";
      renderMobSheet("");
      setTimeout(() => mobInput.focus(), 40);
    });
    mobClose.addEventListener("click", () => mobSheet.classList.remove("open"));
    mobInput.addEventListener("input", () => renderMobSheet(mobInput.value));

    // --- Google Account-Style Mobile Section Menu Page ---
    const mobMenuPage = document.createElement("div");
    mobMenuPage.className = "mob-menu-page";

    function renderMobMenu() {
      mobMenuPage.innerHTML = "";
      const tabs = readSideTabs();
      if (tabs.length < 2) {
        mobMenuPage.classList.remove("open");
        return;
      }

      const mHead = document.createElement("div");
      mHead.className = "mob-menu-head";
      const mBack = document.createElement("button");
      mBack.type = "button";
      mBack.className = "icon-btn";
      mBack.title = "Back to Home";
      mBack.setAttribute("aria-label", "Back to Home");
      mBack.appendChild(svgEl(ICONS.back, 22));
      mBack.addEventListener("click", () => {
        mobMenuPage.classList.remove("open");
        showNavLoading();
        navigateHome();
      });
      const mTitle = document.createElement("h2");
      mTitle.className = "mob-menu-title";
      mTitle.textContent = sectionTitle || "Section Menu";
      mHead.appendChild(mBack);
      mHead.appendChild(mTitle);
      mobMenuPage.appendChild(mHead);

      const mList = document.createElement("div");
      mList.className = "mob-menu-list";

      tabs.forEach((t) => {
        const row = document.createElement("button");
        row.type = "button";
        const isSelected = Boolean(
          t.target.closest?.('.psc_selected, [aria-current="true"], [aria-current="page"]') ||
          t.target.matches?.('.psc_selected, [aria-current="true"], [aria-current="page"]')
        );
        row.className = `mob-menu-row${isSelected ? " active" : ""}`;

        const leftPart = document.createElement("span");
        leftPart.className = "mob-menu-row-left";
        const ic = document.createElement("span");
        ic.className = "result-icon";
        ic.style.color = "currentColor";
        ic.appendChild(svgEl(ICONS.tab, 18));
        const tx = document.createElement("span");
        tx.className = "mob-menu-row-text";
        tx.textContent = t.title;
        leftPart.appendChild(ic);
        leftPart.appendChild(tx);

        const chev = document.createElement("span");
        chev.className = "mob-menu-chev";
        chev.textContent = "›";

        row.appendChild(leftPart);
        row.appendChild(chev);
        row.addEventListener("click", () => {
          mobUserPickedTab = true;
          mobMenuPage.classList.remove("open");
          showNavLoading();
          t.target.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, view: window })
          );
        });
        mList.appendChild(row);
      });

      mobMenuPage.appendChild(mList);
    }

    shadow.appendChild(mobMenuPage);

    openMobMenuFn = () => {
      // Passively cache the real My Schedule - Calendar URL when present in sidebar
      const tabs = readSideTabs();
      const schedTab = tabs.find((t) => t.title.toLowerCase().includes("schedule - calendar"));
      const schedHref = schedTab?.target?.getAttribute?.("href");
      if (schedHref && /^https:\/\/[^/]*beartracks\.ualberta\.ca\//i.test(schedHref)) {
        api?.storage?.local?.set({ scheduleCalendarUrl: schedHref }).catch(() => {});
      }

      const isCompactSidebar =
        (root.dataset.btDevice === "mobile" || root.dataset.btDevice === "tablet") &&
        window.innerWidth <= 1024;
      if (!isCompactSidebar || mobUserPickedTab || mobAutoOpened) return;
      if (tabs.length >= 2) {
        mobAutoOpened = true;
        renderMobMenu();
        mobMenuPage.classList.add("open");
      }
    };

    openMobMenuFn();
    setTimeout(openMobMenuFn, 400);
    setTimeout(openMobMenuFn, 900);
    setTimeout(openMobMenuFn, 1800);
  }

  let debounceTimer = null;
  function scheduleRender() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (document.body && isInnerFluidPage()) {
        renderHeader();
      } else {
        removeHeader();
      }
    }, 120);
  }

  new MutationObserver(() => {
    const host = document.getElementById(HOST_ID);
    if (!isInnerFluidPage()) {
      removeHeader();
    } else if (host) {
      syncTheme(host);
      if (openMobMenuFn && !mobAutoOpened) openMobMenuFn();
    } else {
      scheduleRender();
    }
  }).observe(root, {
    attributes: true,
    attributeFilter: ["data-bt-modern", "data-bt-theme", "data-bt-engine", "data-bt-home-shell", "data-bt-device"]
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleRender, { once: true });
  } else {
    scheduleRender();
  }

  const bodyObserver = new MutationObserver(() => {
    if (isInnerFluidPage() && !document.getElementById(HOST_ID)) {
      scheduleRender();
    } else if (!isInnerFluidPage() && document.getElementById(HOST_ID)) {
      mobUserPickedTab = false;
      mobAutoOpened = false;
      openMobMenuFn = null;
      removeHeader();
    } else if (document.getElementById(HOST_ID) && openMobMenuFn && !mobAutoOpened) {
      // Open the mobile Section Menu as soon as PeopleSoft finishes AJAX-loading side tabs
      openMobMenuFn();
    }
  });

  function startObserver() {
    if (document.body) {
      bodyObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.body) startObserver();
  else document.addEventListener("DOMContentLoaded", startObserver, { once: true });
})();
