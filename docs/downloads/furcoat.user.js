// ==UserScript==
// @name         Furcoat
// @namespace    https://github.com/astronautcode4568/furcoat
// @version      0.1.1.2-s2
// @description  Clean, read-only Material 3 visual modernization for U of A Bear Tracks.
// @icon         https://astronautcode4568.github.io/furcoat/assets/furcoat-logo.svg
// @match        https://beartracks.ualberta.ca/*
// @match        https://*.beartracks.ualberta.ca/*
// @match        https://astronautcode4568.github.io/furcoat/*
// @noframes
// @run-at       document-start
// @grant        none
// @updateURL    https://astronautcode4568.github.io/furcoat/downloads/furcoat.user.js
// @downloadURL  https://astronautcode4568.github.io/furcoat/downloads/furcoat.user.js
// ==/UserScript==

/*
 * Furcoat v0.1.1.2-s2 (Safari Userscript — iOS / iPadOS / macOS)
 * Generated from src/ by scripts/build-userscript.mjs — do not edit directly.
 * Excludes src/landing.js for iOS WebKit stability; 100% client-side, zero telemetry.
 */

(() => {
  if (globalThis.__FURCOAT_USERSCRIPT_LOADED__) return;
  globalThis.__FURCOAT_USERSCRIPT_LOADED__ = true;

  // Read-only install-detection probe for the Furcoat docs site only.
  // Never injects Bear Tracks CSS, storage shim, or UI on GitHub Pages.
  if (location.hostname === "astronautcode4568.github.io") {
    globalThis.__FURCOAT_SKIP_MODULES__ = true;
    const VERSION = "0.1.1.2-s2";
    const markInstalled = () => {
      document.documentElement?.setAttribute("data-furcoat-userscript", VERSION);
      window.dispatchEvent(new CustomEvent("furcoat-userscript-ready", { detail: { version: VERSION } }));
    };
    markInstalled();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", markInstalled, { once: true });
    }
    return;
  }

  globalThis.__FURCOAT_USERSCRIPT__ = true;
  globalThis.__FURCOAT_USERSCRIPT_VERSION__ = "0.1.1.2-s2";
  globalThis.__FURCOAT_IS_PEOPLESOFT__ = /\/(psc|psp)\//i.test(location.pathname || "");

  // Lightweight browser.storage.local shim backed by localStorage (origin-scoped)
  const PREFIX = "fc_us_";
  const listeners = new Set();

  function readKey(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? undefined : JSON.parse(raw);
    } catch {
      return undefined;
    }
  }

  function writeKey(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {}
  }

  function deleteKey(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {}
  }

  function notify(changes) {
    if (!Object.keys(changes).length) return;
    listeners.forEach((fn) => {
      try {
        fn(changes, "local");
      } catch {}
    });
  }

  if (!globalThis.browser?.storage?.local) {
    const local = {
      async get(keys) {
        const result = {};
        if (keys == null) {
          try {
            for (let i = 0; i < localStorage.length; i++) {
              const k = localStorage.key(i);
              if (k && k.startsWith(PREFIX)) {
                const name = k.slice(PREFIX.length);
                const val = readKey(name);
                if (val !== undefined) result[name] = val;
              }
            }
          } catch {}
          return result;
        }
        if (typeof keys === "string") {
          const val = readKey(keys);
          if (val !== undefined) result[keys] = val;
          return result;
        }
        if (Array.isArray(keys)) {
          for (const k of keys) {
            const val = readKey(k);
            if (val !== undefined) result[k] = val;
          }
          return result;
        }
        if (typeof keys === "object") {
          for (const [k, defVal] of Object.entries(keys)) {
            const val = readKey(k);
            result[k] = val !== undefined ? val : defVal;
          }
        }
        return result;
      },
      async set(items) {
        const changes = {};
        if (items && typeof items === "object") {
          for (const [k, newValue] of Object.entries(items)) {
            const oldValue = readKey(k);
            writeKey(k, newValue);
            changes[k] = { oldValue, newValue };
          }
        }
        notify(changes);
      },
      async remove(keys) {
        const list = Array.isArray(keys) ? keys : [keys];
        const changes = {};
        for (const k of list) {
          const oldValue = readKey(k);
          if (oldValue !== undefined) {
            deleteKey(k);
            changes[k] = { oldValue };
          }
        }
        notify(changes);
      },
      async clear() {
        const changes = {};
        try {
          const toDelete = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith(PREFIX)) toDelete.push(k.slice(PREFIX.length));
          }
          for (const k of toDelete) {
            changes[k] = { oldValue: readKey(k) };
            deleteKey(k);
          }
        } catch {}
        notify(changes);
      }
    };

    const onChanged = {
      addListener(fn) {
        if (typeof fn === "function") listeners.add(fn);
      },
      removeListener(fn) {
        listeners.delete(fn);
      },
      hasListener(fn) {
        return listeners.has(fn);
      }
    };

    const storageShim = { local, onChanged };
    globalThis.browser = Object.assign({}, globalThis.browser, { storage: storageShim });
    if (!globalThis.chrome?.storage?.local) {
      globalThis.chrome = Object.assign({}, globalThis.chrome, { storage: storageShim });
    }

    // Sync changes across tabs in the same origin
    window.addEventListener("storage", (event) => {
      if (!event.key || !event.key.startsWith(PREFIX)) return;
      const k = event.key.slice(PREFIX.length);
      let oldValue;
      let newValue;
      try { oldValue = event.oldValue ? JSON.parse(event.oldValue) : undefined; } catch {}
      try { newValue = event.newValue ? JSON.parse(event.newValue) : undefined; } catch {}
      notify({ [k]: { oldValue, newValue } });
    });
  }

  // Only inject Bear Tracks theme CSS on PeopleSoft routes (keeps public landing/SSO light)
  if (globalThis.__FURCOAT_IS_PEOPLESOFT__) {
    const FURCOAT_CSS = "/*\n * Furcoat 0.1.18 — Site-Wide Material Design 3 (M3) Theme for U of A Bear Tracks\n * Element-level styling scoped strictly to PeopleSoft frames:\n *   :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]\n * Embedded third-party apps (e.g. Visual Schedule Builder, reCAPTCHA) keep\n * their native contrast untouched. Toggling off instantly restores stock UI.\n */\n\n/* --- M3 Light Tokens (Default) --- */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] {\n  color-scheme: light;\n\n  --md-sys-color-primary: #007c41;\n  --md-sys-color-on-primary: #ffffff;\n  --md-sys-color-primary-container: #b8f0cd;\n  --md-sys-color-on-primary-container: #00210e;\n\n  --md-sys-color-link: #006636;\n  --md-sys-color-link-hover: #004d28;\n\n  --md-sys-color-surface: #f8faf9;\n  --md-sys-color-surface-container-low: #f1f4f2;\n  --md-sys-color-surface-container: #ffffff;\n  --md-sys-color-surface-container-high: #e6ece8;\n  --md-sys-color-surface-container-highest: #dae2dd;\n\n  --md-sys-color-on-surface: #191c1a;\n  --md-sys-color-on-surface-variant: #444c45;\n\n  --md-sys-color-outline: #717972;\n  --md-sys-color-outline-variant: #c4ccc5;\n\n  --md-sys-typescale-font: \"Roboto\", system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif;\n\n  --md-sys-shape-corner-small: 8px;\n  --md-sys-shape-corner-medium: 12px;\n  --md-sys-shape-corner-large: 16px;\n  --md-sys-shape-corner-full: 9999px;\n\n  --md-sys-motion: 150ms cubic-bezier(0.2, 0, 0, 1);\n}\n\n/* --- M3 Dark Tokens (High-Contrast WCAG AA+) --- */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-theme=\"dark\"] {\n  color-scheme: dark;\n\n  --md-sys-color-primary: #6fdba0;\n  --md-sys-color-on-primary: #00391b;\n  --md-sys-color-primary-container: #005229;\n  --md-sys-color-on-primary-container: #c5f7d8;\n\n  --md-sys-color-link: #8ab4f8;\n  --md-sys-color-link-hover: #aecbfa;\n\n  --md-sys-color-surface: #131314;\n  --md-sys-color-surface-container-low: #1b1c1d;\n  --md-sys-color-surface-container: #202124;\n  --md-sys-color-surface-container-high: #2a2c2e;\n  --md-sys-color-surface-container-highest: #35373a;\n\n  --md-sys-color-on-surface: #e8eaed;\n  --md-sys-color-on-surface-variant: #bdc1c6;\n\n  --md-sys-color-outline: #8e918f;\n  --md-sys-color-outline-variant: #3c4043;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] {\n    --md-sys-motion: 0ms linear;\n  }\n}\n\n/* ==========================================================================\n   1. Base Document & Universal PeopleSoft Surface Reset\n   ========================================================================== */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] html,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] body {\n  background-color: var(--md-sys-color-surface) !important;\n  color: var(--md-sys-color-on-surface) !important;\n  font-family: var(--md-sys-typescale-font) !important;\n  line-height: 1.45;\n  -webkit-font-smoothing: antialiased;\n}\n\n/* Clear stock white/pale-green backgrounds on PeopleSoft Fluid layout wrappers */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_pagecontainer,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_mid_section,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_content,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] #ptifrmcontent,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSPAGECONTAINER,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PABACKGROUNDINVISIBLE,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-group:not(.psc_selected):not(.psc_border):not(.psc_card):not([style*=\"background\"]),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-scrollarea:not(.psc_selected) {\n  background-color: transparent !important;\n  background-image: none !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_pagecontainer,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] #ptifrmcontent,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSPAGECONTAINER {\n  background-color: var(--md-sys-color-surface) !important;\n}\n\n/* ==========================================================================\n   2. Typography & Links (Zero Black-on-Dark Text)\n   ========================================================================== */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] h1,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] h2,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] h3,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] h4,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] h5,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] h6,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] p,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] li,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] dt,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] dd,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] label,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] legend,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] strong,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] b,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] em,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] small,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] th,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps-text,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps-label,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-text,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-statictext,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-value,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-control,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header-title,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_pagetitle,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PAPAGETITLE,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSGROUPBOXLABEL,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSEDITBOX_DISPONLY,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLONGEDITBOX_DISPONLY,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSDROPDOWNLIST_DISPONLY,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSTEXT,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSSTATICTEXT,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PALEVEL0SECONDARY,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDLABEL,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDLABEL,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSPAGECONTAINER div,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSPAGECONTAINER span,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content div,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content span:not(.ps-button) {\n  color: var(--md-sys-color-on-surface) !important;\n  font-family: var(--md-sys-typescale-font) !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-label label,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSEDITBOXLABEL,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSDROPDOWNLABEL {\n  color: var(--md-sys-color-on-surface-variant) !important;\n  font-weight: 500 !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] a:not(.ps-button):not(.ps_button),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps-link,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSHYPERLINK,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSHYPERLINKNOUL {\n  color: var(--md-sys-color-link) !important;\n  transition: color var(--md-sys-motion);\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] a:not(.ps-button):not(.ps_button):hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps-link:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSHYPERLINK:hover {\n  color: var(--md-sys-color-link-hover) !important;\n  text-decoration: underline !important;\n}\n\n/* ==========================================================================\n   3. Top App Bar, Subheaders & Context Strips (No Pale-Green Bars)\n   ========================================================================== */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] #PT_HEADER,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header_panel,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header_bar-container,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header_bar,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_pspagecontainer_hdr,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_subheader,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-step-hdr,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-header,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_context,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_custom_header,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [id*=\"SUBHEADER\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [id*=\"HEADER_GROUPBOX\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [id*=\"CONTEXT\"] {\n  background-color: var(--md-sys-color-surface-container-low) !important;\n  background-image: none !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n  box-shadow: none !important;\n}\n\n/* ==========================================================================\n   4. Left Navigation Rail, Submenus & Activity Guide Steppers (Zero White Blocks)\n   ========================================================================== */\n/* Left Navigation Rail, Submenus & Activity Guide Steppers — M3 Navigation Drawer */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel_side,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side_panel,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side1,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side_container,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_pspagecontainer_side,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel-left,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_left_panel,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_sidenav,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_vtab,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_nav_panel,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] #PT_SIDE,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [id*=\"SIDE_PANEL\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [id*=\"LEFT_PANEL\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-step-nav,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-step-list,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-step-group,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_left_panel ul,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_left_panel li {\n  background-color: var(--md-sys-color-surface) !important;\n  background-image: none !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n}\n\n/* M3 Pill Side-Tab Items across ALL Bear Tracks sections (removes harsh divider lines) */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_vtab .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel_side .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side_panel .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side1 .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side_container .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_pspagecontainer_side .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel-left .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_left_panel .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .psc_list-has-icon .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .psc_list-has-icon li,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side1 li,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel_side li,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-step,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-step-item,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_list-item {\n  background-color: transparent !important;\n  background-image: none !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border: none !important;\n  border-top: none !important;\n  border-bottom: none !important;\n  box-shadow: none !important;\n  border-radius: var(--md-sys-shape-corner-full) !important;\n  overflow: hidden !important;\n  margin: 2px 10px !important;\n  padding: 6px 12px !important;\n  transition: background-color var(--md-sys-motion), color var(--md-sys-motion), filter var(--md-sys-motion);\n}\n\n/* Strip inner cell/link bottom divider lines inside all Master-Detail sidebars */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_vtab .ps_grid-cell,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel_side .ps_grid-cell,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side1 .ps_grid-cell,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side_container .ps_grid-cell,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_pspagecontainer_side .ps_grid-cell,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_left_panel .ps_grid-cell,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .psc_list-has-icon .ps_grid-cell,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .psc_list-has-icon .ps_list-link,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side1 .ps_list-link,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel_side .ps_list-link,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side1 td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel_side td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .psc_list-has-icon td {\n  border-top: none !important;\n  border-bottom: none !important;\n  box-shadow: none !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_vtab .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel_side .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side_panel .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side1 .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_side_container .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_pspagecontainer_side .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_panel-left .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_left_panel .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .psc_list-has-icon .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-step:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_ag-step-item:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_list-item:hover {\n  background-color: var(--md-sys-color-surface-container-high) !important;\n}\n\n/* Unified M3 Pill Active State across ALL Bear Tracks sidebars (Master-Detail + Activity Guide) */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_vtab, .ps_panel_side, .ps_side_panel, .ps_side1, .ps_side_container, .ps_pspagecontainer_side, .ps_panel-left, .ps_left_panel, .psc_list-has-icon) :is(.ps_grid-row, li):is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"]),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_vtab, .ps_panel_side, .ps_side_panel, .ps_side1, .ps_side_container, .ps_pspagecontainer_side, .ps_panel-left, .ps_left_panel, .psc_list-has-icon) :is(.ps_grid-row, li):has(:is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"])),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_ag-step, .ps_ag-step-item, .ps_list-item):is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"]),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_ag-step, .ps_ag-step-item, .ps_list-item):has(:is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"])) {\n  background-color: var(--md-sys-color-primary-container) !important;\n  color: var(--md-sys-color-on-primary-container) !important;\n  border-radius: var(--md-sys-shape-corner-full) !important;\n}\n\n/* Clear any nested square green box inside the active pill row */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_vtab, .ps_panel_side, .ps_side_panel, .ps_side1, .ps_side_container, .ps_pspagecontainer_side, .ps_panel-left, .ps_left_panel, .psc_list-has-icon) :is(.ps_grid-row, li):is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"]) *,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_vtab, .ps_panel_side, .ps_side_panel, .ps_side1, .ps_side_container, .ps_pspagecontainer_side, .ps_panel-left, .ps_left_panel, .psc_list-has-icon) :is(.ps_grid-row, li):has(:is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"])) *,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_ag-step, .ps_ag-step-item, .ps_list-item):is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"]) *,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_ag-step, .ps_ag-step-item, .ps_list-item):has(:is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"])) * {\n  background-color: transparent !important;\n  background-image: none !important;\n}\n\n/* Unified hover state on active pill */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_vtab, .ps_panel_side, .ps_side_panel, .ps_side1, .ps_side_container, .ps_pspagecontainer_side, .ps_panel-left, .ps_left_panel, .psc_list-has-icon) :is(.ps_grid-row, li):is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"]):hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_vtab, .ps_panel_side, .ps_side_panel, .ps_side1, .ps_side_container, .ps_pspagecontainer_side, .ps_panel-left, .ps_left_panel, .psc_list-has-icon) :is(.ps_grid-row, li):has(:is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"])):hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_ag-step, .ps_ag-step-item, .ps_list-item):is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"]):hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.ps_ag-step, .ps_ag-step-item, .ps_list-item):has(:is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"])):hover {\n  background-color: var(--md-sys-color-primary-container) !important;\n  filter: brightness(1.12);\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :is(.psc_selected, [aria-current=\"true\"], [aria-current=\"page\"], [aria-selected=\"true\"]) :is(.ps-label, .ps-text, .ps_box-value, a) {\n  color: var(--md-sys-color-on-primary-container) !important;\n  font-weight: 500 !important;\n}\n\n/* ==========================================================================\n   5. Section Headers, Accordions, Cards & Data Tables (Zero Pale-Green Headers)\n   ========================================================================== */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_groupleth,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_groupleth a,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header-group,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header-group a,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-group.psc_collapsible > h1,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-group.psc_collapsible > h2,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-group.psc_collapsible > h3,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-group.psc_collapsible > div:first-child,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-header,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-title,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-header,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-toolbar,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-grid-header,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-grid-bar,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [class*=\"grid-bar\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [class*=\"grid-toolbar\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [class*=\"grid-header\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSGROUPBOXLABEL,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDLABEL,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDLABEL,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [class*=\"GRIDLABEL\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [class*=\"GROUPBOXLABEL\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [class*=\"TABLEHEADER\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] caption {\n  background-color: var(--md-sys-color-surface-container-high) !important;\n  background-image: none !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-row.nuitile,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-group.nuilp,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSGROUPBOX,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSGROUPBOXWBO,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-group.psc_border,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-group.psc_card {\n  background-color: var(--md-sys-color-surface-container) !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border: 1px solid var(--md-sys-color-outline-variant) !important;\n  border-radius: var(--md-sys-shape-corner-medium) !important;\n  box-shadow: none !important;\n}\n\n/* Data table headers (fixes white-on-pale-green in View Grades, Account Balance, etc.) */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] thead,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] thead tr,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] thead th,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] th.ps_grid-col,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-head,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-head-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-col-label,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDCOLUMNHDR,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDCOLUMNHDR {\n  background-color: var(--md-sys-color-surface-container-high) !important;\n  background-image: none !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n  font-weight: 500 !important;\n}\n\n/* Remove light-blue boxes behind sortable column header links */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] th a,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDCOLUMNHDR a,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDCOLUMNHDR a,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-head a {\n  background-color: transparent !important;\n  background-image: none !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-flex,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRID,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRID,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDWBO,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDWBO {\n  background-color: var(--md-sys-color-surface-container) !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDODDROW,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDODDROW,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-flex .ps_grid-body > .ps_grid-row:nth-child(odd) {\n  background-color: var(--md-sys-color-surface-container) !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDEVENROW,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDEVENROW,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-flex .ps_grid-body > .ps_grid-row:nth-child(even) {\n  background-color: var(--md-sys-color-surface-container-low) !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDODDROW td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDEVENROW td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDODDROW td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDEVENROW td {\n  background-color: inherit !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n}\n\n/* Fix row hover & selected-row contrast (kills bright white/cream hover flashes) */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-row:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-row:hover > *,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .psc_rowact:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDODDROW:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDEVENROW:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDODDROW:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL2GRIDEVENROW:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDODDROW:hover td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLEVEL1GRIDEVENROW:hover td {\n  background-color: var(--md-sys-color-surface-container-high) !important;\n  color: var(--md-sys-color-on-surface) !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] tr[class*=\"SELECTED\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] tr[class*=\"SELECTED\"] td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] tr[class*=\"SELECTED\"] td * {\n  background-color: var(--md-sys-color-primary-container) !important;\n  color: var(--md-sys-color-on-primary-container) !important;\n}\n\n/* Keep Classic layout tables & empty schedule cells transparent (zero gray artifacts, zero white calendar bleed) */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSPAGECONTAINER table:not([bgcolor]):not([style*=\"background\"]),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSPAGECONTAINER tr:not([bgcolor]):not([style*=\"background\"]),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSPAGECONTAINER td:not([bgcolor]):not([style*=\"background\"]),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content table:not([bgcolor]):not([style*=\"background\"]),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content tr:not([bgcolor]):not([style*=\"background\"]) {\n  background-color: transparent !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSPAGECONTAINER th:not([bgcolor]):not([style*=\"background\"]),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content table th:not([bgcolor]):not([style*=\"background\"]) {\n  background-color: var(--md-sys-color-surface-container-high) !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n}\n\n/* ==========================================================================\n   6. Pastel Schedule Blocks & Inline Yellow Highlights\n   ========================================================================== */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] td[bgcolor],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] td[bgcolor] *,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] th[bgcolor],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] th[bgcolor] *,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] tr[bgcolor] td,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] tr[bgcolor] td *,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] td[style*=\"background\"]:not(.PSLEVEL1GRIDODDROW td):not(.PSLEVEL1GRIDEVENROW td),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] td[style*=\"background\"] *:not(a) {\n  color: #191c1a !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] mark,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [style*=\"background-color: yellow\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [style*=\"background: yellow\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [style*=\"background-color:#ffff00\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [style*=\"background-color: #ffff00\"] {\n  background-color: rgba(255, 219, 5, 0.24) !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border-radius: 4px;\n  padding: 0 3px;\n}\n\n/* ==========================================================================\n   7. Buttons — Zero Double-Wrappers & Zero Mangled Header Icons\n   ========================================================================== */\n/* Strip outer PeopleSoft button wrappers (Fluid .ps_button + all Classic PSPUSHBUTTON wrappers) */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_button,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-button,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-button.psc_primary,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_button.psc_primary,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_box-button > span,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] a[class*=\"PSPUSHBUTTON\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] span[class*=\"PSPUSHBUTTON\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] div[class*=\"PSPUSHBUTTON\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] a[class*=\"PSPUSHBUTTON\"] > span {\n  background: transparent !important;\n  background-image: none !important;\n  border: none !important;\n  box-shadow: none !important;\n  padding: 0 !important;\n}\n\n/* Style content-area buttons ONLY (never header/toolbar icon buttons!) */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content a.ps-button:not(.psc_icon-only),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content button.ps-button,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[class*=\"PSPUSHBUTTON\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"button\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"submit\"] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  box-sizing: border-box !important;\n  text-align: center !important;\n  width: auto !important;\n  min-width: 72px;\n  background-color: var(--md-sys-color-surface-container-high) !important;\n  background-image: none !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border: 1px solid var(--md-sys-color-outline-variant) !important;\n  border-radius: var(--md-sys-shape-corner-full) !important;\n  padding: 7px 18px !important;\n  min-height: 36px;\n  height: auto !important;\n  line-height: 1.25 !important;\n  font-family: var(--md-sys-typescale-font) !important;\n  font-size: 14px;\n  font-weight: 500 !important;\n  text-decoration: none !important;\n  cursor: pointer;\n  box-shadow: none !important;\n  transition: background-color var(--md-sys-motion), color var(--md-sys-motion), border-color var(--md-sys-motion), transform 90ms ease;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content a.ps-button:not(.psc_icon-only):hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content button.ps-button:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input.PSPUSHBUTTON:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"button\"]:hover,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"submit\"]:hover {\n  background-color: var(--md-sys-color-primary-container) !important;\n  color: var(--md-sys-color-on-primary-container) !important;\n  border-color: var(--md-sys-color-primary) !important;\n}\n\n/* Primary filled M3 buttons (\"Continue\", \"Save\", \"OK\", \"Search\") */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content .psc_primary a.ps-button,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content .psc_primary button.ps-button,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input.PSPUSHBUTTONTBOK,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input.PSPUSHBUTTONTBSEARCH {\n  background-color: var(--md-sys-color-primary) !important;\n  color: var(--md-sys-color-on-primary) !important;\n  border-color: var(--md-sys-color-primary) !important;\n}\n\n/* Keep top-bar & icon buttons native-sized with zero sprite repetition */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] #PT_HEADER a.ps-button,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header a.ps-button,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_header_bar a.ps-button,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_grid-toolbar a.ps-button {\n  background-color: transparent !important;\n  border: none !important;\n  box-shadow: none !important;\n  color: var(--md-sys-color-on-surface) !important;\n  background-repeat: no-repeat !important;\n}\n\n/* ==========================================================================\n   8. Form Controls (Clean 8px M3 Outlined Fields)\n   ========================================================================== */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"text\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"search\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"email\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"tel\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"number\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"date\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] textarea,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] select,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps-edit,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSEDITBOX,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSLONGEDITBOX,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSDROPDOWNLIST {\n  background-color: var(--md-sys-color-surface-container-low) !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border: 1px solid var(--md-sys-color-outline) !important;\n  border-radius: var(--md-sys-shape-corner-small) !important;\n  padding: 6px 10px !important;\n  min-height: 34px;\n  font-family: var(--md-sys-typescale-font) !important;\n  font-size: 14px;\n  line-height: 1.35;\n  box-shadow: none !important;\n  transition: border-color var(--md-sys-motion), background-color var(--md-sys-motion), box-shadow var(--md-sys-motion);\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input::placeholder,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] textarea::placeholder {\n  color: var(--md-sys-color-on-surface-variant) !important;\n  opacity: 0.85;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"text\"]:focus,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"search\"]:focus,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] textarea:focus,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] select:focus,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps-edit:focus,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSEDITBOX:focus,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSDROPDOWNLIST:focus {\n  border-color: var(--md-sys-color-primary) !important;\n  background-color: var(--md-sys-color-surface-container) !important;\n  box-shadow: 0 0 0 2px color-mix(in srgb, var(--md-sys-color-primary) 28%, transparent) !important;\n  outline: none !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"checkbox\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] input[type=\"radio\"] {\n  accent-color: var(--md-sys-color-primary);\n}\n\n/* ==========================================================================\n   9. Tabs, Modals, Focus & Home Shell Scroll Lock\n   ========================================================================== */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_tab,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSINACTIVETAB,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSINACTIVETAB a,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSINACTIVETAB span,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSTABBAR,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSBOTTOMLINE {\n  background-color: var(--md-sys-color-surface-container-low) !important;\n  background-image: none !important;\n  color: var(--md-sys-color-on-surface-variant) !important;\n  border-color: var(--md-sys-color-outline-variant) !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_tab.psc_selected,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSACTIVETAB,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PSACTIVETAB *,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [id*=\"ICTAB\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] [id*=\"ICTAB\"] * {\n  background-color: var(--md-sys-color-surface-container-high) !important;\n  background-image: none !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border-color: var(--md-sys-color-primary) !important;\n}\n\n/* Center reCAPTCHA verification pages cleanly without touching form DOM */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] body:has(iframe[src*=\"recaptcha\"]) form {\n  max-width: 560px;\n  margin: 32px auto !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_modal_container,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .PTMODAL,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_popup,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_menusection {\n  background-color: var(--md-sys-color-surface-container) !important;\n  color: var(--md-sys-color-on-surface) !important;\n  border: 1px solid var(--md-sys-color-outline-variant) !important;\n  border-radius: var(--md-sys-shape-corner-large) !important;\n}\n\n/* Reserve exact 64px top slot when Furcoat inner M3 app bar is mounted */\n:root[data-bt-modern=\"on\"][data-bt-inner-header=\"ready\"] #PT_HEADER,\n:root[data-bt-modern=\"on\"][data-bt-inner-header=\"ready\"] .ps_header {\n  height: 64px !important;\n  min-height: 64px !important;\n  opacity: 0 !important;\n}\n\n:root[data-bt-modern=\"off\"] #furcoat-header-host,\n:root[data-bt-modern=\"off\"] #furcoat-schedule-host,\n:root[data-bt-modern=\"off\"] #furcoat-landing-host {\n  display: none !important;\n}\n\n/* Hide classic schedule tables only while Furcoat's Google Calendar view is active */\n:root[data-bt-modern=\"on\"][data-bt-schedule-view=\"ready\"] [data-bt-schedule-hidden=\"true\"] {\n  display: none !important;\n}\n\n/* ==========================================================================\n   10. Mobile-Optimized Inner Pages (CSS-Only, Zero Form/DOM Mutation)\n   Standardized breakpoint: 680px + data-bt-device=\"mobile\"\n   ========================================================================== */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] body {\n  overflow-x: hidden !important;\n  padding-bottom: env(safe-area-inset-bottom, 0px);\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] .ps_apps_content a.ps-button:not(.psc_icon-only),\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] input[class*=\"PSPUSHBUTTON\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] input[type=\"button\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] input[type=\"submit\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] input[type=\"text\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] input[type=\"search\"],\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] select {\n  min-height: 44px;\n  font-size: 16px; /* prevents iOS Safari auto-zoom on focus */\n}\n\n/* Allow wide data tables to scroll smoothly inside their container without clipping the page */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] .ps_grid-flex,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] .ps_box-scrollarea {\n  max-width: 100vw !important;\n  overflow-x: auto !important;\n  -webkit-overflow-scrolling: touch;\n}\n\n/* CSS-only mobile & tablet sidebar hiding: strictly scoped to <= 1024px viewports so desktop is 100% untouched */\n@media (max-width: 1024px) {\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_panel_side,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_side_panel,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_side1,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_side_container,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_pspagecontainer_side,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_panel-left,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_left_panel,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_sidenav,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) #PT_SIDE,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_panel_tab,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_side1_tab,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_splitbar,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) [id*=\"PT_SIDE_TAB\"],\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) [id*=\"SPLITTER\"] {\n    position: fixed !important;\n    left: -9999px !important;\n    top: 0 !important;\n    width: 1px !important;\n    height: 1px !important;\n    opacity: 0 !important;\n    overflow: hidden !important;\n    pointer-events: none !important;\n    border: none !important;\n    box-shadow: none !important;\n  }\n\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) #PT_CONTENT,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_mid_section,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_content,\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"]:is([data-bt-device=\"mobile\"], [data-bt-device=\"tablet\"]) .ps_apps_content {\n    left: 0 !important;\n    margin-left: 0 !important;\n    width: 100% !important;\n    max-width: 100vw !important;\n  }\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] .ps_vtab .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] .ps_panel_side .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] .ps_side1 .ps_grid-row,\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] .ps_ag-step {\n  min-height: 44px;\n  padding: 8px 14px !important;\n}\n\n/* Center reCAPTCHA cleanly on narrow mobile viewports */\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"][data-bt-device=\"mobile\"] body:has(iframe[src*=\"recaptcha\"]) form {\n  max-width: 100% !important;\n  padding: 0 12px !important;\n  margin: 20px auto !important;\n}\n\n@media (max-width: 680px) {\n  :root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] .ps_apps_content {\n    padding-left: 8px !important;\n    padding-right: 8px !important;\n  }\n}\n\n:root[data-bt-modern=\"on\"][data-bt-engine=\"peoplesoft\"] :focus-visible {\n  outline: 2px solid var(--md-sys-color-primary) !important;\n  outline-offset: 2px !important;\n}\n\n:root[data-bt-modern=\"on\"][data-bt-home-shell=\"ready\"] body {\n  overflow: hidden !important;\n}\n\n:root[data-bt-modern=\"off\"] #furcoat-home-host {\n  display: none !important;\n}\n";
    const STYLE_ID = "furcoat-userscript-theme";
    function injectThemeStyle() {
      if (document.getElementById(STYLE_ID)) return;
      const target = document.head || document.documentElement;
      if (!target) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = FURCOAT_CSS;
      target.appendChild(style);
    }
    injectThemeStyle();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", injectThemeStyle, { once: true });
    }
  }
})();


/* ==================== src/content.js ==================== */
if (!globalThis.__FURCOAT_SKIP_MODULES__) {
try {
(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const mediaDark = window.matchMedia?.("(prefers-color-scheme: dark)");
  const mediaCoarse = window.matchMedia?.("(pointer: coarse)");
  const mediaNoHover = window.matchMedia?.("(hover: none)");

  const DEFAULTS = {
    enabled: true,
    theme: "system", // "system" | "light" | "dark"
    blockTelemetry: false, // OFF by default; opt-in third-party analytics blocker
    profileSyncConsent: null, // null (unasked) | "allow" | "decline"
    programSyncConsent: null // null (unasked) | "allow" | "decline"
  };

  // Opt-in, OFF-by-default third-party telemetry blocker.
  // Strictly allowlists *.ualberta.ca, Duo MFA, reCAPTCHA, Google Fonts, and version.json.
  const TELEMETRY_DOMAINS = [
    "google-analytics.com",
    "googletagmanager.com",
    "doubleclick.net",
    "googlesyndication.com",
    "hotjar.com",
    "hotjar.io",
    "clarity.ms",
    "newrelic.com",
    "nr-data.net",
    "sentry.io",
    "siteimproveanalytics.com",
    "crazyegg.com",
    "mixpanel.com",
    "segment.io",
    "segment.com",
    "amplitude.com",
    "fullstory.com",
    "mouseflow.com",
    "heap.io"
  ];
  let telemetryBlockEnabled = false;
  let telemetryBlockedCount = 0;
  let telemetryHooksInstalled = false;

  function isBlockedTelemetryUrl(rawUrl) {
    if (!telemetryBlockEnabled || !rawUrl) return false;
    try {
      const u = new URL(String(rawUrl), location.href);
      const host = u.hostname.toLowerCase();
      // Hard allowlist: never block U of A, MFA, reCAPTCHA, fonts, or version.json
      if (
        host === "ualberta.ca" ||
        host.endsWith(".ualberta.ca") ||
        host.endsWith(".duosecurity.com") ||
        host.endsWith(".microsoftonline.com") ||
        host === "fonts.googleapis.com" ||
        host === "fonts.gstatic.com" ||
        host === "astronautcode4568.github.io" ||
        /recaptcha/i.test(u.pathname)
      ) {
        return false;
      }
      return TELEMETRY_DOMAINS.some((d) => host === d || host.endsWith("." + d));
    } catch {
      return false;
    }
  }

  function installTelemetryHooksOnce() {
    if (telemetryHooksInstalled) return;
    telemetryHooksInstalled = true;
    try {
      if (typeof navigator?.sendBeacon === "function") {
        const origBeacon = navigator.sendBeacon.bind(navigator);
        navigator.sendBeacon = function (url, data) {
          if (isBlockedTelemetryUrl(url)) {
            telemetryBlockedCount++;
            return true;
          }
          return origBeacon(url, data);
        };
      }
      if (typeof window.fetch === "function") {
        const origFetch = window.fetch.bind(window);
        window.fetch = function (input, init) {
          const url = typeof input === "string" ? input : input?.url;
          if (isBlockedTelemetryUrl(url)) {
            telemetryBlockedCount++;
            return Promise.resolve(new Response("", { status: 204, statusText: "No Content" }));
          }
          return origFetch(input, init);
        };
      }
      if (typeof XMLHttpRequest !== "undefined" && XMLHttpRequest.prototype) {
        const origOpen = XMLHttpRequest.prototype.open;
        const origSend = XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.open = function (method, url) {
          this.__fcBlockedTelemetry = isBlockedTelemetryUrl(url);
          if (this.__fcBlockedTelemetry) {
            telemetryBlockedCount++;
            return;
          }
          return origOpen.apply(this, arguments);
        };
        XMLHttpRequest.prototype.send = function () {
          if (this.__fcBlockedTelemetry) return;
          return origSend.apply(this, arguments);
        };
      }
    } catch {}
  }

  function syncTelemetryBlocker(enabled) {
    telemetryBlockEnabled = Boolean(enabled);
    if (telemetryBlockEnabled) installTelemetryHooksOnce();
  }

  const VERSION_JSON_URL = "https://astronautcode4568.github.io/furcoat/downloads/version.json";
  const UPDATE_GUIDE_URL = "https://astronautcode4568.github.io/furcoat/update.html";
  const PRIVACY_URL = "https://astronautcode4568.github.io/furcoat/privacy.html";
  const UPDATE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

  function getCurrentVersion() {
    if (globalThis.__FURCOAT_USERSCRIPT_VERSION__) return String(globalThis.__FURCOAT_USERSCRIPT_VERSION__);
    try {
      const mv = api?.runtime?.getManifest?.().version;
      if (mv) return String(mv);
    } catch {}
    return "0.1.1";
  }

  function parseVersionTuple(ver) {
    const m = String(ver || "").trim().replace(/^v/i, "").match(/^(\d+)\.(\d+)\.(\d+)(?:-s(\d*))?$/i);
    if (!m) return [0, 0, 0, 0];
    const sPart = m[4] === undefined ? 0 : m[4] === "" ? 1 : parseInt(m[4], 10);
    return [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10), sPart];
  }

  function isNewerVersion(latest, current) {
    const a = parseVersionTuple(latest);
    const b = parseVersionTuple(current);
    for (let i = 0; i < 4; i++) {
      if (a[i] > b[i]) return true;
      if (a[i] < b[i]) return false;
    }
    return false;
  }

  let latestUpdateInfo = { current: getCurrentVersion(), latest: getCurrentVersion(), available: false, checkedAt: 0 };

  async function checkForUpdate(force = false) {
    const current = getCurrentVersion();
    const channel = globalThis.__FURCOAT_USERSCRIPT__ ? "safari" : "extension";
    try {
      if (!force && api?.storage?.local) {
        const cached = await api.storage.local.get({ updateInfo: null });
        const info = cached?.updateInfo;
        if (info && info.current === current && Date.now() - (info.checkedAt || 0) < UPDATE_TTL_MS) {
          latestUpdateInfo = info;
          return info;
        }
      }
      if (typeof fetch !== "function") return latestUpdateInfo;
      const res = await fetch(`${VERSION_JSON_URL}?t=${Math.floor(Date.now() / 300000)}`, { cache: "no-store" });
      if (!res.ok) return latestUpdateInfo;
      const data = await res.json();
      const latest = String((channel === "safari" ? data?.safari : data?.extension) || current);
      const info = {
        current,
        latest,
        available: isNewerVersion(latest, current),
        checkedAt: Date.now()
      };
      latestUpdateInfo = info;
      api?.storage?.local?.set({ updateInfo: info }).catch(() => {});
      return info;
    } catch {
      return latestUpdateInfo;
    }
  }

  globalThis.FURCOAT_META = {
    get version() { return getCurrentVersion(); },
    updateGuideUrl: UPDATE_GUIDE_URL,
    privacyUrl: PRIVACY_URL,
    isNewerVersion,
    checkForUpdate,
    getUpdateInfo: () => latestUpdateInfo,
    isTelemetryBlocked: () => telemetryBlockEnabled,
    getTelemetryBlockedCount: () => telemetryBlockedCount
  };

  let profileConsent = null;
  let programConsent = null;

  function resolveTheme(pref) {
    if (pref === "light" || pref === "dark") return pref;
    return mediaDark?.matches ? "dark" : "light";
  }

  function detectEngine() {
    const path = location.pathname || "";
    if (/\/(psc|psp)\//i.test(path)) return "peoplesoft";
    if (
      document.querySelector(
        '#PT_HEADER, #ptifrmcontent, .ps_pagecontainer, form[name="win0"], body.PSPAGE, .PSPAGECONTAINER'
      )
    ) {
      return "peoplesoft";
    }
    return "external";
  }

  function detectDevice() {
    const w = window.innerWidth || document.documentElement.clientWidth || 1024;
    const ua = navigator.userAgent || "";
    const uaMobile =
      navigator.userAgentData?.mobile === true ||
      /Android.*Mobile|iPhone|iPod|Windows Phone|Mobile/i.test(ua);
    const uaTablet = !uaMobile && /iPad|Android(?!.*Mobile)|Tablet/i.test(ua);
    const isTouchOnly = Boolean(mediaCoarse?.matches && mediaNoHover?.matches);

    if (w <= 680 || (uaMobile && w <= 900) || (isTouchOnly && w <= 760)) return "mobile";
    if (uaTablet || w <= 1024) return "tablet";
    return "desktop";
  }

  function applyDevice() {
    root.dataset.btDevice = detectDevice();
  }

  function applyEngine() {
    root.dataset.btEngine = detectEngine();
    applyDevice();
  }

  // Passive, read-only DOM reader: when the user visits Profile (Personal Details /
  // Contact Details) or Academic Information naturally, caches visible Name &
  // @ualberta.ca email in local browser storage only (zero background fetch/XHR).
  let lastCapturedName = "";
  let lastCapturedEmail = "";
  let lastCapturedProgram = "";
  let lastCapturedPlan = "";

  function captureVisibleProfileInfo() {
    if (!api?.storage?.local || root.dataset.btEngine !== "peoplesoft") return;
    const updates = {};

    // A. Opt-in Name & @ualberta.ca Email capture
    if (profileConsent === "allow") {
      const nameEl = document.querySelector('[id^="NAME_DISPLAY"]');
      if (nameEl) {
        let candidate = (nameEl.textContent || "").trim();
        if (candidate && candidate.length >= 3 && candidate.length <= 64 && !/\d|@/.test(candidate)) {
          if (candidate.includes(",")) {
            const parts = candidate.split(",").map((p) => p.trim()).filter(Boolean);
            if (parts.length === 2) candidate = `${parts[1]} ${parts[0]}`;
          }
          if (candidate !== lastCapturedName) {
            lastCapturedName = candidate;
            updates.profileName = candidate;
          }
        }
      }

      const emailEls = Array.from(document.querySelectorAll('[id^="EMAIL_ADDR"]'));
      for (const el of emailEls) {
        const m = (el.textContent || "").trim().match(/\b[a-z0-9._%+-]+@ualberta\.ca\b/i);
        if (m) {
          const email = m[0].toLowerCase();
          if (email !== lastCapturedEmail) {
            lastCapturedEmail = email;
            updates.profileEmail = email;
          }
          break;
        }
      }

      if (!updates.profileEmail && !lastCapturedEmail) {
        const container = document.querySelector(".ps_apps_content, .PSPAGECONTAINER, #ptifrmcontent");
        const m = (container?.innerText || "").match(/\b[a-z0-9._%+-]+@ualberta\.ca\b/i);
        if (m) {
          lastCapturedEmail = m[0].toLowerCase();
          updates.profileEmail = lastCapturedEmail;
        }
      }
    }

    // B. Opt-in Program & Major/Plan capture (Academic Information)
    if (programConsent === "allow") {
      const container = document.querySelector(".ps_apps_content, .PSPAGECONTAINER, #ptifrmcontent") || document.body;
      if (container) {
        const labels = Array.from(container.querySelectorAll("label, .ps-label, th, td, span"));
        for (const lbl of labels) {
          const t = (lbl.textContent || "").trim().replace(/:$/, "").toLowerCase();
          if (t !== "program" && t !== "plan") continue;
          const row = lbl.closest(".ps_box-edit, .ps_box-group, tr") || lbl.parentElement?.parentElement;
          if (!row) continue;
          const valEl = row.querySelector(".ps_box-value .ps-text, .ps_box-value, .PSEDITBOX_DISPONLY, .ps-text, td:last-child");
          const val = (valEl?.textContent || "").trim();
          if (!val || val.toLowerCase() === t || val.length > 90) continue;

          if (t === "program" && val !== lastCapturedProgram) {
            lastCapturedProgram = val;
            updates.profileProgram = val;
          } else if (t === "plan" && val !== lastCapturedPlan) {
            lastCapturedPlan = val;
            updates.profilePlan = val;
          }
        }
      }
    }

    if (Object.keys(updates).length) {
      api.storage.local.set(updates).catch(() => {});
    }
  }

  let profileTimer = null;
  function scheduleProfileCapture() {
    clearTimeout(profileTimer);
    profileTimer = setTimeout(captureVisibleProfileInfo, 250);
  }

  const FAB_ID = "furcoat-restore-fab";
  const US_CONTROL_ID = "furcoat-userscript-toggle";
  let lastThemePref = DEFAULTS.theme;

  function syncUserscriptToggle() {
    if (window !== window.top || !document.body) return;
    if (!globalThis.__FURCOAT_USERSCRIPT__) return;
    const isOff = root.dataset.btModern === "off";
    const existing = document.getElementById(US_CONTROL_ID);

    if (isOff) {
      if (existing) existing.remove();
      return;
    }

    const isDark = root.dataset.btTheme === "dark";
    if (existing) {
      // Refresh theme & telemetry state on existing popover
      existing.dataset.theme = isDark ? "dark" : "light";
      existing.shadowRoot?.querySelectorAll("[data-theme-opt]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-theme-opt") === lastThemePref);
      });
      const telBtn = existing.shadowRoot?.querySelector("[data-telemetry-btn]");
      if (telBtn) {
        telBtn.textContent = `Block telemetry: ${telemetryBlockEnabled ? "ON" : "OFF"}`;
      }
      return;
    }

    const host = document.createElement("div");
    host.id = US_CONTROL_ID;
    host.dataset.theme = isDark ? "dark" : "light";
    const shadow = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = `
      :host {
        all: initial;
        position: fixed;
        right: 14px;
        bottom: calc(14px + env(safe-area-inset-bottom, 0px));
        z-index: 2147483590;
        font-family: "Roboto", system-ui, -apple-system, sans-serif;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
      }
      .pill {
        appearance: none;
        border: 1px solid rgba(128, 128, 128, 0.32);
        background: rgba(20, 22, 21, 0.92);
        color: #f4f6f5;
        border-radius: 9999px;
        padding: 0 13px;
        height: 36px;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.01em;
        cursor: pointer;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.22);
        transition: transform 110ms ease, opacity 140ms ease;
        opacity: 0.88;
      }
      .pill:hover { opacity: 1; }
      .pill:active { transform: scale(0.96); }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #6fdba0;
        box-shadow: 0 0 0 2px rgba(111, 219, 160, 0.25);
      }
      .panel {
        display: none;
        width: 224px;
        background: #171918;
        color: #eef1ef;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 16px;
        padding: 12px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.36);
      }
      .panel.open { display: flex; flex-direction: column; gap: 10px; }
      .row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .title { font-size: 13px; font-weight: 600; color: #ffffff; }
      .sub { font-size: 11px; color: #9aa0a6; }
      .toggle-btn {
        appearance: none;
        border: 1px solid rgba(111, 219, 160, 0.35);
        background: rgba(111, 219, 160, 0.14);
        color: #8be7b4;
        border-radius: 9999px;
        padding: 6px 12px;
        min-height: 32px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .toggle-btn:active { transform: scale(0.96); }
      .themes {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 4px;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 10px;
        padding: 3px;
      }
      .theme-opt {
        appearance: none;
        border: 0;
        background: transparent;
        color: #b7bdb9;
        border-radius: 7px;
        padding: 6px 4px;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 500;
        cursor: pointer;
      }
      .theme-opt.active {
        background: #007c41;
        color: #ffffff;
      }
      .stock-btn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: #f1f3f4;
        border-radius: 10px;
        padding: 8px 10px;
        min-height: 36px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        width: 100%;
      }
      .stock-btn:active { transform: scale(0.98); }
    `;

    const panel = document.createElement("div");
    panel.className = "panel";

    const header = document.createElement("div");
    header.className = "row";
    const info = document.createElement("div");
    const t = document.createElement("div");
    t.className = "title";
    t.textContent = "Furcoat";
    const sub = document.createElement("div");
    sub.className = "sub";
    sub.textContent = `v${getCurrentVersion()} · Safari`;
    info.appendChild(t);
    info.appendChild(sub);

    const statusBtn = document.createElement("button");
    statusBtn.type = "button";
    statusBtn.className = "toggle-btn";
    statusBtn.textContent = "ON";
    statusBtn.addEventListener("click", () => {
      panel.classList.remove("open");
      root.dataset.btModern = "off";
      api?.storage?.local?.set({ enabled: false }).catch(() => {});
    });
    header.appendChild(info);
    header.appendChild(statusBtn);
    panel.appendChild(header);

    const themes = document.createElement("div");
    themes.className = "themes";
    [
      ["system", "System"],
      ["light", "Light"],
      ["dark", "Dark"]
    ].forEach(([val, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `theme-opt${lastThemePref === val ? " active" : ""}`;
      b.setAttribute("data-theme-opt", val);
      b.textContent = label;
      b.addEventListener("click", () => {
        lastThemePref = val;
        themes.querySelectorAll("[data-theme-opt]").forEach((el) => {
          el.classList.toggle("active", el.getAttribute("data-theme-opt") === val);
        });
        root.dataset.btTheme = resolveTheme(val);
        api?.storage?.local?.set({ theme: val }).catch(() => {});
      });
      themes.appendChild(b);
    });
    panel.appendChild(themes);

    const telBtn = document.createElement("button");
    telBtn.type = "button";
    telBtn.className = "stock-btn";
    telBtn.setAttribute("data-telemetry-btn", "1");
    telBtn.textContent = `Block telemetry: ${telemetryBlockEnabled ? "ON" : "OFF"}`;
    telBtn.addEventListener("click", () => {
      const next = !telemetryBlockEnabled;
      syncTelemetryBlocker(next);
      telBtn.textContent = `Block telemetry: ${next ? "ON" : "OFF"}`;
      api?.storage?.local?.set({ blockTelemetry: next }).catch(() => {});
    });
    panel.appendChild(telBtn);

    const stockBtn = document.createElement("button");
    stockBtn.type = "button";
    stockBtn.className = "stock-btn";
    stockBtn.textContent = "Switch to Stock Bear Tracks";
    stockBtn.addEventListener("click", () => {
      panel.classList.remove("open");
      root.dataset.btModern = "off";
      api?.storage?.local?.set({ enabled: false }).catch(() => {});
    });
    panel.appendChild(stockBtn);

    if (latestUpdateInfo?.available) {
      const updLink = document.createElement("a");
      updLink.href = UPDATE_GUIDE_URL;
      updLink.target = "_blank";
      updLink.rel = "noopener noreferrer";
      updLink.className = "toggle-btn";
      updLink.style.textAlign = "center";
      updLink.style.textDecoration = "none";
      updLink.textContent = `Update to v${latestUpdateInfo.latest} →`;
      panel.appendChild(updLink);
    }

    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "pill";
    pill.setAttribute("aria-label", "Furcoat controls");
    const dot = document.createElement("span");
    dot.className = "dot";
    const label = document.createElement("span");
    label.textContent = "Furcoat";
    pill.appendChild(dot);
    pill.appendChild(label);
    pill.addEventListener("click", (e) => {
      e.stopPropagation();
      panel.classList.toggle("open");
    });

    document.addEventListener("click", (e) => {
      if (e.target !== host && !host.contains(e.target)) {
        panel.classList.remove("open");
      }
    });

    shadow.appendChild(style);
    shadow.appendChild(panel);
    shadow.appendChild(pill);
    document.body.appendChild(host);
  }

  function syncRestoreFab() {
    syncUserscriptToggle();
    if (window !== window.top || !document.body) return;
    const isOff = root.dataset.btModern === "off";
    const existing = document.getElementById(FAB_ID);

    if (!isOff) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;

    const host = document.createElement("div");
    host.id = FAB_ID;
    const shadow = host.attachShadow({ mode: "open" });
    const isDark = root.dataset.btTheme === "dark";
    const style = document.createElement("style");
    style.textContent = `
        :host {
          all: initial;
          position: fixed;
          right: 18px;
          bottom: calc(18px + env(safe-area-inset-bottom, 0px));
          z-index: 2147483600;
          font-family: "Roboto", system-ui, -apple-system, sans-serif;
        }
        button {
          appearance: none;
          border: 1px solid ${isDark ? "rgba(111,219,160,0.45)" : "rgba(0,124,65,0.25)"};
          background: ${isDark ? "#005229" : "#007c41"};
          color: #ffffff;
          border-radius: 9999px;
          padding: 10px 18px;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
          transition: transform 110ms ease, filter 140ms ease;
        }
        button:hover { filter: brightness(1.1); transform: translateY(-1px); }
        button:active { transform: scale(0.97); }
        svg { width: 18px; height: 18px; flex-shrink: 0; display: block; }
    `;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.title = "Switch back to Furcoat";
    const svgWrap = document.createElement("span");
    svgWrap.style.cssText = "display:inline-flex;align-items:center;flex-shrink:0;";
    svgWrap.innerHTML = `<svg viewBox="0 0 128 128" width="18" height="18" aria-hidden="true"><defs><linearGradient id="fc-fab-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#008a4a"/><stop offset="100%" stop-color="#005229"/></linearGradient><linearGradient id="fc-fab-fur" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#ffd966"/><stop offset="100%" stop-color="#e5aa2b"/></linearGradient><linearGradient id="fc-fab-ear" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#f7c848"/><stop offset="100%" stop-color="#d99a1f"/></linearGradient><clipPath id="fc-fab-sq"><rect width="128" height="128" rx="30"/></clipPath></defs><g clip-path="url(#fc-fab-sq)"><rect width="128" height="128" fill="url(#fc-fab-bg)"/><circle cx="40" cy="28" r="56" fill="#6fdba0" opacity="0.10"/></g><circle cx="34" cy="40" r="18" fill="url(#fc-fab-ear)"/><circle cx="34" cy="40" r="10.5" fill="#ffdb05"/><circle cx="94" cy="40" r="18" fill="url(#fc-fab-ear)"/><circle cx="94" cy="40" r="10.5" fill="#ffdb05"/><path d="M64 31 C90 31 104 49 104 71 C104 92 87 104 64 104 C41 104 24 92 24 71 C24 49 38 31 64 31 Z" fill="url(#fc-fab-fur)"/><ellipse cx="64" cy="80" rx="22" ry="16" fill="#fff4d1"/><circle cx="48" cy="64" r="5.5" fill="#14241b"/><circle cx="46.2" cy="62.2" r="1.8" fill="#ffffff"/><circle cx="80" cy="64" r="5.5" fill="#14241b"/><circle cx="78.2" cy="62.2" r="1.8" fill="#ffffff"/><path d="M55.5 72.5 C55.5 69 72.5 69 72.5 72.5 C72.5 76.5 67.8 80.5 64 80.5 C60.2 80.5 55.5 76.5 55.5 72.5 Z" fill="#14241b"/><path d="M55 86.5 Q64 93 73 86.5" fill="none" stroke="#14241b" stroke-width="4" stroke-linecap="round"/></svg>`;
    const label = document.createElement("span");
    label.textContent = "Enable Furcoat";
    btn.appendChild(svgWrap);
    btn.appendChild(label);
    btn.addEventListener("click", () => {
      root.dataset.btModern = "on";
      host.remove();
      api?.storage?.local?.set({ enabled: true }).catch(() => {});
    });
    shadow.appendChild(style);
    shadow.appendChild(btn);
    document.body.appendChild(host);
  }

  function applyState(state) {
    const enabled = state.enabled !== false;
    const themePref = state.theme ?? DEFAULTS.theme;
    lastThemePref = themePref;
    syncTelemetryBlocker(state.blockTelemetry === true);
    profileConsent = state.profileSyncConsent ?? null;
    programConsent = state.programSyncConsent ?? null;

    if (profileConsent !== "allow") {
      lastCapturedName = "";
      lastCapturedEmail = "";
    }
    if (programConsent !== "allow") {
      lastCapturedProgram = "";
      lastCapturedPlan = "";
    }

    root.dataset.btModern = enabled ? "on" : "off";
    root.dataset.btTheme = resolveTheme(themePref);
    applyEngine();
    syncRestoreFab();

    if (profileConsent === "allow" || programConsent === "allow") {
      scheduleProfileCapture();
    }
  }

  // Apply defaults synchronously before storage responds to minimize FOUC.
  applyState(DEFAULTS);

  function startProfileObserver() {
    if (!document.body || root.dataset.btEngine !== "peoplesoft") return;
    captureVisibleProfileInfo();
    new MutationObserver(scheduleProfileCapture).observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      applyEngine();
      syncRestoreFab();
      startProfileObserver();
    }, { once: true });
  } else {
    syncRestoreFab();
    startProfileObserver();
  }

  // Keep restore FAB in sync if another script toggles data-bt-modern directly
  new MutationObserver(syncRestoreFab).observe(root, {
    attributes: true,
    attributeFilter: ["data-bt-modern", "data-bt-theme"]
  });

  // Sync with saved preferences + read-only version check (top frame only, cached 6h).
  if (api?.storage?.local) {
    api.storage.local.get(DEFAULTS).then((stored) => {
      applyState({ ...DEFAULTS, ...stored });
    }).catch(() => {});

    if (window === window.top) {
      checkForUpdate(false).then((info) => {
        if (info?.available) syncUserscriptToggle();
      }).catch(() => {});
    }

    // Live-toggle across all frames without reloading.
    api.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      api.storage.local.get(DEFAULTS).then((stored) => {
        applyState({ ...DEFAULTS, ...stored });
      }).catch(() => {});
    });
  }

  // React to viewport, orientation, and pointer modality changes
  window.addEventListener("resize", applyDevice, { passive: true });
  window.addEventListener("orientationchange", applyDevice, { passive: true });
  mediaCoarse?.addEventListener?.("change", applyDevice);
  mediaNoHover?.addEventListener?.("change", applyDevice);

  // React to OS theme changes when set to "system".
  mediaDark?.addEventListener?.("change", () => {
    if (!api?.storage?.local) {
      applyState(DEFAULTS);
      return;
    }
    api.storage.local.get(DEFAULTS).then((stored) => {
      if ((stored.theme ?? DEFAULTS.theme) === "system") {
        applyState({ ...DEFAULTS, ...stored });
      }
    }).catch(() => {});
  });
})();

} catch (e) { console.warn("[Furcoat]", "src/content.js", e); }
}


/* ==================== src/avatars.js ==================== */
if (!globalThis.__FURCOAT_SKIP_MODULES__) {
try {
/*
 * Furcoat 0.1.16 — 9 U of A-Themed Google-Style Animated SVG Avatars
 * 100% local inline SVG, zero external requests. Randomly picks 1 of 9 on
 * first use and caches `avatarId` in local storage (with optional Shuffle).
 */
(() => {
  const AVATARS = [
    {
      name: "Golden Bear",
      bg: "#005229",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.b{animation:bob 3s ease-in-out infinite;transform-origin:32px 36px}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}</style>
        <rect width="64" height="64" fill="#005229"/>
        <g class="b">
          <circle cx="19" cy="21" r="8" fill="#d49b35"/><circle cx="19" cy="21" r="4.5" fill="#ffdb05"/>
          <circle cx="45" cy="21" r="8" fill="#d49b35"/><circle cx="45" cy="21" r="4.5" fill="#ffdb05"/>
          <circle cx="32" cy="35" r="18" fill="#e0a943"/>
          <ellipse cx="32" cy="40" rx="9" ry="7" fill="#fff2cc"/>
          <circle cx="25" cy="32" r="2.4" fill="#191c1a"/><circle cx="39" cy="32" r="2.4" fill="#191c1a"/>
          <ellipse cx="32" cy="37" rx="3.8" ry="2.6" fill="#191c1a"/>
          <path d="M29 42 Q32 45 35 42" stroke="#191c1a" stroke-width="2" fill="none" stroke-linecap="round"/>
        </g>
      </svg>`
    },
    {
      name: "Evergreen Pine",
      bg: "#0b3b24",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.s{animation:tw 2.6s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.4}50%{opacity:1}}</style>
        <rect width="64" height="64" fill="#0b3b24"/>
        <circle class="s" cx="15" cy="16" r="2" fill="#ffdb05"/>
        <circle class="s" cx="50" cy="14" r="1.6" fill="#ffdb05" style="animation-delay:.9s"/>
        <circle class="s" cx="48" cy="28" r="1.4" fill="#b8f0cd" style="animation-delay:1.5s"/>
        <rect x="29" y="45" width="6" height="10" rx="2" fill="#8d5a2b"/>
        <polygon points="32,12 16,34 48,34" fill="#007c41"/>
        <polygon points="32,22 14,47 50,47" fill="#2ea866"/>
        <circle cx="32" cy="12" r="3" fill="#ffdb05"/>
      </svg>`
    },
    {
      name: "River Valley",
      bg: "#16324f",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.sun{animation:gl 3.2s ease-in-out infinite}@keyframes gl{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}</style>
        <rect width="64" height="64" fill="#16324f"/>
        <circle class="sun" cx="32" cy="26" r="11" fill="#ffdb05" style="transform-origin:32px 26px"/>
        <path d="M0 44 Q16 34 32 42 T64 40 L64 64 L0 64 Z" fill="#007c41"/>
        <path d="M0 52 Q20 46 38 53 T64 50 L64 64 L0 64 Z" fill="#3b82f6"/>
        <rect x="8" y="37" width="48" height="3" rx="1.5" fill="#e8eaed"/>
        <rect x="16" y="39" width="3" height="12" fill="#cbd5e1"/><rect x="45" y="39" width="3" height="12" fill="#cbd5e1"/>
      </svg>`
    },
    {
      name: "Grad Cap",
      bg: "#1a2e22",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.t{animation:sw 2.8s ease-in-out infinite;transform-origin:48px 30px}@keyframes sw{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(8deg)}}</style>
        <rect width="64" height="64" fill="#1a2e22"/>
        <polygon points="32,16 10,28 32,39 54,28" fill="#007c41"/>
        <path d="M18 33 V44 C18 48 46 48 46 44 V33 L32 40 Z" fill="#005229"/>
        <g class="t">
          <line x1="48" y1="30" x2="48" y2="45" stroke="#ffdb05" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="48" cy="46" r="3.2" fill="#ffdb05"/>
        </g>
        <circle cx="32" cy="27" r="2.5" fill="#ffdb05"/>
      </svg>`
    },
    {
      name: "Northern Lights",
      bg: "#0e1726",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.au{animation:dr 4s ease-in-out infinite}@keyframes dr{0%,100%{transform:translateX(-2px)}50%{transform:translateX(3px)}}</style>
        <rect width="64" height="64" fill="#0e1726"/>
        <g class="au">
          <path d="M-4 28 Q16 10 34 24 T68 18 L68 34 Q48 42 30 30 T-4 38 Z" fill="#6fdba0" opacity=".65"/>
          <path d="M-4 22 Q20 6 40 20 T68 14 L68 24 Q44 32 24 22 T-4 30 Z" fill="#ffdb05" opacity=".4"/>
        </g>
        <polygon points="14,64 24,42 34,64" fill="#005229"/>
        <polygon points="34,64 46,38 58,64" fill="#007c41"/>
      </svg>`
    },
    {
      name: "CCIS Lab",
      bg: "#1b2838",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.bu{animation:up 2.4s ease-in-out infinite}@keyframes up{0%{transform:translateY(4px);opacity:0}50%{opacity:1}100%{transform:translateY(-6px);opacity:0}}</style>
        <rect width="64" height="64" fill="#1b2838"/>
        <path d="M26 14 H38 V26 L49 48 A4 4 0 0 1 45 54 H19 A4 4 0 0 1 15 48 L26 26 Z" fill="#2c3e50" stroke="#c5f7d8" stroke-width="2"/>
        <path d="M20 42 H44 L47 49 A2 2 0 0 1 45 52 H19 A2 2 0 0 1 17 49 Z" fill="#007c41"/>
        <circle class="bu" cx="29" cy="38" r="2.5" fill="#ffdb05"/>
        <circle class="bu" cx="36" cy="34" r="2" fill="#6fdba0" style="animation-delay:.8s"/>
        <rect x="24" y="11" width="16" height="4" rx="2" fill="#ffdb05"/>
      </svg>`
    },
    {
      name: "Library Owl",
      bg: "#262335",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.ow{animation:ob 3.2s ease-in-out infinite;transform-origin:32px 36px}@keyframes ob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}</style>
        <rect width="64" height="64" fill="#262335"/>
        <g class="ow">
          <ellipse cx="32" cy="38" rx="17" ry="19" fill="#007c41"/>
          <polygon points="18,22 24,14 27,23" fill="#007c41"/><polygon points="46,22 40,14 37,23" fill="#007c41"/>
          <circle cx="25" cy="32" r="6.5" fill="#ffffff"/><circle cx="39" cy="32" r="6.5" fill="#ffffff"/>
          <circle cx="25" cy="32" r="3" fill="#191c1a"/><circle cx="39" cy="32" r="3" fill="#191c1a"/>
          <polygon points="32,35 28,40 36,40" fill="#ffdb05"/>
          <ellipse cx="32" cy="48" rx="9" ry="6" fill="#b8f0cd"/>
        </g>
      </svg>`
    },
    {
      name: "Alberta Rockies",
      bg: "#182c3a",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.sn{animation:fl 3s linear infinite}@keyframes fl{0%{transform:translateY(-3px);opacity:.3}50%{opacity:1}100%{transform:translateY(5px);opacity:.2}}</style>
        <rect width="64" height="64" fill="#182c3a"/>
        <circle class="sn" cx="16" cy="16" r="1.8" fill="#ffffff"/>
        <circle class="sn" cx="48" cy="14" r="1.5" fill="#ffdb05" style="animation-delay:1s"/>
        <polygon points="6,58 26,20 46,58" fill="#005229"/>
        <polygon points="26,20 20,32 26,29 32,32" fill="#e8eaed"/>
        <polygon points="26,58 44,26 62,58" fill="#007c41"/>
        <polygon points="44,26 39,35 44,33 49,35" fill="#ffffff"/>
      </svg>`
    },
    {
      name: "Study Mug",
      bg: "#2b2118",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.st{animation:sm 2.6s ease-in-out infinite}@keyframes sm{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-3px);opacity:1}}</style>
        <rect width="64" height="64" fill="#2b2118"/>
        <path class="st" d="M24 22 Q22 17 25 13" stroke="#ffdb05" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path class="st" d="M33 22 Q31 16 34 11" stroke="#b8f0cd" stroke-width="2" fill="none" stroke-linecap="round" style="animation-delay:.7s"/>
        <rect x="16" y="27" width="26" height="24" rx="5" fill="#007c41"/>
        <path d="M42 32 H46 A5 5 0 0 1 46 43 H42" stroke="#ffdb05" stroke-width="3" fill="none"/>
        <rect x="21" y="34" width="16" height="4" rx="2" fill="#ffdb05"/>
      </svg>`
    }
  ];

  function getAvatarSvg(id) {
    const idx = Number.isInteger(id) && id >= 0 && id < AVATARS.length ? id : 0;
    return AVATARS[idx].svg;
  }

  function randomAvatarId(excludeId = -1) {
    let pick = Math.floor(Math.random() * AVATARS.length);
    if (pick === excludeId) pick = (pick + 1) % AVATARS.length;
    return pick;
  }

  function getAvatarElement(id) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(getAvatarSvg(id), "image/svg+xml");
    return document.importNode(doc.documentElement, true);
  }

  globalThis.FURCOAT_AVATARS = {
    count: AVATARS.length,
    getSvg: getAvatarSvg,
    getElement: getAvatarElement,
    randomId: randomAvatarId
  };
})();

} catch (e) { console.warn("[Furcoat]", "src/avatars.js", e); }
}


/* ==================== src/seasonal.js ==================== */
if (!globalThis.__FURCOAT_SKIP_MODULES__) {
try {
/*
 * Furcoat — Homepage-Only Seasonal & U of A Themes
 * Purely cosmetic, non-blocking Shadow DOM overlay (pointer-events: none).
 * Zero network calls, zero external assets, honors prefers-reduced-motion.
 */
(() => {
  // Anonymous Gregorian algorithm for Easter Sunday (month is 1-based)
  function getEasterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  // Canadian Thanksgiving: 2nd Monday of October
  function getCanadianThanksgiving(year) {
    const oct1 = new Date(year, 9, 1);
    const dow = oct1.getDay(); // 0=Sun..6=Sat
    const firstMonday = 1 + ((8 - dow) % 7);
    return new Date(year, 9, firstMonday + 7);
  }

  function dayDiff(dateA, dateB) {
    const a = Date.UTC(dateA.getFullYear(), dateA.getMonth(), dateA.getDate());
    const b = Date.UTC(dateB.getFullYear(), dateB.getMonth(), dateB.getDate());
    return Math.round((a - b) / 86400000);
  }

  function inMMDD(month, day, startM, startD, endM, endD) {
    const val = month * 100 + day;
    const start = startM * 100 + startD;
    const end = endM * 100 + endD;
    if (start <= end) return val >= start && val <= end;
    return val >= start || val <= end; // wraps year-end (e.g. Dec 1 - Jan 22)
  }

  function getOrdinal(n) {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    switch (n % 10) {
      case 1: return `${n}st`;
      case 2: return `${n}nd`;
      case 3: return `${n}rd`;
      default: return `${n}th`;
    }
  }

  function getActiveThemes(now = new Date()) {
    const preview = globalThis.__FURCOAT_PREVIEW_THEME__;
    if (preview) {
      if (typeof preview === "string") {
        if (preview === "exam") {
          return { visual: null, exam: true, message: "God bless for your exams. Praying for you all.", tone: "exam" };
        }
        if (preview === "christmas-exam") {
          return { visual: "christmas", exam: true, message: "God bless for your exams. Praying for you all.", tone: "exam" };
        }
        return { visual: preview, exam: false, message: null, tone: preview };
      }
      return { visual: preview.visual || null, exam: Boolean(preview.exam), message: preview.message || null, tone: preview.tone || "uofa" };
    }

    const y = now.getFullYear();
    const m = now.getMonth() + 1; // 1..12
    const d = now.getDate();

    let visual = null;
    let message = null;
    let tone = null;
    let exam = false;

    // Visual themes (ordered cleanly; non-overlapping except St. Patrick's / Winter Convocation)
    if (inMMDD(m, d, 12, 1, 1, 22)) {
      visual = "christmas";
    } else if (inMMDD(m, d, 2, 1, 2, 16)) {
      visual = "valentines";
    } else if (inMMDD(m, d, 3, 10, 3, 18)) {
      visual = "stpatricks";
    } else if (inMMDD(m, d, 3, 14, 3, 19)) {
      visual = "winter-convocation";
    } else if (inMMDD(m, d, 5, 8, 5, 10)) {
      visual = "charter-day";
    } else if (inMMDD(m, d, 6, 1, 6, 14)) {
      visual = "spring-convocation";
    } else if (inMMDD(m, d, 6, 30, 7, 2)) {
      visual = "canada-day";
    } else if (inMMDD(m, d, 9, 1, 9, 10)) {
      visual = "week-of-welcome";
    } else if (inMMDD(m, d, 9, 22, 9, 24)) {
      visual = "uofa-anniversary";
    } else if (inMMDD(m, d, 9, 29, 10, 1)) {
      visual = "truth-reconciliation";
    } else if (inMMDD(m, d, 10, 24, 11, 1)) {
      visual = "halloween";
    }

    // Dynamic holidays: Easter (-5..+2 days) & Canadian Thanksgiving (-3..+1 days)
    const easterDiff = dayDiff(now, getEasterDate(y));
    if (!visual && easterDiff >= -5 && easterDiff <= 2) {
      visual = "easter";
    }
    const tgDiff = dayDiff(now, getCanadianThanksgiving(y));
    if (!visual && tgDiff >= -3 && tgDiff <= 1) {
      visual = "thanksgiving";
    }

    // U of A celebration / observance messages
    if (inMMDD(m, d, 3, 14, 3, 19)) {
      message = "Congratulations, Winter Graduates!";
      tone = "uofa";
    } else if (inMMDD(m, d, 5, 8, 5, 10)) {
      message = "Happy Charter Day, U of A! (Est. May 9, 1906)";
      tone = "uofa";
    } else if (inMMDD(m, d, 6, 1, 6, 14)) {
      message = `Congratulations to the Class of ${y}!`;
      tone = "uofa";
    } else if (inMMDD(m, d, 9, 1, 9, 10)) {
      message = "Welcome back, Golden Bears & Pandas!";
      tone = "uofa";
    } else if (inMMDD(m, d, 9, 22, 9, 24)) {
      const years = y - 1908;
      message = years > 0
        ? `Happy ${getOrdinal(years)} Anniversary, U of A! (First classes Sep 23, 1908)`
        : "Celebrating U of A's first classes (Sep 23, 1908)!";
      tone = "uofa";
    } else if (inMMDD(m, d, 9, 29, 10, 1)) {
      message = "Every Child Matters · National Day for Truth & Reconciliation";
      tone = "orange";
    }

    // Exam season message (stacks seamlessly with Christmas snow on Dec 10–24)
    if (inMMDD(m, d, 12, 10, 12, 24) || inMMDD(m, d, 4, 12, 4, 24)) {
      exam = true;
      message = "God bless for your exams. Praying for you all.";
      tone = "exam";
    }

    return { visual, exam, message, tone };
  }

  // Deterministic pseudo-random helper so re-renders never flicker/jump
  function seeded(idx, salt = 1) {
    const x = Math.sin(idx * 127.1 + salt * 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function buildStyles() {
    return `
      .fc-seasonal-layer {
        position: fixed;
        inset: 0;
        pointer-events: none;
        user-select: none;
        overflow: hidden;
        z-index: 5;
      }

      .fc-pt {
        position: absolute;
        top: -28px;
        will-change: transform, opacity;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
      }

      /* Snowflakes */
      .fc-snow {
        border-radius: 50%;
        background: rgba(130, 178, 218, 0.78);
        box-shadow: 0 0 4px rgba(130, 178, 218, 0.35);
        animation-name: fc-fall-sway;
      }
      :host([data-theme="dark"]) .fc-snow {
        background: rgba(255, 255, 255, 0.85);
        box-shadow: 0 0 5px rgba(255, 255, 255, 0.35);
      }

      /* Falling hearts, clovers, maple leaves, caps, confetti */
      .fc-drift {
        animation-name: fc-fall-spin;
      }

      /* Bats gliding across upper sky */
      .fc-bat {
        position: absolute;
        left: -60px;
        opacity: 0.72;
        will-change: transform;
        animation-name: fc-bat-glide;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
      }

      /* Bottom corner/edge decorative SVGs */
      .fc-corner {
        position: absolute;
        bottom: -2px;
        pointer-events: none;
        opacity: 0.94;
      }
      .fc-corner-left { left: 16px; }
      .fc-corner-right { right: 16px; }
      .fc-edge-row {
        position: absolute;
        bottom: -2px;
        left: 0;
        right: 0;
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        padding: 0 24px;
        pointer-events: none;
        opacity: 0.95;
      }
      .fc-edge-group {
        display: flex;
        align-items: flex-end;
        gap: 10px;
      }

      /* Discreet bottom message pill (Exam season & U of A celebrations) */
      .fc-seasonal-msg {
        position: fixed;
        bottom: 14px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 15;
        pointer-events: none;
        user-select: none;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        max-width: calc(100vw - 32px);
        padding: 7px 14px;
        border-radius: 9999px;
        font-size: 12px;
        font-weight: 500;
        line-height: 1.3;
        text-align: center;
        background: var(--surface-card);
        color: var(--on-surface-variant);
        border: 1px solid var(--outline);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      }
      .fc-seasonal-msg[data-tone="uofa"] {
        border-color: rgba(0, 124, 65, 0.45);
        color: var(--on-surface);
      }
      .fc-seasonal-msg[data-tone="orange"] {
        border-color: rgba(234, 88, 12, 0.5);
        color: var(--on-surface);
      }
      .fc-seasonal-msg[data-tone="exam"] {
        border-color: rgba(217, 154, 31, 0.45);
        color: var(--on-surface);
      }

      @keyframes fc-fall-sway {
        0% { transform: translate3d(0, -30px, 0); opacity: 0; }
        8% { opacity: 0.9; }
        50% { transform: translate3d(var(--sway, 22px), 52vh, 0); opacity: 0.85; }
        92% { opacity: 0.7; }
        100% { transform: translate3d(calc(var(--sway, 22px) * -0.6), 108vh, 0); opacity: 0; }
      }

      @keyframes fc-fall-spin {
        0% { transform: translate3d(0, -36px, 0) rotate(0deg); opacity: 0; }
        10% { opacity: 0.88; }
        50% { transform: translate3d(var(--sway, 28px), 52vh, 0) rotate(140deg); opacity: 0.82; }
        92% { opacity: 0.6; }
        100% { transform: translate3d(calc(var(--sway, 28px) * -0.5), 108vh, 0) rotate(280deg); opacity: 0; }
      }

      @keyframes fc-bat-glide {
        0% { transform: translate3d(-80px, 0, 0) scale(0.95); opacity: 0; }
        8% { opacity: 0.68; }
        30% { transform: translate3d(32vw, -16px, 0) scale(1); }
        60% { transform: translate3d(68vw, 14px, 0) scale(0.92); }
        92% { opacity: 0.62; }
        100% { transform: translate3d(calc(100vw + 100px), -6px, 0) scale(0.96); opacity: 0; }
      }

      @media (max-width: 680px) {
        .fc-corner svg,
        .fc-edge-group svg {
          width: 48px !important;
          height: 48px !important;
        }
        .fc-edge-row { padding: 0 10px; }
        .fc-seasonal-msg {
          font-size: 11px;
          padding: 6px 12px;
          bottom: 10px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .fc-pt, .fc-bat {
          display: none !important;
        }
      }
    `;
  }

  // Inline SVG helpers
  const SVG_HEART = (color) =>
    `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-9C.6 8.3 2.7 4 6.8 4c2.1 0 3.7 1.1 5.2 2.8C13.5 5.1 15.1 4 17.2 4c4.1 0 6.2 4.3 4.3 8-2.5 4.5-9.5 9-9.5 9z" fill="${color}"/></svg>`;

  const SVG_CLOVER = (color) =>
    `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="${color}"><circle cx="12" cy="7.5" r="4"/><circle cx="7.5" cy="12" r="4"/><circle cx="16.5" cy="12" r="4"/><path d="M11 13h2l1.2 8h-1.8l-1-6z"/></g></svg>`;

  const SVG_MAPLE = (color) =>
    `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2l2.1 4.2 3.1-1.3-.9 3.6 4.2 1.1-2.5 2.4 1.3 2.8-3.5-.6-.8 3.2-2.2-1.7V22h-1.6v-6.3l-2.2 1.7-.8-3.2-3.5.6 1.3-2.8-2.5-2.4 4.2-1.1-.9-3.6 3.1 1.3L12 2z" fill="${color}"/></svg>`;

  const SVG_GRAD_CAP = (color, tassel) =>
    `<svg viewBox="0 0 28 24" width="22" height="19" aria-hidden="true"><polygon points="14,3 2,9 14,15 26,9" fill="${color}"/><path d="M7 12.2v5c0 2 14 2 14 0v-5L14 15.8z" fill="${color}" opacity="0.88"/><line x1="23" y1="10" x2="23" y2="18" stroke="${tassel}" stroke-width="1.8" stroke-linecap="round"/><circle cx="23" cy="18.5" r="1.8" fill="${tassel}"/></svg>`;

  const SVG_CONFETTI = (color) =>
    `<svg viewBox="0 0 14 10" width="11" height="8" aria-hidden="true"><rect width="14" height="10" rx="3" fill="${color}"/></svg>`;

  const SVG_BAT = `<svg viewBox="0 0 64 28" width="46" height="20" aria-hidden="true"><path d="M32 10c2-3 4-4 5-2 1 1 2 1 3 0 6-6 15-7 22-3-5 2-7 5-8 9-4-1-8 0-11 3-3-2-6-1-8 2h-6c-2-3-5-4-8-2-3-3-7-4-11-3-1-4-3-7-8-9 7-4 16-3 22 3 1 1 2 1 3 0 1-2 3-1 5 2z" fill="#2c2438"/></svg>`;

  const SVG_PUMPKIN = (size = 76) =>
    `<svg viewBox="0 0 96 84" width="${size}" height="${Math.round(size * 0.875)}" aria-hidden="true">
      <path d="M44 18 C45 8 53 6 58 10 C53 12 50 16 50 22 Z" fill="#4f6b2f"/>
      <ellipse cx="32" cy="52" rx="22" ry="26" fill="#d96b1f"/>
      <ellipse cx="64" cy="52" rx="22" ry="26" fill="#d96b1f"/>
      <ellipse cx="48" cy="52" rx="21" ry="28" fill="#f08223"/>
      <polygon points="36,44 43,48 34,51" fill="#2a190d"/>
      <polygon points="60,44 53,48 62,51" fill="#2a190d"/>
      <path d="M34 62 Q48 72 62 62 Q58 60 54 63 Q48 60 42 63 Q38 60 34 62 Z" fill="#2a190d"/>
    </svg>`;

  const SVG_POT_OF_GOLD = (size = 82) =>
    `<svg viewBox="0 0 96 88" width="${size}" height="${Math.round(size * 0.92)}" aria-hidden="true">
      <circle cx="34" cy="34" r="9" fill="#ffdb05"/>
      <circle cx="48" cy="28" r="10" fill="#ffd13b"/>
      <circle cx="62" cy="34" r="9" fill="#ffdb05"/>
      <circle cx="41" cy="38" r="8" fill="#e5aa2b"/>
      <circle cx="55" cy="38" r="8" fill="#e5aa2b"/>
      <path d="M18 42 C18 68 28 80 48 80 C68 80 78 68 78 42 Z" fill="#242926"/>
      <rect x="14" y="36" width="68" height="10" rx="5" fill="#373f3a"/>
      <path d="M32 54 Q30 64 36 70" stroke="#4f5750" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.5"/>
    </svg>`;

  const SVG_EGG = (bg, stripe, dot, size = 54) =>
    `<svg viewBox="0 0 56 72" width="${size}" height="${Math.round(size * 1.28)}" aria-hidden="true">
      <path d="M28 4 C42 4 52 28 52 46 C52 60 41 68 28 68 C15 68 4 60 4 46 C4 28 14 4 28 4 Z" fill="${bg}"/>
      <path d="M8 38 Q28 30 48 38 L49 44 Q28 36 7 44 Z" fill="${stripe}" opacity="0.85"/>
      <circle cx="20" cy="24" r="3.2" fill="${dot}"/>
      <circle cx="36" cy="22" r="2.8" fill="${dot}"/>
      <circle cx="28" cy="54" r="3.5" fill="${dot}"/>
    </svg>`;

  const SVG_TURKEY = (size = 74) =>
    `<svg viewBox="0 0 96 84" width="${size}" height="${Math.round(size * 0.875)}" aria-hidden="true">
      <g>
        <ellipse cx="26" cy="40" rx="10" ry="22" transform="rotate(-38 26 40)" fill="#c94b28"/>
        <ellipse cx="38" cy="30" rx="10" ry="24" transform="rotate(-16 38 30)" fill="#e88c24"/>
        <ellipse cx="58" cy="30" rx="10" ry="24" transform="rotate(16 58 30)" fill="#e88c24"/>
        <ellipse cx="70" cy="40" rx="10" ry="22" transform="rotate(38 70 40)" fill="#c94b28"/>
        <ellipse cx="48" cy="26" rx="10" ry="22" fill="#f0b636"/>
      </g>
      <circle cx="48" cy="56" r="22" fill="#7c4724"/>
      <circle cx="48" cy="40" r="12" fill="#8f532c"/>
      <circle cx="44" cy="38" r="2" fill="#1b140f"/>
      <circle cx="52" cy="38" r="2" fill="#1b140f"/>
      <polygon points="48,41 44,46 52,46" fill="#ffdb05"/>
      <path d="M48 45 C52 46 52 52 48 52 Z" fill="#d93829"/>
    </svg>`;

  function appendSvg(parent, svgMarkup) {
    const doc = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
    const svg = doc.documentElement;
    if (svg && svg.nodeName.toLowerCase() === "svg") {
      parent.appendChild(document.importNode(svg, true));
    }
    return parent;
  }

  function appendParticles(container, count, factory) {
    for (let i = 0; i < count; i++) {
      const el = factory(i);
      const left = Math.round(seeded(i, 1) * 98);
      const duration = (8 + seeded(i, 2) * 8).toFixed(2);
      const delay = (-seeded(i, 3) * 12).toFixed(2);
      const sway = Math.round((seeded(i, 4) - 0.5) * 60);
      el.style.left = `${left}%`;
      el.style.animationDuration = `${duration}s`;
      el.style.animationDelay = `${delay}s`;
      el.style.setProperty("--sway", `${sway}px`);
      container.appendChild(el);
    }
  }

  function createLayer(now = new Date()) {
    const active = getActiveThemes(now);
    if (!active.visual && !active.message) return null;

    const isMobile = typeof window !== "undefined" && window.innerWidth <= 680;
    const styleEl = document.createElement("style");
    styleEl.textContent = buildStyles();

    const layerEl = document.createElement("div");
    layerEl.className = "fc-seasonal-layer";
    layerEl.setAttribute("aria-hidden", "true");
    layerEl.dataset.visual = active.visual || "";

    const v = active.visual;
    if (v === "christmas") {
      appendParticles(layerEl, isMobile ? 14 : 26, (i) => {
        const dot = document.createElement("span");
        dot.className = "fc-pt fc-snow";
        const size = Math.round(4 + seeded(i, 5) * 6);
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        return dot;
      });
    } else if (v === "valentines") {
      const colors = ["#f472b6", "#fb7185", "#f9a8d4", "#e11d48"];
      appendParticles(layerEl, isMobile ? 10 : 18, (i) => {
        const el = document.createElement("span");
        el.className = "fc-pt fc-drift";
        appendSvg(el, SVG_HEART(colors[i % colors.length]));
        el.style.opacity = "0.62";
        return el;
      });
    } else if (v === "stpatricks") {
      const colors = ["#16a34a", "#22c55e", "#007c41", "#4ade80"];
      appendParticles(layerEl, isMobile ? 10 : 18, (i) => {
        const el = document.createElement("span");
        el.className = "fc-pt fc-drift";
        appendSvg(el, SVG_CLOVER(colors[i % colors.length]));
        return el;
      });
      const pot = document.createElement("div");
      pot.className = "fc-corner fc-corner-right";
      appendSvg(pot, SVG_POT_OF_GOLD(isMobile ? 58 : 82));
      layerEl.appendChild(pot);
    } else if (v === "winter-convocation" || v === "spring-convocation") {
      appendParticles(layerEl, isMobile ? 8 : 14, (i) => {
        const el = document.createElement("span");
        el.className = "fc-pt fc-drift";
        appendSvg(el, SVG_GRAD_CAP(i % 2 === 0 ? "#007c41" : "#1f2937", "#ffdb05"));
        return el;
      });
    } else if (v === "charter-day" || v === "week-of-welcome" || v === "uofa-anniversary") {
      const colors = ["#007c41", "#ffdb05", "#6fdba0", "#e5aa2b"];
      appendParticles(layerEl, isMobile ? 10 : 20, (i) => {
        const el = document.createElement("span");
        el.className = "fc-pt fc-drift";
        appendSvg(el, SVG_CONFETTI(colors[i % colors.length]));
        return el;
      });
    } else if (v === "canada-day") {
      const colors = ["#dc2626", "#ef4444", "#b91c1c"];
      appendParticles(layerEl, isMobile ? 10 : 18, (i) => {
        const el = document.createElement("span");
        el.className = "fc-pt fc-drift";
        appendSvg(el, SVG_MAPLE(colors[i % colors.length]));
        return el;
      });
    } else if (v === "truth-reconciliation") {
      // Respectful, understated static orange hearts in bottom corners (no loud particles)
      const left = document.createElement("div");
      left.className = "fc-corner fc-corner-left";
      left.style.bottom = "12px";
      left.style.opacity = "0.78";
      appendSvg(left, SVG_HEART("#ea580c").replace('width="16" height="16"', 'width="28" height="28"'));
      layerEl.appendChild(left);
    } else if (v === "easter") {
      const row = document.createElement("div");
      row.className = "fc-edge-row";
      const leftGrp = document.createElement("div");
      leftGrp.className = "fc-edge-group";
      appendSvg(leftGrp, SVG_EGG("#f9a8d4", "#fef08a", "#ffffff", isMobile ? 40 : 52));
      appendSvg(leftGrp, SVG_EGG("#93c5fd", "#c4b5fd", "#ffffff", isMobile ? 34 : 44));
      const rightGrp = document.createElement("div");
      rightGrp.className = "fc-edge-group";
      appendSvg(rightGrp, SVG_EGG("#86efac", "#fde047", "#ffffff", isMobile ? 34 : 44));
      appendSvg(rightGrp, SVG_EGG("#c4b5fd", "#f9a8d4", "#ffffff", isMobile ? 40 : 52));
      row.appendChild(leftGrp);
      row.appendChild(rightGrp);
      layerEl.appendChild(row);
    } else if (v === "thanksgiving") {
      const colors = ["#ea580c", "#d97706", "#dc2626"];
      appendParticles(layerEl, isMobile ? 7 : 12, (i) => {
        const el = document.createElement("span");
        el.className = "fc-pt fc-drift";
        appendSvg(el, SVG_MAPLE(colors[i % colors.length]));
        return el;
      });
      const left = document.createElement("div");
      left.className = "fc-corner fc-corner-left";
      appendSvg(left, SVG_TURKEY(isMobile ? 54 : 74));
      const right = document.createElement("div");
      right.className = "fc-corner fc-corner-right";
      appendSvg(right, SVG_TURKEY(isMobile ? 54 : 74));
      layerEl.appendChild(left);
      layerEl.appendChild(right);
    } else if (v === "halloween") {
      const batCount = isMobile ? 2 : 4;
      for (let i = 0; i < batCount; i++) {
        const bat = document.createElement("span");
        bat.className = "fc-bat";
        appendSvg(bat, SVG_BAT);
        bat.style.top = `${10 + i * 11}%`;
        bat.style.animationDuration = `${13 + i * 4}s`;
        bat.style.animationDelay = `${-i * 4.5}s`;
        layerEl.appendChild(bat);
      }
      const left = document.createElement("div");
      left.className = "fc-corner fc-corner-left";
      appendSvg(left, SVG_PUMPKIN(isMobile ? 56 : 78));
      const right = document.createElement("div");
      right.className = "fc-corner fc-corner-right";
      appendSvg(right, SVG_PUMPKIN(isMobile ? 56 : 78));
      layerEl.appendChild(left);
      layerEl.appendChild(right);
    }

    let msgEl = null;
    if (active.message) {
      msgEl = document.createElement("div");
      msgEl.className = "fc-seasonal-msg";
      msgEl.dataset.tone = active.tone || "uofa";
      msgEl.setAttribute("aria-hidden", "true");
      if (active.tone === "orange") {
        appendSvg(msgEl, SVG_HEART("#ea580c"));
      }
      msgEl.appendChild(document.createTextNode(active.message));
    }

    return { styleEl, layerEl, msgEl, active };
  }

  globalThis.FURCOAT_SEASONAL = {
    getEasterDate,
    getCanadianThanksgiving,
    getActiveThemes,
    createLayer
  };
})();

} catch (e) { console.warn("[Furcoat]", "src/seasonal.js", e); }
}


/* ==================== src/search-index.js ==================== */
if (!globalThis.__FURCOAT_SKIP_MODULES__) {
try {
/*
 * Furcoat — Local Bear Tracks Student Search Index
 * 100% static, zero network calls. Maps common student tasks to the matching
 * real Bear Tracks Fluid Home tile keyword.
 */
(() => {
  globalThis.FURCOAT_SEARCH_INDEX = [
    // Classes & Enrollment -> Manage Classes
    {
      title: "Add or enroll in classes",
      subtitle: "Manage Classes",
      tileMatch: "manage classes",
      keywords: ["add", "enroll", "enrol", "register", "class", "classes", "course", "courses", "search", "cart", "shopping"]
    },
    {
      title: "Drop or swap classes",
      subtitle: "Manage Classes",
      tileMatch: "manage classes",
      keywords: ["drop", "swap", "withdraw", "change", "section", "lab", "seminar", "class", "classes"]
    },
    {
      title: "Waitlist & shopping cart",
      subtitle: "Manage Classes",
      tileMatch: "manage classes",
      keywords: ["waitlist", "wait", "watch", "watchlist", "cart", "shopping", "enroll", "classes"]
    },
    {
      title: "Browse course catalogue",
      subtitle: "Manage Classes",
      tileMatch: "manage classes",
      keywords: ["catalogue", "catalog", "browse", "prereq", "prerequisite", "course", "courses", "search"]
    },

    // Timetable & Exams
    {
      title: "Build a draft timetable",
      subtitle: "My Schedule Builder",
      tileMatch: "builder",
      keywords: ["build", "builder", "draft", "plan", "planner", "timetable", "schedule", "vsb", "visual"]
    },
    {
      title: "Weekly class schedule",
      subtitle: "My Schedule & Exams",
      tileMatch: "schedule & exams",
      keywords: ["schedule", "timetable", "calendar", "classes", "week", "weekly", "room", "location", "time"]
    },
    {
      title: "Final exam schedule & dates",
      subtitle: "My Schedule & Exams",
      tileMatch: "schedule & exams",
      keywords: ["exam", "exams", "final", "finals", "midterm", "date", "dates", "time", "room", "seat", "schedule"]
    },

    // Grades & Records -> Academic Records
    {
      title: "Grades & GPA",
      subtitle: "Academic Records",
      tileMatch: "academic records",
      keywords: ["grade", "grades", "gpa", "marks", "scores", "term", "standing", "academic", "record"]
    },
    {
      title: "Unofficial & official transcripts",
      subtitle: "Academic Records",
      tileMatch: "academic records",
      keywords: ["transcript", "transcripts", "unofficial", "official", "pdf", "record", "records", "academic"]
    },
    {
      title: "Enrolment verification & graduation",
      subtitle: "Academic Records",
      tileMatch: "academic records",
      keywords: ["verification", "letter", "proof", "enrolment", "enrollment", "graduate", "graduation", "convocation", "degree"]
    },

    // Fees & Money -> Financial Account
    {
      title: "Tuition, fees & balance due",
      subtitle: "Financial Account",
      tileMatch: "financial account",
      keywords: ["fee", "fees", "tuition", "balance", "owe", "due", "pay", "payment", "money", "account", "financial", "statement"]
    },
    {
      title: "Payment receipts & history",
      subtitle: "Financial Account",
      tileMatch: "financial account",
      keywords: ["receipt", "receipts", "history", "paid", "payment", "fee", "fees", "tuition", "deposit"]
    },
    {
      title: "T2202 tax forms",
      subtitle: "Financial Account",
      tileMatch: "financial account",
      keywords: ["tax", "taxes", "t2202", "t2202a", "t4a", "cra", "slip", "form", "financial"]
    },
    {
      title: "Scholarships, awards & aid",
      subtitle: "Financial Account",
      tileMatch: "financial account",
      keywords: ["scholarship", "scholarships", "award", "awards", "bursary", "grant", "aid", "loan", "funding", "financial"]
    },

    // Profile, Tasks, Notifications & CE
    {
      title: "Personal info & emergency contacts",
      subtitle: "Profile",
      tileMatch: "profile",
      keywords: ["profile", "name", "preferred", "address", "phone", "email", "contact", "emergency", "sin", "id"]
    },
    {
      title: "Holds & to-do tasks",
      subtitle: "Tasks",
      tileMatch: "tasks",
      keywords: ["task", "tasks", "hold", "holds", "todo", "to-do", "alert", "restriction", "checklist"]
    },
    {
      title: "Email & SMS alerts",
      subtitle: "Notification Preferences",
      tileMatch: "notification",
      keywords: ["notification", "notifications", "alert", "alerts", "sms", "text", "email", "preferences", "settings"]
    },
    {
      title: "Continuing Education courses",
      subtitle: "CERegister",
      tileMatch: "ceregister",
      keywords: ["ce", "ceregister", "continuing", "education", "workshop", "certificate", "register"]
    }
  ];
})();

} catch (e) { console.warn("[Furcoat]", "src/search-index.js", e); }
}


/* ==================== src/onboarding.js ==================== */
if (!globalThis.__FURCOAT_SKIP_MODULES__ && globalThis.__FURCOAT_IS_PEOPLESOFT__) {
try {
/*
 * Furcoat — Home Screen Non-Skippable Onboarding Walkthrough
 * Purely client-side Shadow DOM overlay mounted inside #furcoat-home-host.
 * Zero innerHTML, zero network requests, zero mutations to PeopleSoft forms.
 */
(() => {
  const ONBOARDING_VERSION = "0.1.1.2";

  const BASE_STEPS = [
    {
      id: "welcome",
      kind: "welcome",
      title: "Welcome to Bear Tracks Furcoat",
      body: "Take a quick, guided tour of the redesigned Bear Tracks home screen so you know where everything lives. This only takes a moment."
    },
    {
      id: "sidebar",
      kind: "spotlight",
      desktopOnly: true,
      title: "Your Navigation Sidebar",
      body: "Use the sidebar to jump straight to your schedule, finances, academic records, profile, and any Bear Tracks tasks you need to accomplish."
    },
    {
      id: "search",
      kind: "spotlight",
      title: "Quick Search",
      body: "Search Bear Tracks pages and common student tasks from one place. Use the arrow keys and Enter to open results quickly."
    },
    {
      id: "tasks",
      kind: "spotlight",
      title: "Furcoat Tasks",
      body: "Open tips and optional local personalization tasks—like displaying your name, email, or program on Home. Everything stays on your device."
    },
    {
      id: "apps",
      kind: "spotlight",
      title: "U of A & Google Apps",
      body: "Click the 3×3 app launcher for one-click access to My Schedule, Canvas, eClass, Calendar, Deadlines, Bookstore, Student Services, and Google apps."
    },
    {
      id: "profile",
      kind: "spotlight",
      title: "Profile & Settings",
      body: "Switch themes (System, Light, or Dark), shuffle your avatar, toggle seasonal themes or the opt-in telemetry blocker, replay this walkthrough, restore stock Bear Tracks, or sign out."
    },
    {
      id: "disclaimer",
      kind: "disclaimer",
      title: "Important Disclaimer"
    },
    {
      id: "privacy",
      kind: "privacy",
      title: "Privacy Policy"
    }
  ];

  const PRIVACY_SECTIONS = [
    {
      heading: "1. 100% Client-Side",
      text: "Furcoat runs entirely inside your browser with zero backend servers, zero analytics, zero telemetry, and zero remote scripts or fonts."
    },
    {
      heading: "2. Read-Only Version Check Only",
      text: "The only external request Furcoat makes is a single anonymous, read-only check to astronautcode4568.github.io/furcoat/downloads/version.json (cached for 6 hours) so it can notify you when an update is available. No personal data is ever sent."
    },
    {
      heading: "3. Minimal Permissions",
      text: "Furcoat requests only browser storage permission and access to https://*.beartracks.ualberta.ca/*."
    },
    {
      heading: "4. Authentication & Forms Untouched",
      text: "Furcoat never modifies CCID SSO, MFA, cookies, reCAPTCHA, or hidden PeopleSoft form fields (such as ICAction, ICSID, or ICStateNum)."
    },
    {
      heading: "5. Read-Only DOM Styling",
      text: "Furcoat never wraps, detaches, or alters form controls. All styling is scoped under :root[data-bt-modern=\"on\"]."
    },
    {
      heading: "6. Optional Local Personalization",
      text: "If you choose to opt in through Furcoat Tasks, your visible name, @ualberta.ca email, program, and major are cached strictly inside your browser's local storage. Nothing leaves your device, and you can clear cached profile info at any time from your Profile menu."
    },
    {
      heading: "7. Optional Telemetry Blocker",
      text: "OFF by default. When toggled ON in your Profile menu, Furcoat blocks known third-party analytics hosts while strictly allowlisting *.ualberta.ca, Duo MFA, reCAPTCHA, and version.json so Bear Tracks functionality is unaffected."
    },
    {
      heading: "8. Instant Opt-Out",
      text: "You can turn Furcoat off from the toolbar popup or Profile menu at any time to return immediately to Stock Bear Tracks without losing your session."
    },
    {
      heading: "9. Local Onboarding Record",
      text: "Accepting this walkthrough saves only onboardingCompleted, onboardingVersion, and onboardingAcceptedAt locally in your browser so you are not prompted again."
    },
    {
      heading: "10. Unofficial Student Project",
      text: "Furcoat is an unofficial, open-source student project and is not affiliated with, endorsed by, or maintained by the University of Alberta."
    }
  ];

  // Persist wizard progress in memory across shell re-renders (e.g. theme/resize)
  let currentStep = 0;
  let disclaimerAccepted = false;
  let privacyScrolledToEnd = false;
  let activeCleanup = null;

  function buildStyles() {
    return `
      .fc-ob-root {
        position: fixed;
        inset: 0;
        z-index: 2147483200;
        font-family: "Roboto", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: var(--on-surface);
        pointer-events: auto;
      }

      .fc-ob-blocker {
        position: fixed;
        inset: 0;
        background: transparent;
        pointer-events: auto;
      }

      .fc-ob-dim {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.72);
        pointer-events: auto;
      }

      .fc-ob-spotlight {
        position: fixed;
        border-radius: 16px;
        border: 2px solid var(--primary);
        box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.72), 0 0 0 4px rgba(111, 219, 160, 0.22);
        background: transparent;
        pointer-events: none;
        transition: top 180ms ease, left 180ms ease, width 180ms ease, height 180ms ease;
        z-index: 1;
      }

      .fc-ob-card {
        position: fixed;
        width: min(360px, calc(100vw - 24px));
        background: var(--surface-card);
        color: var(--on-surface);
        border: 1px solid var(--outline);
        border-radius: 24px;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.42);
        padding: 20px 22px;
        z-index: 2;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .fc-ob-card.fc-ob-modal {
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: min(520px, calc(100vw - 28px));
        max-height: calc(100dvh - 32px);
        overflow-y: auto;
        padding: 24px;
      }

      .fc-ob-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .fc-ob-step-badge {
        display: inline-flex;
        align-items: center;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: var(--primary);
        background: var(--surface-high);
        border: 1px solid var(--outline);
        border-radius: 9999px;
        padding: 3px 10px;
      }

      .fc-ob-dots {
        display: flex;
        align-items: center;
        gap: 5px;
      }

      .fc-ob-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--outline);
        transition: width 150ms ease, background-color 150ms ease;
      }

      .fc-ob-dot.active {
        width: 16px;
        border-radius: 9999px;
        background: var(--primary);
      }

      .fc-ob-dot.done {
        background: var(--primary);
        opacity: 0.55;
      }

      .fc-ob-title {
        margin: 0;
        font-size: 19px;
        font-weight: 600;
        line-height: 1.3;
        color: var(--on-surface);
      }

      .fc-ob-body {
        margin: 0;
        font-size: 14px;
        line-height: 1.55;
        color: var(--on-surface-variant);
      }

      .fc-ob-callout {
        background: var(--surface-low);
        border: 1px solid var(--outline);
        border-radius: 14px;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 13.5px;
        line-height: 1.55;
        color: var(--on-surface-variant);
      }

      .fc-ob-callout p {
        margin: 0;
      }

      .fc-ob-callout strong {
        color: var(--on-surface);
      }

      .fc-ob-check-row {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--outline);
        background: var(--surface-low);
        cursor: pointer;
        font-size: 13px;
        line-height: 1.45;
        color: var(--on-surface);
      }

      .fc-ob-check-row input[type="checkbox"] {
        margin-top: 2px;
        width: 18px;
        height: 18px;
        accent-color: var(--primary);
        flex-shrink: 0;
        cursor: pointer;
      }

      .fc-ob-policy-box {
        max-height: min(300px, 44dvh);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        border: 1px solid var(--outline);
        border-radius: 14px;
        background: var(--surface-low);
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .fc-ob-policy-sec h3 {
        margin: 0 0 3px;
        font-size: 13.5px;
        font-weight: 600;
        color: var(--on-surface);
      }

      .fc-ob-policy-sec p {
        margin: 0;
        font-size: 13px;
        line-height: 1.5;
        color: var(--on-surface-variant);
      }

      .fc-ob-policy-hint {
        font-size: 12px;
        font-weight: 500;
        color: var(--on-surface-variant);
        margin: 0;
      }

      .fc-ob-policy-hint.unlocked {
        color: var(--primary);
      }

      .fc-ob-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-top: 4px;
      }

      .fc-ob-btn {
        appearance: none;
        border: none;
        border-radius: 9999px;
        padding: 9px 18px;
        min-height: 38px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: opacity 140ms ease, background-color 140ms ease, transform 100ms ease;
      }

      .fc-ob-btn:active:not(:disabled) {
        transform: scale(0.97);
      }

      .fc-ob-btn:disabled {
        opacity: 0.42;
        cursor: not-allowed;
      }

      .fc-ob-btn-back {
        background: transparent;
        color: var(--on-surface);
        border: 1px solid var(--outline);
      }

      .fc-ob-btn-back:hover:not(:disabled) {
        background: var(--surface-high);
      }

      .fc-ob-btn-next {
        background: var(--primary);
        color: #00210e;
      }

      :host(:not([data-theme="dark"])) .fc-ob-btn-next {
        color: #ffffff;
      }

      .fc-ob-btn-next:hover:not(:disabled) {
        filter: brightness(1.06);
      }

      @media (prefers-reduced-motion: reduce) {
        .fc-ob-spotlight,
        .fc-ob-dot,
        .fc-ob-btn {
          transition: none;
        }
      }
    `;
  }

  function isMobileLayout(shell) {
    const host = shell?.getRootNode?.()?.host;
    if (host?.dataset?.device === "mobile") return true;
    return window.innerWidth <= 680;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    const st = window.getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden" && st.opacity !== "0";
  }

  function getSteps(shell) {
    const mobile = isMobileLayout(shell);
    return mobile ? BASE_STEPS.filter((s) => !s.desktopOnly) : BASE_STEPS;
  }

  function resolveTarget(stepId, targets, shell) {
    const mobile = isMobileLayout(shell);
    if (stepId === "sidebar") return targets.sidebar;
    if (stepId === "search") {
      return mobile && isElementVisible(targets.mobileSearch)
        ? targets.mobileSearch
        : targets.search;
    }
    if (stepId === "tasks") return targets.tasks;
    if (stepId === "apps") return targets.apps;
    if (stepId === "profile") return targets.profile;
    return null;
  }

  function positionSpotlightAndCard(spotlight, card, target) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 8;

    if (!isElementVisible(target)) {
      spotlight.style.display = "none";
      card.style.top = "50%";
      card.style.left = "50%";
      card.style.transform = "translate(-50%, -50%)";
      return;
    }

    const r = target.getBoundingClientRect();
    const sLeft = Math.max(4, r.left - pad);
    const sTop = Math.max(4, r.top - pad);
    const sRight = Math.min(vw - 4, r.right + pad);
    const sBottom = Math.min(vh - 4, r.bottom + pad);
    const sWidth = Math.max(24, sRight - sLeft);
    const sHeight = Math.max(24, sBottom - sTop);

    spotlight.style.display = "block";
    spotlight.style.left = `${sLeft}px`;
    spotlight.style.top = `${sTop}px`;
    spotlight.style.width = `${sWidth}px`;
    spotlight.style.height = `${sHeight}px`;

    // Measure card after removing centering transform
    card.style.transform = "none";
    const cRect = card.getBoundingClientRect();
    const cW = cRect.width || 340;
    const cH = cRect.height || 200;
    const gap = 14;
    const margin = 12;

    let left = sLeft;
    let top = sBottom + gap;

    const spaceBelow = vh - sBottom - margin;
    const spaceAbove = sTop - margin;
    const spaceRight = vw - sRight - margin;
    const spaceLeft = sLeft - margin;

    if (spaceRight >= cW + gap && sHeight > 140) {
      // Tall element on the left (e.g., desktop sidebar rail) -> place card to its right
      left = sRight + gap;
      top = Math.min(Math.max(margin, sTop + 16), vh - cH - margin);
    } else if (spaceBelow >= cH + gap) {
      // Place below target
      top = sBottom + gap;
      left = Math.min(Math.max(margin, r.left + r.width / 2 - cW / 2), vw - cW - margin);
    } else if (spaceAbove >= cH + gap) {
      // Place above target
      top = sTop - cH - gap;
      left = Math.min(Math.max(margin, r.left + r.width / 2 - cW / 2), vw - cW - margin);
    } else if (spaceLeft >= cW + gap) {
      left = sLeft - cW - gap;
      top = Math.min(Math.max(margin, sTop + 16), vh - cH - margin);
    } else {
      // Fallback: anchor neatly at bottom center so it's always reachable
      left = Math.max(margin, (vw - cW) / 2);
      top = Math.max(margin, vh - cH - margin);
    }

    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
  }

  function resetState() {
    currentStep = 0;
    disclaimerAccepted = false;
    privacyScrolledToEnd = false;
  }

  function teardown() {
    if (typeof activeCleanup === "function") {
      try { activeCleanup(); } catch {}
      activeCleanup = null;
    }
  }

  function mount(ctx) {
    teardown();
    const { shadow, shell, api, targets, onComplete } = ctx || {};
    if (!shadow || !shell || !targets) return;

    const styleEl = document.createElement("style");
    styleEl.textContent = buildStyles();
    shadow.appendChild(styleEl);

    const rootEl = document.createElement("div");
    rootEl.className = "fc-ob-root";
    rootEl.setAttribute("data-fc-onboarding", "true");

    const blocker = document.createElement("div");
    blocker.className = "fc-ob-blocker";
    // Absorb clicks/pointer events on the darkened area (non-skippable)
    blocker.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    rootEl.appendChild(blocker);

    const dimEl = document.createElement("div");
    dimEl.className = "fc-ob-dim";
    rootEl.appendChild(dimEl);

    const spotlight = document.createElement("div");
    spotlight.className = "fc-ob-spotlight";
    rootEl.appendChild(spotlight);

    const card = document.createElement("div");
    card.className = "fc-ob-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    rootEl.appendChild(card);

    let rafId = 0;
    let currentTarget = null;

    function schedulePosition() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const steps = getSteps(shell);
        const step = steps[currentStep];
        if (!step || step.kind !== "spotlight") return;
        currentTarget = resolveTarget(step.id, targets, shell);
        positionSpotlightAndCard(spotlight, card, currentTarget);
      });
    }

    function buildMeta(idx, steps) {
      const meta = document.createElement("div");
      meta.className = "fc-ob-meta";

      // Number only the post-welcome walkthrough steps so Welcome isn't "Step 1"
      const numberedSteps = steps.filter((s) => s.kind !== "welcome");
      const numberedIdx = numberedSteps.findIndex((s) => s.id === steps[idx].id);

      const badge = document.createElement("span");
      badge.className = "fc-ob-step-badge";
      badge.textContent = `Step ${numberedIdx + 1} of ${numberedSteps.length}`;
      meta.appendChild(badge);

      const dots = document.createElement("div");
      dots.className = "fc-ob-dots";
      dots.setAttribute("aria-hidden", "true");
      numberedSteps.forEach((_, i) => {
        const d = document.createElement("span");
        d.className = "fc-ob-dot";
        if (i === numberedIdx) d.classList.add("active");
        else if (i < numberedIdx) d.classList.add("done");
        dots.appendChild(d);
      });
      meta.appendChild(dots);
      return meta;
    }

    function finishOnboarding() {
      const payload = {
        onboardingCompleted: true,
        onboardingVersion: ONBOARDING_VERSION,
        onboardingAcceptedAt: new Date().toISOString()
      };
      teardown();
      rootEl.remove();
      styleEl.remove();
      resetState();
      if (api?.storage?.local) {
        api.storage.local.set(payload).catch(() => {});
      }
      if (typeof onComplete === "function") onComplete(payload);
    }

    function renderStep() {
      const steps = getSteps(shell);
      if (currentStep >= steps.length) currentStep = steps.length - 1;
      const step = steps[currentStep];
      card.textContent = "";
      card.classList.toggle("fc-ob-modal", step.kind !== "spotlight");

      const titleId = `fc-ob-title-${step.id}`;
      const bodyId = `fc-ob-body-${step.id}`;
      card.setAttribute("aria-labelledby", titleId);
      card.setAttribute("aria-describedby", bodyId);

      if (step.kind !== "welcome") {
        card.appendChild(buildMeta(currentStep, steps));
      }

      const title = document.createElement("h2");
      title.id = titleId;
      title.className = "fc-ob-title";
      title.textContent = step.title;
      card.appendChild(title);

      let nextBtn = null;

      if (step.kind === "welcome") {
        spotlight.style.display = "none";
        dimEl.style.display = "block";
        card.style.left = "";
        card.style.top = "";
        card.style.transform = "";

        const body = document.createElement("p");
        body.id = bodyId;
        body.className = "fc-ob-body";
        body.textContent = step.body;
        card.appendChild(body);
      } else if (step.kind === "spotlight") {
        dimEl.style.display = "none";
        const body = document.createElement("p");
        body.id = bodyId;
        body.className = "fc-ob-body";
        body.textContent = step.body;
        card.appendChild(body);
      } else if (step.kind === "disclaimer") {
        spotlight.style.display = "none";
        dimEl.style.display = "block";
        card.style.left = "";
        card.style.top = "";
        card.style.transform = "";

        const callout = document.createElement("div");
        callout.id = bodyId;
        callout.className = "fc-ob-callout";

        const p1 = document.createElement("p");
        const s1 = document.createElement("strong");
        s1.textContent = "Unofficial & optional: ";
        p1.appendChild(s1);
        p1.appendChild(
          document.createTextNode(
            "Furcoat is a quality-of-life improvement for U of A Bear Tracks. It is not affiliated with, endorsed by, or maintained by the University of Alberta."
          )
        );
        callout.appendChild(p1);

        const p2 = document.createElement("p");
        const s2 = document.createElement("strong");
        s2.textContent = "Ongoing project: ";
        p2.appendChild(s2);
        p2.appendChild(
          document.createTextNode(
            "Furcoat should not be counted on as a reliable alternative or guaranteed enhancement to official Bear Tracks. Features or layouts may change or break when Bear Tracks updates."
          )
        );
        callout.appendChild(p2);

        const p3 = document.createElement("p");
        const s3 = document.createElement("strong");
        s3.textContent = "No liability: ";
        p3.appendChild(s3);
        p3.appendChild(
          document.createTextNode(
            "The developers are not responsible for any missed tasks, deadlines, enrollment issues, or errors—including when viewing or setting up your schedule. Always verify important information directly in official Bear Tracks."
          )
        );
        callout.appendChild(p3);
        card.appendChild(callout);

        const checkLabel = document.createElement("label");
        checkLabel.className = "fc-ob-check-row";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = disclaimerAccepted;
        const checkText = document.createElement("span");
        checkText.textContent =
          "I understand that Furcoat is optional and unofficial, and that I should verify important tasks, schedules, and deadlines directly in official Bear Tracks.";
        checkLabel.appendChild(checkbox);
        checkLabel.appendChild(checkText);
        card.appendChild(checkLabel);

        checkbox.addEventListener("change", () => {
          disclaimerAccepted = checkbox.checked;
          if (nextBtn) nextBtn.disabled = !disclaimerAccepted;
        });
      } else if (step.kind === "privacy") {
        spotlight.style.display = "none";
        dimEl.style.display = "block";
        card.style.left = "";
        card.style.top = "";
        card.style.transform = "";

        const intro = document.createElement("p");
        intro.id = bodyId;
        intro.className = "fc-ob-body";
        intro.textContent =
          "Please read through our Privacy Policy below and scroll to the end to accept.";
        card.appendChild(intro);

        const box = document.createElement("div");
        box.className = "fc-ob-policy-box";
        box.tabIndex = 0;

        PRIVACY_SECTIONS.forEach((sec) => {
          const wrap = document.createElement("div");
          wrap.className = "fc-ob-policy-sec";
          const h = document.createElement("h3");
          h.textContent = sec.heading;
          const p = document.createElement("p");
          p.textContent = sec.text;
          wrap.appendChild(h);
          wrap.appendChild(p);
          box.appendChild(wrap);
        });
        card.appendChild(box);

        const hint = document.createElement("p");
        hint.className = "fc-ob-policy-hint";
        card.appendChild(hint);

        const updateScrollState = () => {
          if (!privacyScrolledToEnd) {
            const atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 6;
            if (atEnd) privacyScrolledToEnd = true;
          }
          if (privacyScrolledToEnd) {
            hint.textContent = "You've reached the end — click Accept & Finish to continue.";
            hint.classList.add("unlocked");
          } else {
            hint.textContent = "Scroll to the bottom of the Privacy Policy to unlock Accept & Finish.";
            hint.classList.remove("unlocked");
          }
          if (nextBtn) nextBtn.disabled = !privacyScrolledToEnd;
        };

        box.addEventListener("scroll", updateScrollState, { passive: true });
        requestAnimationFrame(updateScrollState);
      }

      const actions = document.createElement("div");
      actions.className = "fc-ob-actions";

      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "fc-ob-btn fc-ob-btn-back";
      backBtn.textContent = "Back";
      backBtn.disabled = currentStep === 0;
      backBtn.addEventListener("click", () => {
        if (currentStep > 0) {
          currentStep--;
          renderStep();
        }
      });

      nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "fc-ob-btn fc-ob-btn-next";
      if (step.kind === "welcome") {
        nextBtn.textContent = "Get started";
      } else if (step.kind === "privacy") {
        nextBtn.textContent = "Accept & Finish";
        nextBtn.disabled = !privacyScrolledToEnd;
      } else {
        nextBtn.textContent = "Next";
        if (step.kind === "disclaimer") nextBtn.disabled = !disclaimerAccepted;
      }
      nextBtn.addEventListener("click", () => {
        if (step.kind === "disclaimer" && !disclaimerAccepted) return;
        if (step.kind === "privacy") {
          if (!privacyScrolledToEnd) return;
          finishOnboarding();
          return;
        }
        const liveSteps = getSteps(shell);
        if (currentStep < liveSteps.length - 1) {
          currentStep++;
          renderStep();
        }
      });

      if (step.kind === "welcome") {
        actions.style.justifyContent = "flex-end";
      } else {
        actions.appendChild(backBtn);
      }
      actions.appendChild(nextBtn);
      card.appendChild(actions);

      if (step.kind === "spotlight") {
        const target = resolveTarget(step.id, targets, shell);
        if (target && typeof target.scrollIntoView === "function") {
          try {
            target.scrollIntoView({ block: "nearest", inline: "nearest" });
          } catch {}
        }
        schedulePosition();
      }
    }

    // Non-skippable keyboard handling: block Escape, trap Tab inside dialog
    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.key === "Tab") {
        const focusable = Array.from(
          card.querySelectorAll(
            'button:not(:disabled), input:not(:disabled), [tabindex="0"]'
          )
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = shadow.activeElement || document.activeElement;
        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("resize", schedulePosition, { passive: true });
    window.addEventListener("orientationchange", schedulePosition, { passive: true });
    shell.addEventListener("scroll", schedulePosition, { passive: true });
    window.addEventListener("keydown", onKeyDown, true);

    activeCleanup = () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", schedulePosition);
      window.removeEventListener("orientationchange", schedulePosition);
      shell.removeEventListener("scroll", schedulePosition);
      window.removeEventListener("keydown", onKeyDown, true);
    };

    shadow.appendChild(rootEl);
    renderStep();
  }

  globalThis.FURCOAT_ONBOARDING = {
    version: ONBOARDING_VERSION,
    mount,
    unmount: teardown,
    reset: resetState
  };
})();

} catch (e) { console.warn("[Furcoat]", "src/onboarding.js", e); }
}


/* ==================== src/home.js ==================== */
if (!globalThis.__FURCOAT_SKIP_MODULES__ && globalThis.__FURCOAT_IS_PEOPLESOFT__) {
try {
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
    globalThis.FURCOAT_ONBOARDING?.unmount?.();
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
    seasonalThemes: true,
    onboardingCompleted: false,
    onboardingVersion: ""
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
          seasonalThemes: res.seasonalThemes !== false,
          onboardingCompleted: res.onboardingCompleted === true,
          onboardingVersion: (res.onboardingVersion || "").trim()
        };
        if (document.getElementById(HOST_ID)) scheduleRender();
      })
      .catch(() => {});

    api.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      const keys = ["profileName", "profileEmail", "profileProgram", "profilePlan", "profileSyncConsent", "programSyncConsent", "theme", "avatarId", "seasonalThemes", "onboardingCompleted", "onboardingVersion"];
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

    addMenuItem(ICON_PATHS.help, "Replay walkthrough", () => {
      cachedProfile.onboardingCompleted = false;
      globalThis.FURCOAT_ONBOARDING?.reset?.();
      api?.storage?.local?.set({ onboardingCompleted: false }).catch(() => {});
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

    shadow.appendChild(shell);
    if (seasonalLayerEl) shadow.appendChild(seasonalLayerEl);
    if (seasonalMsgEl) shadow.appendChild(seasonalMsgEl);

    // Non-skippable home-screen onboarding walkthrough (only shown until accepted).
    // Profile personalization stays hidden from auto-popup and remains accessible in Furcoat Tasks (?).
    if (storageLoaded && cachedProfile.onboardingCompleted !== true) {
      globalThis.FURCOAT_ONBOARDING?.mount?.({
        shadow,
        shell,
        api,
        targets: {
          sidebar: rail,
          mobileHome: mobHome,
          search: searchAnchor,
          mobileSearch: mobSearchBtn,
          tasks: helpBtn,
          apps: appsBtn,
          profile: acctBtn
        },
        onComplete: () => {
          cachedProfile.onboardingCompleted = true;
          cachedProfile.onboardingVersion = "0.1.1.2";
          scheduleRender();
        }
      });
    }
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

} catch (e) { console.warn("[Furcoat]", "src/home.js", e); }
}


/* ==================== src/header.js ==================== */
if (!globalThis.__FURCOAT_SKIP_MODULES__ && globalThis.__FURCOAT_IS_PEOPLESOFT__) {
try {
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

} catch (e) { console.warn("[Furcoat]", "src/header.js", e); }
}


/* ==================== src/schedule.js ==================== */
if (!globalThis.__FURCOAT_SKIP_MODULES__ && globalThis.__FURCOAT_IS_PEOPLESOFT__) {
try {
/*
 * Furcoat — Modern Google Calendar-Style Weekly Schedule & RFC 5545 .ics Exporter
 * 100% client-side, read-only DOM parser rendered inside an isolated Shadow DOM.
 * Zero network requests, zero mutation of PeopleSoft forms or postbacks.
 * Toggling Furcoat off immediately restores the native Bear Tracks schedule.
 */
(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const HOST_ID = "furcoat-schedule-host";
  let lastSavedScheduleUrl = "";
  let lastScheduleSignature = "";

  // Accessible M3 course color palette (light & dark variants with left accent bar)
  const COURSE_COLORS = [
    { lightBg: "#fde8e8", lightFg: "#5c1414", darkBg: "#3d2224", darkFg: "#ffdada", accent: "#f28b82" },
    { lightBg: "#e3f0ff", lightFg: "#0d305c", darkBg: "#1e2f42", darkFg: "#d2e3fc", accent: "#8ab4f8" },
    { lightBg: "#dff5e4", lightFg: "#0c3d1e", darkBg: "#1d3526", darkFg: "#c4eed0", accent: "#81c995" },
    { lightBg: "#fef3c7", lightFg: "#4d3500", darkBg: "#3a321a", darkFg: "#fde68a", accent: "#fdd663" },
    { lightBg: "#efe5ff", lightFg: "#31105e", darkBg: "#2e2440", darkFg: "#eaddff", accent: "#c58af9" },
    { lightBg: "#dff6f5", lightFg: "#073b3a", darkBg: "#1a3536", darkFg: "#c2f0eb", accent: "#78d9ec" },
    { lightBg: "#ffe8d6", lightFg: "#522505", darkBg: "#3d2a1c", darkFg: "#ffdcc2", accent: "#fcad70" }
  ];

  const DAY_MAP = {
    M: { idx: 0, short: "Mon", full: "Monday", ics: "MO" },
    T: { idx: 1, short: "Tue", full: "Tuesday", ics: "TU" },
    W: { idx: 2, short: "Wed", full: "Wednesday", ics: "WE" },
    R: { idx: 3, short: "Thu", full: "Thursday", ics: "TH" },
    TH: { idx: 3, short: "Thu", full: "Thursday", ics: "TH" },
    F: { idx: 4, short: "Fri", full: "Friday", ics: "FR" },
    S: { idx: 5, short: "Sat", full: "Saturday", ics: "SA" },
    U: { idx: 6, short: "Sun", full: "Sunday", ics: "SU" }
  };

  const MONTHS = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
  };

  function parseTimeToMins(str) {
    const m = (str || "").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) return null;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const mer = m[3].toUpperCase();
    if (mer === "PM" && h !== 12) h += 12;
    if (mer === "AM" && h === 12) h = 0;
    return h * 60 + min;
  }

  function formatMins(mins) {
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    const mer = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return m === 0 ? `${h12} ${mer}` : `${h12}:${String(m).padStart(2, "0")} ${mer}`;
  }

  function parseDays(str) {
    const cleaned = (str || "").trim().toUpperCase();
    if (!cleaned) return [];
    const tokens = cleaned.split(/\s+/);
    const out = [];
    for (const tok of tokens) {
      if (DAY_MAP[tok]) {
        out.push(DAY_MAP[tok]);
      } else {
        // Handle compact forms like "MWF" or "TuTh"
        const parts = tok.match(/TH|TU|MO|WE|FR|SA|SU|[MTWRFSU]/g) || [];
        for (const p of parts) {
          const key = p === "MO" ? "M" : p === "TU" ? "T" : p === "WE" ? "W" : p === "FR" ? "F" : p === "SA" ? "S" : p === "SU" ? "U" : p;
          if (DAY_MAP[key]) out.push(DAY_MAP[key]);
        }
      }
    }
    return out;
  }

  function parseDateStr(str) {
    // Handles "4-Jan-2027", "04-Jan-2027", "2027-01-04", "01/04/2027"
    const s = (str || "").trim();
    let m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
    if (m) {
      const mon = MONTHS[m[2].toLowerCase()];
      if (mon !== undefined) return new Date(parseInt(m[3], 10), mon, parseInt(m[1], 10));
    }
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return new Date(parseInt(m[3], 10), parseInt(m[1], 10) - 1, parseInt(m[2], 10));
    return null;
  }

  function isWeeklyGridTable(t) {
    if (!t || t.querySelector("table")) return false;
    const txt = t.innerText || "";
    const hasDays =
      (txt.includes("Monday") && txt.includes("Tuesday")) ||
      (/\bMon\b/.test(txt) && /\bTue\b/.test(txt) && /\bWed\b/.test(txt));
    const hasTime = /\b\d{1,2}:\d{2}\s*(?:AM|PM)\b/i.test(txt);
    return hasDays && hasTime;
  }

  function isDetailCourseTable(t, gridTable) {
    if (!t || t === gridTable || t.querySelector("table")) return false;
    const txt = t.innerText || "";
    const hasSectionOrClass = txt.includes("Section") || txt.includes("Class");
    const hasDaysOrTime = txt.includes("Days") || txt.includes("Time");
    const hasLocOrInst =
      txt.includes("Location") || txt.includes("Room") || txt.includes("Instructor");
    return hasSectionOrClass && hasDaysOrTime && hasLocOrInst;
  }

  let activeDoc = document;
  const boundIframes = new WeakSet();

  function hasScheduleGridInDoc(doc) {
    if (!doc?.body) return false;
    if (doc.getElementById("zssclasssched")) return true;
    const tables = Array.from(doc.querySelectorAll("table"));
    return tables.some(isWeeklyGridTable);
  }

  function getTargetDoc() {
    if (hasScheduleGridInDoc(document)) return document;
    // In Safari Userscript (@noframes) or top-frame fallback, inspect same-origin
    // Bear Tracks Activity Guide iframe (iframe#main_target_win0) directly.
    if (window === window.top && (globalThis.__FURCOAT_USERSCRIPT__ || !document.getElementById("furcoat-home-host"))) {
      const candidates = [];
      const mainFrame = document.getElementById("main_target_win0");
      if (mainFrame) candidates.push(mainFrame);
      document.querySelectorAll("iframe").forEach((fr) => {
        if (fr !== mainFrame) candidates.push(fr);
      });
      for (const fr of candidates) {
        try {
          const fdoc = fr.contentDocument;
          if (!fdoc || !fdoc.body) continue;
          // If MV3 already mounted #furcoat-schedule-host inside the iframe, don't duplicate from top
          if (!globalThis.__FURCOAT_USERSCRIPT__ && fdoc.getElementById(HOST_ID)) return null;
          if (hasScheduleGridInDoc(fdoc)) return fdoc;
        } catch {
          // Ignore cross-origin iframes (e.g. reCAPTCHA)
        }
      }
    }
    return null;
  }

  function ensureIframeHideStyle(doc) {
    if (!doc || doc === document) return;
    if (doc.getElementById("furcoat-iframe-sched-hide")) return;
    const target = doc.head || doc.body;
    if (!target) return;
    const st = doc.createElement("style");
    st.id = "furcoat-iframe-sched-hide";
    st.textContent = `[data-bt-schedule-hidden="true"] { display: none !important; }`;
    target.appendChild(st);
  }

  function isSchedulePage() {
    if (root.dataset.btModern !== "on") return false;
    if (/register\.beartracks\.ualberta\.ca/i.test(location.hostname || "")) return false;
    if (document.getElementById("furcoat-home-host")) return false;
    const doc = getTargetDoc();
    if (!doc) return false;
    activeDoc = doc;
    return true;
  }

  function findScheduleElements(doc = activeDoc || document) {
    const allTables = Array.from(doc.querySelectorAll("table"));
    const gridTable =
      doc.getElementById("zssclasssched") ||
      allTables.find(isWeeklyGridTable);

    // Match leaf course detail tables across both Manage Classes & My Schedule pages
    const detailTables = allTables.filter((t) => isDetailCourseTable(t, gridTable));

    const icsLink = Array.from(doc.querySelectorAll("a")).find((a) =>
      (a.textContent || "").toLowerCase().includes("download your class schedule")
    );
    const icsBox = icsLink?.closest("div, fieldset") || icsLink?.parentElement;

    return { gridTable, detailTables, icsBox };
  }

  function getScheduleSignature(doc = activeDoc || document) {
    const { gridTable, detailTables } = findScheduleElements(doc);
    if (!gridTable) return "";
    const gridLen = (gridTable.innerText || "").length;
    const classCellCount = gridTable.querySelectorAll("td.ZSSCLSSCHEDSTDCLS, td.zssclsschedstdcls").length;
    const detLen = detailTables.reduce((acc, t) => acc + (t.innerText || "").length, 0);
    const path = doc.location?.pathname || location.pathname;
    return `${path}|${gridLen}|${classCellCount}|${detailTables.length}|${detLen}`;
  }

  function cacheScheduleUrlIfValid() {
    const href = location.href || "";
    if (
      !href ||
      href === lastSavedScheduleUrl ||
      !/^https:\/\/[^/]*beartracks\.ualberta\.ca\//i.test(href) ||
      /register\.beartracks\.ualberta\.ca/i.test(href)
    ) {
      return;
    }
    lastSavedScheduleUrl = href;
    api?.storage?.local?.set({ scheduleCalendarUrl: href }).catch(() => {});
  }

  function parseCoursesFromDOM() {
    const { gridTable, detailTables } = findScheduleElements();
    if (!gridTable) return null;

    // Extract clean term label from #zssclasssched top-left cell (never script text)
    const rawTerm = (gridTable.querySelector("tr:first-child th, tr:first-child td")?.innerText || "")
      .trim()
      .replace(/\s+/g, " ");
    const termLabel = rawTerm && rawTerm.length <= 40 ? rawTerm : "Class Schedule";

    const courses = [];
    const colorByCode = new Map();
    let colorIdx = 0;

    for (const tbl of detailTables) {
      const rows = Array.from(tbl.querySelectorAll("tr"));
      if (rows.length < 2) continue;

      let courseCode = "";
      let courseTitle = "";
      let status = "Enrolled";

      const titleRegex = /([A-Z]{2,6}\s+\d{3}[A-Z]?)\s*[—–-]+\s*(.+?)(?:\s+(Enrolled|Waitlisted|Dropped))?$/i;

      // Check first row inside table, then walk back through up to 4 preceding siblings / parent siblings
      const candidates = [(rows[0].innerText || "").trim().replace(/\s+/g, " ")];
      let prev = tbl.previousElementSibling;
      for (let step = 0; step < 4 && prev; step++, prev = prev.previousElementSibling) {
        candidates.push((prev.innerText || "").trim().replace(/\s+/g, " "));
      }
      if (tbl.parentElement?.previousElementSibling) {
        candidates.push((tbl.parentElement.previousElementSibling.innerText || "").trim().replace(/\s+/g, " "));
      }

      for (const cand of candidates) {
        const m = cand.match(titleRegex);
        if (m) {
          courseCode = m[1].trim();
          courseTitle = m[2].trim();
          if (m[3]) status = m[3].trim();
          break;
        }
      }

      const colHeaderIdx = rows.findIndex((r) => {
        const t = r.innerText || "";
        const hasSec = t.includes("Section") || t.includes("Class");
        const hasDayTime = t.includes("Days") || t.includes("Time");
        return hasSec && hasDayTime;
      });
      if (colHeaderIdx === -1) continue;

      // Fallback: match course code from #zssclasssched cells using the classNbr in this table
      if (!courseCode && gridTable) {
        const firstClassNbr = (rows[colHeaderIdx + 1]?.querySelector("td")?.innerText || "").trim();
        if (firstClassNbr) {
          const gridCells = Array.from(gridTable.querySelectorAll("td"));
          const matchCell = gridCells.find((c) => (c.innerText || "").includes(firstClassNbr));
          const cm = (matchCell?.innerText || "").match(/\b([A-Z]{2,6}\s+\d{3}[A-Z]?)\b/);
          if (cm) courseCode = cm[1].trim();
        }
      }

      const colHeaders = Array.from(rows[colHeaderIdx].querySelectorAll("th, td")).map((c) =>
        (c.innerText || "").trim().toLowerCase()
      );
      const idxClass = colHeaders.findIndex((h) => h.includes("class"));
      const idxSec = colHeaders.findIndex((h) => h.includes("section"));
      const idxDays = colHeaders.findIndex((h) => h.includes("day"));
      const idxTime = colHeaders.findIndex((h) => h.includes("time"));
      const idxLoc = colHeaders.findIndex((h) => h.includes("loc") || h.includes("room"));
      const idxInst = colHeaders.findIndex((h) => h.includes("inst"));
      const idxStart = colHeaders.findIndex((h) => h.includes("start"));
      const idxEnd = colHeaders.findIndex((h) => h.includes("end"));
      const idxDates = colHeaders.findIndex((h) => h.includes("date") && !h.includes("start") && !h.includes("end"));

      const components = [];
      for (let i = colHeaderIdx + 1; i < rows.length; i++) {
        const cells = Array.from(rows[i].querySelectorAll("td"));
        if (cells.length < 3) continue;
        const get = (idx) => (idx >= 0 && cells[idx] ? (cells[idx].innerText || "").trim().replace(/\s+/g, " ") : "");
        const rawTimeCell = get(idxTime);
        const rawDaysCell = get(idxDays);
        const timeMatch = (rawTimeCell || rawDaysCell).match(
          /(\d{1,2}:\d{2}\s*[AP]M)\s*[-–—]\s*(\d{1,2}:\d{2}\s*[AP]M)/i
        );
        const timeStr = timeMatch ? `${timeMatch[1]} - ${timeMatch[2]}` : rawTimeCell;
        const startMins = timeMatch ? parseTimeToMins(timeMatch[1]) : null;
        const endMins = timeMatch ? parseTimeToMins(timeMatch[2]) : null;
        // Strip embedded time range when Bear Tracks combines "Days & Times" into one column
        const daysOnlyRaw = rawDaysCell
          .replace(/\d{1,2}:\d{2}\s*[AP]M\s*[-–—]\s*\d{1,2}:\d{2}\s*[AP]M/gi, "")
          .trim();
        const days = parseDays(daysOnlyRaw);

        let startDateRaw = get(idxStart);
        let endDateRaw = get(idxEnd);
        if (!startDateRaw && !endDateRaw && idxDates >= 0) {
          const dm = get(idxDates).match(/(\S+)\s*[-–—]\s*(\S+)/);
          if (dm) {
            startDateRaw = dm[1];
            endDateRaw = dm[2];
          }
        }

        components.push({
          classNbr: get(idxClass),
          section: get(idxSec),
          daysRaw: daysOnlyRaw,
          days,
          timeRaw: timeStr,
          startMins,
          endMins,
          location: get(idxLoc),
          instructor: get(idxInst),
          startDateRaw,
          endDateRaw,
          startDate: parseDateStr(startDateRaw),
          endDate: parseDateStr(endDateRaw)
        });
      }

      if (!components.length) continue;
      if (!courseCode) courseCode = `Course ${courses.length + 1}`;
      if (!colorByCode.has(courseCode)) {
        colorByCode.set(courseCode, COURSE_COLORS[colorIdx % COURSE_COLORS.length]);
        colorIdx++;
      }

      courses.push({
        code: courseCode,
        title: courseTitle || courseCode,
        status,
        color: colorByCode.get(courseCode),
        components
      });
    }

    // Direct #zssclasssched fallback parser: when PeopleSoft renders the weekly grid
    // (Manage Classes or My Schedule & Exams) without matching detail tables yet,
    // parse td.ZSSCLSSCHEDSTDCLS cells directly so the modern calendar & .ics ALWAYS render.
    if (!courses.length && gridTable) {
      const GRID_DAY_MAP = {
        2: DAY_MAP.M,
        3: DAY_MAP.T,
        4: DAY_MAP.W,
        5: DAY_MAP.R,
        6: DAY_MAP.F,
        7: DAY_MAP.S,
        8: DAY_MAP.U
      };
      const cells = Array.from(gridTable.querySelectorAll("td.ZSSCLSSCHEDSTDCLS, td.zssclsschedstdcls"));
      const courseMap = new Map();

      for (const cell of cells) {
        const idMatch = (cell.id || "").match(/^zssclsgc(\d)(\d{2})(\d{2})[ab]?$/i);
        if (!idMatch) continue;
        const dayObj = GRID_DAY_MAP[parseInt(idMatch[1], 10)];
        if (!dayObj) continue;

        const startMins = parseInt(idMatch[2], 10) * 60 + parseInt(idMatch[3], 10);
        const span = Math.max(1, parseInt(cell.getAttribute("rowspan") || String(cell.rowSpan || 4), 10));
        const endMins = startMins + span * 15;

        const rawLines = (cell.innerText || cell.textContent || "")
          .split(/\r?\n/)
          .map((l) => l.trim().replace(/\s+/g, " "))
          .filter(Boolean);
        if (!rawLines.length) continue;

        const code = rawLines[0];
        const secLine = rawLines[1] || "";
        const locLine = rawLines.slice(2).join(" · ");
        const nbrMatch = secLine.match(/\((\d+)\)/);
        const classNbr = nbrMatch ? nbrMatch[1] : "";
        const section = secLine.replace(/\(\d+\)/, "").trim() || "Class";

        if (!courseMap.has(code)) {
          if (!colorByCode.has(code)) {
            colorByCode.set(code, COURSE_COLORS[colorIdx % COURSE_COLORS.length]);
            colorIdx++;
          }
          courseMap.set(code, {
            code,
            title: code,
            status: "Enrolled",
            color: colorByCode.get(code),
            compMap: new Map()
          });
        }

        const cEntry = courseMap.get(code);
        const compKey = `${section}|${classNbr}|${startMins}|${endMins}|${locLine}`;
        if (!cEntry.compMap.has(compKey)) {
          cEntry.compMap.set(compKey, {
            classNbr,
            section,
            daysRaw: dayObj.short,
            days: [dayObj],
            timeRaw: `${formatMins(startMins)} - ${formatMins(endMins)}`,
            startMins,
            endMins,
            location: locLine,
            instructor: "",
            startDateRaw: "",
            endDateRaw: "",
            startDate: null,
            endDate: null
          });
        } else {
          const existingComp = cEntry.compMap.get(compKey);
          if (!existingComp.days.some((d) => d.idx === dayObj.idx)) {
            existingComp.days.push(dayObj);
            existingComp.days.sort((a, b) => a.idx - b.idx);
            existingComp.daysRaw = existingComp.days.map((d) => d.short).join(" ");
          }
        }
      }

      for (const entry of courseMap.values()) {
        const components = Array.from(entry.compMap.values());
        if (components.length) {
          courses.push({
            code: entry.code,
            title: entry.title,
            status: entry.status,
            color: entry.color,
            components
          });
        }
      }
    }

    return { term: termLabel, courses };
  }

  // --- RFC 5545 .ics Generator (iOS, Android, Google Calendar, Outlook, Apple Calendar) ---
  function icsEscape(str) {
    return (str || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\n/g, "\\n");
  }

  function formatIcsLocal(date, mins) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const hh = String(Math.floor(mins / 60)).padStart(2, "0");
    const mm = String(mins % 60).padStart(2, "0");
    return `${y}${m}${d}T${hh}${mm}00`;
  }

  function formatIcsUtcStamp(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function firstMatchingDate(startDate, dayIndices) {
    // JS getDay(): 0=Sun, 1=Mon..6=Sat -> map to our 0=Mon..6=Sun
    const base = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const set = new Set(dayIndices);
    for (let offset = 0; offset < 7; offset++) {
      const candidate = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
      const jsDay = candidate.getDay();
      const idx = jsDay === 0 ? 6 : jsDay - 1;
      if (set.has(idx)) return candidate;
    }
    return base;
  }

  function buildIcs(courses, termLabel) {
    const nowStamp = formatIcsUtcStamp(new Date());
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Furcoat//Bear Tracks Schedule//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${icsEscape(`Bear Tracks — ${termLabel}`)}`,
      "X-WR-TIMEZONE:America/Edmonton",
      "BEGIN:VTIMEZONE",
      "TZID:America/Edmonton",
      "BEGIN:DAYLIGHT",
      "TZOFFSETFROM:-0700",
      "TZOFFSETTO:-0600",
      "TZNAME:MDT",
      "DTSTART:19700308T020000",
      "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
      "END:DAYLIGHT",
      "BEGIN:STANDARD",
      "TZOFFSETFROM:-0600",
      "TZOFFSETTO:-0700",
      "TZNAME:MST",
      "DTSTART:19701101T020000",
      "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
      "END:STANDARD",
      "END:VTIMEZONE"
    ];

    for (const course of courses) {
      for (const comp of course.components) {
        if (!comp.days.length || comp.startMins == null || comp.endMins == null) continue;
        const startBase = comp.startDate || new Date();
        const firstDay = firstMatchingDate(
          startBase,
          comp.days.map((d) => d.idx)
        );
        const dtStart = formatIcsLocal(firstDay, comp.startMins);
        const dtEnd = formatIcsLocal(firstDay, comp.endMins);
        const byDay = comp.days.map((d) => d.ics).join(",");

        let rrule = `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`;
        if (comp.endDate) {
          const until = new Date(
            Date.UTC(comp.endDate.getFullYear(), comp.endDate.getMonth(), comp.endDate.getDate(), 23, 59, 59)
          );
          rrule += `;UNTIL=${formatIcsUtcStamp(until)}`;
        }

        const uid = `furcoat-${course.code.replace(/\s+/g, "")}-${comp.classNbr || comp.section.replace(/\s+/g, "")}@beartracks.ualberta.ca`;
        const summary = `${course.code}${comp.section ? ` (${comp.section})` : ""}`;
        const desc = [
          course.title,
          comp.classNbr ? `Class #: ${comp.classNbr}` : "",
          comp.instructor ? `Instructor: ${comp.instructor}` : ""
        ]
          .filter(Boolean)
          .join("\\n");
        const loc = comp.location ? `${comp.location}, University of Alberta` : "University of Alberta";

        lines.push(
          "BEGIN:VEVENT",
          `UID:${uid}`,
          `DTSTAMP:${nowStamp}`,
          `DTSTART;TZID=America/Edmonton:${dtStart}`,
          `DTEND;TZID=America/Edmonton:${dtEnd}`,
          rrule,
          `SUMMARY:${icsEscape(summary)}`,
          `LOCATION:${icsEscape(loc)}`,
          `DESCRIPTION:${desc}`,
          "END:VEVENT"
        );
      }
    }

    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  function downloadIcs(courses, termLabel, filename) {
    const ics = buildIcs(courses, termLabel);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function buildStyles() {
    return `
      :host {
        all: initial;
        display: block;
        width: 100%;
        max-width: min(1120px, calc(100vw - 24px));
        box-sizing: border-box;
        overflow-x: hidden;
        font-family: "Roboto", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        margin: 12px 0 24px;
        --surface: #f8faf9;
        --surface-card: #ffffff;
        --surface-high: #e8eeea;
        --on-surface: #191c1a;
        --on-surface-variant: #4f5750;
        --primary: #007c41;
        --on-primary: #ffffff;
        --primary-container: #b8f0cd;
        --on-primary-container: #00210e;
        --outline: #c4ccc5;
        --gridline: #dde3df;
        --shadow: 0 10px 30px rgba(0, 0, 0, 0.14);
      }

      :host([data-theme="dark"]) {
        --surface: #131314;
        --surface-card: #1b1c1d;
        --surface-high: #282a2c;
        --on-surface: #e8eaed;
        --on-surface-variant: #9aa0a6;
        --primary: #6fdba0;
        --on-primary: #00391b;
        --primary-container: #005229;
        --on-primary-container: #c5f7d8;
        --outline: #3c4043;
        --gridline: #282a2c;
        --shadow: 0 12px 34px rgba(0, 0, 0, 0.55);
      }

      * { box-sizing: border-box; }

      .wrap {
        color: var(--on-surface);
        width: 100%;
        max-width: min(1120px, calc(100vw - 24px));
        overflow-x: hidden;
      }

      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px 12px;
        margin-bottom: 14px;
        width: 100%;
      }

      .title-group {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }

      .term-title {
        font-size: 20px;
        font-weight: 500;
        margin: 0;
        letter-spacing: -0.015em;
      }

      .badge {
        font-size: 12px;
        font-weight: 500;
        padding: 3px 10px;
        border-radius: 9999px;
        background: var(--surface-high);
        color: var(--on-surface-variant);
        border: 1px solid var(--outline);
      }

      .actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }

      .btn-primary {
        appearance: none;
        border: none;
        background: var(--primary);
        color: var(--on-primary);
        border-radius: 9999px;
        padding: 9px 18px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        transition: filter 140ms ease, transform 90ms ease;
      }

      .btn-primary:hover { filter: brightness(1.08); }
      .btn-primary:active { transform: scale(0.98); }

      .btn-tonal {
        appearance: none;
        border: 1px solid var(--outline);
        background: var(--surface-card);
        color: var(--on-surface);
        border-radius: 9999px;
        padding: 8px 14px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 140ms ease;
      }

      .btn-tonal:hover { background: var(--surface-high); }

      /* Google Calendar-style Week Grid */
      .cal-card {
        background: var(--surface-card);
        border: 1px solid var(--outline);
        border-radius: 16px;
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;
        margin-bottom: 18px;
        max-width: 100%;
      }

      .cal-head {
        display: grid;
        min-width: 560px;
        border-bottom: 1px solid var(--outline);
        background: var(--surface-card);
      }

      .cal-head-cell {
        padding: 12px 8px;
        text-align: center;
        font-size: 12px;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--on-surface-variant);
        border-left: 1px solid var(--gridline);
      }

      .cal-head-cell:first-child {
        border-left: none;
      }

      .cal-body {
        display: grid;
        min-width: 560px;
        position: relative;
      }

      .time-col {
        position: relative;
        background: var(--surface-card);
      }

      .time-label {
        position: absolute;
        right: 10px;
        transform: translateY(-50%);
        font-size: 11px;
        color: var(--on-surface-variant);
        white-space: nowrap;
      }

      .day-col {
        position: relative;
        border-left: 1px solid var(--gridline);
      }

      .hour-line {
        position: absolute;
        left: 0;
        right: 0;
        border-top: 1px solid var(--gridline);
        pointer-events: none;
      }

      .event {
        position: absolute;
        left: 4px;
        right: 4px;
        border-radius: 8px;
        border-left: 4px solid;
        padding: 6px 8px;
        overflow: hidden;
        cursor: pointer;
        text-align: left;
        border-top: none;
        border-right: none;
        border-bottom: none;
        font-family: inherit;
        transition: filter 130ms ease, transform 110ms ease, box-shadow 130ms ease;
      }

      .event:hover {
        filter: brightness(1.06);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22);
        z-index: 5;
      }

      .ev-code {
        font-size: 12px;
        font-weight: 600;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ev-meta {
        font-size: 11px;
        line-height: 1.3;
        opacity: 0.9;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Course Summary Cards below calendar */
      .course-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
        gap: 12px;
        width: 100%;
      }

      .course-card {
        background: var(--surface-card);
        border: 1px solid var(--outline);
        border-radius: 14px;
        padding: 14px 16px;
        border-left: 4px solid;
      }

      .cc-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 4px;
      }

      .cc-code {
        font-size: 14px;
        font-weight: 600;
      }

      .cc-status {
        font-size: 11px;
        font-weight: 500;
        color: var(--primary);
      }

      .cc-title {
        font-size: 13px;
        color: var(--on-surface-variant);
        margin: 0 0 10px;
      }

      .cc-comp {
        font-size: 12px;
        padding-top: 8px;
        margin-top: 8px;
        border-top: 1px solid var(--gridline);
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .cc-comp:first-of-type {
        border-top: none;
        padding-top: 0;
        margin-top: 0;
      }

      .cc-line {
        color: var(--on-surface);
      }

      .cc-sub {
        color: var(--on-surface-variant);
      }

      /* Detail Modal when clicking an event */
      .modal-bg {
        position: fixed;
        inset: 0;
        z-index: 2147483500;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }

      .modal {
        width: 100%;
        max-width: 420px;
        background: var(--surface-card);
        color: var(--on-surface);
        border: 1px solid var(--outline);
        border-radius: 20px;
        box-shadow: var(--shadow);
        padding: 20px 22px;
      }

      .modal-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }

      .modal-title {
        font-size: 18px;
        font-weight: 500;
        margin: 0;
      }

      .modal-sub {
        font-size: 13px;
        color: var(--on-surface-variant);
        margin: 3px 0 0;
      }

      .close-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--on-surface-variant);
        font-size: 20px;
        cursor: pointer;
        width: 32px;
        height: 32px;
        border-radius: 50%;
      }

      .close-btn:hover { background: var(--surface-high); }

      .detail-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 13px;
        margin: 14px 0 18px;
      }

      .detail-row {
        display: flex;
        justify-content: space-between;
        gap: 12px;
      }

      .detail-key { color: var(--on-surface-variant); }
      .detail-val { font-weight: 500; text-align: right; }

      .modal-foot {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }

      /* Mobile Day/Agenda Schedule View (standardized 680px breakpoint) */
      .view-seg {
        display: inline-flex;
        border: 1px solid var(--outline);
        border-radius: 9999px;
        overflow: hidden;
        background: var(--surface-card);
      }

      .view-seg button {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--on-surface-variant);
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        padding: 7px 14px;
        cursor: pointer;
      }

      .view-seg button.active {
        background: var(--primary-container);
        color: var(--on-primary-container);
      }

      .agenda-wrap {
        display: none;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 18px;
      }

      .agenda-wrap.visible { display: flex; }
      .cal-card.hidden { display: none; }

      .day-pills {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 2px;
      }

      .day-pill {
        appearance: none;
        border: 1px solid var(--outline);
        background: var(--surface-card);
        color: var(--on-surface);
        border-radius: 9999px;
        padding: 9px 16px;
        min-height: 40px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        flex-shrink: 0;
      }

      .day-pill.active {
        background: var(--primary);
        color: var(--on-primary);
        border-color: var(--primary);
      }

      .agenda-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .agenda-item {
        appearance: none;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        border: 1px solid var(--outline);
        border-left: 4px solid;
        background: var(--surface-card);
        color: var(--on-surface);
        border-radius: 14px;
        padding: 14px 16px;
        text-align: left;
        cursor: pointer;
        font-family: inherit;
        display: flex;
        flex-direction: column;
        gap: 3px;
        overflow-wrap: anywhere;
      }

      .agenda-time { font-size: 12px; font-weight: 600; color: var(--on-surface-variant); }
      .agenda-title { font-size: 15px; font-weight: 600; }
      .agenda-meta { font-size: 13px; color: var(--on-surface-variant); }
      .agenda-empty {
        text-align: center;
        padding: 28px 16px;
        font-size: 14px;
        color: var(--on-surface-variant);
        background: var(--surface-card);
        border: 1px solid var(--outline);
        border-radius: 14px;
      }

      @media (max-width: 680px) {
        .modal-bg {
          align-items: flex-end;
          padding: 0;
          height: 100dvh;
        }
        .modal {
          max-width: 100%;
          border-radius: 24px 24px 0 0;
          padding: 20px 20px calc(22px + env(safe-area-inset-bottom, 0px));
        }
      }
    `;
  }

  const RESTORE_ID = "furcoat-schedule-restore";
  let userChoseClassic = false;

  function removeRestoreBtn(doc = activeDoc || document) {
    const btn = doc.getElementById(RESTORE_ID);
    if (btn) btn.remove();
  }

  function showRestoreBtn(gridTable) {
    const doc = gridTable?.ownerDocument || activeDoc || document;
    removeRestoreBtn(doc);
    if (!gridTable?.parentElement) return;
    const host = doc.createElement("div");
    host.id = RESTORE_ID;
    const shadow = host.attachShadow({ mode: "open" });
    const isDark = root.dataset.btTheme === "dark";
    const style = doc.createElement("style");
    style.textContent = `
        :host { all: initial; display: block; margin: 10px 0; font-family: "Roboto", system-ui, sans-serif; }
        button {
          appearance: none;
          border: 1px solid ${isDark ? "#3c4043" : "#c4ccc5"};
          background: ${isDark ? "#1b1c1d" : "#ffffff"};
          color: ${isDark ? "#6fdba0" : "#007c41"};
          border-radius: 9999px;
          padding: 8px 16px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
        }
        button:hover { background: ${isDark ? "#282a2c" : "#e8eeea"}; }
    `;
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.textContent = "Show modern schedule";
    btn.addEventListener("click", () => {
      userChoseClassic = false;
      removeRestoreBtn(doc);
      renderSchedule();
    });
    shadow.appendChild(style);
    shadow.appendChild(btn);
    gridTable.parentElement.insertBefore(host, gridTable);
  }

  function removeScheduleHost(keepRestore = false) {
    const docs = activeDoc && activeDoc !== document ? [document, activeDoc] : [document];
    for (const d of docs) {
      try {
        const existing = d.getElementById(HOST_ID);
        if (existing) existing.remove();
        d.querySelectorAll("[data-bt-schedule-hidden]").forEach((el) => {
          el.removeAttribute("data-bt-schedule-hidden");
        });
        if (!keepRestore) removeRestoreBtn(d);
      } catch {}
    }
    delete root.dataset.btScheduleView;
  }

  function syncTheme(host) {
    host.dataset.theme = root.dataset.btTheme === "dark" ? "dark" : "light";
    host.dataset.device = root.dataset.btDevice || (window.innerWidth <= 680 ? "mobile" : "desktop");
  }

  let preferredView = null; // null (auto by device) | "day" | "week"
  let selectedDayIdx = (() => {
    const d = new Date().getDay();
    return d >= 1 && d <= 5 ? d - 1 : 0;
  })();

  function renderSchedule() {
    if (!isSchedulePage()) {
      removeScheduleHost();
      return;
    }

    const parsed = parseCoursesFromDOM();
    if (!parsed || !parsed.courses.length) {
      removeScheduleHost();
      return;
    }

    const doc = activeDoc || document;
    const { gridTable, detailTables, icsBox } = findScheduleElements(doc);
    if (!gridTable) return;
    ensureIframeHideStyle(doc);

    let host = doc.getElementById(HOST_ID);
    if (!host) {
      host = doc.createElement("div");
      host.id = HOST_ID;
      host.attachShadow({ mode: "open" });
      gridTable.parentElement.insertBefore(host, gridTable);
    }

    syncTheme(host);
    root.dataset.btScheduleView = "ready";

    // Mark native schedule elements so CSS hides them cleanly while Furcoat is active
    gridTable.setAttribute("data-bt-schedule-hidden", "true");
    detailTables.forEach((t) => t.setAttribute("data-bt-schedule-hidden", "true"));
    if (icsBox) icsBox.setAttribute("data-bt-schedule-hidden", "true");

    const isDark = root.dataset.btTheme === "dark";
    const { term, courses } = parsed;

    // Determine visible days (Mon-Fri by default, add Sat/Sun if needed) & hour range
    let maxDayIdx = 4;
    let minHour = 8;
    let maxHour = 17;

    for (const c of courses) {
      for (const comp of c.components) {
        for (const d of comp.days) {
          if (d.idx > maxDayIdx) maxDayIdx = d.idx;
        }
        if (comp.startMins != null) minHour = Math.min(minHour, Math.floor(comp.startMins / 60));
        if (comp.endMins != null) maxHour = Math.max(maxHour, Math.ceil(comp.endMins / 60));
      }
    }
    maxHour = Math.min(22, maxHour + 1);
    const dayColumns = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].slice(0, maxDayIdx + 1);
    const PX_PER_HOUR = 60;
    const totalHeight = (maxHour - minHour) * PX_PER_HOUR;

    const shadow = host.shadowRoot;
    shadow.innerHTML = "";

    const style = document.createElement("style");
    style.textContent = buildStyles();
    shadow.appendChild(style);

    const wrap = document.createElement("section");
    wrap.className = "wrap";

    // Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "toolbar";

    const titleGroup = document.createElement("div");
    titleGroup.className = "title-group";
    const h2 = document.createElement("h2");
    h2.className = "term-title";
    h2.textContent = term;
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = `${courses.length} course${courses.length === 1 ? "" : "s"}`;
    titleGroup.appendChild(h2);
    titleGroup.appendChild(badge);
    toolbar.appendChild(titleGroup);

    const actions = document.createElement("div");
    actions.className = "actions";

    const isMobileNow =
      root.dataset.btDevice === "mobile" || window.innerWidth <= 680;
    const activeView = preferredView || (isMobileNow ? "day" : "week");

    const viewSeg = document.createElement("div");
    viewSeg.className = "view-seg";
    const dayBtn = document.createElement("button");
    dayBtn.type = "button";
    dayBtn.textContent = "Day";
    dayBtn.classList.toggle("active", activeView === "day");
    const weekBtn = document.createElement("button");
    weekBtn.type = "button";
    weekBtn.textContent = "Week";
    weekBtn.classList.toggle("active", activeView === "week");
    viewSeg.appendChild(dayBtn);
    viewSeg.appendChild(weekBtn);
    actions.appendChild(viewSeg);

    const addCalBtn = document.createElement("button");
    addCalBtn.type = "button";
    addCalBtn.className = "btn-primary";
    addCalBtn.textContent = "Add to Calendar (.ics)";
    addCalBtn.title = "Download standards-compliant .ics for iOS, Android, Google Calendar, Apple Calendar, or Outlook";
    addCalBtn.addEventListener("click", () => {
      const slug = term.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      downloadIcs(courses, term, `beartracks-${slug || "schedule"}.ics`);
    });
    actions.appendChild(addCalBtn);

    const stockToggleBtn = document.createElement("button");
    stockToggleBtn.type = "button";
    stockToggleBtn.className = "btn-tonal";
    stockToggleBtn.textContent = "Show classic table";
    stockToggleBtn.addEventListener("click", () => {
      userChoseClassic = true;
      removeScheduleHost(true);
      showRestoreBtn(gridTable);
    });
    actions.appendChild(stockToggleBtn);

    toolbar.appendChild(actions);
    wrap.appendChild(toolbar);

    // Calendar Card
    const calCard = document.createElement("div");
    calCard.className = "cal-card";

    const colTemplate = `68px repeat(${dayColumns.length}, minmax(0, 1fr))`;

    const calHead = document.createElement("div");
    calHead.className = "cal-head";
    calHead.style.gridTemplateColumns = colTemplate;
    const corner = document.createElement("div");
    corner.className = "cal-head-cell";
    corner.textContent = "MT";
    calHead.appendChild(corner);

    dayColumns.forEach((d) => {
      const cell = document.createElement("div");
      cell.className = "cal-head-cell";
      cell.textContent = d;
      calHead.appendChild(cell);
    });
    calCard.appendChild(calHead);

    const calBody = document.createElement("div");
    calBody.className = "cal-body";
    calBody.style.gridTemplateColumns = colTemplate;
    calBody.style.height = `${totalHeight}px`;

    // Time axis column
    const timeCol = document.createElement("div");
    timeCol.className = "time-col";
    for (let h = minHour; h < maxHour; h++) {
      if (h > minHour) {
        const lbl = document.createElement("span");
        lbl.className = "time-label";
        lbl.style.top = `${(h - minHour) * PX_PER_HOUR}px`;
        lbl.textContent = formatMins(h * 60);
        timeCol.appendChild(lbl);
      }
    }
    calBody.appendChild(timeCol);

    // Day columns
    const dayColEls = dayColumns.map(() => {
      const col = document.createElement("div");
      col.className = "day-col";
      for (let h = minHour; h < maxHour; h++) {
        const line = document.createElement("div");
        line.className = "hour-line";
        line.style.top = `${(h - minHour) * PX_PER_HOUR}px`;
        col.appendChild(line);
      }
      calBody.appendChild(col);
      return col;
    });

    function openDetailModal(course, comp) {
      const bg = document.createElement("div");
      bg.className = "modal-bg";
      const modal = document.createElement("div");
      modal.className = "modal";
      modal.setAttribute("role", "dialog");

      const head = document.createElement("div");
      head.className = "modal-head";
      const hWrap = document.createElement("div");
      const mt = document.createElement("h3");
      mt.className = "modal-title";
      mt.textContent = `${course.code} — ${comp.section || "Class"}`;
      const ms = document.createElement("p");
      ms.className = "modal-sub";
      ms.textContent = course.title;
      hWrap.appendChild(mt);
      hWrap.appendChild(ms);

      const close = document.createElement("button");
      close.type = "button";
      close.className = "close-btn";
      close.textContent = "×";
      close.addEventListener("click", () => bg.remove());
      head.appendChild(hWrap);
      head.appendChild(close);
      modal.appendChild(head);

      const list = document.createElement("div");
      list.className = "detail-list";
      const pairs = [
        ["Days & Time", `${comp.daysRaw} · ${comp.timeRaw}`],
        ["Location", comp.location || "TBA"],
        ["Instructor", comp.instructor || "TBA"],
        ["Class #", comp.classNbr || "—"],
        ["Term Dates", comp.startDateRaw && comp.endDateRaw ? `${comp.startDateRaw} – ${comp.endDateRaw}` : "—"]
      ];
      pairs.forEach(([k, v]) => {
        const row = document.createElement("div");
        row.className = "detail-row";
        const keyEl = document.createElement("span");
        keyEl.className = "detail-key";
        keyEl.textContent = k;
        const valEl = document.createElement("span");
        valEl.className = "detail-val";
        valEl.textContent = v;
        row.appendChild(keyEl);
        row.appendChild(valEl);
        list.appendChild(row);
      });
      modal.appendChild(list);

      const foot = document.createElement("div");
      foot.className = "modal-foot";
      const singleIcs = document.createElement("button");
      singleIcs.type = "button";
      singleIcs.className = "btn-primary";
      singleIcs.textContent = "Add this class (.ics)";
      singleIcs.addEventListener("click", () => {
        downloadIcs(
          [{ ...course, components: [comp] }],
          `${course.code} ${comp.section}`,
          `${course.code.toLowerCase().replace(/\s+/g, "-")}.ics`
        );
      });
      foot.appendChild(singleIcs);
      modal.appendChild(foot);

      bg.addEventListener("click", (e) => {
        if (e.target === bg) bg.remove();
      });
      bg.appendChild(modal);
      shadow.appendChild(bg);
    }

    // Place proportional event blocks
    for (const course of courses) {
      for (const comp of course.components) {
        if (comp.startMins == null || comp.endMins == null) continue;
        const top = ((comp.startMins - minHour * 60) / 60) * PX_PER_HOUR;
        const height = Math.max(28, ((comp.endMins - comp.startMins) / 60) * PX_PER_HOUR - 3);

        for (const d of comp.days) {
          const col = dayColEls[d.idx];
          if (!col) continue;

          const ev = document.createElement("button");
          ev.type = "button";
          ev.className = "event";
          ev.style.top = `${top + 1}px`;
          ev.style.height = `${height}px`;
          ev.style.background = isDark ? course.color.darkBg : course.color.lightBg;
          ev.style.color = isDark ? course.color.darkFg : course.color.lightFg;
          ev.style.borderLeftColor = course.color.accent;

          const codeEl = document.createElement("div");
          codeEl.className = "ev-code";
          codeEl.textContent = `${course.code} · ${comp.section}`;
          ev.appendChild(codeEl);

          const metaEl = document.createElement("div");
          metaEl.className = "ev-meta";
          metaEl.textContent = `${comp.location || ""}${comp.location ? " · " : ""}${comp.timeRaw}`;
          ev.appendChild(metaEl);

          ev.addEventListener("click", () => openDetailModal(course, comp));
          col.appendChild(ev);
        }
      }
    }

    calCard.appendChild(calBody);
    calCard.classList.toggle("hidden", activeView === "day");
    wrap.appendChild(calCard);

    // Mobile Day/Agenda View (sibling to Week Grid; native PeopleSoft table stays untouched)
    const agendaWrap = document.createElement("div");
    agendaWrap.className = `agenda-wrap${activeView === "day" ? " visible" : ""}`;

    const dayPills = document.createElement("div");
    dayPills.className = "day-pills";
    const agendaList = document.createElement("div");
    agendaList.className = "agenda-list";

    function renderAgendaDay(dayIdx) {
      selectedDayIdx = dayIdx;
      Array.from(dayPills.children).forEach((b, i) => b.classList.toggle("active", i === dayIdx));
      agendaList.innerHTML = "";

      const dayItems = [];
      for (const course of courses) {
        for (const comp of course.components) {
          if (comp.days.some((d) => d.idx === dayIdx)) {
            dayItems.push({ course, comp });
          }
        }
      }
      dayItems.sort((a, b) => (a.comp.startMins ?? 9999) - (b.comp.startMins ?? 9999));

      if (!dayItems.length) {
        const empty = document.createElement("div");
        empty.className = "agenda-empty";
        empty.textContent = `No classes scheduled on ${dayColumns[dayIdx] || "this day"}.`;
        agendaList.appendChild(empty);
        return;
      }

      dayItems.forEach(({ course, comp }) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "agenda-item";
        card.style.borderLeftColor = course.color.accent;

        const tm = document.createElement("div");
        tm.className = "agenda-time";
        tm.textContent = comp.timeRaw || "TBA";
        const tl = document.createElement("div");
        tl.className = "agenda-title";
        tl.textContent = `${course.code} · ${comp.section}`;
        const mt = document.createElement("div");
        mt.className = "agenda-meta";
        mt.textContent = [comp.location, comp.instructor].filter(Boolean).join(" · ") || course.title;

        card.appendChild(tm);
        card.appendChild(tl);
        card.appendChild(mt);
        card.addEventListener("click", () => openDetailModal(course, comp));
        agendaList.appendChild(card);
      });
    }

    dayColumns.forEach((lbl, idx) => {
      const p = document.createElement("button");
      p.type = "button";
      p.className = `day-pill${idx === selectedDayIdx ? " active" : ""}`;
      p.textContent = lbl;
      p.addEventListener("click", () => renderAgendaDay(idx));
      dayPills.appendChild(p);
    });

    if (selectedDayIdx >= dayColumns.length) selectedDayIdx = 0;
    renderAgendaDay(selectedDayIdx);

    agendaWrap.appendChild(dayPills);
    agendaWrap.appendChild(agendaList);
    wrap.appendChild(agendaWrap);

    dayBtn.addEventListener("click", () => {
      preferredView = "day";
      dayBtn.classList.add("active");
      weekBtn.classList.remove("active");
      calCard.classList.add("hidden");
      agendaWrap.classList.add("visible");
    });

    weekBtn.addEventListener("click", () => {
      preferredView = "week";
      weekBtn.classList.add("active");
      dayBtn.classList.remove("active");
      agendaWrap.classList.remove("visible");
      calCard.classList.remove("hidden");
    });

    // Clean M3 Course Summary Cards below calendar
    const courseGrid = document.createElement("div");
    courseGrid.className = "course-grid";

    for (const course of courses) {
      const card = document.createElement("div");
      card.className = "course-card";
      card.style.borderLeftColor = course.color.accent;

      const head = document.createElement("div");
      head.className = "cc-head";
      head.innerHTML = `<span class="cc-code"></span><span class="cc-status"></span>`;
      head.querySelector(".cc-code").textContent = course.code;
      head.querySelector(".cc-status").textContent = course.status;
      card.appendChild(head);

      const title = document.createElement("p");
      title.className = "cc-title";
      title.textContent = course.title;
      card.appendChild(title);

      for (const comp of course.components) {
        const cEl = document.createElement("div");
        cEl.className = "cc-comp";
        const l1 = document.createElement("div");
        l1.className = "cc-line";
        l1.textContent = `${comp.section} · ${comp.daysRaw} ${comp.timeRaw}`;
        const l2 = document.createElement("div");
        l2.className = "cc-sub";
        l2.textContent = [comp.location, comp.instructor].filter(Boolean).join(" · ");
        cEl.appendChild(l1);
        if (l2.textContent) cEl.appendChild(l2);
        card.appendChild(cEl);
      }

      courseGrid.appendChild(card);
    }

    wrap.appendChild(courseGrid);
    shadow.appendChild(wrap);
  }

  let timer = null;
  let retryTimers = [];
  function clearRetries() {
    retryTimers.forEach((id) => clearTimeout(id));
    retryTimers = [];
  }

  function watchScheduleIframes() {
    if (window !== window.top) return;
    document.querySelectorAll("iframe").forEach((fr) => {
      if (boundIframes.has(fr)) return;
      boundIframes.add(fr);
      fr.addEventListener("load", () => {
        userChoseClassic = false;
        lastScheduleSignature = "";
        scheduleCheck(true);
      });
    });
  }

  function scheduleCheck(withRetries = false) {
    clearTimeout(timer);
    if (withRetries) clearRetries();
    const runOnce = () => {
      watchScheduleIframes();
      if (document.body && isSchedulePage()) {
        cacheScheduleUrlIfValid();
        const doc = activeDoc || document;
        const sig = getScheduleSignature(doc);
        if (!userChoseClassic && (!doc.getElementById(HOST_ID) || sig !== lastScheduleSignature)) {
          lastScheduleSignature = sig;
          renderSchedule();
        }
      } else {
        userChoseClassic = false;
        lastScheduleSignature = "";
        removeScheduleHost();
      }
    };
    timer = setTimeout(runOnce, 180);
    if (withRetries) {
      retryTimers = [650, 1500, 3000].map((ms) => setTimeout(runOnce, ms));
    }
  }

  new MutationObserver(() => {
    const doc = activeDoc || document;
    const host = doc.getElementById(HOST_ID);
    if (root.dataset.btModern !== "on") {
      removeScheduleHost();
    } else if (host) {
      syncTheme(host);
      scheduleCheck();
    } else if (!userChoseClassic) {
      scheduleCheck();
    }
  }).observe(root, { attributes: true, attributeFilter: ["data-bt-modern", "data-bt-theme", "data-bt-engine", "data-bt-device"] });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => scheduleCheck(true), { once: true });
  } else {
    scheduleCheck(true);
  }

  const bodyObserver = new MutationObserver(() => {
    watchScheduleIframes();
    if (root.dataset.btModern !== "on" || userChoseClassic) return;
    if (isSchedulePage()) {
      const doc = activeDoc || document;
      const sig = getScheduleSignature(doc);
      if (!doc.getElementById(HOST_ID) || (sig && sig !== lastScheduleSignature)) {
        scheduleCheck();
      }
    } else if ((activeDoc || document).getElementById(HOST_ID)) {
      scheduleCheck();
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

} catch (e) { console.warn("[Furcoat]", "src/schedule.js", e); }
}
