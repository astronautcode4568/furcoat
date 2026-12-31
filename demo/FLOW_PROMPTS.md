# Furcoat — Google Flow Image-to-Video Prompts

**Source Keyframes:** `demo/flow-frames/` (7 sanitized, HUD-free, zero-PII PNGs captured at `1440×900` from local `demo/mock-dashboard.html`).  
**Privacy:** Zero live `beartracks.ualberta.ca` requests, zero external URLs, zero personal data.

---

## Global Style Header (Prepend or Paste Into Flow Style Field)

> Crisp Google / Android Material 3 launch-trailer aesthetic. Clean studio depth parallax, smooth spring easing, subtle rim lighting, high-contrast soft elevation shadows, crisp UI fidelity. **Strictly preserve the on-screen UI layout, typography, icons, and text legibility — do not warp, morph, hallucinate, or scramble text.** Clean, modern product-reveal motion with upbeat electronic-marimba & warm synth keynote pacing.

---

## Per-Scene Prompts (5–8s Each)

### Scene 1 — Stock Bear Tracks Cold Open (`01-stock-dashboard.png`, ~6–8s)
- **Input frame:** `01-stock-dashboard.png`
- **Prompt:**
  > Smooth, confident slow camera push-in toward the desktop browser interface showing a legacy university dashboard grid. Subtle studio depth parallax lifts the crisp white bordered tiles slightly off the pale sage background. Near the end of the shot, shift gentle focus and a soft warm-gold rim light pulse toward the floating bottom-right **Enable Furcoat** green pill button. Preserve all tile titles, icons, and layout exactly without warping text. Clean Google hardware-launch lighting.

### Scene 2 — The Material 3 Morph (`01-stock-dashboard.png` → `02-furcoat-dashboard.png`, ~6–8s)
- **Start / End frames:** Start: `01-stock-dashboard.png` · End: `02-furcoat-dashboard.png`
- **Prompt:**
  > Signature Material 3 product reveal transition. Starting from the floating bottom-right **Enable Furcoat** button, a luminous radial wave of U of A green (`#007C41`), crisp gold specular rim (`#FFDB05`), and clean off-white surface sweeps rapidly across the viewport with snappy spring easing. As the wave passes, the legacy flat grid cleanly resolves into the modernized Material 3 dashboard with left pill navigation rail, hero avatar ring, rounded search bar, and softly elevated cards. Keep typography and UI sharp and readable in both start and end frames; zero melting or scrambled text.

### Scene 3 — Weekly Calendar Showcase (`03-calendar.png`, ~6–8s)
- **Input frame:** `03-calendar.png`
- **Prompt:**
  > Sleek macro horizontal slide and gentle tilt across a crisp Material 3 weekly course schedule. Soft elevation shadows give subtle depth to the color-coded course cards (blue, green, amber, red, teal, violet) and the top day-switcher pills and green **Export .ics** button. Keep every course code, room, instructor line, and grid border razor-sharp with zero text distortion. Smooth keynote camera glide with spring deceleration.

### Scene 4 — Quick Search Overlay (`04-search.png`, ~5–7s)
- **Input frame:** `04-search.png`
- **Prompt:**
  > Snappy elevation pop and subtle rack-focus pull onto the centered frosted-glass Quick Search modal. Background dashboard blurs gently deeper while the rounded search card floats cleanly toward camera with a crisp studio shadow. Keep the typed query and filtered course result card razor-sharp and legible; zero text warping or flickering.

### Scene 5 — Responsive Mobile Frame (`05-mobile.png`, ~6–8s)
- **Input frame:** `05-mobile.png`
- **Prompt:**
  > Seamless studio camera glide and subtle 3D tilt around the centered `390×844` smartphone frame displaying the modernized mobile dashboard and Monday schedule cards. Soft rim highlight traces the rounded phone bezel while the clean Material 3 interface remains crisp, flat-legible, and completely unclipped. Smooth spring settle into center frame.

### Scene 6 — Privacy & Safety Controls (`06-privacy.png`, ~5–7s)
- **Input frame:** `06-privacy.png`
- **Prompt:**
  > Calm, confident slow pullback framing the Privacy & Safety Controls screen, spotlighting the **0 Telemetry · 0 External Requests** badge, local-only toggle switches, and the green **Revert to Stock UI** safety button. Clean minimal lighting with a gentle atmospheric pause (cue for music filter-down). Preserve every label, toggle, and badge sharply with zero distortion.

### Scene 7 — Wordmark End Card (`07-end-card.png`, ~5–6s)
- **Input frame:** `07-end-card.png`
- **Prompt:**
  > Confident, minimal Google/Android keynote end slate. Gentle emerald radial glow breathes softly behind the crisp gold four-point sparkle and bold **Furcoat** wordmark. Subtle slow scale-in settle synced to a final warm chord swell. Keep wordmark, subtitle, and five rounded feature pills razor-sharp and perfectly centered; clean fade-out tail on the final second.

---

## DaVinci Resolve Assembly Order

1. Place **Scenes 1 → 7** sequentially on Video Track 1:
   - `Scene 1 (Stock)` → `Scene 2 (Morph)` → `Scene 3 (Calendar)` → `Scene 4 (Search)` → `Scene 5 (Mobile)` → `Scene 6 (Privacy)` → `Scene 7 (End Card)`.
   - Total hero-cut duration: **~42–52 seconds**.
   - For a full **~90-second launch cut**, interleave short real-time screen captures of live interactions (hovering the pill, clicking `Mon`/`Wed`/`Week`, typing `CMPUT` in Search, toggling Dark Mode) between Scenes 2–6.
2. Add your local, royalty-free **electronic-marimba & warm synth** track on Audio Track 1:
   - Align the **subtle sub-bass drop + chime** directly to the start of the green/gold wave in **Scene 2**.
   - Apply a gentle **low-pass filter sweep** (drums ducked) over **Scene 6 (Privacy)**.
   - Land the **final major chord swell** on the **Furcoat** wordmark settle in **Scene 7**, with a `1.2s` audio fade-out.
3. Export at **1440×900 (or 1920×1080 pillar-free crop/matte), 60 fps, H.264 / DNxHR**.
