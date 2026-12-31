/*
 * Furcoat Demo Harness — Radial Material 3 Morph Controller
 * Triggers a reproducible green / gold / surface reveal wave from any origin
 * button or coordinate, calling onMidpoint when the wave covers the viewport.
 */
(() => {
  let active = false;

  function prefersReducedMotion() {
    return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  }

  function trigger(options = {}) {
    const {
      originEl = null,
      x = window.innerWidth - 96,
      y = window.innerHeight - 44,
      targetState = "on",
      duration = 920,
      onMidpoint = null,
      onComplete = null
    } = options;

    if (active) return Promise.resolve();
    active = true;

    let originX = x;
    let originY = y;
    if (originEl && typeof originEl.getBoundingClientRect === "function") {
      const rect = originEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
      }
    }

    if (prefersReducedMotion()) {
      document.documentElement.dataset.btModern = targetState;
      if (typeof onMidpoint === "function") onMidpoint();
      if (typeof onComplete === "function") onComplete();
      active = false;
      return Promise.resolve();
    }

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--fc-morph-origin-x", `${Math.round(originX)}px`);
    rootStyle.setProperty("--fc-morph-origin-y", `${Math.round(originY)}px`);
    rootStyle.setProperty("--fc-morph-duration", `${duration}ms`);

    const stage = document.createElement("div");
    stage.className = "fc-morph-stage";
    stage.setAttribute("aria-hidden", "true");
    stage.dataset.direction = targetState;
    stage.innerHTML = [
      '<div class="fc-morph-wave fc-morph-wave--green"></div>',
      '<div class="fc-morph-wave fc-morph-wave--gold"></div>',
      '<div class="fc-morph-wave fc-morph-wave--surface"></div>'
    ].join("");

    document.body.appendChild(stage);

    return new Promise((resolve) => {
      const midpointMs = Math.round(duration * 0.42);
      setTimeout(() => {
        document.documentElement.dataset.btModern = targetState;
        if (typeof onMidpoint === "function") onMidpoint();
      }, midpointMs);

      setTimeout(() => {
        stage.remove();
        active = false;
        if (typeof onComplete === "function") onComplete();
        resolve();
      }, duration + 180);
    });
  }

  globalThis.FurcoatMorph = { trigger };
})();
