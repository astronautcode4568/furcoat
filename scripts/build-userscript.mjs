#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MANIFEST_PATH = path.join(ROOT, "manifest.json");
const OUT_DIR = path.join(ROOT, "docs", "downloads");
const OUT_FILE = path.join(OUT_DIR, "furcoat.user.js");

// Safari Userscript version — MUST stay synced with manifest.json base version and
// bump -s<n> on EVERY edit, no matter how big or small: 0.1.1.2-s1 -> 0.1.1.2-s2 ...
const USERSCRIPT_VERSION = "0.1.1.2-s1";

// Exclude src/landing.js on Safari mobile/userscript: its full-viewport fixed Shadow DOM
// (backdrop-filter + animated 42px drop-shadow + 10 animated SVG avatars) triggers iOS
// WebKit tab crashes ("A problem repeatedly occurred") on the public Bear Tracks landing page.
const EXCLUDED_MODULES = new Set(["src/landing.js"]);

// PeopleSoft-only modules only need to initialize on /psc/ or /psp/ routes, keeping
// the public landing/SSO pages completely free of idle MutationObservers.
const PEOPLESOFT_ONLY_MODULES = new Set([
  "src/onboarding.js",
  "src/home.js",
  "src/header.js",
  "src/schedule.js"
]);

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
const contentScript = manifest.content_scripts?.[0];
if (!contentScript) {
  throw new Error("manifest.json is missing content_scripts[0]");
}

const cssPayload = (contentScript.css || [])
  .map((rel) => fs.readFileSync(path.join(ROOT, rel), "utf8"))
  .join("\n\n");

const jsModules = (contentScript.js || [])
  .filter((rel) => !EXCLUDED_MODULES.has(rel))
  .map((rel) => ({
    rel,
    peoplesoftOnly: PEOPLESOFT_ONLY_MODULES.has(rel),
    code: fs.readFileSync(path.join(ROOT, rel), "utf8")
  }));

const header = `// ==UserScript==
// @name         ${manifest.name}
// @namespace    https://github.com/astronautcode4568/furcoat
// @version      ${USERSCRIPT_VERSION}
// @description  ${manifest.description}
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
 * Furcoat v${USERSCRIPT_VERSION} (Safari Userscript — iOS / iPadOS / macOS)
 * Generated from src/ by scripts/build-userscript.mjs — do not edit directly.
 * Excludes src/landing.js for iOS WebKit stability; 100% client-side, zero telemetry.
 */
`;

const shim = `(() => {
  if (globalThis.__FURCOAT_USERSCRIPT_LOADED__) return;
  globalThis.__FURCOAT_USERSCRIPT_LOADED__ = true;

  // Read-only install-detection probe for the Furcoat docs site only.
  // Never injects Bear Tracks CSS, storage shim, or UI on GitHub Pages.
  if (location.hostname === "astronautcode4568.github.io") {
    globalThis.__FURCOAT_SKIP_MODULES__ = true;
    const VERSION = ${JSON.stringify(USERSCRIPT_VERSION)};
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
  globalThis.__FURCOAT_USERSCRIPT_VERSION__ = ${JSON.stringify(USERSCRIPT_VERSION)};
  globalThis.__FURCOAT_IS_PEOPLESOFT__ = /\\/(psc|psp)\\//i.test(location.pathname || "");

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
  }
})();
`;

const body = jsModules
  .map(({ rel, peoplesoftOnly, code }) => {
    const guard = peoplesoftOnly
      ? "!globalThis.__FURCOAT_SKIP_MODULES__ && globalThis.__FURCOAT_IS_PEOPLESOFT__"
      : "!globalThis.__FURCOAT_SKIP_MODULES__";
    return `\n/* ==================== ${rel} ==================== */\nif (${guard}) {\ntry {\n${code}\n} catch (e) { console.warn("[Furcoat]", ${JSON.stringify(rel)}, e); }\n}\n`;
  })
  .join("\n");

const output = `${header}\n${shim}\n${body}`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_FILE, output, "utf8");

// Emit read-only version.json & SHA256SUMS.txt used by extension & download page verification
const userscriptSha = crypto.createHash("sha256").update(output, "utf8").digest("hex");
const zipPath = path.join(ROOT, "furcoat.zip");
let zipSha = null;
if (fs.existsSync(zipPath)) {
  zipSha = crypto.createHash("sha256").update(fs.readFileSync(zipPath)).digest("hex");
}

const versionJson = {
  extension: manifest.version,
  safari: USERSCRIPT_VERSION,
  updateUrl: "https://astronautcode4568.github.io/furcoat/update.html",
  sha256: {
    userscript: userscriptSha,
    ...(zipSha ? { zip: zipSha } : {})
  }
};
fs.writeFileSync(
  path.join(OUT_DIR, "version.json"),
  JSON.stringify(versionJson, null, 2) + "\n",
  "utf8"
);

const sumsLines = [`${userscriptSha}  furcoat.user.js`];
if (zipSha) sumsLines.push(`${zipSha}  furcoat.zip`);
fs.writeFileSync(
  path.join(OUT_DIR, "SHA256SUMS.txt"),
  sumsLines.join("\n") + "\n",
  "utf8"
);

const sizeKb = (Buffer.byteLength(output, "utf8") / 1024).toFixed(1);
console.log(
  `Built ${path.relative(ROOT, OUT_FILE)} (v${USERSCRIPT_VERSION}, ${sizeKb} KB, ${jsModules.length} modules, excluded: ${Array.from(EXCLUDED_MODULES).join(", ")})`
);
