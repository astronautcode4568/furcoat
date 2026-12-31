# Furcoat — 90-Second Product Reveal Trailer Plan

**Visual Vibe:** Google / Material 3 / Galaxy keynote energy — crisp spring easing, subtle camera push-ins, macro card focus pulls, and a signature radial **Green → Gold → M3 Surface** reveal wave.  
**Data Policy:** 100% offline, sanitized `demo/mock-dashboard.html` with zero live `beartracks.ualberta.ca` requests and zero PII.

---

## 1. Files in `demo/`

| File | Purpose |
|---|---|
| `demo/mock-dashboard.html` | Zero-PII mock Bear Tracks desktop dashboard + interactive Furcoat M3 trailer harness (all 6 beats + end card). |
| `demo/furcoat-morph.css` | Reproducible radial Material 3 reveal wave styles (`--fc-morph-*` tokens, spring stagger). |
| `demo/furcoat-morph.js` | Global `window.FurcoatMorph.trigger({ originEl, targetState, onMidpoint, onComplete })` hook. |
| `demo/TRAILER_PLAN.md` | This beat sheet, audio cue sheet, capture guide, and `ffmpeg` assembly commands. |

---

## 2. Music & Sound Cue Sheet (Post / Local Track Only)

> Keep audio royalty-free/local or synthesized in your video editor. Do **not** fetch external audio at runtime.

- **Style:** Upbeat keynote **electronic-marimba & warm synth** (~116–120 BPM, bright major-7th voicing, clean muted shaker/clap percussion, airy pad swells).
- **0:00–0:15 (Cold Open):** Soft solo marimba/kalimba ostinato + subtle low-pass filter sweep building anticipation.
- **0:15–0:25 (The Morph Hit):** Crisp riser → **subtle sub-bass drop + sparkling chime** synced to the exact click of **Enable Furcoat** (`0:15.2`), opening into full groove as the green/gold wave settles.
- **0:25–0:45 (Calendar):** Steady kinetic marimba + crisp muted rimshot groove; tiny UI pop SFX on day-switch clicks (`Mon` / `Wed` / `Week`).
- **0:45–1:00 (Search):** Snappy hi-hat lift; subtle key-tap rhythm matching live typing (`CMPUT`, `Privacy`).
- **1:00–1:15 (Mobile):** Warm synth pad opens up wide for the `390×844` responsive frame reveal.
- **1:15–1:30 (Privacy & End Card):** Brief filtered breakdown (drums drop out, airy pad remains) during Privacy (`1:15–1:24`), then a **clean final major chord swell + resonant marimba hit** synced to the **Furcoat** wordmark slate (`1:24–1:30`).

---

## 3. Beat-by-Beat Run & Capture Sheet (~90s Total)

| Time | Beat | Action / Hotkey | Camera & Motion Note |
|---|---|---|---|
| **0:00–0:15** | Cold Open — Stock Bear Tracks | Open `mock-dashboard.html` (`1440×900`), press `H` to hide HUD, beat `1` | Gentle push-in across legacy 5×2 PeopleSoft grid (`DEMOUSER` placeholder). At `0:10`, drift focus toward bottom-right **Enable Furcoat** pill halo. |
| **0:15–0:25** | The Morph | Click **Enable Furcoat** (or hotkey `2`) | Radial green/gold/surface wave expands from button (`920ms` spring ease). Cards stagger in (`fc-reveal-enter`). Hold settled M3 hero for ~4s. |
| **0:25–0:45** | Calendar | Hotkey `3` → click `Mon`, `Wed`, `Week` | Smooth 1.02× zoom into weekly schedule grid. Highlight color-coded course blocks (`CMPUT 101`, `MATH 114`, `STAT 151`, `ENGL 102`, `ASTRO 101`) and hover **Export `.ics`**. |
| **0:45–1:00** | Search | Hotkey `4` (or `Ctrl+K`) | Crisp frosted backdrop blur + modal pop. Type `CMPUT` → pause → clear → type `Privacy` to showcase live client-side filtering. |
| **1:00–1:15** | Mobile (`390×844`) | Hotkey `5` (or resize browser to `390×844`) | Seamless cut/zoom into responsive Google-Account-style phone frame with zero horizontal clipping. Gently scroll course list. |
| **1:15–1:24** | Privacy & Safety | Hotkey `6` | Calm framing on `0 Telemetry · 0 External Requests` badge, local-only switches, and **Revert to Stock UI** fallback button. |
| **1:24–1:30** | End Card | Hotkey `7` | Clean dark emerald radial slate with gold sparkle mark and **Furcoat** wordmark synced to final chord swell. |

---

## 4. Local Capture Instructions

1. **Serve locally (zero network access needed):**
   ```bash
   python3 -m http.server 8765 --bind 127.0.0.1 --directory demo
   ```
2. **Open in Chromium/Chrome at exact `1440×900`:**
   - Navigate to `http://127.0.0.1:8765/mock-dashboard.html`.
   - Press **`H`** to hide the Director HUD strip (or keep it visible while rehearsing).
   - Press **`Space`** to trigger the **auto-choreographed 90-second sequence**, or press **`1`–`7`** to capture clean individual segment takes at 60 fps.
   - Keyboard shortcuts: `Space` = Play/Stop 90s, `1`–`7` = Jump beat, `D` = Toggle Light/Dark, `H` = Hide/Show HUD, `R` = Reset to Cold Open.
3. **Optional dedicated mobile take (`390×844`):**
   - Open DevTools device toolbar at `390×844` (`deviceScaleFactor: 2`) to capture native responsive layout with zero clipping.

---

## 5. `ffmpeg` Assembly & Music Muxing Commands

If you record the 6 beats as separate clips (`beat1.mp4` … `beat6.mp4` + `endcard.mp4`), stitch, normalize to `1440×900 @ 60fps`, and mux your local royalty-free music track (`music-marimba.wav`):

```bash
# 1. Create concat list
cat <<'EOF' > demo/segments.txt
file 'beat1_stock_15s.mp4'
file 'beat2_morph_10s.mp4'
file 'beat3_calendar_20s.mp4'
file 'beat4_search_15s.mp4'
file 'beat5_mobile_15s.mp4'
file 'beat6_privacy_9s.mp4'
file 'beat7_endcard_6s.mp4'
EOF

# 2. Stitch video clips to exact 1440x900 60fps H.264
ffmpeg -f concat -safe 0 -i demo/segments.txt \
  -vf "scale=1440:900:force_original_aspect_ratio=decrease,pad=1440:900:(ow-iw)/2:(oh-ih)/2,fps=60,format=yuv420p" \
  -c:v libx264 -crf 18 -preset slow -t 90 \
  demo/furcoat-video-only.mp4

# 3. Mux local electronic-marimba music track with clean 0.6s tail fade
ffmpeg -i demo/furcoat-video-only.mp4 -i demo/music-marimba.wav \
  -map 0:v:0 -map 1:a:0 \
  -af "afade=t=in:st=0:d=0.4,afade=t=out:st=88.5:d=1.5" \
  -c:v copy -c:a aac -b:a 192k -shortest -t 90 \
  demo/furcoat-trailer-90s.mp4
```

### Quick Single-Take Trim + Fade (if recorded with `Space` auto-trailer)
```bash
ffmpeg -i raw-capture.mp4 -i music-marimba.wav \
  -vf "fps=60,format=yuv420p" \
  -af "afade=t=in:st=0:d=0.4,afade=t=out:st=88.5:d=1.5" \
  -c:v libx264 -crf 18 -preset slow -c:a aac -b:a 192k -t 90 \
  demo/furcoat-trailer-90s.mp4
```

---

## 6. Privacy & Safety Verification Checklist

- [x] Zero live `beartracks.ualberta.ca` or `ualberta.ca` requests.
- [x] Zero external URLs, CDN fonts, or remote images/audio.
- [x] Zero real student names, CCIDs, usernames, emails, or CRNs (Profile tile uses `DEMOUSER`; hero uses `Alex Student` / `student.demo@example.edu`).
- [x] Production `src/` extension files left untouched.
