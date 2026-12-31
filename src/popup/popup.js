(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const toggleEl = document.getElementById("toggle-enabled");
  const statusEl = document.getElementById("status-text");
  const themeBtns = Array.from(document.querySelectorAll(".seg-btn"));

  const DEFAULTS = { enabled: true, theme: "system" };

  function render(state) {
    const enabled = state.enabled !== false;
    const theme = state.theme ?? DEFAULTS.theme;

    toggleEl.checked = enabled;
    statusEl.textContent = enabled ? "Active · 100% local" : "Off · Stock Bear Tracks";

    themeBtns.forEach((btn) => {
      const active = btn.dataset.theme === theme;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("active", active);
    });
  }

  api.storage.local.get(DEFAULTS).then((stored) => {
    render({ ...DEFAULTS, ...stored });
  });

  toggleEl.addEventListener("change", () => {
    const enabled = toggleEl.checked;
    api.storage.local.set({ enabled }).then(() => {
      api.storage.local.get(DEFAULTS).then((stored) => render({ ...DEFAULTS, ...stored }));
    });
  });

  themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.theme;
      api.storage.local.set({ theme }).then(() => {
        api.storage.local.get(DEFAULTS).then((stored) => render({ ...DEFAULTS, ...stored }));
      });
    });
  });
})();
