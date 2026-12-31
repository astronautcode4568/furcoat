/*
 * Furcoat 0.1.16 — 9 U of A-Themed Google-Style Animated SVG Avatars
 * 100% local inline SVG, zero external requests. Randomly picks 1 of 9 on
 * first use and caches `avatarId` in local storage (with optional Shuffle).
 */
(() => {
  const AVATARS = [
    {
      name: "Golden Bear",
      bg: "#005229",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.b{animation:bob 3s ease-in-out infinite;transform-origin:32px 36px}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}</style>
        <rect width="64" height="64" fill="#005229"/>
        <g class="b">
          <circle cx="19" cy="21" r="8" fill="#d49b35"/><circle cx="19" cy="21" r="4.5" fill="#ffdb05"/>
          <circle cx="45" cy="21" r="8" fill="#d49b35"/><circle cx="45" cy="21" r="4.5" fill="#ffdb05"/>
          <circle cx="32" cy="35" r="18" fill="#e0a943"/>
          <ellipse cx="32" cy="40" rx="9" ry="7" fill="#fff2cc"/>
          <circle cx="25" cy="32" r="2.4" fill="#191c1a"/><circle cx="39" cy="32" r="2.4" fill="#191c1a"/>
          <ellipse cx="32" cy="37" rx="3.8" ry="2.6" fill="#191c1a"/>
          <path d="M29 42 Q32 45 35 42" stroke="#191c1a" stroke-width="2" fill="none" stroke-linecap="round"/>
        </g>
      </svg>`
    },
    {
      name: "Evergreen Pine",
      bg: "#0b3b24",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.s{animation:tw 2.6s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.4}50%{opacity:1}}</style>
        <rect width="64" height="64" fill="#0b3b24"/>
        <circle class="s" cx="15" cy="16" r="2" fill="#ffdb05"/>
        <circle class="s" cx="50" cy="14" r="1.6" fill="#ffdb05" style="animation-delay:.9s"/>
        <circle class="s" cx="48" cy="28" r="1.4" fill="#b8f0cd" style="animation-delay:1.5s"/>
        <rect x="29" y="45" width="6" height="10" rx="2" fill="#8d5a2b"/>
        <polygon points="32,12 16,34 48,34" fill="#007c41"/>
        <polygon points="32,22 14,47 50,47" fill="#2ea866"/>
        <circle cx="32" cy="12" r="3" fill="#ffdb05"/>
      </svg>`
    },
    {
      name: "River Valley",
      bg: "#16324f",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.sun{animation:gl 3.2s ease-in-out infinite}@keyframes gl{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}</style>
        <rect width="64" height="64" fill="#16324f"/>
        <circle class="sun" cx="32" cy="26" r="11" fill="#ffdb05" style="transform-origin:32px 26px"/>
        <path d="M0 44 Q16 34 32 42 T64 40 L64 64 L0 64 Z" fill="#007c41"/>
        <path d="M0 52 Q20 46 38 53 T64 50 L64 64 L0 64 Z" fill="#3b82f6"/>
        <rect x="8" y="37" width="48" height="3" rx="1.5" fill="#e8eaed"/>
        <rect x="16" y="39" width="3" height="12" fill="#cbd5e1"/><rect x="45" y="39" width="3" height="12" fill="#cbd5e1"/>
      </svg>`
    },
    {
      name: "Grad Cap",
      bg: "#1a2e22",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.t{animation:sw 2.8s ease-in-out infinite;transform-origin:48px 30px}@keyframes sw{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(8deg)}}</style>
        <rect width="64" height="64" fill="#1a2e22"/>
        <polygon points="32,16 10,28 32,39 54,28" fill="#007c41"/>
        <path d="M18 33 V44 C18 48 46 48 46 44 V33 L32 40 Z" fill="#005229"/>
        <g class="t">
          <line x1="48" y1="30" x2="48" y2="45" stroke="#ffdb05" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="48" cy="46" r="3.2" fill="#ffdb05"/>
        </g>
        <circle cx="32" cy="27" r="2.5" fill="#ffdb05"/>
      </svg>`
    },
    {
      name: "Northern Lights",
      bg: "#0e1726",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.au{animation:dr 4s ease-in-out infinite}@keyframes dr{0%,100%{transform:translateX(-2px)}50%{transform:translateX(3px)}}</style>
        <rect width="64" height="64" fill="#0e1726"/>
        <g class="au">
          <path d="M-4 28 Q16 10 34 24 T68 18 L68 34 Q48 42 30 30 T-4 38 Z" fill="#6fdba0" opacity=".65"/>
          <path d="M-4 22 Q20 6 40 20 T68 14 L68 24 Q44 32 24 22 T-4 30 Z" fill="#ffdb05" opacity=".4"/>
        </g>
        <polygon points="14,64 24,42 34,64" fill="#005229"/>
        <polygon points="34,64 46,38 58,64" fill="#007c41"/>
      </svg>`
    },
    {
      name: "CCIS Lab",
      bg: "#1b2838",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.bu{animation:up 2.4s ease-in-out infinite}@keyframes up{0%{transform:translateY(4px);opacity:0}50%{opacity:1}100%{transform:translateY(-6px);opacity:0}}</style>
        <rect width="64" height="64" fill="#1b2838"/>
        <path d="M26 14 H38 V26 L49 48 A4 4 0 0 1 45 54 H19 A4 4 0 0 1 15 48 L26 26 Z" fill="#2c3e50" stroke="#c5f7d8" stroke-width="2"/>
        <path d="M20 42 H44 L47 49 A2 2 0 0 1 45 52 H19 A2 2 0 0 1 17 49 Z" fill="#007c41"/>
        <circle class="bu" cx="29" cy="38" r="2.5" fill="#ffdb05"/>
        <circle class="bu" cx="36" cy="34" r="2" fill="#6fdba0" style="animation-delay:.8s"/>
        <rect x="24" y="11" width="16" height="4" rx="2" fill="#ffdb05"/>
      </svg>`
    },
    {
      name: "Library Owl",
      bg: "#262335",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.ow{animation:ob 3.2s ease-in-out infinite;transform-origin:32px 36px}@keyframes ob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}</style>
        <rect width="64" height="64" fill="#262335"/>
        <g class="ow">
          <ellipse cx="32" cy="38" rx="17" ry="19" fill="#007c41"/>
          <polygon points="18,22 24,14 27,23" fill="#007c41"/><polygon points="46,22 40,14 37,23" fill="#007c41"/>
          <circle cx="25" cy="32" r="6.5" fill="#ffffff"/><circle cx="39" cy="32" r="6.5" fill="#ffffff"/>
          <circle cx="25" cy="32" r="3" fill="#191c1a"/><circle cx="39" cy="32" r="3" fill="#191c1a"/>
          <polygon points="32,35 28,40 36,40" fill="#ffdb05"/>
          <ellipse cx="32" cy="48" rx="9" ry="6" fill="#b8f0cd"/>
        </g>
      </svg>`
    },
    {
      name: "Alberta Rockies",
      bg: "#182c3a",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.sn{animation:fl 3s linear infinite}@keyframes fl{0%{transform:translateY(-3px);opacity:.3}50%{opacity:1}100%{transform:translateY(5px);opacity:.2}}</style>
        <rect width="64" height="64" fill="#182c3a"/>
        <circle class="sn" cx="16" cy="16" r="1.8" fill="#ffffff"/>
        <circle class="sn" cx="48" cy="14" r="1.5" fill="#ffdb05" style="animation-delay:1s"/>
        <polygon points="6,58 26,20 46,58" fill="#005229"/>
        <polygon points="26,20 20,32 26,29 32,32" fill="#e8eaed"/>
        <polygon points="26,58 44,26 62,58" fill="#007c41"/>
        <polygon points="44,26 39,35 44,33 49,35" fill="#ffffff"/>
      </svg>`
    },
    {
      name: "Study Mug",
      bg: "#2b2118",
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <style>.st{animation:sm 2.6s ease-in-out infinite}@keyframes sm{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-3px);opacity:1}}</style>
        <rect width="64" height="64" fill="#2b2118"/>
        <path class="st" d="M24 22 Q22 17 25 13" stroke="#ffdb05" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path class="st" d="M33 22 Q31 16 34 11" stroke="#b8f0cd" stroke-width="2" fill="none" stroke-linecap="round" style="animation-delay:.7s"/>
        <rect x="16" y="27" width="26" height="24" rx="5" fill="#007c41"/>
        <path d="M42 32 H46 A5 5 0 0 1 46 43 H42" stroke="#ffdb05" stroke-width="3" fill="none"/>
        <rect x="21" y="34" width="16" height="4" rx="2" fill="#ffdb05"/>
      </svg>`
    }
  ];

  function getAvatarSvg(id) {
    const idx = Number.isInteger(id) && id >= 0 && id < AVATARS.length ? id : 0;
    return AVATARS[idx].svg;
  }

  function randomAvatarId(excludeId = -1) {
    let pick = Math.floor(Math.random() * AVATARS.length);
    if (pick === excludeId) pick = (pick + 1) % AVATARS.length;
    return pick;
  }

  function getAvatarElement(id) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(getAvatarSvg(id), "image/svg+xml");
    return document.importNode(doc.documentElement, true);
  }

  globalThis.FURCOAT_AVATARS = {
    count: AVATARS.length,
    getSvg: getAvatarSvg,
    getElement: getAvatarElement,
    randomId: randomAvatarId
  };
})();
