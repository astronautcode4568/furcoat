/*
 * Furcoat Website JS — Lightweight vanilla JS (zero dependencies, zero network calls)
 */
(() => {
  const RELEASE_URL = "https://github.com/astronautcode4568/furcoat/releases/latest";
  const FIREFOX_AMO_URL = "https://addons.mozilla.org/en-US/firefox/addon/furcoat/";
  const FIREFOX_AMO_APPROVED = false; // Flip to true once Mozilla AMO approves listing

  function detectEnvironment() {
    const ua = navigator.userAgent || "";
    const platform = (navigator.userAgentData?.platform || navigator.platform || "").toLowerCase();
    const isIPadDesktopUA =
      /macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1;
    const isTouchMobile =
      /android|iphone|ipad|ipod|mobile/i.test(ua) ||
      isIPadDesktopUA ||
      (navigator.userAgentData && navigator.userAgentData.mobile === true);

    let os = "other";
    let osLabel = "Desktop OS";
    if (/android/i.test(ua)) {
      os = "android";
      osLabel = "Android";
    } else if (/iphone|ipad|ipod/i.test(ua) || isIPadDesktopUA) {
      os = "ios";
      osLabel = isIPadDesktopUA || /ipad/i.test(ua) ? "iPadOS" : "iOS";
    } else if (/win/i.test(platform) || /windows/i.test(ua)) {
      os = "windows";
      osLabel = "Windows";
    } else if (/mac/i.test(platform) || /macintosh|mac os x/i.test(ua)) {
      os = "macos";
      osLabel = "macOS";
    } else if (/linux|x11/i.test(platform) || /linux/i.test(ua)) {
      os = "debian";
      osLabel = "Linux / Debian 11";
    }

    const isInAppBrowser =
      /instagram|fban|fbav|fb_iab|twitter|snapchat|discord|line\/|tiktok|musical_ly|micromessenger|gsa\//i.test(
        ua
      );

    let browser = "other";
    let browserLabel = "Other browser";
    if (isInAppBrowser) {
      browser = "inapp";
      browserLabel = "In-app browser";
    } else if (/edg\/|edgios/i.test(ua)) {
      browser = "edge";
      browserLabel = "Microsoft Edge";
    } else if (/opr\/|opios|opera/i.test(ua)) {
      browser = "opera";
      browserLabel = "Opera";
    } else if (/zen\//i.test(ua)) {
      browser = "zen";
      browserLabel = "Zen Browser";
    } else if (/firefox|fxios/i.test(ua)) {
      browser = "firefox";
      browserLabel = "Firefox";
    } else if (navigator.brave && typeof navigator.brave.isBrave === "function") {
      browser = "brave";
      browserLabel = "Brave";
    } else if (/vivaldi/i.test(ua)) {
      browser = "vivaldi";
      browserLabel = "Vivaldi";
    } else if (/chrome|crios/i.test(ua)) {
      browser = "chrome";
      browserLabel = "Google Chrome";
    } else if (/safari/i.test(ua)) {
      browser = "safari";
      browserLabel = "Safari";
    }

    const isIOSSafari =
      os === "ios" &&
      browser === "safari" &&
      /version\//i.test(ua) &&
      !isInAppBrowser;

    const osParam = os === "debian" ? "debian" : "windows";
    let recommendedGuide = `install/other-browsers.html?os=${osParam}`;
    let cardKey = "other";

    if (os === "ios") {
      recommendedGuide = "install/ios.html";
      cardKey = "ios";
    } else if (browser === "chrome") {
      recommendedGuide = `install/chrome.html?os=${osParam}`;
      cardKey = "chrome";
    } else if (browser === "edge") {
      recommendedGuide = `install/edge.html?os=${osParam}`;
      cardKey = "edge";
    } else if (browser === "firefox" || browser === "zen") {
      recommendedGuide = `install/firefox.html?os=${osParam}`;
      cardKey = browser === "zen" ? "other" : "firefox";
    }

    return {
      isMobile: isTouchMobile,
      isIOSSafari,
      isInAppBrowser,
      os,
      osLabel,
      browser,
      browserLabel,
      osParam,
      cardKey,
      recommendedGuide,
      releaseUrl: RELEASE_URL
    };
  }

  // Mobile nav drawer
  function initMobileNav() {
    const btn = document.querySelector("[data-nav-toggle]");
    const drawer = document.querySelector("[data-mobile-drawer]");
    if (!btn || !drawer) return;
    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  }

  // Copy buttons (supports data-copy="literal" or data-copy-target="css-selector")
  function initCopyButtons() {
    document.querySelectorAll("[data-copy], [data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetSel = btn.getAttribute("data-copy-target");
        const targetEl = targetSel ? document.querySelector(targetSel) : null;
        const text = targetEl ? (targetEl.textContent || "").trim() : btn.getAttribute("data-copy") || "";
        if (!text) return;
        const orig = btn.textContent;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = "Copied!";
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          btn.textContent = "Copied!";
        }
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      });
    });
  }

  // OS Switcher Tabs (Windows / Debian 11)
  function initOsTabs() {
    const tabBtns = Array.from(document.querySelectorAll("[data-os-tab]"));
    const panels = Array.from(document.querySelectorAll("[data-os-panel]"));
    if (!tabBtns.length || !panels.length) return;

    function selectOs(os) {
      const target = os === "debian" ? "debian" : "windows";
      tabBtns.forEach((b) => {
        const active = b.getAttribute("data-os-tab") === target;
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        p.hidden = p.getAttribute("data-os-panel") !== target;
      });
      try {
        localStorage.setItem("fc_install_os", target);
      } catch {}
    }

    const urlOs = new URLSearchParams(location.search).get("os");
    let initial = urlOs;
    if (!initial) {
      try {
        initial = localStorage.getItem("fc_install_os");
      } catch {}
    }
    if (!initial) {
      initial = detectEnvironment().osParam;
    }
    selectOs(initial);

    tabBtns.forEach((b) => {
      b.addEventListener("click", () => selectOs(b.getAttribute("data-os-tab")));
    });
  }

  // Download page auto-detection UI
  function initDownloadDetection() {
    const banner = document.querySelector("[data-detect-banner]");
    if (!banner) return;

    const env = detectEnvironment();
    const osChip = banner.querySelector("[data-detect-os]");
    const brChip = banner.querySelector("[data-detect-browser]");
    const devChip = banner.querySelector("[data-detect-device]");
    const heading = banner.querySelector("[data-detect-heading]");
    const copy = banner.querySelector("[data-detect-copy]");
    const downloadBtn = banner.querySelector("[data-detect-download]");
    const guideBtn = banner.querySelector("[data-detect-guide]");
    const isGecko = env.browser === "firefox" || env.browser === "zen";

    if (devChip) devChip.textContent = env.isMobile ? "Mobile" : "Desktop";
    if (osChip) osChip.textContent = env.osLabel;
    if (brChip) brChip.textContent = env.browserLabel;

    const pendingNote = banner.querySelector("[data-pending-note]");
    if (isGecko && downloadBtn) {
      downloadBtn.textContent = "Install Firefox from Add-ons";
      if (FIREFOX_AMO_APPROVED) {
        downloadBtn.href = FIREFOX_AMO_URL;
      } else {
        downloadBtn.href = FIREFOX_AMO_URL;
        downloadBtn.classList.add("is-pending");
        downloadBtn.setAttribute("aria-disabled", "true");
        downloadBtn.setAttribute("data-pending-tip", "Still being approved by Mozilla");
        downloadBtn.addEventListener("click", (e) => e.preventDefault());
        if (pendingNote) pendingNote.hidden = false;
      }
    }

    if (env.isMobile) {
      if (env.os === "ios") {
        if (env.isIOSSafari) {
          if (heading) heading.textContent = "Install Furcoat on Safari (iOS)";
          if (copy) {
            copy.textContent =
              "You're already in Safari! Install Furcoat in 3 quick taps using the free Userscripts extension — 100% client-side, no server or proxy.";
          }
          if (downloadBtn) {
            downloadBtn.href = "install/ios.html";
            downloadBtn.removeAttribute("target");
            downloadBtn.removeAttribute("rel");
            downloadBtn.textContent = "Open iOS Safari Setup →";
          }
          if (guideBtn) {
            guideBtn.href = "downloads/furcoat.user.js";
            guideBtn.textContent = "Direct: furcoat.user.js";
          }
        } else {
          if (heading) heading.textContent = "Open this page in Safari first";
          if (copy) {
            copy.textContent =
              `You're viewing this in ${env.browserLabel} on ${env.osLabel}. Only Safari can run extensions on iPhone and iPad — tap below to open the guided Safari setup.`;
          }
          if (downloadBtn) {
            downloadBtn.href = "install/ios.html";
            downloadBtn.removeAttribute("target");
            downloadBtn.removeAttribute("rel");
            downloadBtn.textContent = "Open in Safari Guide →";
          }
          if (guideBtn) {
            guideBtn.href = "install/index.html";
            guideBtn.textContent = "All Install Guides →";
          }
        }
      } else if (isGecko && env.os === "android") {
        if (heading) heading.textContent = "Recommended for Firefox on Android";
        if (copy) {
          copy.textContent =
            "Install Furcoat directly from Firefox Add-ons (AMO) with automatic updates.";
        }
        if (guideBtn) {
          guideBtn.href = env.recommendedGuide;
          guideBtn.textContent = "Firefox Install Guide (manual) →";
        }
      } else {
        if (heading) heading.textContent = "Mobile browser detected";
        if (copy) {
          copy.textContent =
            "Furcoat is a browser extension built for desktop Chrome, Firefox, Edge, Brave, and Zen Browser. You can still download furcoat.zip now or open the desktop install guide below.";
        }
        if (guideBtn) {
          guideBtn.href = "install/index.html";
          guideBtn.textContent = "Browse Desktop Guides →";
        }
      }
    } else {
      if (heading) heading.textContent = `Recommended for ${env.browserLabel} on ${env.osLabel}`;
      if (copy) {
        if (isGecko) {
          copy.textContent =
            "Install the signed extension directly from Firefox Add-ons (AMO) — stays enabled after restarts and updates automatically.";
        } else if (env.browser === "safari") {
          copy.textContent =
            "Safari does not run Manifest V3 Chrome/Firefox extensions directly. We recommend Firefox, Chrome, Edge, or Brave on desktop to install Furcoat.";
        } else {
          copy.textContent =
            "Download furcoat.zip below, then follow the step-by-step screenshots tailored for your OS and browser.";
        }
      }
      if (guideBtn) {
        if (isGecko) {
          guideBtn.href = env.recommendedGuide;
          guideBtn.textContent = `Open Firefox (${env.osParam === "debian" ? "Debian 11" : "Windows"}) Guide →`;
        } else {
          guideBtn.href = env.recommendedGuide;
          guideBtn.textContent = `Open ${env.browserLabel} (${env.osParam === "debian" ? "Debian 11" : "Windows"}) Guide →`;
        }
      }
    }

    // Highlight matching browser card
    document.querySelectorAll("[data-browser-card]").forEach((card) => {
      const key = card.getAttribute("data-browser-card");
      if (!env.isMobile && key === env.cardKey) {
        card.classList.add("recommended");
        if (!card.querySelector(".rec-badge")) {
          const badge = document.createElement("span");
          badge.className = "rec-badge";
          badge.textContent = "Detected for you";
          card.prepend(badge);
        }
      }
      const baseHref = card.getAttribute("data-base-href");
      if (baseHref) {
        card.href = `${baseHref}?os=${env.osParam}`;
      }
    });
  }

  // Hydrate local SVG avatars from assets/avatars.js
  function initAvatars() {
    const lib = globalThis.FURCOAT_AVATARS;
    if (!lib) return;

    document.querySelectorAll("[data-fc-avatar]").forEach((el) => {
      const id = Number(el.getAttribute("data-fc-avatar") || 0);
      el.innerHTML = lib.getSvg(id);
    });

    const gallery = document.querySelector("[data-fc-avatar-grid]");
    if (gallery && Array.isArray(lib.list)) {
      gallery.innerHTML = lib.list
        .map(
          (item, i) => `
          <div class="avatar-tile">
            <div class="avatar-tile-ring">${lib.getSvg(i)}</div>
            <div class="avatar-tile-name">${item.name}</div>
          </div>`
        )
        .join("");
    }
  }

  // Fetch live open & platform issues from GitHub's public REST API for the homepage Status Hero
  function initGitHubIssues() {
    const container = document.querySelector("[data-gh-issues]");
    const platformCards = Array.from(document.querySelectorAll("[data-platform-issue]"));
    if ((!container && !platformCards.length) || typeof fetch !== "function") return;

    const apiUrl =
      "https://api.github.com/repos/astronautcode4568/furcoat/issues?state=all&per_page=30";

    fetch(apiUrl, { headers: { Accept: "application/vnd.github+json" } })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((items) => {
        const allIssues = Array.isArray(items)
          ? items.filter((item) => item && !item.pull_request)
          : [];
        const byNum = new Map(allIssues.map((i) => [Number(i.number), i]));

        // Update each per-platform status card badge directly from its linked GitHub issue state
        platformCards.forEach((card) => {
          const num = Number(card.getAttribute("data-platform-issue"));
          const issue = byNum.get(num);
          const badge = card.querySelector("[data-issue-badge]");
          if (!issue || !badge) return;
          const isClosed = issue.state === "closed";
          badge.classList.toggle("ok", isClosed);
          badge.classList.toggle("testing", !isClosed);
          badge.innerHTML = `<span class="status-dot"></span>${isClosed ? "Verified" : "Open"} (#${num})`;
        });

        if (!container) return;
        const openIssues = allIssues.filter((i) => i.state === "open").slice(0, 12);
        container.textContent = "";

        if (!openIssues.length) {
          const p = document.createElement("p");
          p.className = "gh-issues-empty";
          p.textContent = "All clear — no open issues right now! Found a bug on your device? Report it below.";
          container.appendChild(p);
          return;
        }

        openIssues.forEach((issue) => {
          const row = document.createElement("a");
          row.className = "gh-issue-row";
          row.href = issue.html_url || "https://github.com/astronautcode4568/furcoat/issues";
          row.target = "_blank";
          row.rel = "noopener noreferrer";

          const main = document.createElement("div");
          main.className = "gh-issue-main";
          const num = document.createElement("span");
          num.className = "gh-issue-num";
          num.textContent = `#${issue.number}`;
          const title = document.createElement("span");
          title.className = "gh-issue-title";
          title.textContent = issue.title || "Untitled issue";
          main.appendChild(num);
          main.appendChild(title);
          row.appendChild(main);

          const labels = Array.isArray(issue.labels) ? issue.labels.slice(0, 2) : [];
          if (labels.length) {
            const labelWrap = document.createElement("div");
            labelWrap.className = "gh-issue-labels";
            labels.forEach((lbl) => {
              const tag = document.createElement("span");
              tag.className = "gh-issue-label";
              tag.textContent = typeof lbl === "string" ? lbl : lbl.name || "";
              if (tag.textContent) labelWrap.appendChild(tag);
            });
            row.appendChild(labelWrap);
          }

          container.appendChild(row);
        });
      })
      .catch(() => {
        container.textContent = "";
        const p = document.createElement("p");
        p.className = "gh-issues-empty";
        p.textContent = "Couldn't load live issues right now — view them directly on GitHub above.";
        container.appendChild(p);
      });
  }

  // Update footer year dynamically
  function initYear() {
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  // Local-only visit & download click cache (zero external tracking/requests)
  function initSiteStats() {
    const VISITS_KEY = "fc_site_visits";
    const DOWNLOADS_KEY = "fc_site_downloads";
    const SESSION_KEY = "fc_visit_counted";

    function readCount(key) {
      try {
        const val = parseInt(localStorage.getItem(key) || "0", 10);
        return Number.isFinite(val) && val >= 0 ? val : 0;
      } catch {
        return 0;
      }
    }

    function writeCount(key, val) {
      try {
        localStorage.setItem(key, String(val));
      } catch {}
    }

    let visits = readCount(VISITS_KEY);
    let downloads = readCount(DOWNLOADS_KEY);

    let countedThisSession = false;
    try {
      countedThisSession = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {}

    if (!countedThisSession) {
      visits += 1;
      writeCount(VISITS_KEY, visits);
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {}
    }

    function renderStats() {
      document.querySelectorAll(".footer-bottom").forEach((footerBottom) => {
        let wrap = footerBottom.querySelector("[data-site-stats]");
        if (!wrap) {
          wrap = document.createElement("span");
          wrap.className = "footer-stats";
          wrap.setAttribute("data-site-stats", "");
          wrap.title = "Cached locally in your browser — no tracking or external requests.";

          const vPill = document.createElement("span");
          vPill.className = "footer-stat-pill";
          vPill.appendChild(document.createTextNode("Visits "));
          const vNum = document.createElement("strong");
          vNum.setAttribute("data-stat-visits", "");
          vPill.appendChild(vNum);

          const dPill = document.createElement("span");
          dPill.className = "footer-stat-pill";
          dPill.appendChild(document.createTextNode("Downloads "));
          const dNum = document.createElement("strong");
          dNum.setAttribute("data-stat-downloads", "");
          dPill.appendChild(dNum);

          wrap.appendChild(vPill);
          wrap.appendChild(dPill);
          footerBottom.appendChild(wrap);
        }
        const vEl = wrap.querySelector("[data-stat-visits]");
        const dEl = wrap.querySelector("[data-stat-downloads]");
        if (vEl) vEl.textContent = visits.toLocaleString();
        if (dEl) dEl.textContent = downloads.toLocaleString();
      });
    }

    function isDownloadTrigger(el) {
      const link = el?.closest?.("a, button");
      if (!link) return false;
      if (link.getAttribute("aria-disabled") === "true" || link.classList.contains("is-pending")) {
        return false;
      }
      if (link.hasAttribute("data-detect-download") || link.hasAttribute("data-latest-cta")) {
        return true;
      }
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (!href) return false;
      if (
        href.includes("download.html") ||
        href.includes("releases/latest") ||
        href.endsWith("furcoat.zip") ||
        href.endsWith("furcoat.user.js")
      ) {
        return true;
      }
      return false;
    }

    document.addEventListener("click", (e) => {
      if (!isDownloadTrigger(e.target)) return;
      downloads += 1;
      writeCount(DOWNLOADS_KEY, downloads);
      renderStats();
    });

    renderStats();
  }

  // Supported Devices 3-tab filter (Desktop / Mobile / Tablet)
  function initDeviceTabs() {
    const tabBtns = Array.from(document.querySelectorAll("[data-device-tab]"));
    const cards = Array.from(document.querySelectorAll("[data-device-category]"));
    if (!tabBtns.length || !cards.length) return;

    function selectCategory(cat) {
      const target = ["desktop", "mobile", "tablet"].includes(cat) ? cat : "desktop";
      tabBtns.forEach((b) => {
        b.setAttribute("aria-selected", String(b.getAttribute("data-device-tab") === target));
      });
      cards.forEach((c) => {
        c.hidden = c.getAttribute("data-device-category") !== target;
      });
      try {
        localStorage.setItem("fc_device_tab", target);
      } catch {}
    }

    let initial = null;
    try {
      initial = localStorage.getItem("fc_device_tab");
    } catch {}
    if (!initial) {
      const env = detectEnvironment();
      if (env.os === "ios" && /ipad/i.test(env.osLabel)) initial = "tablet";
      else if (env.isMobile) initial = "mobile";
      else initial = "desktop";
    }
    selectCategory(initial);

    tabBtns.forEach((b) => {
      b.addEventListener("click", () => selectCategory(b.getAttribute("data-device-tab")));
    });
  }

  // Hydrate latest version labels & SHA-256 checksums from downloads/version.json
  function initChecksumsAndVersion() {
    const needsData =
      document.querySelector("[data-latest-version], [data-latest-userscript], [data-sha-zip], [data-sha-userscript]");
    if (!needsData || typeof fetch !== "function") return;

    const isNested = /\/(install|tutorials)\//.test(location.pathname || "");
    const url = `${isNested ? "../" : ""}downloads/version.json`;

    fetch(url, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.extension) {
          document.querySelectorAll("[data-latest-version]").forEach((el) => {
            el.textContent = `v${data.extension}`;
          });
        }
        if (data.safari) {
          document.querySelectorAll("[data-latest-userscript]").forEach((el) => {
            el.textContent = `v${data.safari}`;
          });
        }
        if (data.sha256?.zip) {
          document.querySelectorAll("[data-sha-zip]").forEach((el) => {
            el.textContent = data.sha256.zip;
          });
        }
        if (data.sha256?.userscript) {
          document.querySelectorAll("[data-sha-userscript]").forEach((el) => {
            el.textContent = data.sha256.userscript;
          });
        }
      })
      .catch(() => {});
  }

  // Dismissible latest-release announcement banner below the header
  function initReleaseBanner() {
    const banner = document.querySelector("[data-release-banner]");
    if (!banner || typeof fetch !== "function") return;

    function summarizeNotes(raw) {
      if (!raw || typeof raw !== "string") return "New release available — see what changed.";
      const cleaned = raw
        .split(/\r?\n/)
        .map((line) => line.replace(/^#+\s*/, "").replace(/^[-*]\s*/, "").replace(/\*\*/g, "").trim())
        .filter((line) => line.length > 0 && !line.startsWith(">"))
        .slice(0, 2)
        .join(" · ");
      if (!cleaned) return "New release available — see what changed.";
      return cleaned.length > 140 ? `${cleaned.slice(0, 137)}…` : cleaned;
    }

    function render(tag, notes, href) {
      if (!tag) return;
      try {
        if (localStorage.getItem("fc_dismissed_release") === tag) return;
      } catch {}

      banner.textContent = "";
      const inner = document.createElement("div");
      inner.className = "release-banner-inner";

      const main = document.createElement("div");
      main.className = "release-banner-main";

      const badge = document.createElement("span");
      badge.className = "release-badge";
      badge.textContent = `New · ${tag}`;

      const text = document.createElement("span");
      text.className = "release-notes-text";
      text.textContent = notes;

      const link = document.createElement("a");
      link.className = "release-banner-link";
      link.href = href || RELEASE_URL;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Release notes →";

      main.appendChild(badge);
      main.appendChild(text);
      main.appendChild(link);

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "release-banner-close";
      closeBtn.setAttribute("aria-label", `Dismiss ${tag} notice`);
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", () => {
        banner.hidden = true;
        try {
          localStorage.setItem("fc_dismissed_release", tag);
        } catch {}
      });

      inner.appendChild(main);
      inner.appendChild(closeBtn);
      banner.appendChild(inner);
      banner.hidden = false;
    }

    function parseVersionParts(v) {
      return String(v || "")
        .replace(/^v/i, "")
        .split(/[-_]/)[0]
        .split(".")
        .map((n) => parseInt(n, 10) || 0);
    }

    function isNewerOrEqual(a, b) {
      const pa = parseVersionParts(a);
      const pb = parseVersionParts(b);
      const len = Math.max(pa.length, pb.length);
      for (let i = 0; i < len; i++) {
        const na = pa[i] || 0;
        const nb = pb[i] || 0;
        if (na > nb) return true;
        if (na < nb) return false;
      }
      return true;
    }

    Promise.all([
      fetch("https://api.github.com/repos/astronautcode4568/furcoat/releases/latest", {
        headers: { Accept: "application/vnd.github+json" }
      })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      fetch("downloads/version.json", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    ]).then(([rel, ver]) => {
      const relTag = rel?.tag_name || "";
      const verTag = ver?.extension ? `v${ver.extension}` : "";

      if (relTag && (!verTag || isNewerOrEqual(relTag, verTag))) {
        render(relTag, summarizeNotes(rel.body), rel.html_url || RELEASE_URL);
      } else if (verTag) {
        const notes = ver?.notes || "Latest Furcoat update is ready (Safari userscript & checksums updated).";
        render(verTag, notes, "https://github.com/astronautcode4568/furcoat/releases");
      } else if (relTag) {
        render(relTag, summarizeNotes(rel.body), rel.html_url || RELEASE_URL);
      }
    });
  }

  globalThis.FURCOAT_SITE = { detectEnvironment };

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initCopyButtons();
    initOsTabs();
    initDeviceTabs();
    initDownloadDetection();
    initChecksumsAndVersion();
    initReleaseBanner();
    initAvatars();
    initGitHubIssues();
    initYear();
    initSiteStats();
  });
})();
