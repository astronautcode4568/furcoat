/*
 * Furcoat — Home Page M3 Shell (mirrors myaccount.google.com)
 * 100% client-side, read-only DOM enhancer in an isolated Shadow DOM.
 * Never modifies PeopleSoft forms, inputs, hidden fields, or postbacks.
 * Clicking any item keeps a clean M3 transition overlay up (zero flash of
 * stock Home) while delegating cleanly to the real PeopleSoft tile click.
 */
(() => {
  if (window !== window.top) return;

  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const HOST_ID = "furcoat-home-host";

  const ICON_PATHS = {
    home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
    builder: "M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm-7-8h5v5h-5v-5z",
    manage: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
    schedule: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zm0 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    academic: "M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3 1 9l11 6 9-4.91V17h2V9L12 3z",
    financial: "M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z",
    profile: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
    tasks: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
    notifications: "M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z",
    register: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z",
    search: "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
    article: "M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
    help: "M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z",
    logout: "M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z",
    trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
    restore: "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18z",
    apps: "M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z",
    mail: "M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z",
    drive: "M7.71 3.5 1.15 15l3.43 6 6.55-11.5L7.71 3.5zm8.58 0H9.42l6.55 11.5h6.88L16.29 3.5zM9.73 15 6.3 21h13.12l3.43-6H9.73z",
    book: "M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z",
    link: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
    back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
    default: "M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"
  };

  const PALETTE = [
    { bg: "#c2e7ff", fg: "#001d35" },
    { bg: "#d3e3fd", fg: "#041e49" },
    { bg: "#eaddff", fg: "#21005d" },
    { bg: "#c4eed0", fg: "#072711" },
    { bg: "#ffdf9e", fg: "#261a00" },
    { bg: "#f9dedc", fg: "#410e0b" },
    { bg: "#ffd8e4", fg: "#31111d" },
    { bg: "#c2f0eb", fg: "#00201d" },
    { bg: "#e8def8", fg: "#1d192b" }
  ];

  function pickIcon(label) {
    const s = label.toLowerCase();
    if (s.includes("builder")) return ICON_PATHS.builder;
    if (s.includes("manage")) return ICON_PATHS.manage;
    if (s.includes("schedule") || s.includes("exam")) return ICON_PATHS.schedule;
    if (s.includes("academic") || s.includes("record") || s.includes("grade")) return ICON_PATHS.academic;
    if (s.includes("financial") || s.includes("account") || s.includes("fee")) return ICON_PATHS.financial;
    if (s.includes("profile")) return ICON_PATHS.profile;
    if (s.includes("task")) return ICON_PATHS.tasks;
    if (s.includes("notif")) return ICON_PATHS.notifications;
    if (s.includes("register") || s.includes("enroll")) return ICON_PATHS.register;
    return ICON_PATHS.default;
  }

  function svgEl(pathD, size = 18) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathD);
    path.setAttribute("fill", "currentColor");
    svg.appendChild(path);
    return svg;
  }

  function findClickTarget(row) {
    return (
      row.querySelector(".ps_box-group.nuilp") ||
      row.querySelector(".nuilp") ||
      row.querySelector('[role="link"], [role="button"]') ||
      row.querySelector("a[href], a[onclick]") ||
      row
    );
  }

  function hasBlockingOverlay() {
    const selectors = [
      'iframe[src*="recaptcha"]',
      'iframe[title*="reCAPTCHA"]',
      '.ps_modalmask',
      '.PTMODAL',
      '[role="dialog"]'
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      if (el.getAttribute("aria-hidden") === "true") continue;
      const style = window.getComputedStyle(el);
      if (style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0") {
        return true;
      }
    }
    return false;
  }

  function readTiles() {
    const rows = Array.from(document.querySelectorAll('.ps_grid-row.nuitile, [id^="PTNUI_LAND_REC"][class*="nuitile"]'));
    const tiles = [];

    for (const row of rows) {
      const labelEl = row.querySelector('[id^="PTNUI_LAND_REC_GROUPLET_LBL"], .ps-label');
      const title = labelEl?.textContent?.trim();
      if (!title) continue;

      const rawText = row.innerText || "";
      const lines = rawText
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && l !== title);
      const subtitle = lines[0] || "";

      tiles.push({
        title,
        subtitle,
        row,
        clickTarget: findClickTarget(row)
      });
    }

    return tiles;
  }

  function isFluidHome() {
    if (!document.querySelector("#PT_HEADER")) return false;
    if (hasBlockingOverlay()) return false;
    return readTiles().length > 0;
  }

  function resolveTileByTitle(title, fallbackTile) {
    if (fallbackTile?.clickTarget?.isConnected) return fallbackTile;
    const live = readTiles();
    return live.find((t) => t.title.toLowerCase() === title.toLowerCase()) || fallbackTile;
  }

  function buildStyles() {
    return `
      :host {
        all: initial;
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        font-family: "Roboto", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: var(--on-surface);
        background: var(--surface);
        --surface: #f8faf9;
        --surface-low: #f2f5f3;
        --surface-high: #e5eae7;
        --surface-card: #ffffff;
        --surface-hover: #dde4e0;
        --on-surface: #191c1a;
        --on-surface-variant: #4f5750;
        --primary: #007c41;
        --primary-container: #b8f0cd;
        --on-primary-container: #00210e;
        --accent-bar: #007c41;
        --outline: #c1c9c1;
        --divider: #d6ddd8;
        --chip-bg: transparent;
        --shadow: 0 8px 28px rgba(0, 0, 0, 0.12);
      }

      :host([data-theme="dark"]) {
        --surface: #131314;
        --surface-low: #1b1c1d;
        --surface-high: #282a2c;
        --surface-card: #1e1f20;
        --surface-hover: #2d2f31;
        --on-surface: #e3e3e3;
        --on-surface-variant: #9aa0a6;
        --primary: #6fdba0;
        --primary-container: #005229;
        --on-primary-container: #c5f7d8;
        --accent-bar: #a8c7fa;
        --outline: #444746;
        --divider: #333537;
        --chip-bg: #1e1f20;
        --shadow: 0 10px 32px rgba(0, 0, 0, 0.45);
      }

      * { box-sizing: border-box; }

      .shell {
        position: relative;
        display: flex;
        flex-direction: column;
        height: 100vh;
        width: 100vw;
        overflow-y: auto;
        background: var(--surface);
        color: var(--on-surface);
      }

      .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        min-height: 60px;
        flex-shrink: 0;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 19px;
        font-weight: 500;
        letter-spacing: -0.01em;
      }

      .brand-mark {
        width: 24px;
        height: 24px;
        flex-shrink: 0;
        display: block;
      }

      .brand-sub {
        font-weight: 400;
        color: var(--on-surface-variant);
        font-size: 15px;
      }

      .topbar-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .icon-btn {
        appearance: none;
        border: 1px solid var(--outline);
        background: var(--surface-card);
        color: var(--on-surface);
        border-radius: 9999px;
        padding: 8px 14px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        min-height: 36px;
        transition: background-color 150ms ease, border-color 150ms ease;
      }

      .icon-btn:hover {
        background: var(--surface-high);
      }

      .help-wrap {
        position: relative;
      }

      .help-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--on-surface);
        width: 38px;
        height: 38px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        position: relative;
        transition: background-color 140ms ease;
      }

      .help-btn:hover {
        background: var(--surface-high);
      }

      .help-dot {
        position: absolute;
        top: 7px;
        right: 7px;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--primary);
      }

      .help-pop {
        display: none;
        position: absolute;
        top: 44px;
        right: 0;
        width: 300px;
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
        color: var(--on-surface);
      }

      .help-task {
        appearance: none;
        width: 100%;
        text-align: left;
        border: 1px solid var(--outline);
        background: var(--surface-low);
        color: var(--on-surface);
        border-radius: 12px;
        padding: 10px 12px;
        cursor: pointer;
        font-family: inherit;
        margin-bottom: 10px;
        transition: background-color 140ms ease, border-color 140ms ease;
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
        line-height: 1.4;
        margin: 0;
      }

      /* Google-style Profile Avatar & Account Menu */
      .acct-wrap { position: relative; }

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

      .acct-head { text-align: center; padding: 4px 6px 8px; display: flex; flex-direction: column; align-items: center; }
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
      .acct-head-avatar-inner svg { width: 100%; height: 100%; display: block; }
      .acct-name { font-size: 15px; font-weight: 500; margin: 0; }
      .acct-email { font-size: 12px; color: var(--on-surface-variant); margin: 2px 0 0; }

      .acct-group { display: flex; flex-direction: column; gap: 3px; }

      .acct-item {
        appearance: none;
        width: 100%;
        border: none;
        background: var(--surface-low);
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
      .acct-item-icon { color: var(--on-surface-variant); display: inline-flex; flex-shrink: 0; }

      .theme-row {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        background: var(--surface-low);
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

      .theme-opt.active { background: var(--surface-high); color: var(--on-surface); }

      .acct-foot {
        text-align: center;
        padding-top: 6px;
        border-top: 1px solid var(--divider);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .acct-local { font-size: 11px; color: var(--on-surface-variant); line-height: 1.4; }
      .acct-links { display: flex; justify-content: center; gap: 10px; font-size: 11px; }
      .acct-link { color: var(--on-surface-variant); text-decoration: none; }
      .acct-link:hover { color: var(--on-surface); text-decoration: underline; }

      /* First-launch opt-in modal */
      .consent-backdrop {
        position: absolute;
        inset: 0;
        z-index: 60;
        background: rgba(0, 0, 0, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }

      .consent-card {
        width: 100%;
        max-width: 400px;
        background: var(--surface-card);
        color: var(--on-surface);
        border: 1px solid var(--outline);
        border-radius: 24px;
        box-shadow: var(--shadow);
        padding: 24px;
      }

      .consent-title {
        font-size: 20px;
        font-weight: 500;
        margin: 0 0 10px;
      }

      .consent-body {
        font-size: 14px;
        line-height: 1.5;
        color: var(--on-surface-variant);
        margin: 0 0 20px;
      }

      .consent-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        flex-wrap: wrap;
      }

      .btn-text {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--primary);
        border-radius: 9999px;
        padding: 9px 16px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
      }

      .btn-text:hover {
        background: var(--surface-high);
      }

      .btn-primary {
        appearance: none;
        border: none;
        background: var(--primary);
        color: #00210e;
        border-radius: 9999px;
        padding: 9px 18px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
      }

      :host(:not([data-theme="dark"])) .btn-primary {
        color: #ffffff;
      }

      .body {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
        padding: 0 16px 24px;
        gap: 24px;
      }

      .rail {
        display: flex;
        flex-direction: row;
        gap: 8px;
        overflow-x: auto;
        padding: 4px 0 8px;
        scrollbar-width: thin;
        flex-shrink: 0;
      }

      .nav-item {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--on-surface);
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 14px 6px 6px;
        border-radius: 9999px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        min-height: 44px;
        transition: background-color 150ms ease, color 150ms ease;
      }

      .nav-item:hover {
        background: var(--surface-high);
      }

      .nav-item.active {
        background: var(--primary-container);
        color: var(--on-primary-container);
      }

      .nav-badge {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .main {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 8px 0 32px;
        min-width: 0;
      }

      .hero {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        margin-bottom: 24px;
      }

      .avatar {
        width: 88px;
        height: 88px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 36px;
        font-weight: 500;
        background: linear-gradient(135deg, #007c41 0%, #3b82f6 55%, #ffdb05 100%);
        color: #ffffff;
        padding: 3px;
        margin-bottom: 12px;
      }

      .avatar-inner {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: var(--surface-high);
        color: var(--on-surface);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }

      .avatar-inner svg,
      .acct-avatar-inner svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .status-pill {
        font-size: 12px;
        font-weight: 500;
        color: var(--on-surface-variant);
        background: var(--surface-high);
        border: 1px solid var(--outline);
        border-radius: 9999px;
        padding: 3px 10px;
        margin-bottom: 10px;
      }

      .greeting {
        font-size: 28px;
        font-weight: 400;
        margin: 0;
        letter-spacing: -0.02em;
      }

      .subgreeting {
        font-size: 14px;
        color: var(--on-surface-variant);
        margin: 6px 0 0;
      }

      /* --- Unified Google Account-style Search Box & Dropdown --- */
      .search-anchor {
        width: 100%;
        max-width: 580px;
        position: relative;
        margin-bottom: 18px;
        z-index: 20;
      }

      .search-box {
        width: 100%;
        background: var(--surface-high);
        border-radius: 28px;
        border: 1px solid transparent;
        transition: background-color 140ms ease, box-shadow 140ms ease, border-radius 140ms ease;
      }

      .search-anchor.open .search-box {
        background: var(--surface-card);
        border-color: var(--outline);
        border-radius: 24px;
        box-shadow: var(--shadow);
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
      }

      /* Reserve height so chips don't jump when dropdown opens */
      .search-spacer {
        height: 48px;
        display: none;
      }
      .search-anchor.open .search-spacer {
        display: block;
      }

      .search-row {
        position: relative;
        display: flex;
        align-items: center;
      }

      .search-icon {
        position: absolute;
        left: 18px;
        color: var(--on-surface-variant);
        pointer-events: none;
        display: flex;
      }

      .search-input {
        width: 100%;
        height: 48px;
        border: none;
        background: transparent;
        color: var(--on-surface);
        font-size: 15px;
        padding: 0 20px 0 48px;
        outline: none;
        font-family: inherit;
      }

      .search-input::placeholder {
        color: var(--on-surface-variant);
      }

      .dropdown {
        display: none;
        border-top: 1px solid var(--divider);
        max-height: min(420px, 60vh);
        overflow-y: auto;
        padding: 6px 0 10px;
      }

      .search-anchor.open .dropdown {
        display: block;
      }

      .group-label {
        font-size: 12px;
        font-weight: 500;
        color: var(--on-surface-variant);
        padding: 10px 18px 6px;
        letter-spacing: 0.01em;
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
        gap: 14px;
        padding: 10px 18px 10px 15px;
        text-align: left;
        cursor: pointer;
        font-family: inherit;
        transition: background-color 110ms ease, border-color 110ms ease;
      }

      .result-row:hover,
      .result-row.active {
        background: var(--surface-hover);
      }

      .result-row.active {
        border-left-color: var(--accent-bar);
      }

      .result-icon {
        width: 24px;
        height: 24px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--on-surface-variant);
        flex-shrink: 0;
      }

      .result-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .result-title {
        font-size: 14px;
        font-weight: 400;
        line-height: 1.3;
        color: var(--on-surface);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .result-sub {
        font-size: 12px;
        line-height: 1.35;
        color: var(--on-surface-variant);
        margin-top: 1px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .group-divider {
        height: 1px;
        background: var(--divider);
        margin: 6px 0;
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        max-width: 640px;
      }

      .chip {
        appearance: none;
        border: 1px solid var(--outline);
        background: var(--chip-bg);
        color: var(--on-surface);
        border-radius: 8px;
        padding: 8px 14px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        min-height: 36px;
        transition: background-color 150ms ease, border-color 150ms ease;
      }

      .chip:hover {
        background: var(--surface-high);
        border-color: var(--primary);
      }

      .empty {
        font-size: 13px;
        color: var(--on-surface-variant);
        padding: 14px 18px;
        text-align: center;
      }

      .footer {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        flex-wrap: wrap;
        padding: 12px 16px 18px;
        font-size: 12px;
        color: var(--on-surface-variant);
        flex-shrink: 0;
      }

      .link-btn {
        appearance: none;
        border: none;
        background: none;
        color: var(--primary);
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        text-decoration: underline;
        padding: 0;
      }

      /* Google-style Apps Launcher (U of A + Google Apps) */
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
        background: var(--primary-container);
        color: var(--on-primary-container);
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
        transition: filter 130ms ease;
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
        transition: background-color 130ms ease;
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

      .apps-div {
        height: 1px;
        background: var(--divider);
      }

      /* --- Google-style Page Transition (Top Linear Progress Bar + Subtle Screen Dim) --- */
      .nav-overlay {
        position: fixed;
        inset: 0;
        z-index: 90;
        display: none;
        background: rgba(0, 0, 0, 0.34);
        pointer-events: auto;
      }

      .nav-overlay.visible {
        display: block;
      }

      .nav-progress {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: transparent;
        overflow: hidden;
      }

      .nav-progress::before {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: -40%;
        width: 40%;
        background: var(--primary);
        border-radius: 9999px;
        animation: fc-linear 1.1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }

      @keyframes fc-linear {
        0% { left: -40%; width: 35%; }
        50% { left: 30%; width: 55%; }
        100% { left: 100%; width: 25%; }
      }

      /* --- Google Account Mobile Home (data-device="mobile" or <= 680px) --- */
      .mob-search-btn { display: none; }
      .mob-home { display: none; }

      .mob-search-sheet {
        display: none;
        position: fixed;
        inset: 0;
        height: 100dvh;
        z-index: 80;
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

      .mob-profile-card {
        display: flex;
        align-items: center;
        gap: 14px;
        background: var(--surface-card);
        border: 1px solid var(--outline);
        border-radius: 24px;
        padding: 16px;
        margin-bottom: 16px;
      }

      .mob-profile-av {
        width: 58px;
        height: 58px;
        border-radius: 50%;
        padding: 2px;
        background: linear-gradient(135deg, #007c41 0%, #3b82f6 55%, #ffdb05 100%);
        flex-shrink: 0;
      }

      .mob-profile-av-in {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        overflow: hidden;
        background: var(--surface-high);
      }

      .mob-profile-av-in svg { width: 100%; height: 100%; display: block; }
      .mob-profile-text { min-width: 0; flex: 1; }
      .mob-profile-name { font-size: 18px; font-weight: 500; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .mob-profile-sub { font-size: 13px; color: var(--on-surface-variant); margin: 2px 0 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .mob-profile-pill {
        display: inline-block;
        font-size: 11px;
        font-weight: 500;
        padding: 2px 9px;
        border-radius: 9999px;
        background: var(--surface-high);
        color: var(--on-surface-variant);
        border: 1px solid var(--outline);
      }

      .mob-group {
        display: flex;
        flex-direction: column;
        gap: 3px;
        margin-bottom: 14px;
      }

      .mob-row {
        appearance: none;
        width: 100%;
        border: none;
        background: var(--surface-card);
        color: var(--on-surface);
        padding: 14px 16px;
        display: flex;
        align-items: center;
        gap: 14px;
        text-align: left;
        cursor: pointer;
        font-family: inherit;
        min-height: 62px;
        border-radius: 6px;
        transition: background-color 130ms ease;
      }

      .mob-row:first-child { border-top-left-radius: 22px; border-top-right-radius: 22px; }
      .mob-row:last-child { border-bottom-left-radius: 22px; border-bottom-right-radius: 22px; }
      .mob-row:hover, .mob-row:active { background: var(--surface-high); }

      .mob-row-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .mob-row-text { min-width: 0; flex: 1; }
      .mob-row-title { display: block; font-size: 15px; font-weight: 500; line-height: 1.3; }
      .mob-row-sub { display: block; font-size: 12.5px; color: var(--on-surface-variant); margin-top: 2px; line-height: 1.3; }

      :host([data-device="mobile"]) .mob-search-btn { display: inline-flex; }
      :host([data-device="mobile"]) .brand-sub { display: none; }
      :host([data-device="mobile"]) .topbar { padding: 8px 12px; min-height: 56px; }
      :host([data-device="mobile"]) .body { display: none; }
      :host([data-device="mobile"]) .mob-home {
        display: block;
        padding: 6px 14px calc(20px + env(safe-area-inset-bottom, 0px));
        flex: 1;
      }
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
        .mob-search-btn { display: inline-flex; }
        .brand-sub { display: none; }
        .topbar { padding: 8px 12px; min-height: 56px; }
        .body { display: none; }
        .mob-home {
          display: block;
          padding: 6px 14px calc(20px + env(safe-area-inset-bottom, 0px));
          flex: 1;
        }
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

      @media (min-width: 900px) {
        .topbar {
          padding: 14px 24px;
        }

        .body {
          flex-direction: row;
          padding: 8px 24px 24px;
          gap: 32px;
        }

        .rail {
          flex-direction: column;
          width: 260px;
          overflow-x: visible;
          overflow-y: auto;
          padding: 8px 0;
          gap: 4px;
        }

        .nav-item {
          width: 100%;
          justify-content: flex-start;
        }

        .main {
          padding-right: 120px;
          padding-bottom: 64px;
        }
      }
    `;
  }

  function removeShell() {
    const existing = document.getElementById(HOST_ID);
    if (existing) existing.remove();
    delete root.dataset.btHomeShell;
  }

  function syncThemeAttr(host) {
    host.dataset.theme = root.dataset.btTheme === "dark" ? "dark" : "light";
    host.dataset.device = root.dataset.btDevice || (window.innerWidth <= 680 ? "mobile" : "desktop");
  }

  let navigating = false;
  let navTimeout = null;
  let cachedProfile = {
    profileName: "",
    profileEmail: "",
    profileProgram: "",
    profilePlan: "",
    profileSyncConsent: null,
    programSyncConsent: null,
    theme: "system",
    avatarId: null,
    seasonalThemes: true
  };
  let storageLoaded = false;

  if (api?.storage?.local) {
    api.storage.local
      .get(cachedProfile)
      .then((res) => {
        storageLoaded = true;
        let avatarId = res.avatarId;
        if (!Number.isInteger(avatarId) && globalThis.FURCOAT_AVATARS) {
          avatarId = globalThis.FURCOAT_AVATARS.randomId();
          api.storage.local.set({ avatarId }).catch(() => {});
        }
        cachedProfile = {
          profileName: (res.profileName || "").trim(),
          profileEmail: (res.profileEmail || "").trim(),
          profileProgram: (res.profileProgram || "").trim(),
          profilePlan: (res.profilePlan || "").trim(),
          profileSyncConsent: res.profileSyncConsent ?? null,
          programSyncConsent: res.programSyncConsent ?? null,
          theme: res.theme || "system",
          avatarId: Number.isInteger(avatarId) ? avatarId : 0,
          seasonalThemes: res.seasonalThemes !== false
        };
        if (document.getElementById(HOST_ID)) scheduleRender();
      })
      .catch(() => {});

    api.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      const keys = ["profileName", "profileEmail", "profileProgram", "profilePlan", "profileSyncConsent", "programSyncConsent", "theme", "avatarId", "seasonalThemes"];
      if (!keys.some((k) => changes[k])) return;
      keys.forEach((k) => {
        if (!changes[k]) return;
        const v = changes[k].newValue;
        cachedProfile[k] = typeof v === "string" ? v.trim() : v ?? null;
      });
      if (document.getElementById(HOST_ID)) scheduleRender();
    });
  }

  function renderShell() {
    if (root.dataset.btModern !== "on") {
      removeShell();
      return;
    }

    const tiles = readTiles();
    if (!tiles.length || !document.querySelector("#PT_HEADER")) {
      removeShell();
      return;
    }

    let host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement("div");
      host.id = HOST_ID;
      host.attachShadow({ mode: "open" });
      document.body.appendChild(host);
    }

    syncThemeAttr(host);
    root.dataset.btHomeShell = "ready";

    const profileTile = tiles.find((t) => t.title.toLowerCase().includes("profile"));
    const academicTile = tiles.find((t) => t.title.toLowerCase().includes("academic"));
    const tasksTile = tiles.find((t) => t.title.toLowerCase().includes("task"));
    const isOptedIn = cachedProfile.profileSyncConsent === "allow";
    const isProgramOptedIn = cachedProfile.programSyncConsent === "allow";
    const heroHeading = (isOptedIn && cachedProfile.profileName) || "Bear Tracks";
    const programLine =
      isProgramOptedIn && (cachedProfile.profilePlan || cachedProfile.profileProgram)
        ? [cachedProfile.profileProgram, cachedProfile.profilePlan].filter(Boolean).join(" · ")
        : "";
    const heroSub =
      [isOptedIn && cachedProfile.profileEmail ? cachedProfile.profileEmail : "", programLine]
        .filter(Boolean)
        .join(" · ") || "University of Alberta";
    const taskStatus = tasksTile?.subtitle || "Student Portal";
    const searchIndex = Array.isArray(globalThis.FURCOAT_SEARCH_INDEX)
      ? globalThis.FURCOAT_SEARCH_INDEX
      : [];

    const shadow = host.shadowRoot;
    shadow.innerHTML = "";

    const style = document.createElement("style");
    style.textContent = buildStyles();
    shadow.appendChild(style);

    // Optional homepage-only seasonal & U of A cosmetic theme layer
    let seasonalLayerEl = null;
    let seasonalMsgEl = null;
    if (cachedProfile.seasonalThemes !== false && globalThis.FURCOAT_SEASONAL?.createLayer) {
      const seasonal = globalThis.FURCOAT_SEASONAL.createLayer(new Date());
      if (seasonal) {
        shadow.appendChild(seasonal.styleEl);
        seasonalLayerEl = seasonal.layerEl || null;
        seasonalMsgEl = seasonal.msgEl || null;
      }
    }

    const shell = document.createElement("div");
    shell.className = "shell";

    // Google-style top linear progress bar + subtle screen dim
    const overlay = document.createElement("div");
    overlay.className = "nav-overlay";
    const progress = document.createElement("div");
    progress.className = "nav-progress";
    overlay.appendChild(progress);
    shell.appendChild(overlay);

    function clearNavState() {
      navigating = false;
      clearTimeout(navTimeout);
      overlay.classList.remove("visible");
    }

    function activateTile(tile) {
      if (!tile || navigating) return;
      navigating = true;
      overlay.classList.add("visible");

      const liveTile = resolveTileByTitle(tile.title, tile);
      const row = liveTile?.row;
      const target =
        row?.querySelector('[onclick], a[href], [role="link"], [role="button"]') ||
        liveTile?.clickTarget ||
        row;

      if (target) {
        try {
          // Dispatch a bubbling click so whichever ancestor (.nuilp or .nuitile)
          // holds PeopleSoft's delegated handler (including dynamic tiles like
          // Tasks and Profile) receives it just like a real user click.
          target.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, view: window })
          );
        } catch {
          clearNavState();
        }
      } else {
        clearNavState();
        return;
      }

      // If tile opens an external tab or triggers a modal/reCAPTCHA, reset cleanly.
      const onLeaveTab = () => clearNavState();
      window.addEventListener("blur", onLeaveTab, { once: true });
      document.addEventListener("visibilitychange", onLeaveTab, { once: true });

      clearTimeout(navTimeout);
      navTimeout = setTimeout(() => {
        window.removeEventListener("blur", onLeaveTab);
        document.removeEventListener("visibilitychange", onLeaveTab);
        clearNavState();
      }, 2500);
    }

    // Top bar
    const topbar = document.createElement("header");
    topbar.className = "topbar";
    const brand = document.createElement("div");
    brand.className = "brand";
    brand.innerHTML = `<svg class="brand-mark" viewBox="0 0 128 128" aria-hidden="true"><defs><linearGradient id="fc-home-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#008a4a"/><stop offset="100%" stop-color="#005229"/></linearGradient><linearGradient id="fc-home-fur" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#ffd966"/><stop offset="100%" stop-color="#e5aa2b"/></linearGradient><linearGradient id="fc-home-ear" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#f7c848"/><stop offset="100%" stop-color="#d99a1f"/></linearGradient><clipPath id="fc-home-sq"><rect width="128" height="128" rx="30"/></clipPath></defs><g clip-path="url(#fc-home-sq)"><rect width="128" height="128" fill="url(#fc-home-bg)"/><circle cx="40" cy="28" r="56" fill="#6fdba0" opacity="0.10"/></g><circle cx="34" cy="40" r="18" fill="url(#fc-home-ear)"/><circle cx="34" cy="40" r="10.5" fill="#ffdb05"/><circle cx="94" cy="40" r="18" fill="url(#fc-home-ear)"/><circle cx="94" cy="40" r="10.5" fill="#ffdb05"/><path d="M64 31 C90 31 104 49 104 71 C104 92 87 104 64 104 C41 104 24 92 24 71 C24 49 38 31 64 31 Z" fill="url(#fc-home-fur)"/><ellipse cx="64" cy="80" rx="22" ry="16" fill="#fff4d1"/><circle cx="48" cy="64" r="5.5" fill="#14241b"/><circle cx="46.2" cy="62.2" r="1.8" fill="#ffffff"/><circle cx="80" cy="64" r="5.5" fill="#14241b"/><circle cx="78.2" cy="62.2" r="1.8" fill="#ffffff"/><path d="M55.5 72.5 C55.5 69 72.5 69 72.5 72.5 C72.5 76.5 67.8 80.5 64 80.5 C60.2 80.5 55.5 76.5 55.5 72.5 Z" fill="#14241b"/><path d="M55 86.5 Q64 93 73 86.5" fill="none" stroke="#14241b" stroke-width="4" stroke-linecap="round"/></svg><span>Bear Tracks</span><span class="brand-sub">Furcoat</span>`;
    topbar.appendChild(brand);

    const actions = document.createElement("div");
    actions.className = "topbar-actions";

    // Mobile search trigger (opens full-screen 100dvh search overlay)
    const mobSearchBtn = document.createElement("button");
    mobSearchBtn.type = "button";
    mobSearchBtn.className = "help-btn mob-search-btn";
    mobSearchBtn.title = "Search Bear Tracks";
    mobSearchBtn.setAttribute("aria-label", "Search Bear Tracks");
    mobSearchBtn.appendChild(svgEl(ICON_PATHS.search, 21));
    actions.appendChild(mobSearchBtn);

    // "?" Help & Profile-sync task menu
    const helpWrap = document.createElement("div");
    helpWrap.className = "help-wrap";
    const helpBtn = document.createElement("button");
    helpBtn.type = "button";
    helpBtn.className = "help-btn";
    helpBtn.title = "Tips & Personalization";
    helpBtn.setAttribute("aria-label", "Tips & Personalization");
    helpBtn.appendChild(svgEl(ICON_PATHS.help, 21));

    const needsProfileSync = !isOptedIn || !cachedProfile.profileName;
    const needsProgramSync = !isProgramOptedIn || !cachedProfile.profileProgram;
    if (needsProfileSync || needsProgramSync) {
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

    if (needsProfileSync) {
      const taskBtn = document.createElement("button");
      taskBtn.type = "button";
      taskBtn.className = "help-task";
      taskBtn.innerHTML = `<span class="help-task-title">Display your Name &amp; Email on Home</span><span class="help-task-sub">Opt in &amp; visit Profile once — cached 100% locally.</span>`;
      taskBtn.addEventListener("click", () => {
        helpWrap.classList.remove("open");
        api?.storage?.local?.set({ profileSyncConsent: "allow" });
        if (profileTile) activateTile(profileTile, "Profile");
      });
      helpPop.appendChild(taskBtn);
    }

    if (needsProgramSync) {
      const progBtn = document.createElement("button");
      progBtn.type = "button";
      progBtn.className = "help-task";
      progBtn.innerHTML = `<span class="help-task-title">Display your Program &amp; Major on Home</span><span class="help-task-sub">Opt in &amp; visit Academic Information once — cached locally.</span>`;
      progBtn.addEventListener("click", () => {
        helpWrap.classList.remove("open");
        api?.storage?.local?.set({ programSyncConsent: "allow" });
        if (academicTile) activateTile(academicTile, "Academic Records");
      });
      helpPop.appendChild(progBtn);
    }

    if (!needsProfileSync && !needsProgramSync) {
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
    actions.appendChild(helpWrap);

    // 9-Dot U of A + Google Apps Launcher
    const appsWrap = document.createElement("div");
    appsWrap.className = "apps-wrap";
    const appsBtn = document.createElement("button");
    appsBtn.type = "button";
    appsBtn.className = "help-btn";
    appsBtn.title = "U of A & Google Apps";
    appsBtn.setAttribute("aria-label", "U of A & Google Apps");
    appsBtn.appendChild(svgEl(ICON_PATHS.apps, 21));

    const appsPop = document.createElement("div");
    appsPop.className = "apps-pop";

    const isScheduleBuilderTile = (t) => {
      const low = (t.title || "").toLowerCase();
      if (low.includes("builder")) return true;
      const href = (t.target?.getAttribute?.("href") || t.target?.href || "").toLowerCase();
      const onclick = (t.target?.getAttribute?.("onclick") || "").toLowerCase();
      return href.includes("register.beartracks") || onclick.includes("register.beartracks");
    };
    const nonBuilderTiles = tiles.filter((t) => !isScheduleBuilderTile(t));
    const schedTile =
      nonBuilderTiles.find((t) => {
        const low = t.title.toLowerCase();
        return low.includes("schedule & exams") || low.includes("my schedule - calendar");
      }) ||
      nonBuilderTiles.find((t) => {
        const low = t.title.toLowerCase();
        return low.includes("my schedule") || low.includes("class schedule");
      }) ||
      nonBuilderTiles.find((t) => t.title.toLowerCase().includes("schedule"));

    const heroApp = document.createElement("button");
    heroApp.type = "button";
    heroApp.className = "apps-hero";
    heroApp.appendChild(svgEl(ICON_PATHS.schedule, 20));
    heroApp.appendChild(document.createTextNode("My Schedule"));
    heroApp.addEventListener("click", () => {
      appsWrap.classList.remove("open");
      if (schedTile) {
        activateTile(schedTile, "My Schedule");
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
          }
        }).catch(() => {});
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
        { name: "Canvas", url: "https://canvas.ualberta.ca/", icon: ICON_PATHS.academic, bg: "#f9dedc", fg: "#8c1d18" },
        { name: "eClass", url: "https://eclass.srv.ualberta.ca/", icon: ICON_PATHS.book, bg: "#c4eed0", fg: "#005229" },
        { name: "Calendar", url: "https://calendar.ualberta.ca/", icon: ICON_PATHS.builder, bg: "#d3e3fd", fg: "#041e49" },
        { name: "Deadlines", url: "https://www.ualberta.ca/en/registrar/registration-and-courses/registration-dates-and-deadlines/index.html", icon: ICON_PATHS.tasks, bg: "#ffdf9e", fg: "#4d3500" },
        { name: "Bookstore", url: "https://bookstore.ualberta.ca/", icon: ICON_PATHS.financial, bg: "#eaddff", fg: "#21005d" },
        { name: "Student Svc", url: "https://www.ualberta.ca/en/services/student-service-centre/index.html", icon: ICON_PATHS.link, bg: "#c2f0eb", fg: "#003731" }
      ])
    );

    const divEl = document.createElement("div");
    divEl.className = "apps-div";
    appsPop.appendChild(divEl);

    appsPop.appendChild(
      makeAppGrid([
        { name: "Gmail", url: "https://mail.google.com/", icon: ICON_PATHS.mail, bg: "#fce8e6", fg: "#c5221f" },
        { name: "Drive", url: "https://drive.google.com/", icon: ICON_PATHS.drive, bg: "#e6f4ea", fg: "#137333" },
        { name: "Classroom", url: "https://classroom.google.com/", icon: ICON_PATHS.academic, bg: "#fef7e0", fg: "#b06000" }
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
    actions.appendChild(appsWrap);

    // Google-style Profile Avatar button + Account menu (replaces Stock UI button)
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
      acctInner.appendChild(globalThis.FURCOAT_AVATARS.getElement(cachedProfile.avatarId ?? 0));
    } else {
      acctInner.appendChild(svgEl(ICON_PATHS.academic, 18));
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
      headAvIn.appendChild(globalThis.FURCOAT_AVATARS.getElement(cachedProfile.avatarId ?? 0));
    } else {
      headAvIn.appendChild(svgEl(ICON_PATHS.academic, 28));
    }
    headAv.appendChild(headAvIn);
    acctHead.appendChild(headAv);
    const aName = document.createElement("p");
    aName.className = "acct-name";
    aName.textContent = heroHeading;
    const aEmail = document.createElement("p");
    aEmail.className = "acct-email";
    aEmail.textContent = heroSub;
    acctHead.appendChild(aName);
    acctHead.appendChild(aEmail);
    acctMenu.appendChild(acctHead);

    const themeRow = document.createElement("div");
    themeRow.className = "theme-row";
    [
      ["system", "System"],
      ["light", "Light"],
      ["dark", "Dark"]
    ].forEach(([val, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `theme-opt${cachedProfile.theme === val ? " active" : ""}`;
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
      addMenuItem(ICON_PATHS.notifications, `Furcoat Task: Update to v${updateInfo.latest}`, () => {
        window.open(updateUrl, "_blank", "noopener,noreferrer");
      });
    }

    const telOn = Boolean(meta?.isTelemetryBlocked?.());
    addMenuItem(ICON_PATHS.help, `Block telemetry: ${telOn ? "ON" : "OFF"}`, () => {
      api?.storage?.local?.set({ blockTelemetry: !telOn }).catch(() => {});
      setTimeout(() => scheduleRender(), 80);
    });

    addMenuItem(ICON_PATHS.restore, "Shuffle avatar", () => {
      if (!globalThis.FURCOAT_AVATARS) return;
      const nextId = globalThis.FURCOAT_AVATARS.randomId(cachedProfile.avatarId ?? 0);
      api?.storage?.local?.set({ avatarId: nextId });
    });

    const seasonalOn = cachedProfile.seasonalThemes !== false;
    addMenuItem(ICON_PATHS.notifications, `Seasonal themes: ${seasonalOn ? "ON" : "OFF"}`, () => {
      cachedProfile.seasonalThemes = !seasonalOn;
      api?.storage?.local?.set({ seasonalThemes: !seasonalOn }).catch(() => {});
      scheduleRender();
    });

    addMenuItem(ICON_PATHS.restore, "Stock Bear Tracks view", () => {
      root.dataset.btModern = "off";
      removeShell();
      api?.storage?.local?.set({ enabled: false });
    });

    if (cachedProfile.profileName || cachedProfile.profileEmail || cachedProfile.profileProgram || isOptedIn || isProgramOptedIn) {
      addMenuItem(ICON_PATHS.trash, "Clear cached profile info", () => {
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

    addMenuItem(ICON_PATHS.logout, "Sign out", () => {
      const direct = document.querySelector('#PT_LOGOUT_MENU, a[id*="LOGOUT"], a[href*="cmd=logout"]');
      if (direct) {
        direct.click();
        return;
      }
      const menuBtn = document.querySelector('#PT_HEADER #PT_ACTION_MENU, #PT_HEADER [id*="ACTION_MENU"], #PT_HEADER a[title*="Actions"]');
      if (!menuBtn) return;
      menuBtn.click();
      setTimeout(() => {
        const signOutLink =
          document.querySelector('#PT_LOGOUT_MENU, a[id*="LOGOUT"], a[href*="cmd=logout"]') ||
          Array.from(document.querySelectorAll("a")).find((a) => a.textContent.trim().toLowerCase() === "sign out");
        if (signOutLink) signOutLink.click();
      }, 180);
    });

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
    actions.appendChild(acctWrap);
    topbar.appendChild(actions);
    shell.appendChild(topbar);

    // Body layout
    const body = document.createElement("div");
    body.className = "body";

    const rail = document.createElement("nav");
    rail.className = "rail";
    rail.setAttribute("aria-label", "Bear Tracks Navigation");

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "nav-item active";
    const homeBadge = document.createElement("span");
    homeBadge.className = "nav-badge";
    homeBadge.style.background = "#c2e7ff";
    homeBadge.style.color = "#001d35";
    homeBadge.appendChild(svgEl(ICON_PATHS.home, 18));
    homeBtn.appendChild(homeBadge);
    homeBtn.appendChild(document.createTextNode("Home"));
    rail.appendChild(homeBtn);

    tiles.forEach((tile, idx) => {
      const pal = PALETTE[idx % PALETTE.length];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-item";
      const badge = document.createElement("span");
      badge.className = "nav-badge";
      badge.style.background = pal.bg;
      badge.style.color = pal.fg;
      badge.appendChild(svgEl(pickIcon(tile.title), 18));
      btn.appendChild(badge);
      btn.appendChild(document.createTextNode(tile.title));
      btn.addEventListener("click", () => activateTile(tile, tile.title));
      rail.appendChild(btn);
    });

    body.appendChild(rail);

    // Centered Hero + Google-style Search Dropdown + Quick Chips
    const main = document.createElement("main");
    main.className = "main";

    const hero = document.createElement("section");
    hero.className = "hero";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    const avatarInner = document.createElement("div");
    avatarInner.className = "avatar-inner";
    if (globalThis.FURCOAT_AVATARS?.getElement) {
      avatarInner.appendChild(globalThis.FURCOAT_AVATARS.getElement(cachedProfile.avatarId ?? 0));
    } else {
      avatarInner.appendChild(svgEl(ICON_PATHS.academic, 36));
    }
    avatar.appendChild(avatarInner);
    hero.appendChild(avatar);

    const statusPill = document.createElement("span");
    statusPill.className = "status-pill";
    statusPill.textContent = taskStatus;
    hero.appendChild(statusPill);

    const greeting = document.createElement("h1");
    greeting.className = "greeting";
    greeting.textContent = heroHeading;
    hero.appendChild(greeting);

    const sub = document.createElement("p");
    sub.className = "subgreeting";
    sub.textContent = heroSub;
    hero.appendChild(sub);
    main.appendChild(hero);

    // Search anchor & expanding box
    const searchAnchor = document.createElement("div");
    searchAnchor.className = "search-anchor";

    const searchSpacer = document.createElement("div");
    searchSpacer.className = "search-spacer";
    searchAnchor.appendChild(searchSpacer);

    const searchBox = document.createElement("div");
    searchBox.className = "search-box";

    const searchRow = document.createElement("div");
    searchRow.className = "search-row";
    const sIcon = document.createElement("span");
    sIcon.className = "search-icon";
    sIcon.appendChild(svgEl(ICON_PATHS.search, 20));
    searchRow.appendChild(sIcon);

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "search-input";
    searchInput.placeholder = "Search Bear Tracks";
    searchInput.setAttribute("aria-label", "Search Bear Tracks");
    searchInput.setAttribute("autocomplete", "off");
    searchRow.appendChild(searchInput);
    searchBox.appendChild(searchRow);

    const dropdown = document.createElement("div");
    dropdown.className = "dropdown";
    dropdown.setAttribute("role", "listbox");
    searchBox.appendChild(dropdown);
    searchAnchor.appendChild(searchBox);
    main.appendChild(searchAnchor);

    let flatResults = [];
    let activeIdx = -1;

    function updateActiveRow() {
      const rows = Array.from(dropdown.querySelectorAll(".result-row"));
      rows.forEach((r, i) => {
        const isActive = i === activeIdx;
        r.classList.toggle("active", isActive);
        if (isActive) r.scrollIntoView({ block: "nearest" });
      });
    }

    function openDropdown() {
      searchAnchor.classList.add("open");
      renderDropdown(searchInput.value);
    }

    function closeDropdown() {
      searchAnchor.classList.remove("open");
      activeIdx = -1;
    }

    function renderDropdown(rawQuery = "") {
      dropdown.innerHTML = "";
      flatResults = [];
      const q = rawQuery.trim().toLowerCase();

      // Group 1: Live Bear Tracks tiles
      const tileMatches = q
        ? tiles.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.subtitle.toLowerCase().includes(q)
          )
        : tiles.slice(0, 5);

      // Group 2: Static student tasks mapped to real tiles
      const taskMatches = searchIndex
        .map((entry) => {
          const tile = tiles.find((t) =>
            t.title.toLowerCase().includes(entry.tileMatch)
          );
          if (!tile) return null;
          if (!q) return null;
          const haystack = [
            entry.title,
            entry.subtitle,
            ...(entry.keywords || [])
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(q) ? { entry, tile } : null;
        })
        .filter(Boolean)
        .slice(0, 6);

      if (!tileMatches.length && !taskMatches.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = `No results for "${rawQuery.trim()}"`;
        dropdown.appendChild(empty);
        activeIdx = -1;
        return;
      }

      if (tileMatches.length) {
        const gLabel = document.createElement("div");
        gLabel.className = "group-label";
        gLabel.textContent = q ? "Bear Tracks results" : "Suggested pages";
        dropdown.appendChild(gLabel);

        tileMatches.forEach((tile) => {
          const idx = flatResults.length;
          flatResults.push({ tile, label: tile.title });

          const row = document.createElement("button");
          row.type = "button";
          row.className = "result-row";
          row.setAttribute("role", "option");

          const icon = document.createElement("span");
          icon.className = "result-icon";
          icon.appendChild(svgEl(pickIcon(tile.title), 20));
          row.appendChild(icon);

          const text = document.createElement("span");
          text.className = "result-text";
          const titleEl = document.createElement("span");
          titleEl.className = "result-title";
          titleEl.textContent = tile.title;
          text.appendChild(titleEl);

          const subEl = document.createElement("span");
          subEl.className = "result-sub";
          subEl.textContent = tile.subtitle || "Bear Tracks";
          text.appendChild(subEl);

          row.appendChild(text);
          row.addEventListener("mouseenter", () => {
            activeIdx = idx;
            updateActiveRow();
          });
          row.addEventListener("click", () => {
            closeDropdown();
            activateTile(tile, tile.title);
          });
          dropdown.appendChild(row);
        });
      }

      if (taskMatches.length) {
        if (tileMatches.length) {
          const div = document.createElement("div");
          div.className = "group-divider";
          dropdown.appendChild(div);
        }

        const gLabel = document.createElement("div");
        gLabel.className = "group-label";
        gLabel.textContent = "Common tasks";
        dropdown.appendChild(gLabel);

        taskMatches.forEach(({ entry, tile }) => {
          const idx = flatResults.length;
          flatResults.push({ tile, label: entry.title });

          const row = document.createElement("button");
          row.type = "button";
          row.className = "result-row";
          row.setAttribute("role", "option");

          const icon = document.createElement("span");
          icon.className = "result-icon";
          icon.appendChild(svgEl(ICON_PATHS.article, 19));
          row.appendChild(icon);

          const text = document.createElement("span");
          text.className = "result-text";
          const titleEl = document.createElement("span");
          titleEl.className = "result-title";
          titleEl.textContent = entry.title;
          text.appendChild(titleEl);

          const subEl = document.createElement("span");
          subEl.className = "result-sub";
          subEl.textContent = entry.subtitle;
          text.appendChild(subEl);

          row.appendChild(text);
          row.addEventListener("mouseenter", () => {
            activeIdx = idx;
            updateActiveRow();
          });
          row.addEventListener("click", () => {
            closeDropdown();
            activateTile(tile, entry.title);
          });
          dropdown.appendChild(row);
        });
      }

      activeIdx = flatResults.length ? 0 : -1;
      updateActiveRow();
    }

    searchInput.addEventListener("focus", openDropdown);
    searchInput.addEventListener("input", () => {
      if (!searchAnchor.classList.contains("open")) {
        searchAnchor.classList.add("open");
      }
      renderDropdown(searchInput.value);
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!flatResults.length) return;
        activeIdx = (activeIdx + 1) % flatResults.length;
        updateActiveRow();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!flatResults.length) return;
        activeIdx = (activeIdx - 1 + flatResults.length) % flatResults.length;
        updateActiveRow();
      } else if (e.key === "Enter") {
        const pick = flatResults[activeIdx] || flatResults[0];
        if (pick) {
          e.preventDefault();
          closeDropdown();
          activateTile(pick.tile, pick.label);
        }
      } else if (e.key === "Escape") {
        closeDropdown();
        searchInput.blur();
      }
    });

    shell.addEventListener("click", (e) => {
      if (!searchAnchor.contains(e.target)) {
        closeDropdown();
      }
      if (!helpWrap.contains(e.target)) {
        helpWrap.classList.remove("open");
      }
      if (!appsWrap.contains(e.target)) {
        appsWrap.classList.remove("open");
      }
      if (!acctWrap.contains(e.target)) {
        acctWrap.classList.remove("open");
      }
    });

    // Quick-action chips underneath search
    const chips = document.createElement("div");
    chips.className = "chips";
    tiles.slice(0, 5).forEach((tile) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = tile.title;
      chip.addEventListener("click", () => activateTile(tile, tile.title));
      chips.appendChild(chip);
    });
    main.appendChild(chips);
    body.appendChild(main);
    shell.appendChild(body);

    // --- Google Account-Style Mobile Home View (Profile Card + Grouped Stacked List Cards) ---
    const mobHome = document.createElement("main");
    mobHome.className = "mob-home";

    const profCard = document.createElement("div");
    profCard.className = "mob-profile-card";
    const pAv = document.createElement("div");
    pAv.className = "mob-profile-av";
    const pAvIn = document.createElement("div");
    pAvIn.className = "mob-profile-av-in";
    if (globalThis.FURCOAT_AVATARS?.getElement) {
      pAvIn.appendChild(globalThis.FURCOAT_AVATARS.getElement(cachedProfile.avatarId ?? 0));
    } else {
      pAvIn.appendChild(svgEl(ICON_PATHS.academic, 28));
    }
    pAv.appendChild(pAvIn);

    const pText = document.createElement("div");
    pText.className = "mob-profile-text";
    const pName = document.createElement("h1");
    pName.className = "mob-profile-name";
    pName.textContent = heroHeading;
    const pSub = document.createElement("p");
    pSub.className = "mob-profile-sub";
    pSub.textContent = heroSub;
    const pPill = document.createElement("span");
    pPill.className = "mob-profile-pill";
    pPill.textContent = taskStatus;
    pText.appendChild(pName);
    pText.appendChild(pSub);
    pText.appendChild(pPill);
    profCard.appendChild(pAv);
    profCard.appendChild(pText);
    mobHome.appendChild(profCard);

    function tileSub(tile) {
      if (tile.subtitle) return tile.subtitle;
      const s = tile.title.toLowerCase();
      if (s.includes("builder")) return "Build and compare draft timetables";
      if (s.includes("manage")) return "Add, drop, swap & waitlist classes";
      if (s.includes("schedule") || s.includes("exam")) return "Weekly timetable & final exam dates";
      if (s.includes("academic")) return "Grades, GPA & unofficial transcripts";
      if (s.includes("financial")) return "Tuition, fees, receipts & T2202";
      if (s.includes("profile")) return "Personal details & emergency contacts";
      if (s.includes("task")) return "Holds, alerts & to-do checklist";
      if (s.includes("notif")) return "Email & SMS alert preferences";
      if (s.includes("register")) return "Continuing Education courses";
      return "Open in Bear Tracks";
    }

    const groups = [tiles.slice(0, 3), tiles.slice(3, 5), tiles.slice(5)];
    let palIdx = 0;
    groups.forEach((grp) => {
      if (!grp.length) return;
      const gEl = document.createElement("div");
      gEl.className = "mob-group";
      grp.forEach((tile) => {
        const pal = PALETTE[palIdx++ % PALETTE.length];
        const row = document.createElement("button");
        row.type = "button";
        row.className = "mob-row";
        const ic = document.createElement("span");
        ic.className = "mob-row-icon";
        ic.style.background = pal.bg;
        ic.style.color = pal.fg;
        ic.appendChild(svgEl(pickIcon(tile.title), 20));
        const txt = document.createElement("span");
        txt.className = "mob-row-text";
        const tEl = document.createElement("span");
        tEl.className = "mob-row-title";
        tEl.textContent = tile.title;
        const sEl = document.createElement("span");
        sEl.className = "mob-row-sub";
        sEl.textContent = tileSub(tile);
        txt.appendChild(tEl);
        txt.appendChild(sEl);
        row.appendChild(ic);
        row.appendChild(txt);
        row.addEventListener("click", () => activateTile(tile, tile.title));
        gEl.appendChild(row);
      });
      mobHome.appendChild(gEl);
    });
    shell.appendChild(mobHome);

    // Full-screen 100dvh Mobile Search Overlay
    const mobSheet = document.createElement("div");
    mobSheet.className = "mob-search-sheet";
    const mobBar = document.createElement("div");
    mobBar.className = "mob-search-bar";
    const mobClose = document.createElement("button");
    mobClose.type = "button";
    mobClose.className = "help-btn";
    mobClose.setAttribute("aria-label", "Close search");
    mobClose.appendChild(svgEl(ICON_PATHS.back, 22));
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
    shell.appendChild(mobSheet);

    function renderMobSearch(rawQ = "") {
      mobRes.innerHTML = "";
      const q = rawQ.trim().toLowerCase();
      const tileMatches = q
        ? tiles.filter((t) => t.title.toLowerCase().includes(q) || t.subtitle.toLowerCase().includes(q))
        : tiles;
      const taskMatches = q
        ? searchIndex
            .map((entry) => {
              const tile = tiles.find((t) => t.title.toLowerCase().includes(entry.tileMatch));
              if (!tile) return null;
              const hay = [entry.title, entry.subtitle, ...(entry.keywords || [])].join(" ").toLowerCase();
              return hay.includes(q) ? { entry, tile } : null;
            })
            .filter(Boolean)
            .slice(0, 6)
        : [];

      const addMobRow = (title, sub, iconD, tile) => {
        const r = document.createElement("button");
        r.type = "button";
        r.className = "result-row";
        r.style.minHeight = "52px";
        const ic = document.createElement("span");
        ic.className = "result-icon";
        ic.appendChild(svgEl(iconD, 20));
        const tx = document.createElement("span");
        tx.className = "result-text";
        const tl = document.createElement("span");
        tl.className = "result-title";
        tl.textContent = title;
        const sl = document.createElement("span");
        sl.className = "result-sub";
        sl.textContent = sub;
        tx.appendChild(tl);
        tx.appendChild(sl);
        r.appendChild(ic);
        r.appendChild(tx);
        r.addEventListener("click", () => {
          mobSheet.classList.remove("open");
          activateTile(tile, title);
        });
        mobRes.appendChild(r);
      };

      if (tileMatches.length) {
        const gl = document.createElement("div");
        gl.className = "group-label";
        gl.textContent = q ? "Bear Tracks results" : "Pages";
        mobRes.appendChild(gl);
        tileMatches.forEach((t) => addMobRow(t.title, tileSub(t), pickIcon(t.title), t));
      }
      if (taskMatches.length) {
        const gl = document.createElement("div");
        gl.className = "group-label";
        gl.textContent = "Common tasks";
        mobRes.appendChild(gl);
        taskMatches.forEach(({ entry, tile }) => addMobRow(entry.title, entry.subtitle, ICON_PATHS.article, tile));
      }
      if (!tileMatches.length && !taskMatches.length) {
        const em = document.createElement("div");
        em.className = "empty";
        em.textContent = `No results for "${rawQ.trim()}"`;
        mobRes.appendChild(em);
      }
    }

    mobSearchBtn.addEventListener("click", () => {
      mobSheet.classList.add("open");
      mobInput.value = "";
      renderMobSearch("");
      setTimeout(() => mobInput.focus(), 40);
    });
    mobClose.addEventListener("click", () => mobSheet.classList.remove("open"));
    mobInput.addEventListener("input", () => renderMobSearch(mobInput.value));

    const footer = document.createElement("footer");
    footer.className = "footer";
    footer.innerHTML = `<span>Furcoat runs 100% locally. No data leaves your browser.</span>`;
    const restoreBtn = document.createElement("button");
    restoreBtn.type = "button";
    restoreBtn.className = "link-btn";
    restoreBtn.textContent = "Restore stock Bear Tracks";
    restoreBtn.addEventListener("click", () => {
      if (api?.storage?.local) {
        api.storage.local.set({ enabled: false });
      } else {
        root.dataset.btModern = "off";
        removeShell();
      }
    });
    footer.appendChild(restoreBtn);
    shell.appendChild(footer);

    // First-launch opt-in modal (only shown once when profileSyncConsent is null)
    if (storageLoaded && cachedProfile.profileSyncConsent === null) {
      const backdrop = document.createElement("div");
      backdrop.className = "consent-backdrop";
      const card = document.createElement("div");
      card.className = "consent-card";
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-modal", "true");
      card.innerHTML = `
        <h2 class="consent-title">Personalize Bear Tracks Home?</h2>
        <p class="consent-body">
          Optionally show your name and @ualberta.ca email on the Home screen.
          Furcoat never makes background requests or sends data anywhere — it only reads them locally when you visit your Profile page.
        </p>
      `;
      const btnRow = document.createElement("div");
      btnRow.className = "consent-actions";

      const noBtn = document.createElement("button");
      noBtn.type = "button";
      noBtn.className = "btn-text";
      noBtn.textContent = "No thanks";
      noBtn.addEventListener("click", () => {
        backdrop.remove();
        api?.storage?.local?.set({
          profileSyncConsent: "decline",
          profileName: "",
          profileEmail: ""
        });
      });

      const yesBtn = document.createElement("button");
      yesBtn.type = "button";
      yesBtn.className = "btn-primary";
      yesBtn.textContent = "Enable & open Profile";
      yesBtn.addEventListener("click", () => {
        backdrop.remove();
        api?.storage?.local?.set({ profileSyncConsent: "allow" });
        if (profileTile) activateTile(profileTile, "Profile");
      });

      btnRow.appendChild(noBtn);
      btnRow.appendChild(yesBtn);
      card.appendChild(btnRow);
      backdrop.appendChild(card);
      shell.appendChild(backdrop);
    }

    shadow.appendChild(shell);
    if (seasonalLayerEl) shadow.appendChild(seasonalLayerEl);
    if (seasonalMsgEl) shadow.appendChild(seasonalMsgEl);
  }

  let debounceTimer = null;
  function scheduleRender() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (document.body && isFluidHome()) {
        renderShell();
      } else {
        navigating = false;
        clearTimeout(navTimeout);
        removeShell();
      }
    }, 120);
  }

  new MutationObserver(() => {
    const host = document.getElementById(HOST_ID);
    if (root.dataset.btModern !== "on") {
      removeShell();
    } else if (host) {
      syncThemeAttr(host);
    } else {
      scheduleRender();
    }
  }).observe(root, { attributes: true, attributeFilter: ["data-bt-modern", "data-bt-theme", "data-bt-device"] });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleRender, { once: true });
  } else {
    scheduleRender();
  }

  const bodyObserver = new MutationObserver(() => {
    if (root.dataset.btModern !== "on") return;
    if (document.getElementById(HOST_ID) && hasBlockingOverlay()) {
      // Never block an in-page reCAPTCHA or PeopleSoft modal dialog.
      navigating = false;
      clearTimeout(navTimeout);
      removeShell();
      return;
    }
    if (!document.getElementById(HOST_ID) && isFluidHome()) {
      scheduleRender();
    } else if (document.getElementById(HOST_ID) && navigating && !isFluidHome()) {
      navigating = false;
      clearTimeout(navTimeout);
      removeShell();
    }
  });

  function startBodyObserver() {
    if (document.body) {
      bodyObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.body) startBodyObserver();
  else document.addEventListener("DOMContentLoaded", startBodyObserver, { once: true });
})();
