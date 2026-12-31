/*
 * Furcoat — Modern Google Calendar-Style Weekly Schedule & RFC 5545 .ics Exporter
 * 100% client-side, read-only DOM parser rendered inside an isolated Shadow DOM.
 * Zero network requests, zero mutation of PeopleSoft forms or postbacks.
 * Toggling Furcoat off immediately restores the native Bear Tracks schedule.
 */
(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const HOST_ID = "furcoat-schedule-host";
  let lastSavedScheduleUrl = "";
  let lastScheduleSignature = "";

  // Accessible M3 course color palette (light & dark variants with left accent bar)
  const COURSE_COLORS = [
    { lightBg: "#fde8e8", lightFg: "#5c1414", darkBg: "#3d2224", darkFg: "#ffdada", accent: "#f28b82" },
    { lightBg: "#e3f0ff", lightFg: "#0d305c", darkBg: "#1e2f42", darkFg: "#d2e3fc", accent: "#8ab4f8" },
    { lightBg: "#dff5e4", lightFg: "#0c3d1e", darkBg: "#1d3526", darkFg: "#c4eed0", accent: "#81c995" },
    { lightBg: "#fef3c7", lightFg: "#4d3500", darkBg: "#3a321a", darkFg: "#fde68a", accent: "#fdd663" },
    { lightBg: "#efe5ff", lightFg: "#31105e", darkBg: "#2e2440", darkFg: "#eaddff", accent: "#c58af9" },
    { lightBg: "#dff6f5", lightFg: "#073b3a", darkBg: "#1a3536", darkFg: "#c2f0eb", accent: "#78d9ec" },
    { lightBg: "#ffe8d6", lightFg: "#522505", darkBg: "#3d2a1c", darkFg: "#ffdcc2", accent: "#fcad70" }
  ];

  const DAY_MAP = {
    M: { idx: 0, short: "Mon", full: "Monday", ics: "MO" },
    T: { idx: 1, short: "Tue", full: "Tuesday", ics: "TU" },
    W: { idx: 2, short: "Wed", full: "Wednesday", ics: "WE" },
    R: { idx: 3, short: "Thu", full: "Thursday", ics: "TH" },
    TH: { idx: 3, short: "Thu", full: "Thursday", ics: "TH" },
    F: { idx: 4, short: "Fri", full: "Friday", ics: "FR" },
    S: { idx: 5, short: "Sat", full: "Saturday", ics: "SA" },
    U: { idx: 6, short: "Sun", full: "Sunday", ics: "SU" }
  };

  const MONTHS = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
  };

  function parseTimeToMins(str) {
    const m = (str || "").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) return null;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const mer = m[3].toUpperCase();
    if (mer === "PM" && h !== 12) h += 12;
    if (mer === "AM" && h === 12) h = 0;
    return h * 60 + min;
  }

  function formatMins(mins) {
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    const mer = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return m === 0 ? `${h12} ${mer}` : `${h12}:${String(m).padStart(2, "0")} ${mer}`;
  }

  function parseDays(str) {
    const cleaned = (str || "").trim().toUpperCase();
    if (!cleaned) return [];
    const tokens = cleaned.split(/\s+/);
    const out = [];
    for (const tok of tokens) {
      if (DAY_MAP[tok]) {
        out.push(DAY_MAP[tok]);
      } else {
        // Handle compact forms like "MWF" or "TuTh"
        const parts = tok.match(/TH|TU|MO|WE|FR|SA|SU|[MTWRFSU]/g) || [];
        for (const p of parts) {
          const key = p === "MO" ? "M" : p === "TU" ? "T" : p === "WE" ? "W" : p === "FR" ? "F" : p === "SA" ? "S" : p === "SU" ? "U" : p;
          if (DAY_MAP[key]) out.push(DAY_MAP[key]);
        }
      }
    }
    return out;
  }

  function parseDateStr(str) {
    // Handles "4-Jan-2027", "04-Jan-2027", "2027-01-04", "01/04/2027"
    const s = (str || "").trim();
    let m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
    if (m) {
      const mon = MONTHS[m[2].toLowerCase()];
      if (mon !== undefined) return new Date(parseInt(m[3], 10), mon, parseInt(m[1], 10));
    }
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return new Date(parseInt(m[3], 10), parseInt(m[1], 10) - 1, parseInt(m[2], 10));
    return null;
  }

  function isWeeklyGridTable(t) {
    if (!t || t.querySelector("table")) return false;
    const txt = t.innerText || "";
    const hasDays =
      (txt.includes("Monday") && txt.includes("Tuesday")) ||
      (/\bMon\b/.test(txt) && /\bTue\b/.test(txt) && /\bWed\b/.test(txt));
    const hasTime = /\b\d{1,2}:\d{2}\s*(?:AM|PM)\b/i.test(txt);
    return hasDays && hasTime;
  }

  function isDetailCourseTable(t, gridTable) {
    if (!t || t === gridTable || t.querySelector("table")) return false;
    const txt = t.innerText || "";
    const hasSectionOrClass = txt.includes("Section") || txt.includes("Class");
    const hasDaysOrTime = txt.includes("Days") || txt.includes("Time");
    const hasLocOrInst =
      txt.includes("Location") || txt.includes("Room") || txt.includes("Instructor");
    return hasSectionOrClass && hasDaysOrTime && hasLocOrInst;
  }

  let activeDoc = document;
  const boundIframes = new WeakSet();

  function hasScheduleGridInDoc(doc) {
    if (!doc?.body) return false;
    if (doc.getElementById("zssclasssched")) return true;
    const tables = Array.from(doc.querySelectorAll("table"));
    return tables.some(isWeeklyGridTable);
  }

  function getTargetDoc() {
    if (hasScheduleGridInDoc(document)) return document;
    // In Safari Userscript (@noframes) or top-frame fallback, inspect same-origin
    // Bear Tracks Activity Guide iframe (iframe#main_target_win0) directly.
    if (window === window.top && (globalThis.__FURCOAT_USERSCRIPT__ || !document.getElementById("furcoat-home-host"))) {
      const candidates = [];
      const mainFrame = document.getElementById("main_target_win0");
      if (mainFrame) candidates.push(mainFrame);
      document.querySelectorAll("iframe").forEach((fr) => {
        if (fr !== mainFrame) candidates.push(fr);
      });
      for (const fr of candidates) {
        try {
          const fdoc = fr.contentDocument;
          if (!fdoc || !fdoc.body) continue;
          // If MV3 already mounted #furcoat-schedule-host inside the iframe, don't duplicate from top
          if (!globalThis.__FURCOAT_USERSCRIPT__ && fdoc.getElementById(HOST_ID)) return null;
          if (hasScheduleGridInDoc(fdoc)) return fdoc;
        } catch {
          // Ignore cross-origin iframes (e.g. reCAPTCHA)
        }
      }
    }
    return null;
  }

  function ensureIframeHideStyle(doc) {
    if (!doc || doc === document) return;
    if (doc.getElementById("furcoat-iframe-sched-hide")) return;
    const target = doc.head || doc.body;
    if (!target) return;
    const st = doc.createElement("style");
    st.id = "furcoat-iframe-sched-hide";
    st.textContent = `[data-bt-schedule-hidden="true"] { display: none !important; }`;
    target.appendChild(st);
  }

  function isSchedulePage() {
    if (root.dataset.btModern !== "on") return false;
    if (/register\.beartracks\.ualberta\.ca/i.test(location.hostname || "")) return false;
    if (document.getElementById("furcoat-home-host")) return false;
    const doc = getTargetDoc();
    if (!doc) return false;
    activeDoc = doc;
    return true;
  }

  function findScheduleElements(doc = activeDoc || document) {
    const allTables = Array.from(doc.querySelectorAll("table"));
    const gridTable =
      doc.getElementById("zssclasssched") ||
      allTables.find(isWeeklyGridTable);

    // Match leaf course detail tables across both Manage Classes & My Schedule pages
    const detailTables = allTables.filter((t) => isDetailCourseTable(t, gridTable));

    const icsLink = Array.from(doc.querySelectorAll("a")).find((a) =>
      (a.textContent || "").toLowerCase().includes("download your class schedule")
    );
    const icsBox = icsLink?.closest("div, fieldset") || icsLink?.parentElement;

    return { gridTable, detailTables, icsBox };
  }

  function getScheduleSignature(doc = activeDoc || document) {
    const { gridTable, detailTables } = findScheduleElements(doc);
    if (!gridTable) return "";
    const gridLen = (gridTable.innerText || "").length;
    const classCellCount = gridTable.querySelectorAll("td.ZSSCLSSCHEDSTDCLS, td.zssclsschedstdcls").length;
    const detLen = detailTables.reduce((acc, t) => acc + (t.innerText || "").length, 0);
    const path = doc.location?.pathname || location.pathname;
    return `${path}|${gridLen}|${classCellCount}|${detailTables.length}|${detLen}`;
  }

  function cacheScheduleUrlIfValid() {
    const href = location.href || "";
    if (
      !href ||
      href === lastSavedScheduleUrl ||
      !/^https:\/\/[^/]*beartracks\.ualberta\.ca\//i.test(href) ||
      /register\.beartracks\.ualberta\.ca/i.test(href)
    ) {
      return;
    }
    lastSavedScheduleUrl = href;
    api?.storage?.local?.set({ scheduleCalendarUrl: href }).catch(() => {});
  }

  function parseCoursesFromDOM() {
    const { gridTable, detailTables } = findScheduleElements();
    if (!gridTable) return null;

    // Extract clean term label from #zssclasssched top-left cell (never script text)
    const rawTerm = (gridTable.querySelector("tr:first-child th, tr:first-child td")?.innerText || "")
      .trim()
      .replace(/\s+/g, " ");
    const termLabel = rawTerm && rawTerm.length <= 40 ? rawTerm : "Class Schedule";

    const courses = [];
    const colorByCode = new Map();
    let colorIdx = 0;

    for (const tbl of detailTables) {
      const rows = Array.from(tbl.querySelectorAll("tr"));
      if (rows.length < 2) continue;

      let courseCode = "";
      let courseTitle = "";
      let status = "Enrolled";

      const titleRegex = /([A-Z]{2,6}\s+\d{3}[A-Z]?)\s*[—–-]+\s*(.+?)(?:\s+(Enrolled|Waitlisted|Dropped))?$/i;

      // Check first row inside table, then walk back through up to 4 preceding siblings / parent siblings
      const candidates = [(rows[0].innerText || "").trim().replace(/\s+/g, " ")];
      let prev = tbl.previousElementSibling;
      for (let step = 0; step < 4 && prev; step++, prev = prev.previousElementSibling) {
        candidates.push((prev.innerText || "").trim().replace(/\s+/g, " "));
      }
      if (tbl.parentElement?.previousElementSibling) {
        candidates.push((tbl.parentElement.previousElementSibling.innerText || "").trim().replace(/\s+/g, " "));
      }

      for (const cand of candidates) {
        const m = cand.match(titleRegex);
        if (m) {
          courseCode = m[1].trim();
          courseTitle = m[2].trim();
          if (m[3]) status = m[3].trim();
          break;
        }
      }

      const colHeaderIdx = rows.findIndex((r) => {
        const t = r.innerText || "";
        const hasSec = t.includes("Section") || t.includes("Class");
        const hasDayTime = t.includes("Days") || t.includes("Time");
        return hasSec && hasDayTime;
      });
      if (colHeaderIdx === -1) continue;

      // Fallback: match course code from #zssclasssched cells using the classNbr in this table
      if (!courseCode && gridTable) {
        const firstClassNbr = (rows[colHeaderIdx + 1]?.querySelector("td")?.innerText || "").trim();
        if (firstClassNbr) {
          const gridCells = Array.from(gridTable.querySelectorAll("td"));
          const matchCell = gridCells.find((c) => (c.innerText || "").includes(firstClassNbr));
          const cm = (matchCell?.innerText || "").match(/\b([A-Z]{2,6}\s+\d{3}[A-Z]?)\b/);
          if (cm) courseCode = cm[1].trim();
        }
      }

      const colHeaders = Array.from(rows[colHeaderIdx].querySelectorAll("th, td")).map((c) =>
        (c.innerText || "").trim().toLowerCase()
      );
      const idxClass = colHeaders.findIndex((h) => h.includes("class"));
      const idxSec = colHeaders.findIndex((h) => h.includes("section"));
      const idxDays = colHeaders.findIndex((h) => h.includes("day"));
      const idxTime = colHeaders.findIndex((h) => h.includes("time"));
      const idxLoc = colHeaders.findIndex((h) => h.includes("loc") || h.includes("room"));
      const idxInst = colHeaders.findIndex((h) => h.includes("inst"));
      const idxStart = colHeaders.findIndex((h) => h.includes("start"));
      const idxEnd = colHeaders.findIndex((h) => h.includes("end"));
      const idxDates = colHeaders.findIndex((h) => h.includes("date") && !h.includes("start") && !h.includes("end"));

      const components = [];
      for (let i = colHeaderIdx + 1; i < rows.length; i++) {
        const cells = Array.from(rows[i].querySelectorAll("td"));
        if (cells.length < 3) continue;
        const get = (idx) => (idx >= 0 && cells[idx] ? (cells[idx].innerText || "").trim().replace(/\s+/g, " ") : "");
        const rawTimeCell = get(idxTime);
        const rawDaysCell = get(idxDays);
        const timeMatch = (rawTimeCell || rawDaysCell).match(
          /(\d{1,2}:\d{2}\s*[AP]M)\s*[-–—]\s*(\d{1,2}:\d{2}\s*[AP]M)/i
        );
        const timeStr = timeMatch ? `${timeMatch[1]} - ${timeMatch[2]}` : rawTimeCell;
        const startMins = timeMatch ? parseTimeToMins(timeMatch[1]) : null;
        const endMins = timeMatch ? parseTimeToMins(timeMatch[2]) : null;
        // Strip embedded time range when Bear Tracks combines "Days & Times" into one column
        const daysOnlyRaw = rawDaysCell
          .replace(/\d{1,2}:\d{2}\s*[AP]M\s*[-–—]\s*\d{1,2}:\d{2}\s*[AP]M/gi, "")
          .trim();
        const days = parseDays(daysOnlyRaw);

        let startDateRaw = get(idxStart);
        let endDateRaw = get(idxEnd);
        if (!startDateRaw && !endDateRaw && idxDates >= 0) {
          const dm = get(idxDates).match(/(\S+)\s*[-–—]\s*(\S+)/);
          if (dm) {
            startDateRaw = dm[1];
            endDateRaw = dm[2];
          }
        }

        components.push({
          classNbr: get(idxClass),
          section: get(idxSec),
          daysRaw: daysOnlyRaw,
          days,
          timeRaw: timeStr,
          startMins,
          endMins,
          location: get(idxLoc),
          instructor: get(idxInst),
          startDateRaw,
          endDateRaw,
          startDate: parseDateStr(startDateRaw),
          endDate: parseDateStr(endDateRaw)
        });
      }

      if (!components.length) continue;
      if (!courseCode) courseCode = `Course ${courses.length + 1}`;
      if (!colorByCode.has(courseCode)) {
        colorByCode.set(courseCode, COURSE_COLORS[colorIdx % COURSE_COLORS.length]);
        colorIdx++;
      }

      courses.push({
        code: courseCode,
        title: courseTitle || courseCode,
        status,
        color: colorByCode.get(courseCode),
        components
      });
    }

    // Direct #zssclasssched fallback parser: when PeopleSoft renders the weekly grid
    // (Manage Classes or My Schedule & Exams) without matching detail tables yet,
    // parse td.ZSSCLSSCHEDSTDCLS cells directly so the modern calendar & .ics ALWAYS render.
    if (!courses.length && gridTable) {
      const GRID_DAY_MAP = {
        2: DAY_MAP.M,
        3: DAY_MAP.T,
        4: DAY_MAP.W,
        5: DAY_MAP.R,
        6: DAY_MAP.F,
        7: DAY_MAP.S,
        8: DAY_MAP.U
      };
      const cells = Array.from(gridTable.querySelectorAll("td.ZSSCLSSCHEDSTDCLS, td.zssclsschedstdcls"));
      const courseMap = new Map();

      for (const cell of cells) {
        const idMatch = (cell.id || "").match(/^zssclsgc(\d)(\d{2})(\d{2})[ab]?$/i);
        if (!idMatch) continue;
        const dayObj = GRID_DAY_MAP[parseInt(idMatch[1], 10)];
        if (!dayObj) continue;

        const startMins = parseInt(idMatch[2], 10) * 60 + parseInt(idMatch[3], 10);
        const span = Math.max(1, parseInt(cell.getAttribute("rowspan") || String(cell.rowSpan || 4), 10));
        const endMins = startMins + span * 15;

        const rawLines = (cell.innerText || cell.textContent || "")
          .split(/\r?\n/)
          .map((l) => l.trim().replace(/\s+/g, " "))
          .filter(Boolean);
        if (!rawLines.length) continue;

        const code = rawLines[0];
        const secLine = rawLines[1] || "";
        const locLine = rawLines.slice(2).join(" · ");
        const nbrMatch = secLine.match(/\((\d+)\)/);
        const classNbr = nbrMatch ? nbrMatch[1] : "";
        const section = secLine.replace(/\(\d+\)/, "").trim() || "Class";

        if (!courseMap.has(code)) {
          if (!colorByCode.has(code)) {
            colorByCode.set(code, COURSE_COLORS[colorIdx % COURSE_COLORS.length]);
            colorIdx++;
          }
          courseMap.set(code, {
            code,
            title: code,
            status: "Enrolled",
            color: colorByCode.get(code),
            compMap: new Map()
          });
        }

        const cEntry = courseMap.get(code);
        const compKey = `${section}|${classNbr}|${startMins}|${endMins}|${locLine}`;
        if (!cEntry.compMap.has(compKey)) {
          cEntry.compMap.set(compKey, {
            classNbr,
            section,
            daysRaw: dayObj.short,
            days: [dayObj],
            timeRaw: `${formatMins(startMins)} - ${formatMins(endMins)}`,
            startMins,
            endMins,
            location: locLine,
            instructor: "",
            startDateRaw: "",
            endDateRaw: "",
            startDate: null,
            endDate: null
          });
        } else {
          const existingComp = cEntry.compMap.get(compKey);
          if (!existingComp.days.some((d) => d.idx === dayObj.idx)) {
            existingComp.days.push(dayObj);
            existingComp.days.sort((a, b) => a.idx - b.idx);
            existingComp.daysRaw = existingComp.days.map((d) => d.short).join(" ");
          }
        }
      }

      for (const entry of courseMap.values()) {
        const components = Array.from(entry.compMap.values());
        if (components.length) {
          courses.push({
            code: entry.code,
            title: entry.title,
            status: entry.status,
            color: entry.color,
            components
          });
        }
      }
    }

    return { term: termLabel, courses };
  }

  // --- RFC 5545 .ics Generator (iOS, Android, Google Calendar, Outlook, Apple Calendar) ---
  function icsEscape(str) {
    return (str || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\n/g, "\\n");
  }

  function formatIcsLocal(date, mins) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const hh = String(Math.floor(mins / 60)).padStart(2, "0");
    const mm = String(mins % 60).padStart(2, "0");
    return `${y}${m}${d}T${hh}${mm}00`;
  }

  function formatIcsUtcStamp(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function firstMatchingDate(startDate, dayIndices) {
    // JS getDay(): 0=Sun, 1=Mon..6=Sat -> map to our 0=Mon..6=Sun
    const base = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const set = new Set(dayIndices);
    for (let offset = 0; offset < 7; offset++) {
      const candidate = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
      const jsDay = candidate.getDay();
      const idx = jsDay === 0 ? 6 : jsDay - 1;
      if (set.has(idx)) return candidate;
    }
    return base;
  }

  function buildIcs(courses, termLabel) {
    const nowStamp = formatIcsUtcStamp(new Date());
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Furcoat//Bear Tracks Schedule//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${icsEscape(`Bear Tracks — ${termLabel}`)}`,
      "X-WR-TIMEZONE:America/Edmonton",
      "BEGIN:VTIMEZONE",
      "TZID:America/Edmonton",
      "BEGIN:DAYLIGHT",
      "TZOFFSETFROM:-0700",
      "TZOFFSETTO:-0600",
      "TZNAME:MDT",
      "DTSTART:19700308T020000",
      "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
      "END:DAYLIGHT",
      "BEGIN:STANDARD",
      "TZOFFSETFROM:-0600",
      "TZOFFSETTO:-0700",
      "TZNAME:MST",
      "DTSTART:19701101T020000",
      "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
      "END:STANDARD",
      "END:VTIMEZONE"
    ];

    for (const course of courses) {
      for (const comp of course.components) {
        if (!comp.days.length || comp.startMins == null || comp.endMins == null) continue;
        const startBase = comp.startDate || new Date();
        const firstDay = firstMatchingDate(
          startBase,
          comp.days.map((d) => d.idx)
        );
        const dtStart = formatIcsLocal(firstDay, comp.startMins);
        const dtEnd = formatIcsLocal(firstDay, comp.endMins);
        const byDay = comp.days.map((d) => d.ics).join(",");

        let rrule = `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`;
        if (comp.endDate) {
          const until = new Date(
            Date.UTC(comp.endDate.getFullYear(), comp.endDate.getMonth(), comp.endDate.getDate(), 23, 59, 59)
          );
          rrule += `;UNTIL=${formatIcsUtcStamp(until)}`;
        }

        const uid = `furcoat-${course.code.replace(/\s+/g, "")}-${comp.classNbr || comp.section.replace(/\s+/g, "")}@beartracks.ualberta.ca`;
        const summary = `${course.code}${comp.section ? ` (${comp.section})` : ""}`;
        const desc = [
          course.title,
          comp.classNbr ? `Class #: ${comp.classNbr}` : "",
          comp.instructor ? `Instructor: ${comp.instructor}` : ""
        ]
          .filter(Boolean)
          .join("\\n");
        const loc = comp.location ? `${comp.location}, University of Alberta` : "University of Alberta";

        lines.push(
          "BEGIN:VEVENT",
          `UID:${uid}`,
          `DTSTAMP:${nowStamp}`,
          `DTSTART;TZID=America/Edmonton:${dtStart}`,
          `DTEND;TZID=America/Edmonton:${dtEnd}`,
          rrule,
          `SUMMARY:${icsEscape(summary)}`,
          `LOCATION:${icsEscape(loc)}`,
          `DESCRIPTION:${desc}`,
          "END:VEVENT"
        );
      }
    }

    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  function downloadIcs(courses, termLabel, filename) {
    const ics = buildIcs(courses, termLabel);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function buildStyles() {
    return `
      :host {
        all: initial;
        display: block;
        width: 100%;
        max-width: min(1120px, calc(100vw - 24px));
        box-sizing: border-box;
        overflow-x: hidden;
        font-family: "Roboto", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        margin: 12px 0 24px;
        --surface: #f8faf9;
        --surface-card: #ffffff;
        --surface-high: #e8eeea;
        --on-surface: #191c1a;
        --on-surface-variant: #4f5750;
        --primary: #007c41;
        --on-primary: #ffffff;
        --primary-container: #b8f0cd;
        --on-primary-container: #00210e;
        --outline: #c4ccc5;
        --gridline: #dde3df;
        --shadow: 0 10px 30px rgba(0, 0, 0, 0.14);
      }

      :host([data-theme="dark"]) {
        --surface: #131314;
        --surface-card: #1b1c1d;
        --surface-high: #282a2c;
        --on-surface: #e8eaed;
        --on-surface-variant: #9aa0a6;
        --primary: #6fdba0;
        --on-primary: #00391b;
        --primary-container: #005229;
        --on-primary-container: #c5f7d8;
        --outline: #3c4043;
        --gridline: #282a2c;
        --shadow: 0 12px 34px rgba(0, 0, 0, 0.55);
      }

      * { box-sizing: border-box; }

      .wrap {
        color: var(--on-surface);
        width: 100%;
        max-width: min(1120px, calc(100vw - 24px));
        overflow-x: hidden;
      }

      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px 12px;
        margin-bottom: 14px;
        width: 100%;
      }

      .title-group {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }

      .term-title {
        font-size: 20px;
        font-weight: 500;
        margin: 0;
        letter-spacing: -0.015em;
      }

      .badge {
        font-size: 12px;
        font-weight: 500;
        padding: 3px 10px;
        border-radius: 9999px;
        background: var(--surface-high);
        color: var(--on-surface-variant);
        border: 1px solid var(--outline);
      }

      .actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }

      .btn-primary {
        appearance: none;
        border: none;
        background: var(--primary);
        color: var(--on-primary);
        border-radius: 9999px;
        padding: 9px 18px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        transition: filter 140ms ease, transform 90ms ease;
      }

      .btn-primary:hover { filter: brightness(1.08); }
      .btn-primary:active { transform: scale(0.98); }

      .btn-tonal {
        appearance: none;
        border: 1px solid var(--outline);
        background: var(--surface-card);
        color: var(--on-surface);
        border-radius: 9999px;
        padding: 8px 14px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 140ms ease;
      }

      .btn-tonal:hover { background: var(--surface-high); }

      /* Google Calendar-style Week Grid */
      .cal-card {
        background: var(--surface-card);
        border: 1px solid var(--outline);
        border-radius: 16px;
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;
        margin-bottom: 18px;
        max-width: 100%;
      }

      .cal-head {
        display: grid;
        min-width: 560px;
        border-bottom: 1px solid var(--outline);
        background: var(--surface-card);
      }

      .cal-head-cell {
        padding: 12px 8px;
        text-align: center;
        font-size: 12px;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--on-surface-variant);
        border-left: 1px solid var(--gridline);
      }

      .cal-head-cell:first-child {
        border-left: none;
      }

      .cal-body {
        display: grid;
        min-width: 560px;
        position: relative;
      }

      .time-col {
        position: relative;
        background: var(--surface-card);
      }

      .time-label {
        position: absolute;
        right: 10px;
        transform: translateY(-50%);
        font-size: 11px;
        color: var(--on-surface-variant);
        white-space: nowrap;
      }

      .day-col {
        position: relative;
        border-left: 1px solid var(--gridline);
      }

      .hour-line {
        position: absolute;
        left: 0;
        right: 0;
        border-top: 1px solid var(--gridline);
        pointer-events: none;
      }

      .event {
        position: absolute;
        left: 4px;
        right: 4px;
        border-radius: 8px;
        border-left: 4px solid;
        padding: 6px 8px;
        overflow: hidden;
        cursor: pointer;
        text-align: left;
        border-top: none;
        border-right: none;
        border-bottom: none;
        font-family: inherit;
        transition: filter 130ms ease, transform 110ms ease, box-shadow 130ms ease;
      }

      .event:hover {
        filter: brightness(1.06);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22);
        z-index: 5;
      }

      .ev-code {
        font-size: 12px;
        font-weight: 600;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ev-meta {
        font-size: 11px;
        line-height: 1.3;
        opacity: 0.9;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Course Summary Cards below calendar */
      .course-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
        gap: 12px;
        width: 100%;
      }

      .course-card {
        background: var(--surface-card);
        border: 1px solid var(--outline);
        border-radius: 14px;
        padding: 14px 16px;
        border-left: 4px solid;
      }

      .cc-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 4px;
      }

      .cc-code {
        font-size: 14px;
        font-weight: 600;
      }

      .cc-status {
        font-size: 11px;
        font-weight: 500;
        color: var(--primary);
      }

      .cc-title {
        font-size: 13px;
        color: var(--on-surface-variant);
        margin: 0 0 10px;
      }

      .cc-comp {
        font-size: 12px;
        padding-top: 8px;
        margin-top: 8px;
        border-top: 1px solid var(--gridline);
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .cc-comp:first-of-type {
        border-top: none;
        padding-top: 0;
        margin-top: 0;
      }

      .cc-line {
        color: var(--on-surface);
      }

      .cc-sub {
        color: var(--on-surface-variant);
      }

      /* Detail Modal when clicking an event */
      .modal-bg {
        position: fixed;
        inset: 0;
        z-index: 2147483500;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }

      .modal {
        width: 100%;
        max-width: 420px;
        background: var(--surface-card);
        color: var(--on-surface);
        border: 1px solid var(--outline);
        border-radius: 20px;
        box-shadow: var(--shadow);
        padding: 20px 22px;
      }

      .modal-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }

      .modal-title {
        font-size: 18px;
        font-weight: 500;
        margin: 0;
      }

      .modal-sub {
        font-size: 13px;
        color: var(--on-surface-variant);
        margin: 3px 0 0;
      }

      .close-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--on-surface-variant);
        font-size: 20px;
        cursor: pointer;
        width: 32px;
        height: 32px;
        border-radius: 50%;
      }

      .close-btn:hover { background: var(--surface-high); }

      .detail-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 13px;
        margin: 14px 0 18px;
      }

      .detail-row {
        display: flex;
        justify-content: space-between;
        gap: 12px;
      }

      .detail-key { color: var(--on-surface-variant); }
      .detail-val { font-weight: 500; text-align: right; }

      .modal-foot {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }

      /* Mobile Day/Agenda Schedule View (standardized 680px breakpoint) */
      .view-seg {
        display: inline-flex;
        border: 1px solid var(--outline);
        border-radius: 9999px;
        overflow: hidden;
        background: var(--surface-card);
      }

      .view-seg button {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--on-surface-variant);
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        padding: 7px 14px;
        cursor: pointer;
      }

      .view-seg button.active {
        background: var(--primary-container);
        color: var(--on-primary-container);
      }

      .agenda-wrap {
        display: none;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 18px;
      }

      .agenda-wrap.visible { display: flex; }
      .cal-card.hidden { display: none; }

      .day-pills {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 2px;
      }

      .day-pill {
        appearance: none;
        border: 1px solid var(--outline);
        background: var(--surface-card);
        color: var(--on-surface);
        border-radius: 9999px;
        padding: 9px 16px;
        min-height: 40px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        flex-shrink: 0;
      }

      .day-pill.active {
        background: var(--primary);
        color: var(--on-primary);
        border-color: var(--primary);
      }

      .agenda-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .agenda-item {
        appearance: none;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        border: 1px solid var(--outline);
        border-left: 4px solid;
        background: var(--surface-card);
        color: var(--on-surface);
        border-radius: 14px;
        padding: 14px 16px;
        text-align: left;
        cursor: pointer;
        font-family: inherit;
        display: flex;
        flex-direction: column;
        gap: 3px;
        overflow-wrap: anywhere;
      }

      .agenda-time { font-size: 12px; font-weight: 600; color: var(--on-surface-variant); }
      .agenda-title { font-size: 15px; font-weight: 600; }
      .agenda-meta { font-size: 13px; color: var(--on-surface-variant); }
      .agenda-empty {
        text-align: center;
        padding: 28px 16px;
        font-size: 14px;
        color: var(--on-surface-variant);
        background: var(--surface-card);
        border: 1px solid var(--outline);
        border-radius: 14px;
      }

      @media (max-width: 680px) {
        .modal-bg {
          align-items: flex-end;
          padding: 0;
          height: 100dvh;
        }
        .modal {
          max-width: 100%;
          border-radius: 24px 24px 0 0;
          padding: 20px 20px calc(22px + env(safe-area-inset-bottom, 0px));
        }
      }
    `;
  }

  const RESTORE_ID = "furcoat-schedule-restore";
  let userChoseClassic = false;

  function removeRestoreBtn(doc = activeDoc || document) {
    const btn = doc.getElementById(RESTORE_ID);
    if (btn) btn.remove();
  }

  function showRestoreBtn(gridTable) {
    const doc = gridTable?.ownerDocument || activeDoc || document;
    removeRestoreBtn(doc);
    if (!gridTable?.parentElement) return;
    const host = doc.createElement("div");
    host.id = RESTORE_ID;
    const shadow = host.attachShadow({ mode: "open" });
    const isDark = root.dataset.btTheme === "dark";
    const style = doc.createElement("style");
    style.textContent = `
        :host { all: initial; display: block; margin: 10px 0; font-family: "Roboto", system-ui, sans-serif; }
        button {
          appearance: none;
          border: 1px solid ${isDark ? "#3c4043" : "#c4ccc5"};
          background: ${isDark ? "#1b1c1d" : "#ffffff"};
          color: ${isDark ? "#6fdba0" : "#007c41"};
          border-radius: 9999px;
          padding: 8px 16px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
        }
        button:hover { background: ${isDark ? "#282a2c" : "#e8eeea"}; }
    `;
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.textContent = "Show modern schedule";
    btn.addEventListener("click", () => {
      userChoseClassic = false;
      removeRestoreBtn(doc);
      renderSchedule();
    });
    shadow.appendChild(style);
    shadow.appendChild(btn);
    gridTable.parentElement.insertBefore(host, gridTable);
  }

  function removeScheduleHost(keepRestore = false) {
    const docs = activeDoc && activeDoc !== document ? [document, activeDoc] : [document];
    for (const d of docs) {
      try {
        const existing = d.getElementById(HOST_ID);
        if (existing) existing.remove();
        d.querySelectorAll("[data-bt-schedule-hidden]").forEach((el) => {
          el.removeAttribute("data-bt-schedule-hidden");
        });
        if (!keepRestore) removeRestoreBtn(d);
      } catch {}
    }
    delete root.dataset.btScheduleView;
  }

  function syncTheme(host) {
    host.dataset.theme = root.dataset.btTheme === "dark" ? "dark" : "light";
    host.dataset.device = root.dataset.btDevice || (window.innerWidth <= 680 ? "mobile" : "desktop");
  }

  let preferredView = null; // null (auto by device) | "day" | "week"
  let selectedDayIdx = (() => {
    const d = new Date().getDay();
    return d >= 1 && d <= 5 ? d - 1 : 0;
  })();

  function renderSchedule() {
    if (!isSchedulePage()) {
      removeScheduleHost();
      return;
    }

    const parsed = parseCoursesFromDOM();
    if (!parsed || !parsed.courses.length) {
      removeScheduleHost();
      return;
    }

    const doc = activeDoc || document;
    const { gridTable, detailTables, icsBox } = findScheduleElements(doc);
    if (!gridTable) return;
    ensureIframeHideStyle(doc);

    let host = doc.getElementById(HOST_ID);
    if (!host) {
      host = doc.createElement("div");
      host.id = HOST_ID;
      host.attachShadow({ mode: "open" });
      gridTable.parentElement.insertBefore(host, gridTable);
    }

    syncTheme(host);
    root.dataset.btScheduleView = "ready";

    // Mark native schedule elements so CSS hides them cleanly while Furcoat is active
    gridTable.setAttribute("data-bt-schedule-hidden", "true");
    detailTables.forEach((t) => t.setAttribute("data-bt-schedule-hidden", "true"));
    if (icsBox) icsBox.setAttribute("data-bt-schedule-hidden", "true");

    const isDark = root.dataset.btTheme === "dark";
    const { term, courses } = parsed;

    // Determine visible days (Mon-Fri by default, add Sat/Sun if needed) & hour range
    let maxDayIdx = 4;
    let minHour = 8;
    let maxHour = 17;

    for (const c of courses) {
      for (const comp of c.components) {
        for (const d of comp.days) {
          if (d.idx > maxDayIdx) maxDayIdx = d.idx;
        }
        if (comp.startMins != null) minHour = Math.min(minHour, Math.floor(comp.startMins / 60));
        if (comp.endMins != null) maxHour = Math.max(maxHour, Math.ceil(comp.endMins / 60));
      }
    }
    maxHour = Math.min(22, maxHour + 1);
    const dayColumns = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].slice(0, maxDayIdx + 1);
    const PX_PER_HOUR = 60;
    const totalHeight = (maxHour - minHour) * PX_PER_HOUR;

    const shadow = host.shadowRoot;
    shadow.innerHTML = "";

    const style = document.createElement("style");
    style.textContent = buildStyles();
    shadow.appendChild(style);

    const wrap = document.createElement("section");
    wrap.className = "wrap";

    // Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "toolbar";

    const titleGroup = document.createElement("div");
    titleGroup.className = "title-group";
    const h2 = document.createElement("h2");
    h2.className = "term-title";
    h2.textContent = term;
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = `${courses.length} course${courses.length === 1 ? "" : "s"}`;
    titleGroup.appendChild(h2);
    titleGroup.appendChild(badge);
    toolbar.appendChild(titleGroup);

    const actions = document.createElement("div");
    actions.className = "actions";

    const isMobileNow =
      root.dataset.btDevice === "mobile" || window.innerWidth <= 680;
    const activeView = preferredView || (isMobileNow ? "day" : "week");

    const viewSeg = document.createElement("div");
    viewSeg.className = "view-seg";
    const dayBtn = document.createElement("button");
    dayBtn.type = "button";
    dayBtn.textContent = "Day";
    dayBtn.classList.toggle("active", activeView === "day");
    const weekBtn = document.createElement("button");
    weekBtn.type = "button";
    weekBtn.textContent = "Week";
    weekBtn.classList.toggle("active", activeView === "week");
    viewSeg.appendChild(dayBtn);
    viewSeg.appendChild(weekBtn);
    actions.appendChild(viewSeg);

    const addCalBtn = document.createElement("button");
    addCalBtn.type = "button";
    addCalBtn.className = "btn-primary";
    addCalBtn.textContent = "Add to Calendar (.ics)";
    addCalBtn.title = "Download standards-compliant .ics for iOS, Android, Google Calendar, Apple Calendar, or Outlook";
    addCalBtn.addEventListener("click", () => {
      const slug = term.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      downloadIcs(courses, term, `beartracks-${slug || "schedule"}.ics`);
    });
    actions.appendChild(addCalBtn);

    const stockToggleBtn = document.createElement("button");
    stockToggleBtn.type = "button";
    stockToggleBtn.className = "btn-tonal";
    stockToggleBtn.textContent = "Show classic table";
    stockToggleBtn.addEventListener("click", () => {
      userChoseClassic = true;
      removeScheduleHost(true);
      showRestoreBtn(gridTable);
    });
    actions.appendChild(stockToggleBtn);

    toolbar.appendChild(actions);
    wrap.appendChild(toolbar);

    // Calendar Card
    const calCard = document.createElement("div");
    calCard.className = "cal-card";

    const colTemplate = `68px repeat(${dayColumns.length}, minmax(0, 1fr))`;

    const calHead = document.createElement("div");
    calHead.className = "cal-head";
    calHead.style.gridTemplateColumns = colTemplate;
    const corner = document.createElement("div");
    corner.className = "cal-head-cell";
    corner.textContent = "MT";
    calHead.appendChild(corner);

    dayColumns.forEach((d) => {
      const cell = document.createElement("div");
      cell.className = "cal-head-cell";
      cell.textContent = d;
      calHead.appendChild(cell);
    });
    calCard.appendChild(calHead);

    const calBody = document.createElement("div");
    calBody.className = "cal-body";
    calBody.style.gridTemplateColumns = colTemplate;
    calBody.style.height = `${totalHeight}px`;

    // Time axis column
    const timeCol = document.createElement("div");
    timeCol.className = "time-col";
    for (let h = minHour; h < maxHour; h++) {
      if (h > minHour) {
        const lbl = document.createElement("span");
        lbl.className = "time-label";
        lbl.style.top = `${(h - minHour) * PX_PER_HOUR}px`;
        lbl.textContent = formatMins(h * 60);
        timeCol.appendChild(lbl);
      }
    }
    calBody.appendChild(timeCol);

    // Day columns
    const dayColEls = dayColumns.map(() => {
      const col = document.createElement("div");
      col.className = "day-col";
      for (let h = minHour; h < maxHour; h++) {
        const line = document.createElement("div");
        line.className = "hour-line";
        line.style.top = `${(h - minHour) * PX_PER_HOUR}px`;
        col.appendChild(line);
      }
      calBody.appendChild(col);
      return col;
    });

    function openDetailModal(course, comp) {
      const bg = document.createElement("div");
      bg.className = "modal-bg";
      const modal = document.createElement("div");
      modal.className = "modal";
      modal.setAttribute("role", "dialog");

      const head = document.createElement("div");
      head.className = "modal-head";
      const hWrap = document.createElement("div");
      const mt = document.createElement("h3");
      mt.className = "modal-title";
      mt.textContent = `${course.code} — ${comp.section || "Class"}`;
      const ms = document.createElement("p");
      ms.className = "modal-sub";
      ms.textContent = course.title;
      hWrap.appendChild(mt);
      hWrap.appendChild(ms);

      const close = document.createElement("button");
      close.type = "button";
      close.className = "close-btn";
      close.textContent = "×";
      close.addEventListener("click", () => bg.remove());
      head.appendChild(hWrap);
      head.appendChild(close);
      modal.appendChild(head);

      const list = document.createElement("div");
      list.className = "detail-list";
      const pairs = [
        ["Days & Time", `${comp.daysRaw} · ${comp.timeRaw}`],
        ["Location", comp.location || "TBA"],
        ["Instructor", comp.instructor || "TBA"],
        ["Class #", comp.classNbr || "—"],
        ["Term Dates", comp.startDateRaw && comp.endDateRaw ? `${comp.startDateRaw} – ${comp.endDateRaw}` : "—"]
      ];
      pairs.forEach(([k, v]) => {
        const row = document.createElement("div");
        row.className = "detail-row";
        const keyEl = document.createElement("span");
        keyEl.className = "detail-key";
        keyEl.textContent = k;
        const valEl = document.createElement("span");
        valEl.className = "detail-val";
        valEl.textContent = v;
        row.appendChild(keyEl);
        row.appendChild(valEl);
        list.appendChild(row);
      });
      modal.appendChild(list);

      const foot = document.createElement("div");
      foot.className = "modal-foot";
      const singleIcs = document.createElement("button");
      singleIcs.type = "button";
      singleIcs.className = "btn-primary";
      singleIcs.textContent = "Add this class (.ics)";
      singleIcs.addEventListener("click", () => {
        downloadIcs(
          [{ ...course, components: [comp] }],
          `${course.code} ${comp.section}`,
          `${course.code.toLowerCase().replace(/\s+/g, "-")}.ics`
        );
      });
      foot.appendChild(singleIcs);
      modal.appendChild(foot);

      bg.addEventListener("click", (e) => {
        if (e.target === bg) bg.remove();
      });
      bg.appendChild(modal);
      shadow.appendChild(bg);
    }

    // Place proportional event blocks
    for (const course of courses) {
      for (const comp of course.components) {
        if (comp.startMins == null || comp.endMins == null) continue;
        const top = ((comp.startMins - minHour * 60) / 60) * PX_PER_HOUR;
        const height = Math.max(28, ((comp.endMins - comp.startMins) / 60) * PX_PER_HOUR - 3);

        for (const d of comp.days) {
          const col = dayColEls[d.idx];
          if (!col) continue;

          const ev = document.createElement("button");
          ev.type = "button";
          ev.className = "event";
          ev.style.top = `${top + 1}px`;
          ev.style.height = `${height}px`;
          ev.style.background = isDark ? course.color.darkBg : course.color.lightBg;
          ev.style.color = isDark ? course.color.darkFg : course.color.lightFg;
          ev.style.borderLeftColor = course.color.accent;

          const codeEl = document.createElement("div");
          codeEl.className = "ev-code";
          codeEl.textContent = `${course.code} · ${comp.section}`;
          ev.appendChild(codeEl);

          const metaEl = document.createElement("div");
          metaEl.className = "ev-meta";
          metaEl.textContent = `${comp.location || ""}${comp.location ? " · " : ""}${comp.timeRaw}`;
          ev.appendChild(metaEl);

          ev.addEventListener("click", () => openDetailModal(course, comp));
          col.appendChild(ev);
        }
      }
    }

    calCard.appendChild(calBody);
    calCard.classList.toggle("hidden", activeView === "day");
    wrap.appendChild(calCard);

    // Mobile Day/Agenda View (sibling to Week Grid; native PeopleSoft table stays untouched)
    const agendaWrap = document.createElement("div");
    agendaWrap.className = `agenda-wrap${activeView === "day" ? " visible" : ""}`;

    const dayPills = document.createElement("div");
    dayPills.className = "day-pills";
    const agendaList = document.createElement("div");
    agendaList.className = "agenda-list";

    function renderAgendaDay(dayIdx) {
      selectedDayIdx = dayIdx;
      Array.from(dayPills.children).forEach((b, i) => b.classList.toggle("active", i === dayIdx));
      agendaList.innerHTML = "";

      const dayItems = [];
      for (const course of courses) {
        for (const comp of course.components) {
          if (comp.days.some((d) => d.idx === dayIdx)) {
            dayItems.push({ course, comp });
          }
        }
      }
      dayItems.sort((a, b) => (a.comp.startMins ?? 9999) - (b.comp.startMins ?? 9999));

      if (!dayItems.length) {
        const empty = document.createElement("div");
        empty.className = "agenda-empty";
        empty.textContent = `No classes scheduled on ${dayColumns[dayIdx] || "this day"}.`;
        agendaList.appendChild(empty);
        return;
      }

      dayItems.forEach(({ course, comp }) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "agenda-item";
        card.style.borderLeftColor = course.color.accent;

        const tm = document.createElement("div");
        tm.className = "agenda-time";
        tm.textContent = comp.timeRaw || "TBA";
        const tl = document.createElement("div");
        tl.className = "agenda-title";
        tl.textContent = `${course.code} · ${comp.section}`;
        const mt = document.createElement("div");
        mt.className = "agenda-meta";
        mt.textContent = [comp.location, comp.instructor].filter(Boolean).join(" · ") || course.title;

        card.appendChild(tm);
        card.appendChild(tl);
        card.appendChild(mt);
        card.addEventListener("click", () => openDetailModal(course, comp));
        agendaList.appendChild(card);
      });
    }

    dayColumns.forEach((lbl, idx) => {
      const p = document.createElement("button");
      p.type = "button";
      p.className = `day-pill${idx === selectedDayIdx ? " active" : ""}`;
      p.textContent = lbl;
      p.addEventListener("click", () => renderAgendaDay(idx));
      dayPills.appendChild(p);
    });

    if (selectedDayIdx >= dayColumns.length) selectedDayIdx = 0;
    renderAgendaDay(selectedDayIdx);

    agendaWrap.appendChild(dayPills);
    agendaWrap.appendChild(agendaList);
    wrap.appendChild(agendaWrap);

    dayBtn.addEventListener("click", () => {
      preferredView = "day";
      dayBtn.classList.add("active");
      weekBtn.classList.remove("active");
      calCard.classList.add("hidden");
      agendaWrap.classList.add("visible");
    });

    weekBtn.addEventListener("click", () => {
      preferredView = "week";
      weekBtn.classList.add("active");
      dayBtn.classList.remove("active");
      agendaWrap.classList.remove("visible");
      calCard.classList.remove("hidden");
    });

    // Clean M3 Course Summary Cards below calendar
    const courseGrid = document.createElement("div");
    courseGrid.className = "course-grid";

    for (const course of courses) {
      const card = document.createElement("div");
      card.className = "course-card";
      card.style.borderLeftColor = course.color.accent;

      const head = document.createElement("div");
      head.className = "cc-head";
      head.innerHTML = `<span class="cc-code"></span><span class="cc-status"></span>`;
      head.querySelector(".cc-code").textContent = course.code;
      head.querySelector(".cc-status").textContent = course.status;
      card.appendChild(head);

      const title = document.createElement("p");
      title.className = "cc-title";
      title.textContent = course.title;
      card.appendChild(title);

      for (const comp of course.components) {
        const cEl = document.createElement("div");
        cEl.className = "cc-comp";
        const l1 = document.createElement("div");
        l1.className = "cc-line";
        l1.textContent = `${comp.section} · ${comp.daysRaw} ${comp.timeRaw}`;
        const l2 = document.createElement("div");
        l2.className = "cc-sub";
        l2.textContent = [comp.location, comp.instructor].filter(Boolean).join(" · ");
        cEl.appendChild(l1);
        if (l2.textContent) cEl.appendChild(l2);
        card.appendChild(cEl);
      }

      courseGrid.appendChild(card);
    }

    wrap.appendChild(courseGrid);
    shadow.appendChild(wrap);
  }

  let timer = null;
  let retryTimers = [];
  function clearRetries() {
    retryTimers.forEach((id) => clearTimeout(id));
    retryTimers = [];
  }

  function watchScheduleIframes() {
    if (window !== window.top) return;
    document.querySelectorAll("iframe").forEach((fr) => {
      if (boundIframes.has(fr)) return;
      boundIframes.add(fr);
      fr.addEventListener("load", () => {
        userChoseClassic = false;
        lastScheduleSignature = "";
        scheduleCheck(true);
      });
    });
  }

  function scheduleCheck(withRetries = false) {
    clearTimeout(timer);
    if (withRetries) clearRetries();
    const runOnce = () => {
      watchScheduleIframes();
      if (document.body && isSchedulePage()) {
        cacheScheduleUrlIfValid();
        const doc = activeDoc || document;
        const sig = getScheduleSignature(doc);
        if (!userChoseClassic && (!doc.getElementById(HOST_ID) || sig !== lastScheduleSignature)) {
          lastScheduleSignature = sig;
          renderSchedule();
        }
      } else {
        userChoseClassic = false;
        lastScheduleSignature = "";
        removeScheduleHost();
      }
    };
    timer = setTimeout(runOnce, 180);
    if (withRetries) {
      retryTimers = [650, 1500, 3000].map((ms) => setTimeout(runOnce, ms));
    }
  }

  new MutationObserver(() => {
    const doc = activeDoc || document;
    const host = doc.getElementById(HOST_ID);
    if (root.dataset.btModern !== "on") {
      removeScheduleHost();
    } else if (host) {
      syncTheme(host);
      scheduleCheck();
    } else if (!userChoseClassic) {
      scheduleCheck();
    }
  }).observe(root, { attributes: true, attributeFilter: ["data-bt-modern", "data-bt-theme", "data-bt-engine", "data-bt-device"] });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => scheduleCheck(true), { once: true });
  } else {
    scheduleCheck(true);
  }

  const bodyObserver = new MutationObserver(() => {
    watchScheduleIframes();
    if (root.dataset.btModern !== "on" || userChoseClassic) return;
    if (isSchedulePage()) {
      const doc = activeDoc || document;
      const sig = getScheduleSignature(doc);
      if (!doc.getElementById(HOST_ID) || (sig && sig !== lastScheduleSignature)) {
        scheduleCheck();
      }
    } else if ((activeDoc || document).getElementById(HOST_ID)) {
      scheduleCheck();
    }
  });

  function startObserver() {
    if (document.body) {
      bodyObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.body) startObserver();
  else document.addEventListener("DOMContentLoaded", startObserver, { once: true });
})();
