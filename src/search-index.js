/*
 * Furcoat — Local Bear Tracks Student Search Index
 * 100% static, zero network calls. Maps common student tasks to the matching
 * real Bear Tracks Fluid Home tile keyword.
 */
(() => {
  globalThis.FURCOAT_SEARCH_INDEX = [
    // Classes & Enrollment -> Manage Classes
    {
      title: "Add or enroll in classes",
      subtitle: "Manage Classes",
      tileMatch: "manage classes",
      keywords: ["add", "enroll", "enrol", "register", "class", "classes", "course", "courses", "search", "cart", "shopping"]
    },
    {
      title: "Drop or swap classes",
      subtitle: "Manage Classes",
      tileMatch: "manage classes",
      keywords: ["drop", "swap", "withdraw", "change", "section", "lab", "seminar", "class", "classes"]
    },
    {
      title: "Waitlist & shopping cart",
      subtitle: "Manage Classes",
      tileMatch: "manage classes",
      keywords: ["waitlist", "wait", "watch", "watchlist", "cart", "shopping", "enroll", "classes"]
    },
    {
      title: "Browse course catalogue",
      subtitle: "Manage Classes",
      tileMatch: "manage classes",
      keywords: ["catalogue", "catalog", "browse", "prereq", "prerequisite", "course", "courses", "search"]
    },

    // Timetable & Exams
    {
      title: "Build a draft timetable",
      subtitle: "My Schedule Builder",
      tileMatch: "builder",
      keywords: ["build", "builder", "draft", "plan", "planner", "timetable", "schedule", "vsb", "visual"]
    },
    {
      title: "Weekly class schedule",
      subtitle: "My Schedule & Exams",
      tileMatch: "schedule & exams",
      keywords: ["schedule", "timetable", "calendar", "classes", "week", "weekly", "room", "location", "time"]
    },
    {
      title: "Final exam schedule & dates",
      subtitle: "My Schedule & Exams",
      tileMatch: "schedule & exams",
      keywords: ["exam", "exams", "final", "finals", "midterm", "date", "dates", "time", "room", "seat", "schedule"]
    },

    // Grades & Records -> Academic Records
    {
      title: "Grades & GPA",
      subtitle: "Academic Records",
      tileMatch: "academic records",
      keywords: ["grade", "grades", "gpa", "marks", "scores", "term", "standing", "academic", "record"]
    },
    {
      title: "Unofficial & official transcripts",
      subtitle: "Academic Records",
      tileMatch: "academic records",
      keywords: ["transcript", "transcripts", "unofficial", "official", "pdf", "record", "records", "academic"]
    },
    {
      title: "Enrolment verification & graduation",
      subtitle: "Academic Records",
      tileMatch: "academic records",
      keywords: ["verification", "letter", "proof", "enrolment", "enrollment", "graduate", "graduation", "convocation", "degree"]
    },

    // Fees & Money -> Financial Account
    {
      title: "Tuition, fees & balance due",
      subtitle: "Financial Account",
      tileMatch: "financial account",
      keywords: ["fee", "fees", "tuition", "balance", "owe", "due", "pay", "payment", "money", "account", "financial", "statement"]
    },
    {
      title: "Payment receipts & history",
      subtitle: "Financial Account",
      tileMatch: "financial account",
      keywords: ["receipt", "receipts", "history", "paid", "payment", "fee", "fees", "tuition", "deposit"]
    },
    {
      title: "T2202 tax forms",
      subtitle: "Financial Account",
      tileMatch: "financial account",
      keywords: ["tax", "taxes", "t2202", "t2202a", "t4a", "cra", "slip", "form", "financial"]
    },
    {
      title: "Scholarships, awards & aid",
      subtitle: "Financial Account",
      tileMatch: "financial account",
      keywords: ["scholarship", "scholarships", "award", "awards", "bursary", "grant", "aid", "loan", "funding", "financial"]
    },

    // Profile, Tasks, Notifications & CE
    {
      title: "Personal info & emergency contacts",
      subtitle: "Profile",
      tileMatch: "profile",
      keywords: ["profile", "name", "preferred", "address", "phone", "email", "contact", "emergency", "sin", "id"]
    },
    {
      title: "Holds & to-do tasks",
      subtitle: "Tasks",
      tileMatch: "tasks",
      keywords: ["task", "tasks", "hold", "holds", "todo", "to-do", "alert", "restriction", "checklist"]
    },
    {
      title: "Email & SMS alerts",
      subtitle: "Notification Preferences",
      tileMatch: "notification",
      keywords: ["notification", "notifications", "alert", "alerts", "sms", "text", "email", "preferences", "settings"]
    },
    {
      title: "Continuing Education courses",
      subtitle: "CERegister",
      tileMatch: "ceregister",
      keywords: ["ce", "ceregister", "continuing", "education", "workshop", "certificate", "register"]
    }
  ];
})();
