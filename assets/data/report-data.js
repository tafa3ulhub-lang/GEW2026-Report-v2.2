/* =====================================================================
   GEW 2026 BASRA — EXPERIENCE & IMPACT REPORT · STRUCTURED DATA
   ---------------------------------------------------------------------
   This file is the single source of truth for every metric the report
   draws as a chart. Edit values here; the page re-renders on reload.
   Rules:
   - Use null for anything not yet available. null renders as
     "Awaiting data" — never as 0.
   - Every block names its source. Keep sources up to date.
   ===================================================================== */
window.REPORT = {

  meta: {
    title: "GEW 2026 Basra — Experience & Impact Report",
    version: "v3.2 · Executive edition",
    reportingPeriod: "5 Nov – 1 Dec 2026",
    updated: "2026-12-05",
    interactive3d: true   // set false if the 3d/ folder is not deployed
  },

  /* ---------- Participation (source: organizer brief + Executive Summary.docx) ---------- */
  participation: {
    source: "Organizer-confirmed figures, attendance confirmed in the v1 review (60 and 50). Records, not unique individuals.",
    events: [
      { id: "sim", name: "Simulation Game", registered: 120, accepted: 70, attended: 60 },
      { id: "fic", name: "From Idea to Connection", registered: 136, accepted: 60, attended: 50 }
    ]
  },

  /* ---------- People (source: organizer) ----------
     Investor names: add them to the list below and they appear in Chapter 5 and the credits.
     Leave the list empty until names are confirmed; nothing is shown in the meantime. */
  people: {
    facilitators: ["بدور صلاح","محمد عماد","محمد حلفي","حيدر عبد","منار يوسف","هدى حازم","مسلم عقيل","ايمان كريم","حسين محمد"],
    investors: ["كرار عبد الرزاق","مصطفى علي","حسين كحيط","احمد الموسوي"],
    investorsTotal: 5   // five investors took part; four are named
  },

  /* ---------- Simulation Game structure (organizer-confirmed) ---------- */
  simulation: { teams: 10, facilitators: 9, investors: 5 },

  /* ---------- Year-end cash (source: live hall screen, gew.dudes.studio, month 12 of 12, month closed) ----------
     "present" = team members present at that moment / team size, as shown on the screen. */
  cashRanking: [
    { project: "Vero - Draive Thru", cash: 211828443, present: "3/5" },
    { project: "Shoof", cash: 162112726, present: "5/5" },
    { project: "AqarClick", cash: 145476890, present: "4/4" },
    { project: "ITM", cash: 139857217, present: "3/5" },
    { project: "LM Studio Game", cash: 122256480, present: "3/4" },
    { project: "جسر", latin: "Jisr", cash: 111715584, present: "5/5" },
    { project: "سومرغا", latin: "Sumergha", cash: 101119139, present: "4/4" },
    { project: "ذكرى", latin: "Thikra", cash: 64085141, present: "3/3" },
    { project: "معيار", latin: "Mi'yar", cash: 51206881, present: "5/5" },
    { project: "مكانك", latin: "Makanak", cash: 46946763, present: "5/5" }
  ],

  /* ---------- Simulation Game awards (source: Tafa3ul Simulation Games season-awards page) ---------- */
  awards: {
    source: "Season awards reveal page (wondrous-tarsier-c0775f.netlify.app), read 1 Dec 2026. Amounts are in-game Tafa3ul Dinar, not real money.",
    ranking: [
      { project: "ذكرى", latin: "Thikra", score: 84.51 },
      { project: "AqarClick", latin: "AqarClick", score: 75.31 },
      { project: "سومرغا", latin: "Sumergha", score: 72.43 },
      { project: "Shoof", latin: "Shoof", score: 63.29 },
      { project: "ITM", latin: "ITM", score: 63.29 },
      { project: "LM Studio Game", latin: "LM Studio Game", score: 57.42 },
      { project: "Vero - Draive Thru", latin: "Vero - Draive Thru", score: 54.49 },
      { project: "جسر", latin: "Jisr", score: 49.35 },
      { project: "معيار", latin: "Mi'yar", score: 46.78 },
      { project: "مكانك", latin: "Makanak", score: 39.91 }
    ],
    prizes: [
      { n: 1, title: "Project of the Season", ar: "جائزة مشروع الموسم", winner: "ذكرى", latin: "Thikra", metric: "Composite score", value: "84.51 / 100", def: "Highest combined result across financial performance, revenue growth, partnerships and in-game behaviour." },
      { n: 2, title: "Highest Revenue", ar: "أعلى إيراد", winner: "LM Studio Game", latin: "", metric: "Annual sales revenue", value: "31,578,750 Dinar", def: "Highest sales over the game year. Sales do not necessarily mean profit." },
      { n: 3, title: "Operating Performance", ar: "الأداء التشغيلي", winner: "AqarClick", latin: "", metric: "Operating result", value: "5,771,890 Dinar", def: "Highest profit from operations after operating costs." },
      { n: 4, title: "Operating Efficiency", ar: "كفاءة التشغيل", winner: "سومرغا", latin: "Sumergha", metric: "Operating margin", value: "16.19%", def: "Kept the largest share of revenue after covering operating costs." },
      { n: 5, title: "Market Partner", ar: "شريك السوق", winner: "مكانك", latin: "Makanak", metric: "Distinct partners executed with", value: "5 partners", def: "Completed registered collaborations with the most distinct partners." },
      { n: 6, title: "Strongest Comeback", ar: "العودة الأقوى", winner: "Shoof", latin: "", metric: "Improvement between halves", value: "13,368,526 Dinar", def: "Largest improvement in operating result in the second half, after a first-half loss." },
      { n: 7, title: "Revenue Growth", ar: "نمو الإيراد", winner: "Vero - Draive Thru", latin: "", metric: "Revenue change vs. starting forecast", value: "4.58%", def: "Highest revenue growth against the revenue expected at the start." }
    ]
  },

  /* ---------- Feedback (source: Google Forms response exports) ---------- */
  feedback: {
    sim: {
      source: "GEW 2026 Post evaluation form (Responses) — 21 responses, submitted 28–29 Nov 2026.",
      n: 21, attended: 60,
      scale: "1 = poor, 5 = excellent",
      likert: [
        ["Venue", [0,0,0,2,19], 4.90],
        ["Coffee and food breaks", [0,1,0,7,13], 4.52],
        ["Investment committee: expertise and neutrality", [0,0,3,6,12], 4.43],
        ["Overall experience", [0,0,3,7,11], 4.38],
        ["Usefulness of facilitator guidance", [0,0,1,11,9], 4.38],
        ["Organizing team responsiveness", [1,1,0,7,12], 4.33],
        ["Access to facilitators", [1,0,3,6,11], 4.24],
        ["Helped develop my idea or project", [0,0,4,11,6], 4.10],
        ["Organization of the event", [0,0,7,8,6], 3.95],
        ["Fairness and transparency of winner selection", [0,4,2,6,9], 3.95],
        ["Clarity of winning criteria", [1,4,3,5,8], 3.71],
        ["Clarity of instructions and schedule", [0,3,7,9,2], 3.48]
      ],
      expectations: [["Much better than expected",6],["Better than expected",9],["As expected",3],["Below expectations",3]],
      facilitatorBalance: [["Good balance",15],["Facilitators intervened less than needed",3],["Did not work with a facilitator",3]],
      joinAgain: [["Yes, definitely",20],["Maybe",1]],
      recommend: [["Yes",20],["Maybe",1]],
      firstTime: [["First program of this kind",17],["Had joined one before",4]],
      role: [["Team member",17],["Idea owner (team lead)",4]]
    },
    fic: {
      source: "From Idea to Connection | Feedback Form (Responses) — 6 responses, submitted 28 Nov – 1 Dec 2026.",
      n: 6, attended: 50,
      likert: [
        ["Wish to join similar experiences", [0,0,0,1,5]],
        ["Overall experience", [0,0,1,2,3]],
        ["Case was clear and stimulating", [0,0,0,5,1]],
        ["Met my expectations", [0,0,1,3,2]],
        ["Different from events attended before", [0,0,2,2,2]],
        ["Networking method helped me meet new people", [1,0,1,0,4]],
        ["Helped me present my skills and needs", [0,1,1,1,3]],
        ["Understanding problem-to-product stages", [0,0,2,3,1]],
        ["More effective than traditional networking", [0,1,1,2,2]],
        ["Teamwork on the product idea", [1,1,0,1,3]],
        ["New knowledge or skills", [0,0,3,2,1]],
        ["Usefulness of feedback after presenting", [0,1,1,4,0]]
      ],
      recommend010: [9,10,10,7,10,9],
      grid: [["Event organization and management",6,0],["Tafa3ul Hub team cooperation",6,0],["Venue and work environment",5,1],["Clarity of instructions and activities",3,3],["Time split between the two parts",3,3]],
      model3d: [["Seeing the 3D model helped me picture the product",5],["It did not help",1]],
      met: [["Yes, more than one person",3],["Yes, one person",1],["Maybe, no clear opportunity yet",2]],
      contact: [["Not yet, but I plan to",4],["Yes, and we stayed in touch",1],["Yes, and we discussed collaborating",1]],
      types: [["Exchange of experience and knowledge",6],["New professional relationships",3],["Future project collaboration",3],["Access to people with skills I need",3]]
    }
  },

  /* ---------- Media analytics (source: "GEW Statistics" summary supplied by Tafa3ul Hub) ----------
     Platform-reported totals for GEW 2026 campaign content. Reach and impressions were not part
     of the supplied summary, so they are not shown. Views are plays, not unique people.
     Instagram views were supplied as "1,157,847M"; the trailing "M" is read as a typo. */
  media: {
    source: "GEW Statistics summary compiled by Tafa3ul Hub (Instagram, Facebook, TikTok)",
    period: "GEW 2026 campaign content; export dates not stated in the summary",
    platforms: [
      { name: "Instagram", pieces: 31, piecesLabel: "posts and videos", views: 1157847, likes: 1650, comments: 86, shares: 895, saves: 188, followers: 45, engagement: null },
      { name: "Facebook",  pieces: 31, piecesLabel: "posts and videos", views: 634, likes: 822, comments: 93, shares: 10, saves: null, followers: null, engagement: null },
      { name: "TikTok",    pieces: 46, piecesLabel: "videos", views: 1959, likes: null, comments: null, shares: null, saves: null, followers: null, engagement: 65 }
    ],
    phases: [],      // add {id,label,desc,views,...} if a before/during/after split becomes available
    topContent: []   // e.g. { title:"Day 2 pitch reel", platform:"Instagram", format:"Reel", views: 12345, img:"assets/img/media/x.jpg" }
  },


  /* ---------- Videos (Instagram reels published by Tafa3ul Hub) ----------
     Shown as link cards; no video player is loaded. Posting dates are decoded from each reel's ID.
     program: sim | fic | gew (placement). cover: optional image path. */
  videos: [
    { url: "https://www.instagram.com/reel/Df-CNZtJvFX/", program: "sim", kicker: "Instagram reel", title: "The Simulation Game, 20 November", cover: "" },
    { url: "https://www.instagram.com/reel/DgAQq7ngRnF/", program: "sim", kicker: "Instagram reel", title: "The Simulation Game, 21 November", cover: "" },
    { url: "https://www.instagram.com/reel/DgARWQ6PnS_/", program: "sim", kicker: "Instagram reel", title: "The Simulation Game, 21 November", cover: "assets/img/video/reel-cover-3.jpg" },
    { url: "https://www.instagram.com/reel/DgHiZ1egKr2/", program: "gew", kicker: "Instagram reel", title: "GEW 2026 in Basra, 24 November", cover: "assets/img/video/reel-cover-2.jpg" },
    { url: "https://www.instagram.com/reel/DgKb4zbAiuc/", program: "gew", kicker: "Instagram reel", title: "GEW 2026 in Basra, 25 November", cover: "assets/img/video/reel-cover-1.jpg" }
  ],
  /* ---------- UGC screenshots (PENDING) ----------
     Add one entry per approved screenshot. Phase: before | during | after. */
  ugc: [
    { img: "assets/img/ugc/before-story-1.jpg", phase: "before", platform: "Instagram story, reshared by @tafa3ul.hub", date: "18 Nov, 23:34", caption: "A participant shares the persona card they received, asking what Tafa3ul Hub has in store for tomorrow." },
    { img: "assets/img/ugc/before-story-2.jpg", phase: "before", platform: "Instagram story, reshared by @tafa3ul.hub", date: "18 Nov, 23:39", caption: "Tafa3ul Hub's caption: the young people have already started entering the simulation, and more awaits them." },
    { img: "assets/img/ugc/before-story-3.jpg", phase: "before", platform: "Instagram story, reshared by @tafa3ul.hub", date: "18 Nov, 23:54", caption: "A persona card posted with music, tagging @tafa3ul.hub." },
    { img: "assets/img/ugc/before-story-4.jpg", phase: "before", platform: "Instagram story, reshared by @tafa3ul.hub", date: "19 Nov, 01:05", caption: "Shared the night before Day 1, with curious emoji." },
    { img: "assets/img/ugc/before-post-repost.jpg", phase: "before", platform: "Instagram post, reposted by @tafa3ul.hub", date: "Before Day 1", caption: "\"My fictional persona in the GEW 26 entrepreneurship simulation in Basra\": a feed post that drew 29 likes, 8 comments and 11 reposts when captured." },
    { img: "assets/img/ugc/during-story-1.jpg", webp: "assets/img/ugc/during-story-1", w: 592, h: 1038, phase: "during", platform: "Instagram story, reshared by @tafa3ul.hub", date: "21 Nov, 15:51", caption: "A participant holds up the printed IqarClick flyer at their team table on the last day of the game, tagging @tafa3ul.hub." },
    { img: "assets/img/ugc/during-story-2.jpg", webp: "assets/img/ugc/during-story-2", w: 592, h: 1038, phase: "during", platform: "Instagram story, reshared by @tafa3ul.hub", date: "22 Nov, 08:55", caption: "A collage from Team C's table during the game: a facilitator, notes and phone mock-ups, and a team member speaking in front of the partner wall." },
    { img: "assets/img/ugc/during-story-3.jpg", webp: "assets/img/ugc/during-story-3", w: 592, h: 1038, phase: "during", platform: "Instagram story, reshared by @tafa3ul.hub", date: "23 Nov, 09:50", caption: "A participant reshares a clip of a Team A member presenting the Al-Itimad Disc (قرص الاعتماد) on screen at From Idea to Connection." },
    { img: "assets/img/ugc/after-story-1.jpg", webp: "assets/img/ugc/after-story-1", w: 592, h: 1038, phase: "after", platform: "Instagram story, reshared by @tafa3ul.hub", date: "21 Nov, 23:35", caption: "The Makanak (مكانك) team thanks those who \"planted hope in our ideas\" and helped turn them into something tangible through the simulation, and hopes to meet again at future events." },
    { img: "assets/img/ugc/after-story-2.jpg", webp: "assets/img/ugc/after-story-2", w: 592, h: 1038, phase: "after", platform: "Instagram story, reshared by @tafa3ul.hub", date: "22 Nov, 08:55", caption: "A participant reflects on three straight days of work: proud of the solutions and teamwork, and although it was \"just a game\", it felt like a real experience." },
    { img: "assets/img/ugc/after-story-3.jpg", webp: "assets/img/ugc/after-story-3", w: 592, h: 1038, phase: "after", platform: "Instagram story, reshared by @tafa3ul.hub", date: "22 Nov, 08:55", caption: "The Thikra (ذكرى) team keeps building its brand after the game, teasing its memory box on its own account and promising the first box free to a follower." },
    { img: "assets/img/ugc/after-story-4.jpg", webp: "assets/img/ugc/after-story-4", w: 592, h: 1038, phase: "after", platform: "Instagram story, reshared by @tafa3ul.hub", date: "22 Nov, 23:32", caption: "A trophy handover at the partner wall, shared with a light-hearted caption about \"first places\" in 2026." },
    { img: "assets/img/ugc/after-story-5.jpg", webp: "assets/img/ugc/after-story-5", w: 592, h: 1038, phase: "after", platform: "Instagram story, reshared by @tafa3ul.hub", date: "23 Nov, 09:50", caption: "A two-photo story marking the close of GEW in Basra, naming the projects Thekra and Al-Itimad." },
    { img: "assets/img/ugc/after-story-6.jpg", webp: "assets/img/ugc/after-story-6", w: 592, h: 1038, phase: "after", platform: "Instagram story, reshared by @tafa3ul.hub", date: "27 Nov, 10:23", caption: "A participant shares Tafa3ul Hub's certificate-of-appreciation email for the Simulation Game." },
    { img: "assets/img/ugc/after-story-7.jpg", webp: "assets/img/ugc/after-story-7", w: 592, h: 1038, phase: "after", platform: "Instagram story, reshared by @tafa3ul.hub", date: "27 Nov, 10:22", caption: "A participant shares their Simulation Game certificate of appreciation." }
  ]
};
