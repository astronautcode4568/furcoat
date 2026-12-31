#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MANIFEST_PATH = path.join(ROOT, "manifest.json");
const OUT_DIR = path.join(ROOT, "docs", "downloads");
const OUT_FILE = path.join(OUT_DIR, "furcoat.user.js");

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
const contentScript = manifest.content_scripts?.[0];
if (!contentScript) {
  throw new Error("manifest.json is missing content_scripts[0]");
}

const cssPayload = (contentScript.css || [])
  .map((rel) => fs.readFileSync(path.join(ROOT, rel), "utf8"))
  .join("\n\n");

const jsModules = (contentScript.js || []).map((rel) => ({
  rel,
  code: fs.readFileSync(path.join(ROOT, rel), "utf8")
}));

const header = `// ==UserScript==
// @name         ${manifest.name}
// @namespace    https://github.com/astronautcode4568/furcoat
// @version      ${manifest.version}
// @description  ${manifest.description}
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
 * Generated from src/ by scripts/build-userscript.mjs — do not edit directly.
 * 100% client-side, zero network requests, zero telemetry.
 */
`;

const shim = `(() => {
  if (globalThis.__FURCOAT_USERSCRIPT_LOADED__) return;
  globalThis.__FURCOAT_USERSCRIPT_LOADED__ = true;

  // Read-only install-detection probe for the Furcoat docs site only.
  // Never injects Bear Tracks CSS, storage shim, or UI on GitHub Pages.
  if (location.hostname === "astronautcode4568.github.io") {
    globalThis.__FURCOAT_SKIP_MODULES__ = true;
    const VERSION = ${JSON.stringify(manifest.version)};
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

    // Sync changes across iframes / tabs in the same origin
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

  // Inject Furcoat theme CSS immediately (matching 99cb487 behavior)
  const FURCOAT_CSS = ${JSON.stringify(cssPayload)};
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
})();
`;

const body = jsModules
  .map(
    ({ rel, code }) =>
      `\n/* ==================== ${rel} ==================== */\nif (!globalThis.__FURCOAT_SKIP_MODULES__) {\ntry {\n${code}\n} catch (e) { console.warn("[Furcoat]", ${JSON.stringify(rel)}, e); }\n}\n`
  )
  .join("\n");

const output = `${header}\n${shim}\n${body}`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_FILE, output, "utf8");

const sizeKb = (Buffer.byteLength(output, "utf8") / 1024).toFixed(1);
console.log(`Built ${path.relative(ROOT, OUT_FILE)} (${sizeKb} KB, ${jsModules.length} modules)`);
