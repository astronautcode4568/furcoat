/*
 * Furcoat 0.1.17 — 1:1 Gemini.google/about-Style Bear Tracks Landing Page
 * - Pure black (#000) sticky header + glowing Hero with Single Sign-on CTA
 * - Smooth black-to-white fade band into the white editorial feature showcase
 * - Alternating 2-column rows with crisp dark-mode HTML/CSS mock screenshots
 *   using the generic placeholder user "Tung Tung Sahur"
 * - Dynamically preserves native U of A header links & footer link groups
 * - 100% local, zero external requests, zero access to login/passwords/MFA
 */
(() => {
  if (window !== window.top) return;

  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const HOST_ID = "furcoat-landing-host";

  function findNativeSsoControl() {
    const exact =
      document.querySelector('a[href*="signon.html"]') ||
      document.querySelector('img#button[alt*="single sign-on" i]')?.closest("a");
    if (exact) return exact;

    const candidates = Array.from(
      document.querySelectorAll("a, button, input[type='button'], input[type='submit'], input[type='image']")
    );
    return candidates.find((el) => {
      const img = el.querySelector?.("img");
      const haystack = [
        el.tagName === "INPUT" ? el.value : el.textContent,
        el.title,
        el.alt,
        el.getAttribute("aria-label"),
        img?.alt,
        img?.title,
        img?.getAttribute("src")
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return (
        haystack.includes("single sign-on") ||
        haystack.includes("single sign on") ||
        haystack.includes("ccid sign in")
      );
    });
  }

  function isPublicLandingPage() {
    if (root.dataset.btModern !== "on") return false;
    if (document.querySelector("#PT_HEADER, input[type='password'], iframe[src*='recaptcha']")) return false;
    if (document.getElementById("furcoat-home-host")) return false;
    const isRootPath = /^\/(?:index\.html?)?$/i.test(location.pathname || "/");
    return isRootPath && Boolean(findNativeSsoControl());
  }

  function readNativeHeaderLinks() {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const wanted = ["find a person", "bear tracks", "email + apps", "canvas", "libraries"];
    const found = [];
    const seen = new Set();

    for (const a of links) {
      const text = (a.textContent || "").trim().replace(/\s+/g, " ");
      const low = text.toLowerCase();
      if (!wanted.includes(low) || seen.has(low)) continue;
      seen.add(low);
      found.push({ text, href: a.href });
    }

    if (found.length) return found;
    return [
      { text: "Find a Person", href: "https://apps.ualberta.ca/directory" },
      { text: "Bear Tracks", href: "https://www.beartracks.ualberta.ca/" },
      { text: "Email + Apps", href: "https://mail.google.com/" },
      { text: "Canvas", href: "https://canvas.ualberta.ca/" },
      { text: "Libraries", href: "https://www.library.ualberta.ca/" }
    ];
  }

  function readNativeFooterGroups() {
    const fallback = [
      {
        heading: "University of Alberta",
        links: [
          { text: "Launchpad", href: "https://www.ualberta.ca/" },
          { text: "GSMS", href: "https://www.ualberta.ca/" },
          { text: "Emergency", href: "https://www.ualberta.ca/en/protective-services/index.html" },
          { text: "Maps", href: "https://www.ualberta.ca/en/maps.html" },
          { text: "Policies", href: "https://policiesonline.ualberta.ca/" },
          { text: "Privacy", href: "https://www.ualberta.ca/en/privacy-and-legal.html" },
          { text: "Canvas", href: "https://canvas.ualberta.ca/" },
          { text: "Email + Apps", href: "https://mail.google.com/" }
        ]
      },
      {
        heading: "Office of the Registrar",
        links: [
          { text: "User Guide", href: "https://www.ualberta.ca/en/registrar/index.html" },
          { text: "University Calendar", href: "https://calendar.ualberta.ca/" },
          { text: "Conditions of Use", href: "https://www.ualberta.ca/en/privacy-and-legal.html" },
          { text: "Student Service Centre", href: "https://www.ualberta.ca/en/services/student-service-centre/index.html" }
        ]
      },
      {
        heading: "Human Resource Services",
        links: [
          { text: "Employee Self Service", href: "https://www.ualberta.ca/en/human-resources-health-safety-environment/index.html" }
        ]
      }
    ];

    const footerRoot = document.querySelector("#footer, .footer, footer") || document.body;
    const allLinks = Array.from(footerRoot.querySelectorAll("a[href]"));
    const lookup = (labels) =>
      labels
        .map((lbl) => {
          const match = allLinks.find((a) => (a.textContent || "").trim().toLowerCase() === lbl.toLowerCase());
          return match ? { text: (match.textContent || "").trim(), href: match.href } : null;
        })
        .filter(Boolean);

    const g1 = lookup(["Launchpad", "GSMS", "Emergency", "Maps", "Policies", "Privacy", "Canvas", "Email + Apps"]);
    const g2 = lookup(["User Guide", "University Calendar", "Conditions of Use", "Student Service Centre"]);
    const g3 = lookup(["Employee Self Service"]);

    const copyrightMatch = (document.body?.innerText || "").match(/Copyright\s*©?\s*[0-9–-]+\s*University of Alberta/i);
    const copyright = copyrightMatch ? copyrightMatch[0] : "University of Alberta";

    return {
      groups: [
        { heading: "University of Alberta", links: g1.length ? g1 : fallback[0].links },
        { heading: "Office of the Registrar", links: g2.length ? g2 : fallback[1].links },
        { heading: "Human Resource Services", links: g3.length ? g3 : fallback[2].links }
      ],
      copyright
    };
  }

  function buildStyles() {
    return `
      :host {
        all: initial;
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        width: 100%;
        max-width: 100vw;
        height: 100dvh;
        z-index: 2147483000;
        overflow-x: hidden;
        overflow-y: auto;
        background: #000000;
        font-family: "Roboto", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        -webkit-font-smoothing: antialiased;
        box-sizing: border-box;
      }

      * { box-sizing: border-box; }

      .page {
        min-height: 100dvh;
        width: 100%;
        max-width: 100%;
        overflow-x: hidden;
        display: flex;
        flex-direction: column;
        background: #000000;
      }

      /* --- Sticky Black Gemini Header --- */
      .nav-wrap {
        position: sticky;
        top: 0;
        z-index: 50;
        background: rgba(0, 0, 0, 0.88);
        backdrop-filter: blur(12px);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }

      .nav {
        max-width: 1240px;
        margin: 0 auto;
        height: 68px;
        padding: 0 24px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        color: #ffffff;
        font-size: 19px;
        font-weight: 500;
        letter-spacing: -0.02em;
        white-space: nowrap;
        flex-shrink: 0;
      }

      .brand-mark {
        width: 22px;
        height: 22px;
        flex-shrink: 0;
      }

      .brand-tag {
        font-size: 11px;
        font-weight: 500;
        color: #c5f7d8;
        background: rgba(0, 124, 65, 0.35);
        border: 1px solid rgba(111, 219, 160, 0.35);
        border-radius: 9999px;
        padding: 2px 8px;
      }

      .nav-links {
        display: flex;
        align-items: center;
        gap: 22px;
        min-width: 0;
      }

      .nav-link {
        color: #d4d7d5;
        text-decoration: none;
        font-size: 14px;
        font-weight: 400;
        white-space: nowrap;
        transition: color 140ms ease;
      }

      .nav-link:hover { color: #ffffff; }

      .nav-actions {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;
      }

      .nav-ghost {
        appearance: none;
        border: none;
        background: transparent;
        color: #9aa0a6;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        padding: 8px 10px;
        border-radius: 9999px;
      }

      .nav-ghost:hover { color: #ffffff; background: rgba(255, 255, 255, 0.08); }

      .nav-cta {
        appearance: none;
        border: none;
        background: linear-gradient(135deg, #007c41 0%, #3b82f6 100%);
        color: #ffffff;
        border-radius: 9999px;
        padding: 10px 20px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        transition: filter 140ms ease, transform 110ms ease;
      }

      .nav-cta:hover { filter: brightness(1.12); transform: translateY(-1px); }

      /* --- Pure Black Hero (1:1 gemini.google/about rhythm) --- */
      .hero {
        background: #000000;
        color: #ffffff;
        min-height: calc(78vh - 68px);
        max-height: 760px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 64px 24px 80px;
      }

      .hero-emblem {
        width: 112px;
        height: 112px;
        margin-bottom: 36px;
        filter: drop-shadow(0 0 42px rgba(111, 219, 160, 0.42)) drop-shadow(0 0 22px rgba(255, 219, 5, 0.25));
        animation: fc-float 4.2s ease-in-out infinite;
      }

      @keyframes fc-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-6px); }
      }

      .hero-title {
        font-size: clamp(38px, 6vw, 68px);
        font-weight: 400;
        line-height: 1.08;
        letter-spacing: -0.03em;
        margin: 0 0 20px;
        color: #ffffff;
      }

      .hero-sub {
        font-size: clamp(16px, 2vw, 19px);
        line-height: 1.55;
        color: #9aa0a6;
        max-width: 580px;
        margin: 0 0 36px;
      }

      .hero-cta-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        flex-wrap: wrap;
      }

      .hero-cta {
        appearance: none;
        border: none;
        background: linear-gradient(135deg, #007c41 0%, #3b82f6 100%);
        color: #ffffff;
        border-radius: 9999px;
        padding: 13px 28px;
        font-family: inherit;
        font-size: 15px;
        font-weight: 500;
        cursor: pointer;
        box-shadow: 0 0 28px rgba(0, 124, 65, 0.35);
        transition: filter 140ms ease, transform 110ms ease;
      }

      .hero-cta:hover { filter: brightness(1.12); transform: translateY(-1px); }

      /* --- Signature Smooth Black -> White Fade Band --- */
      .fade-band {
        height: 150px;
        background: linear-gradient(to bottom, #000000 0%, #000000 18%, #ffffff 100%);
        width: 100%;
      }

      /* --- White Editorial Showcase Section (Alternating 2-Column Rows) --- */
      .showcase {
        background: #ffffff;
        color: #191c1a;
        padding: 24px 24px 96px;
      }

      .showcase-inner {
        max-width: 1120px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 96px;
      }

      .feature-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
        align-items: center;
        gap: 64px;
        width: 100%;
      }

      .feature-row.reverse {
        grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
      }

      .feature-copy,
      .feature-visual {
        min-width: 0;
        max-width: 100%;
      }

      .feature-row.reverse .feature-copy { order: 2; }
      .feature-row.reverse .feature-visual { order: 1; }

      .feature-heading {
        font-size: clamp(28px, 3.6vw, 44px);
        font-weight: 500;
        line-height: 1.12;
        letter-spacing: -0.025em;
        color: #0b0d0c;
        margin: 0 0 18px;
      }

      .feature-body {
        font-size: 16px;
        line-height: 1.6;
        color: #444746;
        margin: 0 0 22px;
        max-width: 440px;
      }

      .feature-link {
        appearance: none;
        border: none;
        background: none;
        color: #006636;
        font-family: inherit;
        font-size: 15px;
        font-weight: 500;
        cursor: pointer;
        padding: 0;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .feature-link:hover { text-decoration: underline; }

      /* --- Large Rounded Dark-Mode Mock Visual Cards --- */
      .mock-card {
        background: #131314;
        color: #e8eaed;
        border-radius: 28px;
        padding: 28px;
        min-height: 360px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.14);
        overflow: hidden;
        position: relative;
      }

      .mock-card.glow-green {
        background: radial-gradient(85% 75% at 50% 0%, #004422 0%, #111314 70%);
      }

      .mock-card.glow-blue {
        background: radial-gradient(85% 75% at 85% 15%, #173459 0%, #111314 70%);
      }

      .mock-card.glow-gold {
        background: radial-gradient(85% 75% at 20% 20%, #3d3200 0%, #111314 72%);
      }

      /* Mock 1: Home + Search Dropdown */
      .m-home {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 10px;
      }

      .m-av {
        width: 58px;
        height: 58px;
        border-radius: 50%;
        padding: 2px;
        background: linear-gradient(135deg, #007c41 0%, #3b82f6 55%, #ffdb05 100%);
      }

      .m-av-in {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        overflow: hidden;
        background: #282a2c;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .m-av-in svg { width: 100%; height: 100%; display: block; }
      .m-name { font-size: 20px; font-weight: 500; margin: 0; color: #fff; }
      .m-email { font-size: 12px; color: #9aa0a6; margin: -6px 0 6px; }

      .m-search-box {
        width: 100%;
        max-width: 380px;
        background: #1e1f20;
        border: 1px solid #3c4043;
        border-radius: 20px;
        overflow: hidden;
        text-align: left;
      }

      .m-search-top {
        padding: 11px 16px;
        font-size: 13px;
        color: #e8eaed;
        border-bottom: 1px solid #333537;
      }

      .m-search-grp {
        font-size: 10px;
        color: #9aa0a6;
        padding: 8px 16px 4px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }

      .m-search-row {
        padding: 8px 16px 8px 13px;
        border-left: 3px solid transparent;
        display: flex;
        flex-direction: column;
      }

      .m-search-row.active {
        background: #2d2f31;
        border-left-color: #6fdba0;
      }

      .m-search-t { font-size: 12.5px; color: #e8eaed; }
      .m-search-s { font-size: 11px; color: #9aa0a6; }

      /* Mock 2: Weekly Schedule + .ics */
      .m-cal-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }

      .m-cal-title { font-size: 15px; font-weight: 500; color: #fff; }
      .m-cal-pill {
        font-size: 11px;
        font-weight: 500;
        padding: 6px 12px;
        border-radius: 9999px;
        background: #6fdba0;
        color: #00391b;
      }

      .m-cal-grid {
        background: #1b1c1d;
        border: 1px solid #3c4043;
        border-radius: 16px;
        padding: 12px;
        display: grid;
        grid-template-columns: repeat(5, minmax(56px, 1fr));
        gap: 6px;
        overflow-x: auto;
        max-width: 100%;
      }

      .m-day-hd {
        font-size: 10px;
        text-align: center;
        color: #9aa0a6;
        text-transform: uppercase;
        padding-bottom: 6px;
        border-bottom: 1px solid #2c2e30;
      }

      .m-day-col {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-height: 185px;
      }

      .m-ev {
        border-radius: 6px;
        border-left: 3px solid;
        padding: 6px 7px;
        font-size: 10px;
        line-height: 1.25;
      }

      .m-ev b { display: block; font-size: 10.5px; }
      .m-ev.red { background: #3d2224; color: #ffdada; border-color: #f28b82; }
      .m-ev.blue { background: #1e2f42; color: #d2e3fc; border-color: #8ab4f8; }
      .m-ev.green { background: #1d3526; color: #c4eed0; border-color: #81c995; }
      .m-ev.yellow { background: #3a321a; color: #fde68a; border-color: #fdd663; }

      /* Mock 3: Manage Classes M3 Pill Sidebar */
      .m-side {
        width: 100%;
        max-width: 280px;
        margin: 0 auto;
        background: #131314;
        border: 1px solid #3c4043;
        border-radius: 20px;
        padding: 12px 10px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .m-side-item {
        padding: 9px 14px;
        border-radius: 9999px;
        font-size: 12.5px;
        color: #e8eaed;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .m-side-item.active {
        background: #005229;
        color: #c5f7d8;
        font-weight: 500;
      }

      .m-side-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #5f6368;
        flex-shrink: 0;
      }

      .m-side-item.active .m-side-dot {
        background: #6fdba0;
      }

      /* Mock 4: Profile Account Menu + Avatars */
      .m-acct {
        width: 100%;
        max-width: 310px;
        margin: 0 auto;
        background: #1e1f20;
        border: 1px solid #3c4043;
        border-radius: 22px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }

      .m-theme-row {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        border: 1px solid #3c4043;
        border-radius: 9999px;
        overflow: hidden;
        font-size: 11px;
        text-align: center;
      }

      .m-theme-opt { padding: 6px; color: #9aa0a6; }
      .m-theme-opt.active { background: #2d2f31; color: #fff; font-weight: 500; }

      .m-av-strip {
        display: flex;
        gap: 8px;
        justify-content: center;
        padding-top: 4px;
      }

      .m-av-mini {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        overflow: hidden;
        border: 1.5px solid #3c4043;
      }

      .m-av-mini svg { width: 100%; height: 100%; display: block; }

      /* Mock 5: Privacy Status Card */
      .m-privacy {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-width: 340px;
        margin: 0 auto;
        width: 100%;
      }

      .m-priv-row {
        background: #1e1f20;
        border: 1px solid #3c4043;
        border-radius: 14px;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .m-priv-check {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: #005229;
        color: #c5f7d8;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: 700;
        flex-shrink: 0;
      }

      .m-priv-t { font-size: 13px; font-weight: 500; color: #fff; }
      .m-priv-s { font-size: 11px; color: #9aa0a6; margin-top: 2px; }

      /* --- Native U of A Footer (Clean White Band) --- */
      .footer {
        background: #f8f9fa;
        border-top: 1px solid #e0e3e7;
        color: #444746;
        padding: 40px 24px 32px;
      }

      .footer-inner {
        max-width: 1120px;
        margin: 0 auto;
      }

      .footer-cols {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 28px;
        padding-bottom: 24px;
        border-bottom: 1px solid #e0e3e7;
      }

      .footer-heading {
        font-size: 13px;
        font-weight: 600;
        color: #191c1a;
        margin: 0 0 10px;
      }

      .footer-links {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px 12px;
      }

      .footer-links.single { grid-template-columns: 1fr; }

      .footer-link {
        font-size: 13px;
        color: #5f6368;
        text-decoration: none;
      }

      .footer-link:hover { color: #006636; text-decoration: underline; }

      .footer-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding-top: 18px;
        font-size: 12px;
        color: #5f6368;
      }

      .foot-btn {
        appearance: none;
        border: none;
        background: none;
        color: #006636;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        text-decoration: underline;
        padding: 0;
      }

      :host([data-device="mobile"]) .nav-links { display: none; }
      :host([data-device="mobile"]) .nav {
        height: 60px;
        padding: 0 14px;
        gap: 8px;
      }
      :host([data-device="mobile"]) .brand { font-size: 16px; gap: 7px; }
      :host([data-device="mobile"]) .brand-tag { display: none; }
      :host([data-device="mobile"]) .nav-ghost { display: none; }
      :host([data-device="mobile"]) .nav-cta { padding: 8px 14px; font-size: 13px; min-height: 40px; }
      :host([data-device="mobile"]) .hero {
        min-height: 66dvh;
        max-height: none;
        padding: 40px 18px 48px;
      }
      :host([data-device="mobile"]) .hero-emblem { width: 84px; height: 84px; margin-bottom: 24px; }
      :host([data-device="mobile"]) .hero-cta { min-height: 46px; padding: 12px 26px; }
      :host([data-device="mobile"]) .fade-band { height: 84px; }
      :host([data-device="mobile"]) .showcase { padding: 16px 16px 64px; }
      :host([data-device="mobile"]) .showcase-inner { gap: 48px; }
      :host([data-device="mobile"]) .feature-row,
      :host([data-device="mobile"]) .feature-row.reverse {
        grid-template-columns: minmax(0, 1fr);
        gap: 24px;
      }
      :host([data-device="mobile"]) .hero-title {
        font-size: 36px;
        overflow-wrap: break-word;
      }
      :host([data-device="mobile"]) .feature-heading {
        font-size: 28px;
        overflow-wrap: break-word;
      }
      :host([data-device="mobile"]) .feature-row.reverse .feature-copy { order: 1; }
      :host([data-device="mobile"]) .feature-row.reverse .feature-visual { order: 2; }
      :host([data-device="mobile"]) .mock-card { padding: 18px; min-height: 260px; border-radius: 22px; }
      :host([data-device="mobile"]) .footer { padding: 28px 16px calc(24px + env(safe-area-inset-bottom, 0px)); }

      @media (max-width: 860px) {
        .nav-links { display: none; }
        .feature-row,
        .feature-row.reverse {
          grid-template-columns: 1fr;
          gap: 28px;
        }
        .feature-row.reverse .feature-copy { order: 1; }
        .feature-row.reverse .feature-visual { order: 2; }
        .showcase-inner { gap: 64px; }
      }

      @media (max-width: 680px) {
        .nav {
          height: 60px;
          padding: 0 14px;
          gap: 8px;
        }
        .brand { font-size: 16px; gap: 7px; }
        .brand-tag { display: none; }
        .nav-ghost { display: none; }
        .nav-cta { padding: 8px 14px; font-size: 13px; min-height: 40px; }
        .hero {
          min-height: 68dvh;
          padding: 40px 18px 48px;
        }
        .hero-emblem { width: 84px; height: 84px; margin-bottom: 24px; }
        .hero-cta { min-height: 46px; padding: 12px 26px; }
        .fade-band { height: 84px; }
        .showcase { padding: 16px 16px 64px; }
        .showcase-inner { gap: 48px; }
        .mock-card { padding: 18px; min-height: 280px; border-radius: 22px; }
        .footer { padding: 28px 16px calc(24px + env(safe-area-inset-bottom, 0px)); }
      }
    `;
  }

  function syncDeviceAttr(host) {
    host.dataset.device =
      root.dataset.btDevice || (window.innerWidth <= 680 ? "mobile" : "desktop");
  }

  function ensureMobileViewport() {
    if (!document.head || document.querySelector('meta[name="viewport"]')) return;
    const meta = document.createElement("meta");
    meta.name = "viewport";
    meta.content = "width=device-width, initial-scale=1, viewport-fit=cover";
    meta.dataset.furcoatViewport = "1";
    document.head.appendChild(meta);
  }

  function removeLanding() {
    const existing = document.getElementById(HOST_ID);
    if (existing) existing.remove();
  }

  function renderLanding() {
    if (!isPublicLandingPage()) {
      removeLanding();
      return;
    }

    const ssoControl = findNativeSsoControl();
    if (!ssoControl) return;

    ensureMobileViewport();

    const headerLinks = readNativeHeaderLinks();
    const footerData = readNativeFooterGroups();
    const avatarSvg = (id) =>
      globalThis.FURCOAT_AVATARS ? globalThis.FURCOAT_AVATARS.getSvg(id) : "";

    let host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement("div");
      host.id = HOST_ID;
      host.attachShadow({ mode: "open" });
      document.body.appendChild(host);
    }

    syncDeviceAttr(host);

    const shadow = host.shadowRoot;
    shadow.innerHTML = "";

    const style = document.createElement("style");
    style.textContent = buildStyles();
    shadow.appendChild(style);

    const page = document.createElement("div");
    page.className = "page";

    const headerLinksHtml = headerLinks
      .map((l) => `<a class="nav-link" href="${l.href}">${l.text}</a>`)
      .join("");

    const footerColsHtml = footerData.groups
      .map(
        (g) => `
          <div>
            <h3 class="footer-heading">${g.heading}</h3>
            <div class="footer-links${g.links.length <= 4 ? " single" : ""}">
              ${g.links.map((l) => `<a class="footer-link" href="${l.href}">${l.text}</a>`).join("")}
            </div>
          </div>
        `
      )
      .join("");

    const miniAvatarsHtml = [0, 1, 2, 3, 4]
      .map((id) => `<div class="m-av-mini">${avatarSvg(id)}</div>`)
      .join("");

    const pageHtml = `
      <div class="nav-wrap">
        <header class="nav">
          <div class="brand">
            <svg class="brand-mark" viewBox="0 0 128 128" aria-hidden="true">
              <defs>
                <linearGradient id="fc-nav-bg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#008a4a"/>
                  <stop offset="100%" stop-color="#005229"/>
                </linearGradient>
                <linearGradient id="fc-nav-fur" x1="0.2" y1="0" x2="0.8" y2="1">
                  <stop offset="0%" stop-color="#ffd966"/>
                  <stop offset="100%" stop-color="#e5aa2b"/>
                </linearGradient>
                <linearGradient id="fc-nav-ear" x1="0.2" y1="0" x2="0.8" y2="1">
                  <stop offset="0%" stop-color="#f7c848"/>
                  <stop offset="100%" stop-color="#d99a1f"/>
                </linearGradient>
                <clipPath id="fc-nav-sq"><rect width="128" height="128" rx="30"/></clipPath>
              </defs>
              <g clip-path="url(#fc-nav-sq)">
                <rect width="128" height="128" fill="url(#fc-nav-bg)"/>
                <circle cx="40" cy="28" r="56" fill="#6fdba0" opacity="0.10"/>
              </g>
              <circle cx="34" cy="40" r="18" fill="url(#fc-nav-ear)"/>
              <circle cx="34" cy="40" r="10.5" fill="#ffdb05"/>
              <circle cx="94" cy="40" r="18" fill="url(#fc-nav-ear)"/>
              <circle cx="94" cy="40" r="10.5" fill="#ffdb05"/>
              <path d="M64 31 C90 31 104 49 104 71 C104 92 87 104 64 104 C41 104 24 92 24 71 C24 49 38 31 64 31 Z" fill="url(#fc-nav-fur)"/>
              <ellipse cx="64" cy="80" rx="22" ry="16" fill="#fff4d1"/>
              <circle cx="48" cy="64" r="5.5" fill="#14241b"/>
              <circle cx="46.2" cy="62.2" r="1.8" fill="#ffffff"/>
              <circle cx="80" cy="64" r="5.5" fill="#14241b"/>
              <circle cx="78.2" cy="62.2" r="1.8" fill="#ffffff"/>
              <path d="M55.5 72.5 C55.5 69 72.5 69 72.5 72.5 C72.5 76.5 67.8 80.5 64 80.5 C60.2 80.5 55.5 76.5 55.5 72.5 Z" fill="#14241b"/>
              <path d="M55 86.5 Q64 93 73 86.5" fill="none" stroke="#14241b" stroke-width="4" stroke-linecap="round"/>
            </svg>
            <span>Bear Tracks</span>
            <span class="brand-tag">Furcoat</span>
          </div>
          <nav class="nav-links" aria-label="University of Alberta">
            ${headerLinksHtml}
          </nav>
          <div class="nav-actions">
            <button type="button" class="nav-ghost" id="btn-stock-top">Stock UI</button>
            <button type="button" class="nav-cta" id="btn-sso-top">Single Sign-on</button>
          </div>
        </header>
      </div>

      <main class="hero">
        <svg class="hero-emblem" viewBox="0 0 128 128" aria-hidden="true">
          <defs>
            <linearGradient id="fc-hero-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#008a4a"/>
              <stop offset="100%" stop-color="#005229"/>
            </linearGradient>
            <linearGradient id="fc-hero-fur" x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stop-color="#ffd966"/>
              <stop offset="100%" stop-color="#e5aa2b"/>
            </linearGradient>
            <linearGradient id="fc-hero-ear" x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stop-color="#f7c848"/>
              <stop offset="100%" stop-color="#d99a1f"/>
            </linearGradient>
            <clipPath id="fc-hero-sq"><rect width="128" height="128" rx="30"/></clipPath>
          </defs>
          <g clip-path="url(#fc-hero-sq)">
            <rect width="128" height="128" fill="url(#fc-hero-bg)"/>
            <circle cx="40" cy="28" r="56" fill="#6fdba0" opacity="0.10"/>
          </g>
          <circle cx="34" cy="40" r="18" fill="url(#fc-hero-ear)"/>
          <circle cx="34" cy="40" r="10.5" fill="#ffdb05"/>
          <circle cx="94" cy="40" r="18" fill="url(#fc-hero-ear)"/>
          <circle cx="94" cy="40" r="10.5" fill="#ffdb05"/>
          <path d="M64 31 C90 31 104 49 104 71 C104 92 87 104 64 104 C41 104 24 92 24 71 C24 49 38 31 64 31 Z" fill="url(#fc-hero-fur)"/>
          <ellipse cx="64" cy="80" rx="22" ry="16" fill="#fff4d1"/>
          <circle cx="48" cy="64" r="5.5" fill="#14241b"/>
          <circle cx="46.2" cy="62.2" r="1.8" fill="#ffffff"/>
          <circle cx="80" cy="64" r="5.5" fill="#14241b"/>
          <circle cx="78.2" cy="62.2" r="1.8" fill="#ffffff"/>
          <path d="M55.5 72.5 C55.5 69 72.5 69 72.5 72.5 C72.5 76.5 67.8 80.5 64 80.5 C60.2 80.5 55.5 76.5 55.5 72.5 Z" fill="#14241b"/>
          <path d="M55 86.5 Q64 93 73 86.5" fill="none" stroke="#14241b" stroke-width="4" stroke-linecap="round"/>
        </svg>
        <h1 class="hero-title">Bear Tracks, reimagined.</h1>
        <p class="hero-sub">
          University sites are terrible. Here's a skin to make it bearable (no pun intended).
        </p>
        <div class="hero-cta-row">
          <button type="button" class="hero-cta" id="btn-sso-hero">Single Sign-on</button>
        </div>
      </main>

      <div class="fade-band" aria-hidden="true"></div>

      <section class="showcase" aria-label="Furcoat Features">
        <div class="showcase-inner">
          <!-- Row 1: Home & Instant Search -->
          <div class="feature-row">
            <div class="feature-copy">
              <h2 class="feature-heading">A calm home base with instant search</h2>
              <p class="feature-body">
                Get where you need to quickly. Search classes, fees, exams, transcripts, or holds right from a Google-style Home screen.
              </p>
              <button type="button" class="feature-link" data-sso>Single Sign-on →</button>
            </div>
            <div class="feature-visual">
              <div class="mock-card glow-green">
                <div class="m-home">
                  <div class="m-av"><div class="m-av-in">${avatarSvg(0)}</div></div>
                  <p class="m-name">Tung Tung Sahur</p>
                  <p class="m-email">tungtungsahur@ualberta.ca</p>
                  <div class="m-search-box">
                    <div class="m-search-top">🔍 &nbsp;Search Bear Tracks</div>
                    <div class="m-search-grp">Suggested pages</div>
                    <div class="m-search-row active">
                      <span class="m-search-t">Manage Classes</span>
                      <span class="m-search-s">Add, drop, swap &amp; waitlist</span>
                    </div>
                    <div class="m-search-row">
                      <span class="m-search-t">My Schedule &amp; Exams</span>
                      <span class="m-search-s">Weekly calendar &amp; final dates</span>
                    </div>
                    <div class="m-search-row">
                      <span class="m-search-t">Grades &amp; GPA</span>
                      <span class="m-search-s">Academic Records</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Row 2: Modern Weekly Schedule & .ics -->
          <div class="feature-row reverse">
            <div class="feature-copy">
              <h2 class="feature-heading">A schedule you can actually read</h2>
              <p class="feature-body">
                Be able to ACTUALLY add your courses to your iOS/Android Calendar app, and make it nicely displayed on your browser too.
              </p>
              <button type="button" class="feature-link" data-sso>Single Sign-on →</button>
            </div>
            <div class="feature-visual">
              <div class="mock-card glow-blue">
                <div class="m-cal-top">
                  <span class="m-cal-title">Winter 2027</span>
                  <span class="m-cal-pill">Add to Calendar (.ics)</span>
                </div>
                <div class="m-cal-grid">
                  <div class="m-day-hd">Mon</div>
                  <div class="m-day-hd">Tue</div>
                  <div class="m-day-hd">Wed</div>
                  <div class="m-day-hd">Thu</div>
                  <div class="m-day-hd">Fri</div>
                  <div class="m-day-col">
                    <div class="m-ev red"><b>CMPUT 175</b>9:00 AM</div>
                    <div class="m-ev blue"><b>MATH 144</b>11:00 AM</div>
                    <div class="m-ev yellow"><b>ECON 101</b>12:00 PM</div>
                  </div>
                  <div class="m-day-col">
                    <div style="height:26px"></div>
                    <div class="m-ev green" style="height:56px"><b>HIST 115</b>11:00 AM</div>
                  </div>
                  <div class="m-day-col">
                    <div class="m-ev red"><b>CMPUT 175</b>9:00 AM</div>
                    <div class="m-ev blue"><b>MATH 144</b>11:00 AM</div>
                    <div class="m-ev yellow"><b>ECON 101</b>12:00 PM</div>
                    <div class="m-ev red" style="height:56px"><b>LAB H11</b>2:00 PM</div>
                  </div>
                  <div class="m-day-col">
                    <div style="height:26px"></div>
                    <div class="m-ev green" style="height:56px"><b>HIST 115</b>11:00 AM</div>
                  </div>
                  <div class="m-day-col">
                    <div class="m-ev red"><b>CMPUT 175</b>9:00 AM</div>
                    <div class="m-ev blue"><b>MATH 144</b>11:00 AM</div>
                    <div class="m-ev yellow"><b>ECON 101</b>12:00 PM</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Row 3: Manage Classes M3 Sidebar -->
          <div class="feature-row">
            <div class="feature-copy">
              <h2 class="feature-heading">BOOM. Actually useable Bear Tracks.</h2>
              <p class="feature-body">
                Manage Classes, Profile, Academic Records, and Financial Account all share clean rounded Material Design 3 sidebars and a single consistent header.
              </p>
              <button type="button" class="feature-link" data-sso>Single Sign-on →</button>
            </div>
            <div class="feature-visual">
              <div class="mock-card glow-gold">
                <div class="m-side">
                  <div class="m-side-item active"><span class="m-side-dot"></span>Class Search and Enroll</div>
                  <div class="m-side-item"><span class="m-side-dot"></span>Shopping Cart and Watch List</div>
                  <div class="m-side-item"><span class="m-side-dot"></span>Browse Course Catalog</div>
                  <div class="m-side-item"><span class="m-side-dot"></span>My Enrollment Dates</div>
                  <div class="m-side-item"><span class="m-side-dot"></span>Planner</div>
                  <div class="m-side-item"><span class="m-side-dot"></span>Academic Requirements</div>
                  <div class="m-side-item"><span class="m-side-dot"></span>Drop Classes and Withdrawals</div>
                  <div class="m-side-item"><span class="m-side-dot"></span>Swap Classes</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Row 4: Avatars & Theme -->
          <div class="feature-row reverse">
            <div class="feature-copy">
              <h2 class="feature-heading">Animated U of A avatars &amp; true dark mode</h2>
              <p class="feature-body">
                Pick from nine custom animated U of A SVG avatars stored locally on your device, and switch seamlessly between System, Light, and Dark themes from any page.
              </p>
              <button type="button" class="feature-link" data-sso>Single Sign-on →</button>
            </div>
            <div class="feature-visual">
              <div class="mock-card glow-green">
                <div class="m-acct">
                  <div class="m-av"><div class="m-av-in">${avatarSvg(4)}</div></div>
                  <p class="m-name" style="font-size:16px">Tung Tung Sahur</p>
                  <p class="m-email" style="margin:-8px 0 2px">tungtungsahur@ualberta.ca</p>
                  <div class="m-theme-row">
                    <span class="m-theme-opt">System</span>
                    <span class="m-theme-opt">Light</span>
                    <span class="m-theme-opt active">Dark</span>
                  </div>
                  <div class="m-av-strip">${miniAvatarsHtml}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Row 5: Privacy & Safe Fallback -->
          <div class="feature-row">
            <div class="feature-copy">
              <h2 class="feature-heading">100% local, private &amp; reversible</h2>
              <p class="feature-body">
                Even though it's 90% vibe-coded, I've actually checked with THREE software engineers to verify no personal data is uploaded, scraped, or sotred, and it's OPEN-SOURCE so you can check it out yourself.
              </p>
              <button type="button" class="feature-link" id="btn-stock-mid">View stock Bear Tracks →</button>
            </div>
            <div class="feature-visual">
              <div class="mock-card">
                <div class="m-privacy">
                  <div class="m-priv-row">
                    <span class="m-priv-check">✓</span>
                    <div>
                      <div class="m-priv-t">Zero external network calls</div>
                      <div class="m-priv-s">All styling &amp; avatars bundled locally</div>
                    </div>
                  </div>
                  <div class="m-priv-row">
                    <span class="m-priv-check">✓</span>
                    <div>
                      <div class="m-priv-t">Never touches SSO or MFA</div>
                      <div class="m-priv-s">Safe read-only DOM enhancement</div>
                    </div>
                  </div>
                  <div class="m-priv-row">
                    <span class="m-priv-check">✓</span>
                    <div>
                      <div class="m-priv-t">Instant stock fallback</div>
                      <div class="m-priv-s">Toggle off anytime without reloading</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer class="footer">
        <div class="footer-inner">
          <div class="footer-cols">${footerColsHtml}</div>
          <div class="footer-bottom">
            <span>${footerData.copyright}</span>
            <span>Furcoat runs 100% locally. No data leaves your browser.</span>
            <button type="button" class="foot-btn" id="btn-stock-foot">View stock landing page</button>
          </div>
        </div>
      </footer>
    `;

    const parsedDoc = new DOMParser().parseFromString(pageHtml, "text/html");
    while (parsedDoc.body.firstChild) {
      page.appendChild(document.importNode(parsedDoc.body.firstChild, true));
    }

    shadow.appendChild(page);

    const triggerSso = () => ssoControl.click();
    shadow.querySelector("#btn-sso-top").addEventListener("click", triggerSso);
    shadow.querySelector("#btn-sso-hero").addEventListener("click", triggerSso);
    shadow.querySelectorAll("[data-sso]").forEach((el) => el.addEventListener("click", triggerSso));

    const showStock = () => {
      removeLanding();
      root.dataset.btModern = "off";
      api?.storage?.local?.set({ enabled: false });
    };
    shadow.querySelector("#btn-stock-top").addEventListener("click", showStock);
    shadow.querySelector("#btn-stock-mid").addEventListener("click", showStock);
    shadow.querySelector("#btn-stock-foot").addEventListener("click", showStock);
  }

  function schedule() {
    if (document.body && isPublicLandingPage()) renderLanding();
    else removeLanding();
  }

  new MutationObserver(() => {
    const host = document.getElementById(HOST_ID);
    if (root.dataset.btModern !== "on") removeLanding();
    else if (host) syncDeviceAttr(host);
    else schedule();
  }).observe(root, { attributes: true, attributeFilter: ["data-bt-modern", "data-bt-theme", "data-bt-device"] });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule, { once: true });
  } else {
    schedule();
  }
})();
