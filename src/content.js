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
