(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const toggleEl = document.getElementById("toggle-enabled");
  const telemetryEl = document.getElementById("toggle-telemetry");
  const statusEl = document.getElementById("status-text");
  const updateBanner = document.getElementById("update-banner");
  const updateLink = document.getElementById("update-link");
  const themeBtns = Array.from(document.querySelectorAll(".seg-btn"));

  const currentVersion = api?.runtime?.getManifest?.().version || "0.1.1";
  const DEFAULTS = { enabled: true, theme: "system", blockTelemetry: false, updateInfo: null };

  function parseTuple(ver) {
    const m = String(ver || "").trim().replace(/^v/i, "").match(/^(\d+)\.(\d+)\.(\d+)/);
    return m ? [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)] : [0, 0, 0];
  }

  function isNewer(latest, curr) {
    const a = parseTuple(latest);
    const b = parseTuple(curr);
    for (let i = 0; i < 3; i++) {
      if (a[i] > b[i]) return true;
      if (a[i] < b[i]) return false;
    }
    return false;
  }

  function renderUpdate(info) {
    if (!updateBanner || !updateLink) return;
    if (info?.available && info.latest) {
      updateBanner.hidden = false;
      updateLink.textContent = `Furcoat Task: Update to v${info.latest} →`;
    } else {
      updateBanner.hidden = true;
    }
  }

  function render(state) {
    const enabled = state.enabled !== false;
    const theme = state.theme ?? DEFAULTS.theme;

    toggleEl.checked = enabled;
    if (telemetryEl) telemetryEl.checked = state.blockTelemetry === true;
    statusEl.textContent = enabled
      ? `Active · v${currentVersion}`
      : `Off · v${currentVersion}`;

    themeBtns.forEach((btn) => {
      const active = btn.dataset.theme === theme;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("active", active);
    });
    renderUpdate(state.updateInfo);
  }

  api.storage.local.get(DEFAULTS).then((stored) => {
    const merged = { ...DEFAULTS, ...stored };
    render(merged);
    // Read-only version check (cached 6h, zero user data sent)
    const info = merged.updateInfo;
    if (!info || info.current !== currentVersion || Date.now() - (info.checkedAt || 0) > 6 * 60 * 60 * 1000) {
      fetch(`https://astronautcode4568.github.io/furcoat/downloads/version.json?t=${Math.floor(Date.now() / 300000)}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data?.extension) return;
          const nextInfo = {
            current: currentVersion,
            latest: String(data.extension),
            available: isNewer(data.extension, currentVersion),
            checkedAt: Date.now()
          };
          api.storage.local.set({ updateInfo: nextInfo }).catch(() => {});
          renderUpdate(nextInfo);
        })
        .catch(() => {});
    }
  });

  toggleEl.addEventListener("change", () => {
    const enabled = toggleEl.checked;
    api.storage.local.set({ enabled }).then(() => {
      api.storage.local.get(DEFAULTS).then((stored) => render({ ...DEFAULTS, ...stored }));
    });
  });

  if (telemetryEl) {
    telemetryEl.addEventListener("change", () => {
      const blockTelemetry = telemetryEl.checked;
      api.storage.local.set({ blockTelemetry }).then(() => {
        api.storage.local.get(DEFAULTS).then((stored) => render({ ...DEFAULTS, ...stored }));
      });
    });
  }

  themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.theme;
      api.storage.local.set({ theme }).then(() => {
        api.storage.local.get(DEFAULTS).then((stored) => render({ ...DEFAULTS, ...stored }));
      });
    });
  });
})();
