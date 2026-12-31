(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const mediaDark = window.matchMedia?.("(prefers-color-scheme: dark)");
  const mediaCoarse = window.matchMedia?.("(pointer: coarse)");
  const mediaNoHover = window.matchMedia?.("(hover: none)");

  const DEFAULTS = {
    enabled: true,
    theme: "system", // "system" | "light" | "dark"
    profileSyncConsent: null, // null (unasked) | "allow" | "decline"
    programSyncConsent: null // null (unasked) | "allow" | "decline"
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

  function syncRestoreFab() {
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
        svg { width: 16px; height: 16px; flex-shrink: 0; }
    `;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.title = "Switch back to Furcoat";
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z");
    path.setAttribute("fill", "#ffdb05");
    svg.appendChild(path);
    const label = document.createElement("span");
    label.textContent = "Enable Furcoat";
    btn.appendChild(svg);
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

  // Sync with saved preferences.
  if (api?.storage?.local) {
    api.storage.local.get(DEFAULTS).then((stored) => {
      applyState({ ...DEFAULTS, ...stored });
    }).catch(() => {});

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
