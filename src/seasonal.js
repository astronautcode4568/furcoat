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
