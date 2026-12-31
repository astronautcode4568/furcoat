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
