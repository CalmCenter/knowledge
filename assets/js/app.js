(() => {
  const { notes = [], categories = [] } = window.KNOWLEDGE_DATA || {};
  const $ = (id) => document.getElementById(id);

  const els = {
    home: $("homeView"),
    reader: $("readerView"),
    homeCategories: $("homeCategories"),
    topCategories: $("topCategories"),
    homeSearch: $("homeSearch"),
    readerSearch: $("readerSearch"),
    tree: $("chapterTree"),
    detail: $("detail"),
    tocPanel: $("tocPanel"),
    toc: $("articleToc"),
    mobileToc: $("mobileToc"),
    stats: $("heroStats"),
    heroResume: $("heroResume"),
    heroSpot: $("heroSpot"),
    progress: $("readingProgress"),
    focusToggle: $("focusToggle"),
    focusExit: $("focusExit"),
    backToTop: $("backToTop"),
    searchModal: $("searchModal"),
    searchClose: $("searchClose"),
    searchBackdrop: $("searchBackdrop"),
    searchFilters: $("searchFilters"),
    searchResults: $("searchResults"),
    searchCount: $("searchCount"),
    themeModal: $("themeModal"),
    themeBackdrop: $("themeBackdrop"),
    themeClose: $("themeClose"),
    themeCloud: $("themeCloud"),
    themeSubtitle: $("themeSubtitle"),
    themeListHead: $("themeListHead"),
    themeArticles: $("themeArticles"),
    libraryDrawer: $("libraryDrawer"),
    libraryBackdrop: $("libraryBackdrop"),
    libraryClose: $("libraryClose"),
    libraryBody: $("libraryBody"),
    lightbox: $("lightbox"),
    lightboxImg: $("lightboxImg"),
    lightboxCaption: $("lightboxCaption"),
    lightboxClose: $("lightboxClose"),
    lightboxBtn: $("lightboxBtn")
  };

  const TYPE_LABELS = {
    course_transcript: "课程精讲",
    pdf_from_long_image: "读书解读",
    html: "历史解读"
  };

  const CATEGORY_COPY = {
    "道德经解读": "从完整口述出发，梳理经文、辨析与启发。",
    "情绪沟通课程": "拆解情绪机制，沉淀可落地的表达与边界。",
    "读书知识": "提炼书籍核心模型、方法与行动建议。",
    "饭局社交攻略": "按真实场景整理判断、流程、话术与复盘。",
    "资治通鉴解读": "复盘历史事件、人物选择与权力结构，提炼处世规律。"
  };

  const CATEGORY_SHORT = {
    "道德经解读": "道德经",
    "情绪沟通课程": "情绪沟通",
    "读书知识": "读书知识",
    "饭局社交攻略": "饭局社交",
    "资治通鉴解读": "资治通鉴"
  };

  const CATEGORY_STATUS = {
    "饭局社交攻略": "completed",
    "情绪沟通课程": "completed",
    "道德经解读": "ongoing",
    "读书知识": "ongoing",
    "资治通鉴解读": "ongoing"
  };

  function categoryStatusBadge(label) {
    const isDone = CATEGORY_STATUS[label] === "completed";
    return `<span class="status-pill ${isDone ? "is-done" : "is-ongoing"}">${isDone ? "已完结" : "未完结"}</span>`;
  }

  const CATEGORY_ICONS = {
    "道德经解读": '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"></circle><path d="M12 4a4 4 0 0 1 0 8 4 4 0 0 0 0 8"></path></svg>',
    "情绪沟通课程": '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a7 7 0 0 1-7 7H8l-4 2 1.2-3.6A7 7 0 1 1 21 12Z"></path><path d="M9 11h6M9 14h4"></path></svg>',
    "读书知识": '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5C4 5.7 4.7 5 5.5 5H11a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5.5A1.5 1.5 0 0 1 4 15.5v-9Z"></path><path d="M20 6.5c0-.8-.7-1.5-1.5-1.5H13a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h5.5c.8 0 1.5-.7 1.5-1.5v-9Z"></path></svg>',
    "饭局社交攻略": '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10l-1 6a4 4 0 0 1-8 0L7 4Z"></path><path d="M12 14v6M9 20h6"></path></svg>',
    "资治通鉴解读": '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4Z"></path><path d="M9 9h6M9 13h5M5 18a2 2 0 0 1 2-2h11"></path></svg>'
  };

  const FONT_SIZES = ["sm", "md", "lg"];
  const FONT_FAMILIES = ["sans", "serif"];
  const PAPER_TONES = ["white", "warm", "sage", "dark"];
  const PAPER_LABELS = { white: "纸白", warm: "暖纸", sage: "护眼绿", dark: "夜间" };
  const FONT_KEY = "qifan-font-size";
  const FONT_FAMILY_KEY = "qifan-font-family";
  const PAPER_KEY = "qifan-paper-tone";
  const FOCUS_KEY = "qifan-focus-mode";
  const VISITED_KEY = "qifan-visited-notes";
  const FAVORITES_KEY = "qifan-favorites";
  const EXCERPTS_KEY = "qifan-excerpts";
  const HISTORY_KEY = "qifan-reading-history";
  const DAYS_KEY = "qifan-reading-days";
  const MEMO_PREFIX = "qifan-note-memo:";
  const TTS_RATES = [1, 1.25, 1.5];

  const SCENARIOS = [
    { id: "leader", label: "明天要见领导 / 长辈", desc: "座次、礼节、分寸感与稳妥表达", keys: ["领导", "长辈", "座次", "寒暄", "礼节", "主宾", "上司"] },
    { id: "drink", label: "被劝酒不想多喝", desc: "拒酒、挡酒、敬酒词与不失礼收场", keys: ["敬酒", "拒酒", "酒量", "劝酒", "挡酒", "灌酒", "喝"] },
    { id: "angry", label: "对方情绪上头 / 发火", desc: "稳住自己、接住情绪与避免正面硬刚", keys: ["情绪", "发火", "冲突", "吵架", "共情", "倾听", "冷静"] },
    { id: "refuse", label: "想拒绝又不伤感情", desc: "建立边界、温和说不与关系修复", keys: ["拒绝", "边界", "不", "修复", "得罪", "底线", "妥协"] },
    { id: "awkward", label: "第一次饭局怕冷场", desc: "破冰话题、接话技巧与不抢风头", keys: ["破冰", "冷场", "话题", "聊天", "寒暄", "介绍", "幽默"] },
    { id: "pleaser", label: "总在吃亏 / 讨好别人", desc: "看懂博弈、减少内耗与掌握主动权", keys: ["吃亏", "讨好", "主动", "反内卷", "无为", "知足", "底线"] },
    { id: "negotiate", label: "要谈条件 / 推进合作", desc: "判断局势、留退路与稳步成事", keys: ["合作", "谈", "利益", "筹码", "策略", "得寸进尺", "决策"] },
    { id: "judge", label: "想看清一个人的人品", desc: "从细节识人、用人与观察真实底色", keys: ["识人", "人品", "细节", "用人", "人性", "信任", "品行"] },
    { id: "dilemma", label: "遇到两难拿不定主意", desc: "历史复盘、风险判断与长期视角", keys: ["判断", "决策", "选择", "两难", "风险", "继承", "取舍"] },
    { id: "learn", label: "学东西记不住、没进步", desc: "刻意练习、反馈循环与高效复盘", keys: ["刻意练习", "学习", "反馈", "复盘", "记忆", "习惯", "成长"] }
  ];

  const CONCEPT_CLUSTERS = [
    { name: "关系与沟通", keys: ["沟通", "表达", "关系", "破冰", "聊天", "饭局", "倾听", "共情", "家庭", "职场"] },
    { name: "冲突与边界", keys: ["冲突", "边界", "修复", "拒酒", "情绪", "柔弱", "不争"] },
    { name: "识人与人性", keys: ["识人", "用人", "人性", "处世", "人物", "心理", "认知", "自我"] },
    { name: "决策与博弈", keys: ["决策", "判断", "权力", "治理", "策略", "博弈", "风险", "战争", "外交", "政治"] },
    { name: "认知与成长", keys: ["学习", "成长", "无为", "规律", "知足", "历史方法", "语言", "道与德", "营销"] }
  ];

  function loadJsonArray(key) {
    try {
      const val = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(val) ? val : [];
    } catch {
      return [];
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function loadVisited() {
    return new Set(loadJsonArray(VISITED_KEY));
  }

  function saveVisited(set) {
    saveJson(VISITED_KEY, [...set]);
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function recordReadingDay() {
    const days = loadJsonArray(DAYS_KEY);
    const t = todayKey();
    if (!days.includes(t)) {
      days.push(t);
      saveJson(DAYS_KEY, days.slice(-180));
    }
  }

  function calcStreak() {
    const set = new Set(loadJsonArray(DAYS_KEY));
    if (!set.size) return 0;
    const d = new Date();
    let streak = 0;
    const keyOf = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    if (!set.has(keyOf(d))) d.setDate(d.getDate() - 1);
    while (set.has(keyOf(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function recordHistory(id) {
    const list = loadJsonArray(HISTORY_KEY).filter((item) => item !== id);
    list.unshift(id);
    saveJson(HISTORY_KEY, list.slice(0, 24));
  }

  function buildThemeIndex() {
    const map = new Map();
    notes.forEach((note) => {
      (note.themes || []).forEach((theme) => {
        if (!map.has(theme)) map.set(theme, []);
        map.get(theme).push(note);
      });
    });
    return [...map.entries()]
      .map(([theme, list]) => ({ theme, count: list.length, notes: list }))
      .sort((a, b) => b.count - a.count || a.theme.localeCompare(b.theme, "zh-Hans-CN"));
  }

  const themeIndex = buildThemeIndex();

  const savedId = localStorage.getItem("qifan-last-note");
  const state = {
    selectedId: notes.some((n) => n.id === savedId) ? savedId : notes[0]?.id,
    openCategory: "",
    query: "",
    visited: loadVisited(),
    favorites: new Set(loadJsonArray(FAVORITES_KEY)),
    searchCategory: "ALL",
    searchMatches: [],
    searchIndex: 0,
    activeTheme: themeIndex[0]?.theme || "",
    themeMode: "themes",
    activeScenario: SCENARIOS[0].id,
    dailyOffset: 0,
    dailyOffsets: [0, 0, 0],
    dailyPool: "all",
    pendingHighlight: "",
    activeHighlight: "",
    activeLibTab: "fav",
    lastHomeActIdx: 0,
    lastHomeScrollY: 0,
    currentReadTime: 1,
    ttsSpeaking: false,
    ttsRateIdx: 0
  };

  let ttsToken = 0;
  let memoSaveTimer = null;

  function memoKey(id) {
    return `${MEMO_PREFIX}${id}`;
  }

  function getMemo(id) {
    try {
      return localStorage.getItem(memoKey(id)) || "";
    } catch {
      return "";
    }
  }

  function loadExcerpts() {
    return loadJsonArray(EXCERPTS_KEY).filter((item) => item && item.text && item.noteId);
  }

  function saveExcerpt(noteId, text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    const note = notes.find((n) => n.id === noteId);
    if (!clean || !note) return false;
    const list = loadExcerpts();
    if (list.some((x) => x.noteId === noteId && x.text === clean)) return false;
    list.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      noteId,
      categoryLabel: note.categoryLabel,
      title: note.title,
      order: note.order || "",
      text: clean.slice(0, 320),
      createdAt: new Date().toISOString()
    });
    saveJson(EXCERPTS_KEY, list.slice(0, 200));
    return true;
  }

  function deleteExcerpt(excerptId) {
    const next = loadExcerpts().filter((x) => x.id !== excerptId);
    saveJson(EXCERPTS_KEY, next);
  }

  function getDailyNoteByPool(poolNotes, offset = 0, salt = 0) {
    const d = new Date();
    const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate() + salt * 13;
    const insightful = poolNotes.filter((n) =>
      (n.sections || []).some((s) => /一句话看懂|核心结论|现实启发|可迁移规律|行动建议/.test(s.title || ""))
    );
    const pool = insightful.length >= 6 ? insightful : poolNotes.filter((n) => String(n.summary || "").length >= 20);
    const finalPool = pool.length ? pool : poolNotes;
    if (!finalPool.length) return notes[0];
    const idx = ((seed + offset * 7) % finalPool.length + finalPool.length) % finalPool.length;
    return finalPool[idx];
  }

  function listAllMemos() {
    const out = [];
    for (const n of notes) {
      const text = getMemo(n.id).trim();
      if (text) out.push({ note: n, text });
    }
    return out;
  }

  function getScenarioNotes(scenarioId) {
    const sc = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];
    return notes
      .map((note) => {
        const titleBlob = `${note.title || ""} ${(note.themes || []).join(" ")} ${(note.tags || []).join(" ")}`;
        const bodyBlob = `${note.summary || ""} ${note.question || ""}`;
        let score = 0;
        for (const k of sc.keys) {
          if (titleBlob.includes(k)) score += 3;
          else if (bodyBlob.includes(k)) score += 1;
        }
        return { note, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((item) => item.note);
  }

  function noteClusters(note) {
    const blob = `${(note.themes || []).join(" ")} ${(note.tags || []).join(" ")}`;
    return CONCEPT_CLUSTERS.filter((c) => c.keys.some((k) => blob.includes(k))).map((c) => c.name);
  }

  function getRelatedReads(note) {
    const myThemes = new Set(note.themes || []);
    const myTags = new Set(note.tags || []);
    const myClusters = new Set(noteClusters(note));
    const scored = [];
    for (const cand of notes) {
      if (cand.id === note.id || cand.categoryLabel === note.categoryLabel) continue;
      let score = 0;
      let reason = "";
      const sharedTheme = (cand.themes || []).find((t) => myThemes.has(t));
      if (sharedTheme) {
        score += 12;
        reason = `同主题：${sharedTheme}`;
      }
      const sharedTag = (cand.tags || []).find((t) => myTags.has(t));
      if (sharedTag) {
        score += 6;
        if (!reason) reason = `相关：${sharedTag}`;
      }
      const sharedCluster = noteClusters(cand).find((c) => myClusters.has(c));
      if (sharedCluster) {
        score += 4;
        if (!reason) reason = `延伸：${sharedCluster}`;
      }
      if (score > 0) scored.push({ note: cand, score, reason });
    }
    scored.sort((a, b) => b.score - a.score);
    const picks = [];
    const usedCats = new Set();
    for (const item of scored) {
      if (picks.length >= 2) break;
      if (!usedCats.has(item.note.categoryLabel)) {
        picks.push(item);
        usedCats.add(item.note.categoryLabel);
      }
    }
    if (picks.length < 2) {
      for (const item of scored) {
        if (picks.length >= 2) break;
        if (!picks.some((p) => p.note.id === item.note.id)) picks.push(item);
      }
    }
    return picks;
  }

  function extractQuote(note) {
    const secs = note.sections || [];
    const bestSec =
      secs.find((s) => /一句话看懂|核心结论|现实启发|可迁移规律|行动建议/.test(s.title || "")) ||
      secs.find((s) => /本节概览/.test(s.title || ""));
    const raw = stripInline(bestSec ? bestSec.content : note.summary || note.question || "");
    const clean = raw.replace(/\s+/g, " ").trim();
    if (clean.length <= 108) return clean;
    const parts = clean.match(/[^。！？]+[。！？]?/g) || [clean];
    let acc = "";
    for (const p of parts) {
      if ((acc + p).length > 108 && acc) break;
      acc += p;
    }
    return acc.length > 118 ? `${acc.slice(0, 114)}…` : acc;
  }

  function getDailyNote(offset = 0) {
    const d = new Date();
    const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    // Prefer cards with a crisp takeaway/insight section so daily draws feel inspiring rather than plot recaps
    const insightful = notes.filter((n) =>
      (n.sections || []).some((s) => /一句话看懂|核心结论|现实启发|可迁移规律|行动建议/.test(s.title || ""))
    );
    const pool = insightful.length >= 20 ? insightful : notes.filter((n) => String(n.summary || "").length >= 24);
    const idx = ((seed + offset * 7) % pool.length + pool.length) % pool.length;
    return pool[idx];
  }

  const AUDIO_RATES = [0.75, 1, 1.25, 1.5, 2];
  const AUDIO_VOICE_KEY = "qifan-audio-voice";
  const AUDIO_RATE_KEY = "qifan-audio-rate";
  const PLAY_SVG = '<path d="M8 5.14v14l11-7-11-7Z"></path>';
  const PAUSE_SVG = '<rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect>';

  const ap = {
    wrap: $("audioPlayer"),
    audio: $("podcastAudio"),
    badge: $("apBadge"),
    title: $("apTitle"),
    voices: $("apVoices"),
    close: $("apClose"),
    current: $("apCurrent"),
    seek: $("apSeek"),
    duration: $("apDuration"),
    back15: $("apBack15"),
    play: $("apPlay"),
    playIcon: $("apPlayIcon"),
    fwd15: $("apFwd15"),
    rate: $("apRate"),
    autoplay: $("apAutoplay"),
    sleep: $("apSleep"),
    status: $("apStatus")
  };

  const AUDIO_AUTO_KEY = "qifan-audio-autoplay";
  const SLEEP_MODES = [
    { id: "off", label: "定时", mins: 0 },
    { id: "end", label: "本节完", mins: 0 },
    { id: "15", label: "15分", mins: 15 },
    { id: "30", label: "30分", mins: 30 }
  ];

  let apNoteId = null;
  let apTrackId = localStorage.getItem(AUDIO_VOICE_KEY) || "";
  let apRateIdx = Math.max(0, AUDIO_RATES.indexOf(Number(localStorage.getItem(AUDIO_RATE_KEY)) || 1));
  let apAutoplay = localStorage.getItem(AUDIO_AUTO_KEY) === "true";
  let apSleepIdx = 0;
  let apSleepEndAt = 0;
  let apSleepTick = null;
  let apSeeking = false;
  let apMode = "idle"; // "audio" | "tts" | "idle"
  let apLastSaveAt = 0;
  let treeFilterMode = "all"; // "all" | "audio" | "fav"

  function syncAudioPrefsUi() {
    if (ap.autoplay) {
      ap.autoplay.setAttribute("aria-pressed", String(apAutoplay));
    }
    if (ap.sleep) {
      const m = SLEEP_MODES[apSleepIdx];
      const active = m.id !== "off";
      ap.sleep.setAttribute("aria-pressed", String(active));
      if (m.mins > 0 && apSleepEndAt > Date.now()) {
        const left = Math.max(1, Math.ceil((apSleepEndAt - Date.now()) / 60000));
        ap.sleep.textContent = `${left}分`;
      } else {
        ap.sleep.textContent = m.label;
      }
    }
  }

  function clearSleepTimer() {
    clearInterval(apSleepTick);
    apSleepTick = null;
    apSleepEndAt = 0;
  }

  function cycleSleepTimer() {
    clearSleepTimer();
    apSleepIdx = (apSleepIdx + 1) % SLEEP_MODES.length;
    const mode = SLEEP_MODES[apSleepIdx];
    if (mode.mins > 0) {
      apSleepEndAt = Date.now() + mode.mins * 60000;
      apSleepTick = window.setInterval(() => {
        if (Date.now() >= apSleepEndAt) {
          clearSleepTimer();
          apSleepIdx = 0;
          if (ap.audio) try { ap.audio.pause(); } catch {}
          if (state.ttsSpeaking) stopTts();
          showApStatus("已按定时自动暂停");
          syncAudioPrefsUi();
          syncTtsUi();
        } else {
          syncAudioPrefsUi();
        }
      }, 15000);
      showApStatus(`将在 ${mode.mins} 分钟后自动暂停`);
    } else if (mode.id === "end") {
      showApStatus("将在本节播完后自动暂停");
    } else {
      showApStatus("");
    }
    syncAudioPrefsUi();
  }

  function getNextAudioNote(noteId) {
    const cur = notes.find((n) => n.id === noteId);
    if (!cur) return null;
    const sameCat = notes
      .filter((n) => n.categoryLabel === cur.categoryLabel)
      .slice()
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
    const idx = sameCat.findIndex((n) => n.id === noteId);
    if (idx < 0) return null;
    for (let i = idx + 1; i < sameCat.length; i++) {
      if (noteAudioConfig(sameCat[i].id)) return sameCat[i];
    }
    return null;
  }

  function downloadDailyCardImage(dailyNote, quote) {
    const tone = document.documentElement.getAttribute("data-paper-tone") || "white";
    const palettes = {
      white: { bg: "#f4f4f7", card: "#ffffff", line: "#d9dae3", brand: "#3b2e6e", head: "#12131a", muted: "#5b5d6b", soft: "#f0eef7" },
      warm: { bg: "#f1ece2", card: "#fbf8f1", line: "#e0d6c4", brand: "#3b2e6e", head: "#231d15", muted: "#6c6255", soft: "#eee7da" },
      sage: { bg: "#e7efe9", card: "#f2f7f3", line: "#cadbcf", brand: "#3b2e6e", head: "#17241c", muted: "#55665c", soft: "#e2ede5" },
      dark: { bg: "#11121a", card: "#191b27", line: "#2f3347", brand: "#8b7cd9", head: "#f0f1f7", muted: "#9296ab", soft: "#23213a" }
    };
    const p = palettes[tone] || palettes.white;
    const W = 720;
    const H = 960;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);

    // Card with soft rounded corners
    const pad = 56;
    const cw = W - pad * 2;
    const ch = H - pad * 2;
    ctx.fillStyle = p.card;
    ctx.beginPath();
    ctx.roundRect(pad, pad, cw, ch, 28);
    ctx.fill();
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top badge
    ctx.fillStyle = p.soft;
    ctx.beginPath();
    ctx.roundRect(pad + 44, pad + 56, 118, 38, 19);
    ctx.fill();
    ctx.fillStyle = p.brand;
    ctx.font = '600 20px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.fillText("今日签", pad + 72, pad + 82);

    ctx.fillStyle = p.muted;
    ctx.font = '500 20px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.fillText(`${dailyNote.categoryLabel} · ${dailyNote.order || ""}`, pad + 180, pad + 82);

    // Wrapped quote text
    ctx.fillStyle = p.head;
    ctx.font = '600 34px "Microsoft YaHei", "PingFang SC", sans-serif';
    const maxW = cw - 88;
    const chars = [...String(quote || "")];
    const lines = [];
    let line = "";
    for (const ch of chars) {
      if (ctx.measureText(line + ch).width > maxW && line) {
        lines.push(line);
        line = ch;
      } else {
        line += ch;
      }
    }
    if (line) lines.push(line);

    const lineH = 58;
    const blockH = lines.length * lineH;
    let y = pad + Math.max(220, (ch - 260 - blockH) / 2 + 120);
    for (const ln of lines.slice(0, 7)) {
      ctx.fillText(ln, pad + 44, y);
      y += lineH;
    }

    // Divider & footer
    const footY = pad + ch - 138;
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad + 44, footY);
    ctx.lineTo(pad + cw - 44, footY);
    ctx.stroke();

    ctx.fillStyle = p.muted;
    ctx.font = '500 20px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.fillText(`出处 · ${prettyTitle(dailyNote.title)}`, pad + 44, footY + 48);

    ctx.fillStyle = p.brand;
    ctx.font = '700 20px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.fillText("qifan 知识库", pad + 44, footY + 86);

    const d = new Date();
    const dateStr = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
    ctx.fillStyle = p.muted;
    ctx.font = '500 18px "Microsoft YaHei", "PingFang SC", sans-serif';
    const dw = ctx.measureText(dateStr).width;
    ctx.fillText(dateStr, pad + cw - 44 - dw, footY + 86);

    const link = document.createElement("a");
    link.download = `qifan-今日签-${dailyNote.order || "card"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function exportUserBackup() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("qifan-")) {
        data[k] = localStorage.getItem(k);
      }
    }
    const payload = { version: 1, exportedAt: new Date().toISOString(), data };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const a = document.createElement("a");
    a.href = url;
    a.download = `qifan-backup-${stamp}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return Object.keys(data).length;
  }

  function importUserBackup(file, onDone) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        const map = parsed && typeof parsed.data === "object" ? parsed.data : parsed;
        if (!map || typeof map !== "object") throw new Error("格式无效");
        let count = 0;
        for (const [k, v] of Object.entries(map)) {
          if (k.startsWith("qifan-") && typeof v === "string") {
            localStorage.setItem(k, v);
            count++;
          }
        }
        state.visited = loadVisited();
        state.favorites = new Set(loadJsonArray(FAVORITES_KEY));
        applyFontSize(localStorage.getItem(FONT_KEY) || "md");
        applyFontFamily(localStorage.getItem(FONT_FAMILY_KEY) || "sans");
        applyPaperTone(localStorage.getItem(PAPER_KEY) || "white");
        applyFoldSplit(localStorage.getItem(SPLIT_KEY) === "true");
        renderHome();
        if (document.body.classList.contains("reader-view")) {
          renderTree();
          renderDetail();
        }
        onDone(true, `已恢复 ${count} 项记录`);
      } catch {
        onDone(false, "备份文件格式不对，导入失败");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function noteAudioConfig(noteId) {
    const map = window.AUDIO_MAP || {};
    const cfg = map[noteId];
    return cfg && Array.isArray(cfg.tracks) && cfg.tracks.length ? cfg : null;
  }

  function audioPosKey(noteId) {
    return `qifan-audio-pos:${noteId}`;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function clearReadingHighlight() {
    els.detail.querySelectorAll(".content-section.is-reading-now").forEach((el) => el.classList.remove("is-reading-now"));
  }

  function showApStatus(msg) {
    if (!ap.status) return;
    if (msg) {
      ap.status.textContent = msg;
      ap.status.hidden = false;
    } else {
      ap.status.hidden = true;
      ap.status.textContent = "";
    }
  }

  function syncMediaSession(note, track) {
    if (!("mediaSession" in navigator) || !note) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: prettyTitle(note.title),
        artist: track ? `qifan 知识库 · ${track.label}` : "qifan 知识库",
        album: note.categoryLabel || "精读课程"
      });
      navigator.mediaSession.setActionHandler("play", () => ap.audio?.play());
      navigator.mediaSession.setActionHandler("pause", () => ap.audio?.pause());
      navigator.mediaSession.setActionHandler("seekbackward", () => {
        if (ap.audio) ap.audio.currentTime = Math.max(0, ap.audio.currentTime - 15);
      });
      navigator.mediaSession.setActionHandler("seekforward", () => {
        if (ap.audio) ap.audio.currentTime = Math.min(ap.audio.duration || 0, ap.audio.currentTime + 15);
      });
    } catch {}
  }

  function stopTts() {
    ttsToken++;
    state.ttsSpeaking = false;
    clearReadingHighlight();
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {}
    if (apMode === "tts") {
      apMode = "idle";
      ap.wrap?.classList.remove("is-open");
      ap.wrap?.setAttribute("aria-hidden", "true");
    }
    syncTtsUi();
  }

  function closeAudioPlayer() {
    stopTts();
    if (ap.audio) {
      try { ap.audio.pause(); } catch {}
    }
    apMode = "idle";
    ap.wrap?.classList.remove("is-open");
    ap.wrap?.setAttribute("aria-hidden", "true");
    syncTtsUi();
  }

  function isAudioPlaying() {
    return apMode === "audio" && ap.audio && !ap.audio.paused;
  }

  function syncTtsUi() {
    const active = isAudioPlaying() || state.ttsSpeaking;
    const note = selectedNote();
    const hasMp3 = Boolean(note && noteAudioConfig(note.id));
    const btn = els.detail.querySelector(".tts-btn");
    if (btn) {
      btn.setAttribute("aria-pressed", String(active));
      const sp = btn.querySelector("span");
      if (sp) sp.textContent = active ? "暂停" : hasMp3 ? "收听" : "朗读";
    }
    const rateBtn = els.detail.querySelector(".tts-rate-btn");
    if (rateBtn) rateBtn.hidden = true;
    if (ap.playIcon) ap.playIcon.innerHTML = active ? PAUSE_SVG : PLAY_SVG;
    if (ap.rate) ap.rate.textContent = `${AUDIO_RATES[apRateIdx]}x`;
    const mbTts = $("mbTts");
    if (mbTts) {
      mbTts.setAttribute("aria-pressed", String(active));
      const msp = mbTts.querySelector("span");
      if (msp) msp.textContent = active ? "暂停" : hasMp3 ? "收听" : "朗读";
    }
  }

  function openPodcastPlayer(note, preferredTrackId, autoPlay = true) {
    const cfg = note ? noteAudioConfig(note.id) : null;
    if (!cfg || !ap.audio) return false;
    stopTts();
    apMode = "audio";
    apNoteId = note.id;

    const chosenTrack =
      cfg.tracks.find((t) => t.id === (preferredTrackId || apTrackId)) || cfg.tracks[0];
    apTrackId = chosenTrack.id;
    localStorage.setItem(AUDIO_VOICE_KEY, apTrackId);

    ap.badge.textContent = "AI 播客";
    ap.title.textContent = prettyTitle(note.title);
    showApStatus("");
    ap.back15.hidden = false;
    ap.fwd15.hidden = false;
    ap.seek.disabled = false;

    if (cfg.tracks.length > 1) {
      ap.voices.innerHTML = cfg.tracks
        .map(
          (t) =>
            `<button class="ap-voice-btn${t.id === chosenTrack.id ? " active" : ""}" type="button" data-voice-id="${escapeHtml(t.id)}">${escapeHtml(t.label)}</button>`
        )
        .join("");
      ap.voices.querySelectorAll("[data-voice-id]").forEach((vbtn) =>
        vbtn.addEventListener("click", () => {
          if (vbtn.dataset.voiceId === apTrackId) return;
          const ratio = ap.audio.duration ? ap.audio.currentTime / ap.audio.duration : 0;
          const wasPlaying = !ap.audio.paused;
          openPodcastPlayer(note, vbtn.dataset.voiceId, wasPlaying);
          const onMeta = () => {
            if (ap.audio.duration && ratio > 0) {
              ap.audio.currentTime = Math.min(ap.audio.duration - 0.5, ratio * ap.audio.duration);
            }
            ap.audio.removeEventListener("loadedmetadata", onMeta);
          };
          ap.audio.addEventListener("loadedmetadata", onMeta);
        })
      );
    } else {
      ap.voices.innerHTML = "";
    }

    const absSrc = new URL(chosenTrack.src, window.location.href).href;
    const isSameSrc = ap.audio.src === absSrc;
    if (!isSameSrc) {
      ap.audio.src = chosenTrack.src;
      const savedSec = Number(localStorage.getItem(audioPosKey(note.id))) || 0;
      const restore = () => {
        if (savedSec > 2 && savedSec < (ap.audio.duration || 0) - 5) {
          ap.audio.currentTime = savedSec;
        }
        ap.duration.textContent = formatTime(ap.audio.duration);
        ap.audio.removeEventListener("loadedmetadata", restore);
      };
      ap.audio.addEventListener("loadedmetadata", restore);
    }
    ap.audio.playbackRate = AUDIO_RATES[apRateIdx];
    ap.wrap?.classList.add("is-open");
    ap.wrap?.setAttribute("aria-hidden", "false");
    syncMediaSession(note, chosenTrack);

    if (autoPlay) {
      ap.audio.play().catch(() => {
        showApStatus("请再点一下绿色播放键开始收听");
        syncTtsUi();
      });
    }
    syncTtsUi();
    return true;
  }

  function startAudioOrTts(note) {
    if (!note) return;
    if (noteAudioConfig(note.id)) {
      if (apMode === "audio" && apNoteId === note.id) {
        if (ap.audio.paused) ap.audio.play().catch(() => showApStatus("请再点一下绿色播放键开始收听"));
        else ap.audio.pause();
        syncTtsUi();
      } else {
        openPodcastPlayer(note, apTrackId, true);
      }
      return;
    }
    startTtsForNote(note);
  }

  function startTtsForNote(note) {
    if (!note) return;
    if (!("speechSynthesis" in window)) {
      apMode = "tts";
      ap.badge.textContent = "系统朗读";
      ap.title.textContent = prettyTitle(note.title);
      ap.voices.innerHTML = "";
      ap.back15.hidden = true;
      ap.fwd15.hidden = true;
      ap.seek.disabled = true;
      showApStatus("当前浏览器不支持语音朗读，推荐收听带 AI 播客的篇目或换用新版浏览器。");
      ap.wrap?.classList.add("is-open");
      ap.wrap?.setAttribute("aria-hidden", "false");
      return;
    }
    if (ap.audio) {
      try { ap.audio.pause(); } catch {}
    }
    stopTts();
    const myToken = ++ttsToken;
    const secs = note.sections || [];
    const chunks = [];
    secs.forEach((sec, secIdx) => {
      const text = `${stripInline(sec.title || "")}。${stripInline(sec.content || "")}`.replace(/\s+/g, " ").trim();
      const sents = text.match(/[^。！？；\n]+[。！？；]?/g) || [text];
      let buf = "";
      for (const s of sents) {
        if ((buf + s).length > 110 && buf) {
          chunks.push({ text: buf.trim(), secIdx });
          buf = s;
        } else {
          buf += s;
        }
      }
      if (buf.trim()) chunks.push({ text: buf.trim(), secIdx });
    });
    if (!chunks.length) return;

    const voices = window.speechSynthesis.getVoices() || [];
    const zhVoice = voices.find((v) => /zh[-_]CN/i.test(v.lang)) || voices.find((v) => /^zh/i.test(v.lang));
    apMode = "tts";
    state.ttsSpeaking = true;
    ap.badge.textContent = "浏览器朗读";
    ap.title.textContent = prettyTitle(note.title);
    ap.voices.innerHTML = "";
    ap.back15.hidden = true;
    ap.fwd15.hidden = true;
    ap.seek.disabled = true;
    ap.wrap?.classList.add("is-open");
    ap.wrap?.setAttribute("aria-hidden", "false");
    showApStatus(zhVoice ? "正在使用系统语音兜底（AI 播客版音质更自然）" : "未检测到中文语音包，若无声音请改用带 AI 播客的篇目。");
    syncTtsUi();

    let idx = 0;
    const speakNext = () => {
      if (myToken !== ttsToken) return;
      if (idx >= chunks.length) {
        state.ttsSpeaking = false;
        clearReadingHighlight();
        showApStatus("本篇朗读完成");
        syncTtsUi();
        return;
      }
      const cur = chunks[idx++];
      ap.current.textContent = `${idx} 段`;
      ap.duration.textContent = `${chunks.length} 段`;
      ap.seek.value = String(Math.round((idx / chunks.length) * 1000));
      clearReadingHighlight();
      const secEl = els.detail.querySelector(`.content-section[data-section-idx="${cur.secIdx}"]`);
      if (secEl) secEl.classList.add("is-reading-now");

      const u = new SpeechSynthesisUtterance(cur.text);
      if (zhVoice) u.voice = zhVoice;
      u.lang = zhVoice?.lang || "zh-CN";
      u.rate = AUDIO_RATES[apRateIdx];
      u.onend = speakNext;
      u.onerror = () => {
        if (myToken === ttsToken) {
          state.ttsSpeaking = false;
          clearReadingHighlight();
          showApStatus("系统朗读被浏览器中断，建议升级或改听 AI 播客音频。");
          syncTtsUi();
        }
      };
      window.speechSynthesis.speak(u);
    };
    speakNext();
  }

  // Wire audio player controls once
  if (ap.audio) {
    ap.audio.addEventListener("timeupdate", () => {
      if (apMode !== "audio" || apSeeking) return;
      const dur = ap.audio.duration || 0;
      const cur = ap.audio.currentTime || 0;
      ap.current.textContent = formatTime(cur);
      ap.duration.textContent = formatTime(dur);
      if (dur > 0) ap.seek.value = String(Math.round((cur / dur) * 1000));
      const now = Date.now();
      if (apNoteId && now - apLastSaveAt > 1200) {
        apLastSaveAt = now;
        try { localStorage.setItem(audioPosKey(apNoteId), String(cur.toFixed(1))); } catch {}
      }
    });
    ap.audio.addEventListener("play", syncTtsUi);
    ap.audio.addEventListener("pause", syncTtsUi);
    ap.audio.addEventListener("ended", () => {
      if (apNoteId) try { localStorage.removeItem(audioPosKey(apNoteId)); } catch {}
      const sleepMode = SLEEP_MODES[apSleepIdx]?.id;
      if (sleepMode === "end") {
        apSleepIdx = 0;
        syncAudioPrefsUi();
        showApStatus("本节播完，已按定时暂停");
        syncTtsUi();
        return;
      }
      if (apAutoplay && apNoteId) {
        const nextNote = getNextAudioNote(apNoteId);
        if (nextNote) {
          openArticle(nextNote.id);
          window.setTimeout(() => openPodcastPlayer(nextNote, apTrackId, true), 60);
          return;
        }
      }
      showApStatus("本集收听完毕");
      syncTtsUi();
    });
    ap.autoplay?.addEventListener("click", () => {
      apAutoplay = !apAutoplay;
      localStorage.setItem(AUDIO_AUTO_KEY, String(apAutoplay));
      showApStatus(apAutoplay ? "已开启连播，本节完自动接下一节" : "已关闭连播");
      syncAudioPrefsUi();
    });
    ap.sleep?.addEventListener("click", cycleSleepTimer);
    syncAudioPrefsUi();
    ap.audio.addEventListener("error", () => {
      showApStatus("音频加载失败，请检查网络后重试");
      syncTtsUi();
    });
    ap.seek?.addEventListener("input", () => {
      apSeeking = true;
      if (apMode === "audio" && ap.audio.duration) {
        ap.current.textContent = formatTime((Number(ap.seek.value) / 1000) * ap.audio.duration);
      }
    });
    ap.seek?.addEventListener("change", () => {
      if (apMode === "audio" && ap.audio.duration) {
        ap.audio.currentTime = (Number(ap.seek.value) / 1000) * ap.audio.duration;
      }
      apSeeking = false;
    });
    ap.play?.addEventListener("click", () => {
      if (apMode === "audio") {
        if (ap.audio.paused) ap.audio.play().catch(() => showApStatus("请再点一下绿色播放键"));
        else ap.audio.pause();
      } else if (apMode === "tts" && state.ttsSpeaking) {
        stopTts();
      } else {
        startAudioOrTts(selectedNote());
      }
    });
    ap.back15?.addEventListener("click", () => {
      if (apMode === "audio") ap.audio.currentTime = Math.max(0, ap.audio.currentTime - 15);
    });
    ap.fwd15?.addEventListener("click", () => {
      if (apMode === "audio") ap.audio.currentTime = Math.min(ap.audio.duration || 0, ap.audio.currentTime + 15);
    });
    ap.rate?.addEventListener("click", () => {
      apRateIdx = (apRateIdx + 1) % AUDIO_RATES.length;
      localStorage.setItem(AUDIO_RATE_KEY, String(AUDIO_RATES[apRateIdx]));
      ap.audio.playbackRate = AUDIO_RATES[apRateIdx];
      syncTtsUi();
    });
    ap.close?.addEventListener("click", closeAudioPlayer);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function stripInline(value) {
    return String(value || "")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*([^*\n]+)\*/g, "$1")
      .trim();
  }

  function formatInline(value, autoLead = false) {
    const codes = [];
    let safe = escapeHtml(value).replace(/`([^`]+)`/g, (_, code) => {
      codes.push(`<code>${code}</code>`);
      return `\u0000CODE${codes.length - 1}\u0000`;
    });
    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    if (autoLead && !safe.startsWith("<strong>")) {
      safe = safe.replace(/^([^：:。\n]{2,18}：)(?=\S)/, (m) => {
        if (/^(?:注|问|答|提示|说明|注意|例子|示例)：$/.test(m)) return m;
        return `<strong class="lead-label">${m}</strong>`;
      });
    }
    return safe.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codes[Number(i)]);
  }

  function prettyTitle(value) {
    return String(value || "")
      .replace(/['\u2018]([^'\u2019]*[\u4e00-\u9fa5][^'\u2019]*)['\u2019]/g, "「$1」")
      .replace(/([\u4e00-\u9fa5」》）])\?/g, "$1？")
      .replace(/([\u4e00-\u9fa5」》）]):/g, "$1：");
  }

  function displayType(rawType) {
    return TYPE_LABELS[rawType] || rawType || "知识卡片";
  }

  function selectedNote() {
    return notes.find((note) => note.id === state.selectedId) || notes[0];
  }

  function noteSearchBlob(note) {
    return [
      note.title,
      note.categoryLabel,
      note.question,
      note.summary,
      note.period,
      note.historyStageTitle,
      note.seriesTitle,
      note.seriesSummary,
      note.seriesEntryTitle,
      note.continuityNote,
      ...(note.themes || []),
      ...(note.tags || []),
      ...(note.people || []),
      ...(note.events || []),
      ...(note.relations || []),
      ...(note.sections || []).flatMap((s) => [s.title, s.content])
    ].join(" ");
  }

  function visibleNotes() {
    const query = state.query.trim().toLowerCase();
    return query ? notes.filter((note) => noteSearchBlob(note).toLowerCase().includes(query)) : notes;
  }

  function categoryStorageKey(category) {
    return `qifan-last-note:${category}`;
  }

  function scrollStorageKey(id) {
    return `qifan-scroll:${id}`;
  }

  function categoryLastNote(category) {
    const saved = localStorage.getItem(categoryStorageKey(category));
    return (
      notes.find((note) => note.id === saved && note.categoryLabel === category) ||
      notes.find((note) => note.categoryLabel === category)
    );
  }

  function slug(value, index) {
    return `section-${index}-${String(value || "").replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, "-").slice(0, 28)}`;
  }

  function normalizePath(path) {
    const out = [];
    for (const part of path.split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") out.length && out[out.length - 1] !== ".." ? out.pop() : out.push("..");
      else out.push(part);
    }
    return out.join("/");
  }

  function resolveAsset(src, note) {
    if (/^https?:\/\//.test(src) || src.startsWith("/")) return src;
    if (src.startsWith("assets/")) return normalizePath(src);
    const base = (note.notePath || "").split("/").slice(0, -1).join("/");
    return normalizePath(`${base}/${src}`);
  }

  /* Parse Q&A sections across all 5 categories into collapsible items */
  function parseQaItems(markdown) {
    const text = String(markdown || "").trim();
    const items = [];

    // Format 1: ### Q1：... \n (A：... or paragraphs)
    if (/^###\s+Q\d+[：:]/m.test(text)) {
      const blocks = text.split(/(?=^###\s+Q\d+[：:])/m).filter((b) => b.trim());
      for (const block of blocks) {
        const lines = block.trim().split(/\r?\n/);
        const head = lines.shift() || "";
        const qMatch = head.match(/^###\s+(.+)$/);
        if (!qMatch) return null;
        const ansRaw = lines.join("\n").trim().replace(/^(?:A|答)[：:]\s*/, "");
        if (!ansRaw) return null;
        items.push({ q: stripInline(qMatch[1]), a: ansRaw });
      }
      return items.length >= 2 ? items : null;
    }

    // Format 2: - 问：... 答：... (single bullet lines)
    const bulletLines = text.split(/\r?\n/).filter((l) => l.trim());
    if (bulletLines.length >= 2 && bulletLines.every((l) => /^-\s+(?:\*\*)?问[：:]/.test(l.trim()))) {
      for (const line of bulletLines) {
        const clean = line.trim().replace(/^-\s+/, "");
        const m = clean.match(/^(?:\*\*)?问[：:](.+?)(?:\*\*)?\s*(?:答[：:]|(?:\*\*答[：:]\*\*))\s*(.+)$/);
        if (!m) return null;
        items.push({ q: stripInline(m[1]), a: m[2].trim() });
      }
      return items.length >= 2 ? items : null;
    }

    // Format 3: 问：... \n\n 答：...
    if (/^(?:\*\*)?问[：:]/m.test(text)) {
      const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
      let currentQ = null;
      for (const block of blocks) {
        const qLine = block.match(/^(?:\*\*)?问[：:]\s*(.+?)(?:\*\*)?$/);
        const aLine = block.match(/^(?:\*\*)?答[：:]\s*([\s\S]+)$/);
        if (qLine) {
          currentQ = stripInline(qLine[1]);
        } else if (aLine && currentQ) {
          items.push({ q: currentQ, a: aLine[1].trim() });
          currentQ = null;
        }
      }
      return items.length >= 2 ? items : null;
    }

    return null;
  }

  function renderQaList(items) {
    return `<div class="qa-list">${items
      .map(
        (item) =>
          `<details class="qa-item"><summary>${escapeHtml(item.q)}</summary><div class="qa-answer">${item.a
            .split(/\n{2,}/)
            .map((p) => `<p>${formatInline(p.trim())}</p>`)
            .join("")}</div></details>`
      )
      .join("")}</div>`;
  }

  function renderMarkdown(markdown, note, sectionIndex) {
    const lines = String(markdown || "").split(/\r?\n/);
    let html = "";
    let listType = null;
    let tableRows = [];
    let subIndex = 0;
    const subHeadings = [];

    const closeList = () => {
      if (listType) {
        html += `</${listType}>`;
        listType = null;
      }
    };

    const flushTable = () => {
      if (!tableRows.length) return;
      const header = tableRows[0] || [];
      const body = tableRows
        .slice(1)
        .filter((row) => !row.every((cell) => /^:?-{3,}:?$/.test(cell.replace(/\s+/g, ""))));
      html += `<div class="md-table-wrap"><table class="md-table"><thead><tr>${header
        .map((cell) => `<th>${formatInline(cell)}</th>`)
        .join("")}</tr></thead><tbody>${body
        .map((row) => `<tr>${row.map((cell) => `<td>${formatInline(cell)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table></div>`;
      tableRows = [];
    };

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) {
        closeList();
        flushTable();
        continue;
      }
      if (line.startsWith("|") && line.endsWith("|")) {
        closeList();
        tableRows.push(line.slice(1, -1).split("|").map((cell) => cell.trim()));
        continue;
      }
      const image = line.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (image) {
        closeList();
        flushTable();
        const src = resolveAsset(image[2], note);
        html += `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(image[1])}" loading="lazy"><figcaption>${escapeHtml(image[1])}</figcaption></figure>`;
        continue;
      }
      if (line.startsWith("> ")) {
        closeList();
        flushTable();
        html += `<blockquote>${formatInline(line.slice(2))}</blockquote>`;
        continue;
      }
      if (line.startsWith("#### ")) {
        closeList();
        flushTable();
        html += `<h5>${escapeHtml(stripInline(line.slice(5)))}</h5>`;
        continue;
      }
      if (line.startsWith("### ")) {
        closeList();
        flushTable();
        const subTitle = stripInline(line.slice(4));
        const subId = `sub-${sectionIndex}-${subIndex++}`;
        subHeadings.push({ id: subId, title: subTitle });
        html += `<h4 id="${subId}" class="toc-anchor">${escapeHtml(subTitle)}</h4>`;
        continue;
      }
      if (line.startsWith("- ")) {
        flushTable();
        if (listType !== "ul") {
          closeList();
          html += "<ul>";
          listType = "ul";
        }
        html += `<li>${formatInline(line.slice(2), true)}</li>`;
        continue;
      }
      const ordered = line.match(/^\d+\.\s+(.+)$/);
      if (ordered) {
        flushTable();
        if (listType !== "ol") {
          closeList();
          html += "<ol>";
          listType = "ol";
        }
        html += `<li>${formatInline(ordered[1], true)}</li>`;
        continue;
      }
      const source = line.match(/^【(史料记载|经文原文|司马光判断|熊逸解读|评论补充|整理者补充)】\s*(.*)$/);
      if (source) {
        closeList();
        flushTable();
        const label = source[1];
        const sourceType =
          label === "史料记载" || label === "经文原文"
            ? "classic"
            : label === "司马光判断" || label === "熊逸解读"
              ? "insight"
              : "note";
        html += `<p class="source-layer" data-source-type="${sourceType}"><span>${escapeHtml(label)}</span>${formatInline(source[2])}</p>`;
        continue;
      }
      closeList();
      flushTable();
      html += `<p>${formatInline(line, true)}</p>`;
    }

    closeList();
    flushTable();
    return { html, subHeadings };
  }

  /* Font size, font family & focus preferences */
  function applyFontSize(size) {
    const valid = FONT_SIZES.includes(size) ? size : "md";
    document.documentElement.setAttribute("data-font-size", valid);
    localStorage.setItem(FONT_KEY, valid);
    document.querySelectorAll("[data-font-size]").forEach((btn) => {
      if (btn.tagName === "BUTTON") {
        btn.setAttribute("aria-checked", String(btn.dataset.fontSize === valid));
      }
    });
  }

  function applyFontFamily(family) {
    const valid = FONT_FAMILIES.includes(family) ? family : "sans";
    document.documentElement.setAttribute("data-font-family", valid);
    localStorage.setItem(FONT_FAMILY_KEY, valid);
    document.querySelectorAll("[data-font-family]").forEach((btn) => {
      if (btn.tagName === "BUTTON") {
        btn.setAttribute("aria-checked", String(btn.dataset.fontFamily === valid));
      }
    });
  }

  const PAPER_BG = { white: "#f4f4f7", warm: "#f1ece2", sage: "#e7efe9", dark: "#11121a" };
  const SPLIT_KEY = "qifan-fold-split";

  function ratioStorageKey(id) {
    return `qifan-scroll-ratio:${id}`;
  }

  function applyFoldSplit(enabled) {
    const on = Boolean(enabled);
    document.body.classList.toggle("fold-split", on);
    localStorage.setItem(SPLIT_KEY, String(on));
    const btn = $("foldSplitToggle");
    if (btn) {
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? "居中" : "分栏";
    }
    if (on) closeChapterDrawer();
  }

  function openChapterDrawer() {
    closeMobileToc();
    els.reader.classList.add("chapter-drawer-open");
    $("foldChaptersBtn")?.setAttribute("aria-expanded", "true");
  }

  function closeChapterDrawer() {
    els.reader.classList.remove("chapter-drawer-open");
    $("foldChaptersBtn")?.setAttribute("aria-expanded", "false");
  }

  function getAdjacentNote(note, dir) {
    if (!note) return null;
    const categoryNotes = notes.filter((item) => item.categoryLabel === note.categoryLabel);
    const index = categoryNotes.findIndex((item) => item.id === note.id);
    const byOrder = (order) => categoryNotes.find((item) => item.order === String(order).padStart(3, "0"));
    if (dir < 0) return note.previousNote ? byOrder(note.previousNote) : index > 0 ? categoryNotes[index - 1] : null;
    return note.nextNote ? byOrder(note.nextNote) : index >= 0 && index < categoryNotes.length - 1 ? categoryNotes[index + 1] : null;
  }

  function applyPaperTone(tone) {
    const valid = PAPER_TONES.includes(tone) ? tone : "white";
    document.documentElement.setAttribute("data-paper-tone", valid);
    localStorage.setItem(PAPER_KEY, valid);
    document.querySelectorAll("[data-paper-tone]").forEach((btn) => {
      if (btn.tagName === "BUTTON") {
        btn.setAttribute("aria-checked", String(btn.dataset.paperTone === valid));
      }
    });
    const mobileTone = $("mobileToneToggle");
    if (mobileTone) mobileTone.textContent = PAPER_LABELS[valid] || "纸色";
    const meta = $("themeColorMeta");
    if (meta && PAPER_BG[valid]) meta.setAttribute("content", PAPER_BG[valid]);
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightText(rawText, rawQuery) {
    const text = String(rawText ?? "");
    const q = String(rawQuery || "").trim();
    if (!q) return escapeHtml(text);
    const re = new RegExp(escapeRegExp(q), "gi");
    let out = "";
    let last = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (!m[0]) break;
      out += escapeHtml(text.slice(last, m.index));
      out += `<mark class="search-mark">${escapeHtml(m[0])}</mark>`;
      last = m.index + m[0].length;
    }
    return out + escapeHtml(text.slice(last));
  }

  function copyTextWithFallback(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve) => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {}
      document.body.removeChild(ta);
      resolve();
    });
  }

  function parseHashNoteId() {
    const h = window.location.hash || "";
    const m = h.match(/^#note=(.+)$/);
    if (!m) return null;
    try {
      const id = decodeURIComponent(m[1]);
      return notes.some((n) => n.id === id) ? id : null;
    } catch {
      return null;
    }
  }

  function syncUrlHash(noteId) {
    try {
      if (noteId) {
        const targetHash = `#note=${encodeURIComponent(noteId)}`;
        if (window.location.hash !== targetHash) {
          history.pushState({ noteId }, "", targetHash);
        }
      } else if (window.location.hash) {
        history.pushState({ home: true }, "", `${window.location.pathname}${window.location.search}`);
      }
    } catch {
      try {
        window.location.hash = noteId ? `note=${encodeURIComponent(noteId)}` : "";
      } catch {}
    }
  }

  function toggleFavorite(id) {
    if (!id) return;
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveJson(FAVORITES_KEY, [...state.favorites]);
    const favBtn = els.detail.querySelector(".fav-btn");
    if (favBtn && favBtn.dataset.favId === id) {
      const on = state.favorites.has(id);
      favBtn.setAttribute("aria-pressed", String(on));
      const label = favBtn.querySelector("span");
      if (label) label.textContent = on ? "已收藏" : "收藏";
    }
    if (els.libraryDrawer.classList.contains("open")) {
      renderLibraryTab(state.activeLibTab);
    }
    if (document.body.classList.contains("reader-view") && els.tree) {
      const prevTop = els.tree.scrollTop;
      renderTree();
      els.tree.scrollTop = prevTop;
    }
  }

  function openLuckyArticle() {
    const unread = notes.filter((n) => !state.visited.has(n.id) && n.id !== state.selectedId);
    const pool = unread.length ? unread : notes.filter((n) => n.id !== state.selectedId);
    const pick = pool[Math.floor(Math.random() * pool.length)] || notes[0];
    if (pick) {
      closeSearch();
      closeLibraryDrawer();
      openArticle(pick.id);
    }
  }

  function applyFocusMode(enabled) {
    const on = Boolean(enabled);
    document.body.classList.toggle("focus-mode", on);
    localStorage.setItem(FOCUS_KEY, String(on));
    els.focusToggle?.setAttribute("aria-pressed", String(on));
    if (els.focusToggle) els.focusToggle.textContent = on ? "退出专注" : "专注";
  }

  /* Top nav active category */
  function updateTopNavActive() {
    const activeCat = document.body.classList.contains("reader-view") ? (selectedNote()?.categoryLabel || state.openCategory) : "";
    els.topCategories.querySelectorAll("[data-home-category]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.homeCategory === activeCat);
    });
  }

  function renderActDailySlot() {
    const front = $("actDailyFront0");
    const back = $("actDailyBack0");
    if (!front || !back) return;

    const poolMode = state.dailyPool || "all";
    const poolNotes =
      poolMode === "classic"
        ? notes.filter((n) => n.categoryLabel === "道德经解读" || n.categoryLabel === "资治通鉴解读" || n.categoryLabel === "读书知识")
        : poolMode === "practice"
          ? notes.filter((n) => n.categoryLabel === "饭局社交攻略" || n.categoryLabel === "情绪沟通课程")
          : notes;

    const targetNote = getDailyNoteByPool(poolNotes, state.dailyOffsets[0] || 0, poolMode === "classic" ? 1 : poolMode === "practice" ? 2 : 0);
    if (!targetNote) return;

    const quote = extractQuote(targetNote);
    const sourceLine = `${targetNote.categoryLabel} · ${prettyTitle(targetNote.title)}`;
    const orderTag = targetNote.order || "DAILY";
    const modeBtns = [
      { id: "all", label: "全部" },
      { id: "classic", label: "经典" },
      { id: "practice", label: "处世" }
    ]
      .map(
        (m) =>
          `<button class="solo-scope-btn${m.id === poolMode ? " active" : ""}" type="button" data-daily-pool="${m.id}" aria-pressed="${m.id === poolMode}">${m.label}</button>`
      )
      .join("");

    front.innerHTML = `
      <span class="channel-sheen" aria-hidden="true"></span>
      <div class="channel-top daily-solo-top">
        <div class="daily-solo-badge-group">
          <span class="solo-star-icon" aria-hidden="true">✦</span>
          <span class="solo-badge-label">今日签</span>
          <div class="solo-scope-pills" role="group" aria-label="今日签筛选">${modeBtns}</div>
        </div>
        <button class="flip-hint-btn solo-flip-btn" type="button" aria-label="翻转查看操作">翻转 ↻</button>
      </div>
      <div class="daily-solo-body">
        <blockquote class="daily-solo-quote">${escapeHtml(quote)}</blockquote>
        <div class="daily-solo-source">出处 · ${escapeHtml(sourceLine)}</div>
      </div>
      <div class="daily-solo-foot">
        <button class="solo-action-btn is-primary" type="button" data-daily-open="0">阅读完整篇目 →</button>
        <button class="solo-action-btn" type="button" data-daily-next="0">换一张 ↻</button>
      </div>`;

    back.innerHTML = `
      <span class="channel-sheen" aria-hidden="true"></span>
      <div class="channel-top daily-solo-top">
        <div class="daily-solo-badge-group">
          <span class="solo-star-icon" aria-hidden="true">✦</span>
          <span class="solo-badge-label">摘录与导出</span>
        </div>
        <button class="flip-hint-btn solo-flip-btn" type="button" aria-label="返回正面">← 返回正面</button>
      </div>
      <div class="daily-solo-body daily-solo-back-body">
        <p class="daily-solo-back-source">出处：${escapeHtml(sourceLine)}</p>
        <div class="kit-endpoint">
          <span class="endpoint-dot" aria-hidden="true"></span>
          <span class="endpoint-verb">CARD</span>
          <span class="endpoint-uri">${escapeHtml(orderTag)}</span>
        </div>
      </div>
      <div class="email-list daily-solo-back-list">
        <button class="email-copy" type="button" data-daily-copy="0">
          <span class="email-address">复制金句文本</span>
          <span class="email-cta">复制 →</span>
        </button>
        <button class="email-copy" type="button" data-daily-save="0">
          <span class="email-address">导出竖版分享图</span>
          <span class="email-cta">保存 PNG ↓</span>
        </button>
        <button class="email-copy" type="button" data-daily-next="0">
          <span class="email-address">切换下一张今日签</span>
          <span class="email-cta">换一张 ↻</span>
        </button>
      </div>`;

    front.querySelectorAll("[data-daily-pool]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.dailyPool = btn.dataset.dailyPool || "all";
        state.dailyOffsets[0] = 0;
        renderActDailySlot();
      })
    );
    front.querySelector('[data-daily-open="0"]')?.addEventListener("click", (e) => {
      e.stopPropagation();
      openArticle(targetNote.id);
    });
    const doShuffle = (e) => {
      e?.stopPropagation();
      state.dailyOffsets[0] = (state.dailyOffsets[0] || 0) + 1;
      renderActDailySlot();
    };
    front.querySelector('[data-daily-next="0"]')?.addEventListener("click", doShuffle);
    back.querySelector('[data-daily-next="0"]')?.addEventListener("click", doShuffle);
    back.querySelector('[data-daily-copy="0"]')?.addEventListener("click", (e) => {
      e.stopPropagation();
      const btn = e.currentTarget;
      const cta = btn.querySelector(".email-cta");
      const text = `「${quote}」\n—— 出处：qifan 知识库 · ${prettyTitle(targetNote.title)}`;
      copyTextWithFallback(text).then(() => {
        btn.classList.add("is-copied");
        if (cta) cta.textContent = "已复制 ✓";
        window.setTimeout(() => {
          btn.classList.remove("is-copied");
          if (cta) cta.textContent = "复制 →";
        }, 1500);
      });
    });
    back.querySelector('[data-daily-save="0"]')?.addEventListener("click", (e) => {
      e.stopPropagation();
      downloadDailyCardImage(targetNote, quote);
    });

    const exBtn = $("actLinkExcerpts");
    if (exBtn) {
      const n = loadExcerpts().length;
      exBtn.textContent = n > 0 ? `摘录本 (${n})` : "摘录本";
    }
  }

  function renderActTripleDaily() {
    renderActDailySlot();
  }

  /* Home */
  function renderHome() {
    const themeCount = new Set(notes.flatMap((note) => note.themes || [])).size;
    const totalAudioCount = notes.filter((n) => noteAudioConfig(n.id)).length;
    const pillMeta = $("heroPillMeta");
    if (pillMeta) pillMeta.textContent = `${notes.length} 篇精读 · ${themeCount} 主题 · ${totalAudioCount} 集播客`;
    const lastNote = selectedNote();
    if (els.stats) {
      els.stats.textContent = lastNote
        ? `上次读到：${lastNote.categoryLabel} · ${prettyTitle(lastNote.seriesEntryTitle || lastNote.title)}`
        : `覆盖 ${categories.length} 个领域，支持检索、批注与音频聆听。`;
    }

    const existing = els.topCategories.querySelectorAll("[data-home-category]");
    existing.forEach((el) => el.remove());
    els.topCategories.insertAdjacentHTML(
      "afterbegin",
      categories
        .map(
          (category) =>
            `<button type="button" data-home-category="${escapeHtml(category.label)}">${escapeHtml(category.label)}</button>`
        )
        .join("")
    );

    function renderHeroDaily() {
      if (!els.heroSpot) return;
      const dailyNote = getDailyNote(state.dailyOffset);
      if (!dailyNote) return;
      const quote = extractQuote(dailyNote);
      els.heroSpot.innerHTML = `<div class="spot-card spot-daily" role="button" tabindex="0" data-spot-id="${escapeHtml(dailyNote.id)}" aria-label="今日签：点击阅读全文">
        <div class="spot-meta">
          <span class="spot-meta-left"><span class="spot-tag">今日签</span><span>${escapeHtml(dailyNote.categoryLabel)} · ${escapeHtml(dailyNote.order || "")}</span></span>
          <div class="spot-actions">
            <button class="spot-shuffle" type="button" id="heroCopyQuote" title="复制金句" aria-label="复制今日签金句"><span>复制</span></button>
            <button class="spot-shuffle" type="button" id="heroSaveCard" title="保存竖图" aria-label="保存今日签图片"><span>存图</span></button>
            <button class="spot-shuffle" type="button" id="heroShuffleBtn" aria-label="换一张今日签">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 16h5v5"></path></svg>
              <span>换一张</span>
            </button>
          </div>
        </div>
        <p class="spot-daily-quote">${escapeHtml(quote)}</p>
        <div class="spot-foot"><span class="spot-source">出处 · ${escapeHtml(prettyTitle(dailyNote.title))}</span><strong>去读全文 →</strong></div>
      </div>`;
      const card = els.heroSpot.querySelector("[data-spot-id]");
      card?.addEventListener("click", () => openArticle(dailyNote.id));
      card?.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openArticle(dailyNote.id);
        }
      });
      els.heroSpot.querySelector("#heroCopyQuote")?.addEventListener("click", (e) => {
        e.stopPropagation();
        const btn = e.currentTarget;
        const text = `「${quote}」\n—— 出处：qifan 知识库 · ${prettyTitle(dailyNote.title)}`;
        copyTextWithFallback(text).then(() => {
          btn.classList.add("is-copied");
          btn.querySelector("span").textContent = "已复制";
          window.setTimeout(() => {
            btn.classList.remove("is-copied");
            if (btn.querySelector("span")) btn.querySelector("span").textContent = "复制";
          }, 1500);
        });
      });
      els.heroSpot.querySelector("#heroSaveCard")?.addEventListener("click", (e) => {
        e.stopPropagation();
        downloadDailyCardImage(dailyNote, quote);
      });
      els.heroSpot.querySelector("#heroShuffleBtn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        state.dailyOffset += 1;
        renderHeroDaily();
      });
    }
    renderHeroDaily();

    renderActTripleDaily();

    const atlasBadge = $("actAtlasBadge");
    if (atlasBadge) atlasBadge.textContent = `${themeCount} 主题 · ${SCENARIOS.length} 场景`;
    const archivePills = $("actArchivePills");
    if (archivePills) {
      const totalRead = notes.filter((n) => state.visited.has(n.id)).length;
      const totalAudio = notes.filter((n) => noteAudioConfig(n.id)).length;
      archivePills.innerHTML = `<span class="mini-pill">已读 ${totalRead}/${notes.length}</span><span class="mini-pill">收藏 ${state.favorites.size}</span><span class="mini-pill">连续 ${calcStreak()} 天</span><span class="mini-pill">${totalAudio} 集播客</span>`;
    }

    const counts = new Map();
    const visitedCounts = new Map();
    const audioCounts = new Map();
    notes.forEach((note) => {
      counts.set(note.categoryLabel, (counts.get(note.categoryLabel) || 0) + 1);
      if (state.visited.has(note.id)) {
        visitedCounts.set(note.categoryLabel, (visitedCounts.get(note.categoryLabel) || 0) + 1);
      }
      if (noteAudioConfig(note.id)) {
        audioCounts.set(note.categoryLabel, (audioCounts.get(note.categoryLabel) || 0) + 1);
      }
    });

    const activeCatLabel = selectedNote()?.categoryLabel || categories[0]?.label;
    const activeCat = categories.find((c) => c.label === activeCatLabel) || categories[0];
    const otherCats = categories.filter((c) => c.label !== activeCat?.label);
    const orderedCats = activeCat ? [activeCat, ...otherCats] : categories;

    // Populate Celestial 5-track Astrolabe if mounted
    if (window.QIFAN_CELESTIAL) {
      window.QIFAN_CELESTIAL.configure({
        onOpenArticle: (id) => openArticle(id),
        onOpenCategory: (cat) => openCategory(cat)
      });
      const tracks = categories.map((category) => {
        const catNotes = notes
          .filter((n) => n.categoryLabel === category.label)
          .slice()
          .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
        const total = counts.get(category.label) || 0;
        const done = visitedCounts.get(category.label) || 0;
        const audioNum = audioCounts.get(category.label) || 0;
        const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
        const last = categoryLastNote(category.label);
        const lastIdx = last ? Math.max(0, catNotes.findIndex((n) => n.id === last.id)) : 0;
        const startIdx = Math.max(0, Math.min(lastIdx, Math.max(0, catNotes.length - 4)));
        const picks = catNotes.slice(startIdx, startIdx + 4).map((p) => ({
          id: p.id,
          order: p.order || "",
          title: prettyTitle(p.seriesEntryTitle || p.title),
          isLast: Boolean(last && p.id === last.id)
        }));
        return {
          label: category.label,
          shortLabel: CATEGORY_SHORT[category.label] || category.label,
          desc: CATEGORY_COPY[category.label] || category.description || "",
          completed: CATEGORY_STATUS[category.label] === "completed",
          total,
          audioCount: audioNum,
          pct,
          picks
        };
      });
      window.QIFAN_CELESTIAL.setTracks(tracks, activeCatLabel);
    }

    if (els.homeCategories) {
    els.homeCategories.innerHTML = orderedCats
      .map((category, index) => {
        const catNotes = notes
          .filter((n) => n.categoryLabel === category.label)
          .slice()
          .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
        const total = counts.get(category.label) || 0;
        const done = visitedCounts.get(category.label) || 0;
        const audioNum = audioCounts.get(category.label) || 0;
        const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
        const barWidth = done > 0 ? Math.max(6, pct) : 0;
        const progressBar = `<div class="cat-progress-bar" aria-hidden="true"><span style="width:${barWidth}%"></span></div>`;
        const last = categoryLastNote(category.label);
        const icon = CATEGORY_ICONS[category.label] || CATEGORY_ICONS["读书知识"];
        const resumeLabel = last ? prettyTitle(last.title) : "从头开始";
        const progressMeta = done > 0 ? `<span class="category-progress-meta"><b>已读 ${done}/${total}</b><i>→</i></span>` : `<i>→</i>`;
        const statusBadge = categoryStatusBadge(category.label);
        const isTall = index === 0;

        if (isTall) {
          const lastIdx = last ? Math.max(0, catNotes.findIndex((n) => n.id === last.id)) : 0;
          const startIdx = Math.max(0, Math.min(lastIdx, Math.max(0, catNotes.length - 4)));
          const picks = catNotes.slice(startIdx, startIdx + 4);
          const midKpi =
            audioNum > 0
              ? `<span><strong>${audioNum}</strong>集播客</span>`
              : `<span><strong>${new Set(catNotes.flatMap((n) => n.themes || [])).size}</strong>个主题</span>`;
          return `<div class="home-category bento-tall" data-cat-wrap="${escapeHtml(category.label)}">
            <div class="bento-tall-head" role="button" tabindex="0" data-category="${escapeHtml(category.label)}">
              <div class="bento-eyebrow">上次在读 ${statusBadge}</div>
              <div class="bento-tall-title-row">
                <span class="cat-icon" aria-hidden="true">${icon}</span>
                <h3>${escapeHtml(category.label)}</h3>
              </div>
              <p class="bento-tall-desc">${escapeHtml(CATEGORY_COPY[category.label] || category.description || "")}</p>
              <div class="bento-kpi">
                <span><strong>${total}</strong>篇精读</span>
                ${midKpi}
                <span><strong>${pct}%</strong>已读进度</span>
              </div>
            </div>
            <div class="bento-picks">
              ${picks
                .map((p) => {
                  const isLast = last && p.id === last.id;
                  return `<button class="featured-pick-btn${isLast ? " is-last" : ""}" type="button" data-pick-id="${escapeHtml(p.id)}"><em>${escapeHtml(p.order || "")}</em><span>${escapeHtml(prettyTitle(p.seriesEntryTitle || p.title))}</span>${isLast ? '<b class="pick-last-tag">上次</b>' : ""}<i>→</i></button>`;
                })
                .join("")}
            </div>
            <div class="home-category-foot" role="button" tabindex="0" data-category="${escapeHtml(category.label)}">
              <div class="category-progress-row"><span>上次读到：${escapeHtml(resumeLabel)}</span><span class="category-progress-meta"><b>继续精读</b><i>→</i></span></div>
            </div>
            ${progressBar}
          </div>`;
        }

        const copyText = CATEGORY_COPY[category.label] || category.description || "";
        const audioTag = audioNum > 0 ? ` · ${audioNum} 集可听` : "";
        return `<button class="home-category" type="button" data-category="${escapeHtml(category.label)}">
          <div class="home-category-head">
            <span class="cat-icon" aria-hidden="true">${icon}</span>
            <div class="home-category-top">
              <span class="home-category-title-wrap"><h3>${escapeHtml(category.label)}</h3>${statusBadge}</span>
              <span class="home-category-count">${total} 篇</span>
            </div>
          </div>
          <p>${escapeHtml(copyText)}${audioNum > 0 ? `<span class="cat-audio-hint">${escapeHtml(audioTag)}</span>` : ""}</p>
          <div class="home-category-foot">
            <div class="category-progress-row"><span>${escapeHtml(resumeLabel)}</span>${progressMeta}</div>
          </div>
          ${progressBar}
        </button>`;
      })
      .join("");

    els.homeCategories.querySelectorAll("[data-category]").forEach((el) => {
      el.addEventListener("click", () => openCategory(el.dataset.category));
      if (el.getAttribute("role") === "button") {
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openCategory(el.dataset.category);
          }
        });
      }
    });
    els.homeCategories.querySelectorAll("[data-pick-id]").forEach((el) =>
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        openArticle(el.dataset.pickId);
      })
    );
    }
    els.topCategories.querySelectorAll("[data-home-category]").forEach((button) =>
      button.addEventListener("click", () => openCategory(button.dataset.homeCategory))
    );
  }

  /* Reader left tree */
  function renderTree() {
    const visible = visibleNotes().filter((note) => {
      if (treeFilterMode === "audio") return Boolean(noteAudioConfig(note.id));
      if (treeFilterMode === "fav") return state.favorites.has(note.id);
      return true;
    });
    const activeCategory = selectedNote()?.categoryLabel || state.openCategory;
    const groups = categories
      .filter((category) => category.label === activeCategory)
      .map((category) => ({
        category,
        items: visible.filter((note) => note.categoryLabel === category.label)
      }))
      .filter((group) => group.items.length);

    document.querySelectorAll("[data-tree-filter]").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.treeFilter === treeFilterMode));
    });

    if (!groups.length) {
      const tip =
        treeFilterMode === "audio"
          ? "当前分类暂无 AI 播客音频"
          : treeFilterMode === "fav"
            ? "当前分类暂无收藏的文章"
            : "当前分类没有匹配的文章";
      els.tree.innerHTML = `<div class="empty">${tip}</div>`;
      return;
    }

    const audioSvg = '<svg class="tree-audio-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="含 AI 播客"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>';

    els.tree.innerHTML = groups
      .map(
        ({ category, items }) => `
        <section class="tree-group" data-category="${escapeHtml(category.label)}">
          <div class="tree-heading"><span class="home-category-title-wrap"><span>${escapeHtml(category.label)}</span>${categoryStatusBadge(category.label)}</span><small>${items.length} 篇</small></div>
          <div class="tree-notes">
            ${items
              .map((note) => {
                const active = note.id === state.selectedId ? " active" : "";
                const visited = state.visited.has(note.id) ? " is-visited" : "";
                const favMark = state.favorites.has(note.id) ? '<b class="tree-fav-star" aria-label="已收藏">★</b>' : "";
                const statusDot = `<i class="tree-status-dot" aria-hidden="true"></i>`;
                const audioMark = noteAudioConfig(note.id) ? audioSvg : "";
                const titleText = String(note.title || "");
    const sidebarTitle = note.order
      ? titleText.replace(new RegExp(`^${String(note.order).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+`), "")
      : titleText;
    return `<button class="tree-note${active}${visited}" type="button" data-id="${escapeHtml(note.id)}">
                  <span class="tree-note-order">${statusDot}${escapeHtml(note.order || "--")}</span>
                  <span class="tree-note-title">${escapeHtml(prettyTitle(sidebarTitle))}${favMark}${audioMark}</span>
                </button>`;
              })
              .join("")}
          </div>
        </section>`
      )
      .join("");

    els.tree.querySelectorAll(".tree-note").forEach((button) =>
      button.addEventListener("click", () => openArticle(button.dataset.id))
    );
  }

  function closeMobileToc() {
    els.tocPanel.classList.remove("open");
    els.reader.classList.remove("toc-drawer-open");
    els.mobileToc.setAttribute("aria-expanded", "false");
  }

  function updateReadingProgress() {
    const tocMeta = $("tocReadMeta");
    const readerLeft = $("readerTimeLeft");
    if (!document.body.classList.contains("reader-view")) {
      els.progress.style.transform = "scaleX(0)";
      if (tocMeta) tocMeta.textContent = "";
      if (readerLeft) readerLeft.textContent = "";
      return;
    }
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 1;
    els.progress.style.transform = `scaleX(${ratio})`;
    const pct = Math.round(ratio * 100);
    const totalMins = Math.max(1, Number(state.currentReadTime) || 1);
    const leftMins = ratio >= 0.96 ? 0 : Math.max(1, Math.ceil(totalMins * (1 - ratio)));
    const label = leftMins === 0 ? "已读完 · 100%" : `剩约 ${leftMins} 分钟 · ${pct}%`;
    if (tocMeta) tocMeta.textContent = label;
    if (readerLeft) readerLeft.textContent = leftMins === 0 ? "已读完" : `剩约 ${leftMins} 分钟`;
  }

  function updateTocActive() {
    const anchors = [...els.detail.querySelectorAll(".toc-anchor")];
    if (!anchors.length) return;
    const threshold = 110;
    let activeId = anchors[0].id;
    for (const el of anchors) {
      if (el.getBoundingClientRect().top <= threshold) activeId = el.id;
      else break;
    }
    let activeLink = null;
    els.toc.querySelectorAll(".toc-link").forEach((link) => {
      const active = link.dataset.target === activeId;
      link.classList.toggle("active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
        activeLink = link;
      } else {
        link.removeAttribute("aria-current");
      }
    });
    if (activeLink && els.tocPanel && els.tocPanel.scrollHeight > els.tocPanel.clientHeight) {
      activeLink.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function scrollToTarget(id) {
    const target = document.getElementById(id);
    if (!target) return;
    closeMobileToc();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      updateTocActive();
      updateReadingProgress();
    }, 320);
  }

  function renderToc(tocEntries) {
    els.toc.innerHTML = tocEntries
      .map((entry, index) => {
        const subCls = entry.sub ? " is-sub" : "";
        const activeCls = index === 0 ? " active" : "";
        const current = index === 0 ? ' aria-current="location"' : "";
        return `<button class="toc-link${subCls}${activeCls}" type="button" data-target="${entry.id}"${current}>${escapeHtml(entry.title)}</button>`;
      })
      .join("");
    els.toc.querySelectorAll(".toc-link").forEach((link) =>
      link.addEventListener("click", () => scrollToTarget(link.dataset.target))
    );
    closeMobileToc();
  }

  function renderHistoryContext(note) {
    const events = (note.events || []).map((item) => `<span class="meta-event-item">${escapeHtml(item)}</span>`).join("");
    const people = (note.people || [])
      .map((item) => `<button class="person-filter" type="button" data-filter="${escapeHtml(item)}">${escapeHtml(item)}</button>`)
      .join("");
    const relations = (note.relations || [])
      .map((item) => `<li>${escapeHtml(String(item).replace(/\s*->\s*/g, " → "))}</li>`)
      .join("");
    const counts = [];
    if ((note.events || []).length) counts.push(`${note.events.length} 事件`);
    if ((note.people || []).length) counts.push(`${note.people.length} 人物`);
    if ((note.relations || []).length) counts.push(`${note.relations.length} 关系`);
    const summaryMeta = counts.join(" · ");
    return `<details class="history-context" aria-label="历史坐标">
      <summary>
        <span class="fold-chip">历史坐标</span>
        <strong class="fold-title">${escapeHtml(note.period || "待确认")}</strong>
        ${summaryMeta ? `<em class="fold-meta">${escapeHtml(summaryMeta)}</em>` : ""}
      </summary>
      <dl class="history-archive">
        <div class="history-row"><dt>时期</dt><dd class="history-period">${escapeHtml(note.period || "待确认")}</dd></div>
        ${events ? `<div class="history-row"><dt>事件</dt><dd class="history-events">${events}</dd></div>` : ""}
        ${people ? `<div class="history-row"><dt>人物</dt><dd class="history-people">${people}</dd></div>` : ""}
        ${relations ? `<div class="history-row"><dt>关系</dt><dd class="history-relations"><ul class="history-rel-list">${relations}</ul></dd></div>` : ""}
      </dl>
    </details>`;
  }

  function renderStageDirectory(note) {
    if (!note.historyStageId) return "";
    const roleLabels = { mainline: "主线", branch: "支线", transition: "过渡", standalone: "独立" };
    const stageNotes = notes
      .filter((item) => item.categoryId === note.categoryId && item.historyStageId === note.historyStageId)
      .slice()
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
    const topics = [];
    const topicMap = new Map();
    stageNotes.forEach((item) => {
      const key = item.seriesId ? `series:${item.seriesId}` : `single:${item.id}`;
      if (!topicMap.has(key)) {
        const topic = { key, title: item.seriesTitle || item.seriesEntryTitle || item.title, notes: [] };
        topicMap.set(key, topic);
        topics.push(topic);
      }
      topicMap.get(key).notes.push(item);
    });
    const currentKey = note.seriesId ? `series:${note.seriesId}` : `single:${note.id}`;
    const currentTopic = topicMap.get(currentKey);
    if (!currentTopic) return "";

    const topicButtons = topics
      .map((topic) => {
        const first = topic.notes[0];
        const last = topic.notes[topic.notes.length - 1];
        const range = first.order === last.order ? first.order : `${first.order} 至 ${last.order}`;
        const active = topic.key === currentKey;
        const role = first.seriesId ? "" : `<small>${escapeHtml(roleLabels[first.seriesRole] || "独立")}</small>`;
        return `<button class="stage-topic-link${active ? " active" : ""}" type="button" data-article-id="${escapeHtml(first.id)}" ${active ? 'aria-current="location"' : ""}><span>${escapeHtml(topic.title)}</span><em>${escapeHtml(range)}</em>${role}</button>`;
      })
      .join("");

    const taskButtons = currentTopic.notes
      .map((item) => {
        const active = item.id === note.id;
        const role = roleLabels[item.seriesRole] || "独立";
        return `<li><button class="series-task-link${active ? " active" : ""}" type="button" data-article-id="${escapeHtml(item.id)}" ${active ? 'aria-current="page"' : ""}><span class="series-role series-role-${escapeHtml(item.seriesRole || "standalone")}">${escapeHtml(role)}</span><span>${escapeHtml(item.seriesEntryTitle || item.title)}</span><em>${escapeHtml(item.order)}</em></button></li>`;
      })
      .join("");

    const taskIdx = currentTopic.notes.findIndex((item) => item.id === note.id);
    const progressText =
      currentTopic.notes.length > 1 && taskIdx >= 0
        ? `${currentTopic.title} · ${taskIdx + 1}/${currentTopic.notes.length}`
        : currentTopic.title;
    return `<details class="stage-directory"><summary><span class="fold-chip">阶段专题</span><strong class="fold-title">${escapeHtml(progressText)}</strong><em class="fold-meta">${escapeHtml(note.historyStageTitle)}</em></summary><div class="stage-directory-body"><nav class="stage-topic-list" aria-label="本阶段专题">${topicButtons}</nav><section class="current-series-directory" aria-label="当前专题文章"><div><small>当前专题</small><h4>${escapeHtml(currentTopic.title)}</h4></div><ol>${taskButtons}</ol></section></div></details>`;
  }

  function renderArticleNav(note) {
    const categoryNotes = notes.filter((item) => item.categoryLabel === note.categoryLabel);
    const index = categoryNotes.findIndex((item) => item.id === note.id);
    const byOrder = (order) => categoryNotes.find((item) => item.order === String(order).padStart(3, "0"));
    const previous = note.previousNote ? byOrder(note.previousNote) : index > 0 ? categoryNotes[index - 1] : null;
    const next = note.nextNote ? byOrder(note.nextNote) : index >= 0 && index < categoryNotes.length - 1 ? categoryNotes[index + 1] : null;
    if (!previous && !next) return "";
    const previousLabel = note.seriesId ? "专题上一篇" : "上一篇";
    const nextLabel = note.seriesId ? "专题下一篇" : "下一篇";
    return `<nav class="article-nav" aria-label="前后文章">
      ${previous ? `<button type="button" data-article-id="${escapeHtml(previous.id)}"><small>← ${previousLabel}</small><span>${escapeHtml(prettyTitle(previous.seriesEntryTitle || previous.title))}</span></button>` : "<span></span>"}
      ${next ? `<button type="button" data-article-id="${escapeHtml(next.id)}"><small>${nextLabel} →</small><span>${escapeHtml(prettyTitle(next.seriesEntryTitle || next.title))}</span></button>` : "<span></span>"}
    </nav>`;
  }

  function applyExcerptEchoes(noteId) {
    if (!noteId || !els.detail) return;
    els.detail.querySelectorAll("span.excerpt-echo").forEach((sp) => {
      sp.replaceWith(document.createTextNode(sp.textContent || ""));
    });
    els.detail.normalize();
    const excerpts = loadExcerpts().filter((x) => x.noteId === noteId && x.text && x.text.trim().length >= 4);
    if (!excerpts.length) return;
    for (const ex of excerpts) {
      const targetRaw = String(ex.text).trim();
      const probes = targetRaw.length > 44 ? [targetRaw, targetRaw.slice(0, 44)] : [targetRaw];
      let matched = false;
      for (const probe of probes) {
        if (matched) break;
        const walker = document.createTreeWalker(els.detail, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            if (parent.closest("button, code, h1, h3, h4, mark, textarea, .excerpt-echo, .section-actions, .reader-meta, .reader-taxonomy, .related-reads, .article-nav")) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        });
        let tn;
        while ((tn = walker.nextNode())) {
          const idx = tn.nodeValue.indexOf(probe);
          if (idx >= 0) {
            const range = document.createRange();
            range.setStart(tn, idx);
            range.setEnd(tn, idx + probe.length);
            const span = document.createElement("span");
            span.className = "excerpt-echo";
            span.dataset.excerptId = ex.id;
            span.title = "已收进摘录（点击打开摘录本）";
            try {
              range.surroundContents(span);
              span.addEventListener("click", () => openLibraryDrawer("excerpts"));
              matched = true;
              break;
            } catch {}
          }
        }
      }
    }
  }

  function renderDetail() {
    const note = selectedNote();
    if (!note) return;
    const sections = note.sections || [];
    const words = sections.reduce((sum, section) => sum + String(section.content || "").length, 0);
    const readTime = Math.max(1, Math.ceil(words / 420));
    state.currentReadTime = readTime;

    const themeHtml = (note.themes || [])
      .map((item) => `<button class="theme-chip" type="button" data-open-theme="${escapeHtml(item)}">${escapeHtml(item)}</button>`)
      .join("");
    const tagHtml = (note.tags || [])
      .map((item) => `<button class="tag-chip" type="button" data-search-tag="${escapeHtml(item)}">#${escapeHtml(item)}</button>`)
      .join("");
    const taxonomyHtml =
      themeHtml || tagHtml
        ? `<div class="reader-taxonomy">${themeHtml ? `<div><strong>主题</strong><div class="reader-taxonomy-items">${themeHtml}</div></div>` : ""}${tagHtml ? `<div><strong>标签</strong><div class="reader-taxonomy-items">${tagHtml}</div></div>` : ""}</div>`
        : "";

    const historyHtml = note.cardType === "zizhi_tongjian" ? renderHistoryContext(note) : "";
    const stageDirectoryHtml = note.cardType === "zizhi_tongjian" ? renderStageDirectory(note) : "";
    const navHtml = renderArticleNav(note);
    const isFav = state.favorites.has(note.id);
    const hasMp3 = Boolean(noteAudioConfig(note.id));
    const hasAudioAction = hasMp3 || "speechSynthesis" in window;
    const savedMemo = getMemo(note.id);
    const related = getRelatedReads(note);
    const relatedHtml = related.length
      ? `<section class="related-reads" aria-label="跨领域延伸阅读">
          <div class="related-reads-title">跨领域延伸</div>
          <div class="related-reads-grid">
            ${related
              .map(
                (r) => `<button class="related-card" type="button" data-article-id="${escapeHtml(r.note.id)}">
                  <div class="related-card-meta"><span>${escapeHtml(r.note.categoryLabel)}</span><span>${escapeHtml(r.reason)}</span></div>
                  <div class="related-card-title">${escapeHtml(prettyTitle(r.note.title))}</div>
                  <div class="related-card-snippet">${escapeHtml(stripInline(r.note.summary || r.note.question || ""))}</div>
                </button>`
              )
              .join("")}
          </div>
        </section>`
      : "";
    const memoHtml = `<section class="note-memo-box" aria-label="我的心得">
      <div class="note-memo-head"><strong>一句话心得</strong><span class="note-memo-status" id="memoStatus">${savedMemo.trim() ? "已保存在本机" : "仅存当前浏览器"}</span></div>
      <textarea id="noteMemoInput" placeholder="记一句：今天最戳我的一点，或下次可以怎么用...">${escapeHtml(savedMemo)}</textarea>
    </section>`;

    const tocEntries = [];
    const hasLeadSummary =
      sections.length > 0 && /(?:一句话看懂|本节概览|核心结论)/.test(stripInline(String(sections[0].title || "")));
    const leadSectionHtml = hasLeadSummary
      ? (() => {
          const sec0 = sections[0];
          const cleanTitle = stripInline(String(sec0.title || "").replace(/^\d+\.\s*/, ""));
          const id = slug(cleanTitle, 0);
          tocEntries.push({ id, title: cleanTitle, sub: false });
          const copyBtn = `<button class="section-copy-btn" type="button" data-copy-section="0" aria-label="复制本节内容">复制</button>`;
          const rendered = renderMarkdown(sec0.content, note, 0);
          return `<section class="content-section is-lead-summary" data-section-idx="0">
            <div class="section-heading-row">
              <h3 id="${id}" class="toc-anchor">${escapeHtml(cleanTitle)}</h3>
              <div class="section-actions">${copyBtn}</div>
            </div>
            ${rendered.html}
          </section>`;
        })()
      : "";
    const bodySectionsHtml = sections
      .map((section, index) => {
        if (hasLeadSummary && index === 0) return "";
        const cleanTitle = stripInline(String(section.title || "").replace(/^\d+\.\s*/, ""));
        const id = slug(cleanTitle, index);
        const isMetaFold = /(?:观点与来源边界|阅读说明|来源说明)/.test(cleanTitle);
        if (isMetaFold) {
          const rendered = renderMarkdown(section.content, note, index);
          return `<details class="sec-meta-fold" data-section-idx="${index}">
            <summary id="${id}">
              <span class="fold-chip">说明</span>
              <strong class="fold-title">${escapeHtml(cleanTitle)}</strong>
              <em class="fold-meta">展开查看</em>
            </summary>
            <div class="sec-meta-fold-body">${rendered.html}</div>
          </details>`;
        }

        tocEntries.push({ id, title: cleanTitle, sub: false });
        const copyBtn = `<button class="section-copy-btn" type="button" data-copy-section="${index}" aria-label="复制本节内容">复制</button>`;
        const secKind = /(?:容易误读|常见误区|误读|避坑)/.test(cleanTitle)
          ? "caution"
          : /(?:可迁移判断|怎样用在现实|现实启发|行动建议)/.test(cleanTitle)
            ? "action"
            : "";
        const kindAttr = secKind ? ` data-sec-kind="${secKind}"` : "";

        const isQa = /(?:复盘|问答|问题与答案)/.test(cleanTitle);
        const qaItems = isQa ? parseQaItems(section.content) : null;
        if (qaItems) {
          return `<section class="content-section"${kindAttr} data-section-idx="${index}">
            <div class="section-heading-row">
              <h3 id="${id}" class="toc-anchor">${escapeHtml(cleanTitle)}</h3>
              <div class="section-actions">
                ${copyBtn}
                <button class="qa-toggle-all" type="button" data-expanded="false">展开全部</button>
              </div>
            </div>
            ${renderQaList(qaItems)}
          </section>`;
        }

        const rendered = renderMarkdown(section.content, note, index);
        rendered.subHeadings.forEach((sub) => tocEntries.push({ id: sub.id, title: sub.title, sub: true }));
        return `<section class="content-section"${kindAttr} data-section-idx="${index}">
          <div class="section-heading-row">
            <h3 id="${id}" class="toc-anchor">${escapeHtml(cleanTitle)}</h3>
            <div class="section-actions">${copyBtn}</div>
          </div>
          ${rendered.html}
        </section>`;
      })
      .join("");
    const metaStripsHtml =
      stageDirectoryHtml || historyHtml
        ? `<div class="reader-meta-strips">${stageDirectoryHtml}${historyHtml}</div>`
        : "";

    els.detail.innerHTML = `
      <div class="reader-title-row">
        <h1 class="reader-title">${escapeHtml(prettyTitle(note.title))}</h1>
        <div class="reader-head-actions">
          ${hasAudioAction ? `<button class="tts-btn" type="button" aria-pressed="false" aria-label="${hasMp3 ? "收听 AI 播客" : "朗读本篇"}">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${hasMp3 ? '<path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>' : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>'}</svg>
            <span>${hasMp3 ? "收听" : "朗读"}</span>
          </button>` : ""}
          <button class="fav-btn" type="button" data-fav-id="${escapeHtml(note.id)}" aria-pressed="${isFav}" aria-label="收藏本篇">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"></path></svg>
            <span>${isFav ? "已收藏" : "收藏"}</span>
          </button>
        </div>
      </div>
      <div class="reader-meta">
        <span>${escapeHtml(note.date || "知识卡片")}</span>
        <span class="reader-meta-dot" aria-hidden="true">·</span>
        <span>${escapeHtml(displayType(note.type))}</span>
        <span class="reader-meta-dot" aria-hidden="true">·</span>
        <span>约 ${readTime} 分钟</span>
        <span class="reader-meta-dot" aria-hidden="true">·</span>
        <span id="readerTimeLeft">剩约 ${readTime} 分钟</span>
        ${(() => {
          const catNotes = notes.filter((item) => item.categoryLabel === note.categoryLabel);
          const idx = catNotes.findIndex((item) => item.id === note.id);
          return idx >= 0 && catNotes.length
            ? `<span class="reader-meta-dot" aria-hidden="true">·</span><span>${escapeHtml(CATEGORY_SHORT[note.categoryLabel] || note.categoryLabel)} ${idx + 1}/${catNotes.length}</span>`
            : "";
        })()}
        ${(() => {
          const isRead = state.visited.has(note.id);
          return `<button class="reader-meta-pill-btn${isRead ? " is-read" : ""}" id="toggleReadStateBtn" type="button" aria-pressed="${isRead}">${isRead ? "已读 ✓" : "标为已读"}</button>`;
        })()}
        ${(() => {
          if (!hasMp3) return "";
          const savedSec = Number(localStorage.getItem(audioPosKey(note.id))) || 0;
          return savedSec > 2
            ? `<button class="reader-meta-pill-btn is-audio" id="resumeAudioChip" type="button">继续收听 ${formatTime(savedSec)}</button>`
            : "";
        })()}
      </div>
      ${leadSectionHtml}
      ${metaStripsHtml}
      ${taxonomyHtml}
      ${bodySectionsHtml}
      ${memoHtml}
      ${relatedHtml}
      ${navHtml}`;

    els.detail.querySelector(".tts-btn")?.addEventListener("click", () => {
      startAudioOrTts(note);
    });
    syncTtsUi();
    const memoInput = els.detail.querySelector("#noteMemoInput");
    const memoStatus = els.detail.querySelector("#memoStatus");
    memoInput?.addEventListener("input", () => {
      if (memoStatus) memoStatus.textContent = "保存中…";
      clearTimeout(memoSaveTimer);
      memoSaveTimer = window.setTimeout(() => {
        try {
          const val = memoInput.value;
          if (val.trim()) localStorage.setItem(memoKey(note.id), val);
          else localStorage.removeItem(memoKey(note.id));
          const d = new Date();
          if (memoStatus) memoStatus.textContent = val.trim() ? `已保存于 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : "仅存当前浏览器";
        } catch {}
      }, 360);
    });

    els.detail.querySelector(".fav-btn")?.addEventListener("click", (e) => {
      toggleFavorite(e.currentTarget.dataset.favId);
    });
    els.detail.querySelector("#toggleReadStateBtn")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const nowRead = !state.visited.has(note.id);
      if (nowRead) state.visited.add(note.id);
      else state.visited.delete(note.id);
      saveVisited(state.visited);
      btn.classList.toggle("is-read", nowRead);
      btn.setAttribute("aria-pressed", String(nowRead));
      btn.textContent = nowRead ? "已读 ✓" : "标为已读";
      if (els.tree) {
        const prevTop = els.tree.scrollTop;
        renderTree();
        els.tree.scrollTop = prevTop;
      }
    });
    els.detail.querySelector("#resumeAudioChip")?.addEventListener("click", () => {
      openPodcastPlayer(note, apTrackId, true);
    });
    els.detail.querySelectorAll("[data-open-theme]").forEach((button) =>
      button.addEventListener("click", () => openThemeModal(button.dataset.openTheme))
    );
    els.detail.querySelectorAll("[data-search-tag]").forEach((button) =>
      button.addEventListener("click", () => {
        const tag = button.dataset.searchTag || "";
        if (!tag) return;
        state.searchCategory = "ALL";
        els.homeSearch.value = tag;
        openSearch();
      })
    );
    els.detail.querySelectorAll(".person-filter").forEach((button) =>
      button.addEventListener("click", () => {
        state.query = button.dataset.filter || "";
        els.readerSearch.value = state.query;
        renderTree();
      })
    );
    els.detail.querySelectorAll("[data-copy-section]").forEach((button) =>
      button.addEventListener("click", () => {
        const idx = Number(button.dataset.copySection);
        const sec = sections[idx];
        if (!sec) return;
        const plain = `${stripInline(sec.title || "")}\n\n${stripInline(sec.content || "")}`.trim();
        copyTextWithFallback(plain).then(() => {
          button.classList.add("is-copied");
          button.textContent = "已复制";
          window.setTimeout(() => {
            button.classList.remove("is-copied");
            button.textContent = "复制";
          }, 1500);
        });
      })
    );
    els.detail.querySelectorAll("[data-article-id]").forEach((button) =>
      button.addEventListener("click", () => openArticle(button.dataset.articleId))
    );
    els.detail.querySelectorAll(".qa-toggle-all").forEach((button) =>
      button.addEventListener("click", () => {
        const list = button.closest(".content-section")?.querySelectorAll(".qa-item");
        if (!list?.length) return;
        const nextOpen = button.dataset.expanded !== "true";
        list.forEach((item) => {
          item.open = nextOpen;
        });
        button.dataset.expanded = String(nextOpen);
        button.textContent = nextOpen ? "收起全部" : "展开全部";
      })
    );
    els.detail.querySelectorAll("figure img").forEach((img) =>
      img.addEventListener("click", () => openLightbox(img.src, img.alt))
    );

    renderToc(tocEntries);
    updateTopNavActive();
    applyExcerptEchoes(note.id);

    const highlightQuery = state.pendingHighlight.trim();
    state.pendingHighlight = "";
    state.activeHighlight = highlightQuery;
    let firstHit = null;
    if (highlightQuery) {
      const re = new RegExp(escapeRegExp(highlightQuery), "gi");
      const hitNodes = [];
      els.detail.querySelectorAll(".content-section").forEach((sec) => {
        const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            if (parent.closest("button, code, h4, mark, script, style, .section-actions")) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        });
        let tn;
        while ((tn = walker.nextNode())) {
          if (re.test(tn.nodeValue)) hitNodes.push(tn);
          re.lastIndex = 0;
        }
      });
      const hitMarks = [];
      for (const tn of hitNodes) {
        const text = tn.nodeValue;
        re.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let last = 0;
        let m;
        while ((m = re.exec(text)) !== null) {
          if (!m[0]) break;
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          const mk = document.createElement("mark");
          mk.className = hitMarks.length === 0 ? "reader-search-hit is-first" : "reader-search-hit";
          mk.textContent = m[0];
          hitMarks.push(mk);
          frag.appendChild(mk);
          last = m.index + m[0].length;
        }
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        tn.parentNode?.replaceChild(frag, tn);
      }
      if (hitMarks.length > 0) {
        firstHit = hitMarks[0];
        let hitIdx = 0;
        const metaRow = els.detail.querySelector(".reader-meta");
        if (metaRow) {
          const banner = document.createElement("div");
          banner.className = "reader-hit-banner";
          banner.innerHTML = `<span class="hit-label">已定位「${escapeHtml(highlightQuery)}」· <b id="hitCounter">1</b> / ${hitMarks.length}</span>${hitMarks.length > 1 ? '<button class="hit-nav-btn" type="button" data-hit-dir="-1" aria-label="上一处匹配">‹ 上一处</button><button class="hit-nav-btn" type="button" data-hit-dir="1" aria-label="下一处匹配">下一处 ›</button>' : ""}<button class="hit-clear-btn" type="button">清除高亮</button>`;
          const jumpHit = (nextIdx) => {
            hitMarks[hitIdx]?.classList.remove("is-first");
            hitIdx = ((nextIdx % hitMarks.length) + hitMarks.length) % hitMarks.length;
            const cur = hitMarks[hitIdx];
            cur.classList.add("is-first");
            const counter = banner.querySelector("#hitCounter");
            if (counter) counter.textContent = String(hitIdx + 1);
            cur.scrollIntoView({ behavior: "smooth", block: "center" });
          };
          banner.querySelectorAll("[data-hit-dir]").forEach((navBtn) =>
            navBtn.addEventListener("click", () => jumpHit(hitIdx + Number(navBtn.dataset.hitDir)))
          );
          banner.querySelector(".hit-clear-btn")?.addEventListener("click", () => {
            els.detail.querySelectorAll("mark.reader-search-hit").forEach((mk) => {
              mk.replaceWith(document.createTextNode(mk.textContent || ""));
            });
            els.detail.normalize();
            banner.remove();
            state.activeHighlight = "";
          });
          metaRow.insertAdjacentElement("afterend", banner);
        }
      }
    }

    els.detail.classList.remove("is-entering");
    void els.detail.offsetWidth;
    els.detail.classList.add("is-entering");

    requestAnimationFrame(() => {
      if (firstHit) {
        firstHit.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        const savedTop = Number(localStorage.getItem(scrollStorageKey(note.id))) || 0;
        window.scrollTo({ top: savedTop });
      }
      updateTocActive();
      updateReadingProgress();
    });
  }

  /* Navigation */
  function openReader() {
    $("siteHeader")?.classList.remove("is-scrolled");
    document.body.classList.remove("home-view");
    document.body.classList.add("reader-view");
    els.reader.setAttribute("aria-hidden", "false");
    renderTree();
    renderDetail();
  }

  const HOME_ACT_KEY = "qifan-home-act";
  const HOME_SCROLL_KEY = "qifan-home-scroll";

  if ("scrollRestoration" in history) {
    try { history.scrollRestoration = "manual"; } catch {}
  }

  function detectLiveHomeAct() {
    const ids = ["top", "journey", "tools"];
    const y = window.scrollY || 0;
    let closest = 0;
    let minD = Infinity;
    ids.forEach((id, idx) => {
      const el = $(id);
      if (!el) return;
      const d = Math.abs(el.offsetTop - y);
      if (d < minD) {
        minD = d;
        closest = idx;
      }
    });
    return closest;
  }

  function saveHomeReturnPos() {
    const actIdx = detectLiveHomeAct();
    const y = Math.max(0, Math.round(window.scrollY || 0));
    state.lastHomeActIdx = actIdx;
    state.lastHomeScrollY = y;
    try {
      sessionStorage.setItem(HOME_ACT_KEY, String(actIdx));
      sessionStorage.setItem(HOME_SCROLL_KEY, String(y));
    } catch {}
  }

  function loadHomeReturnPos() {
    let actIdx = Number(state.lastHomeActIdx) || 0;
    let y = Number(state.lastHomeScrollY) || 0;
    try {
      const sa = sessionStorage.getItem(HOME_ACT_KEY);
      const sy = sessionStorage.getItem(HOME_SCROLL_KEY);
      if (sa !== null && Number.isFinite(Number(sa))) actIdx = Math.max(0, Math.min(2, Number(sa)));
      if (sy !== null && Number.isFinite(Number(sy))) y = Math.max(0, Number(sy));
    } catch {}
    return { actIdx, y };
  }

  function showHome(opts = {}) {
    const { pushHash = true, restorePosition = false } = opts;
    const wasReader = document.body.classList.contains("reader-view");
    hideSelectionToolbar();
    closeAudioPlayer();
    if (pushHash) syncUrlHash("");

    // Already on homepage: smooth-scroll back to Act 1 top
    if (!wasReader) {
      if (restorePosition) return;
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.QIFAN_CELESTIAL?.refreshHomeChrome();
      return;
    }

    // Returning from reader: ALWAYS snap instantaneously on the SAME frame (never smooth-scroll from reader scrollY)
    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    document.body.classList.remove("reader-view");
    document.body.classList.add("home-view");
    els.reader.classList.remove("article-open");
    closeMobileToc();
    els.reader.setAttribute("aria-hidden", "true");
    els.backToTop?.classList.remove("is-visible");
    renderHome();
    updateTopNavActive();
    updateReadingProgress();

    const pos = restorePosition ? loadHomeReturnPos() : { actIdx: 0, y: 0 };
    const useDesktopActSnap = window.innerWidth > 900 && window.innerHeight >= 700;
    const applyInstantPos = () => {
      if (useDesktopActSnap && window.QIFAN_CELESTIAL?.scrollToAct) {
        window.QIFAN_CELESTIAL.scrollToAct(pos.actIdx, { instant: true });
      } else {
        window.scrollTo({ top: pos.y, behavior: "instant" });
      }
      window.QIFAN_CELESTIAL?.refreshHomeChrome();
    };
    applyInstantPos();
    requestAnimationFrame(() => {
      applyInstantPos();
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
    });
  }

  function openCategory(category) {
    const last = categoryLastNote(category);
    state.query = "";
    els.readerSearch.value = "";
    if (last) openArticle(last.id);
  }

  function openArticle(id, opts = {}) {
    const { pushHash = true, highlightQuery = "", saveOrigin = true } = opts;
    const note = notes.find((item) => item.id === id);
    if (!note) return;
    if (saveOrigin && document.body.classList.contains("home-view")) {
      saveHomeReturnPos();
    }
    hideSelectionToolbar();
    closeAudioPlayer();
    state.selectedId = id;
    state.openCategory = note.categoryLabel;
    state.pendingHighlight = String(highlightQuery || "").trim();
    state.visited.add(id);
    saveVisited(state.visited);
    recordHistory(id);
    recordReadingDay();
    localStorage.setItem("qifan-last-note", id);
    localStorage.setItem(categoryStorageKey(note.categoryLabel), id);
    if (pushHash) syncUrlHash(id);
    openReader();
    els.reader.classList.add("article-open");
    renderTree();
  }

  /* Live Search Modal with category pills, highlight, recent history & theme pills */
  function renderSearchFilters() {
    if (!els.searchFilters) return;
    const options = [{ key: "ALL", label: "全部" }, ...categories.map((c) => ({ key: c.label, label: c.label }))];
    els.searchFilters.innerHTML = options
      .map(
        (opt) =>
          `<button class="search-filter-pill${state.searchCategory === opt.key ? " active" : ""}" type="button" role="tab" data-filter-cat="${escapeHtml(opt.key)}">${escapeHtml(opt.label)}</button>`
      )
      .join("");
    els.searchFilters.querySelectorAll("[data-filter-cat]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.searchCategory = btn.dataset.filterCat;
        renderSearchFilters();
        renderSearchResults(els.homeSearch.value);
        els.homeSearch.focus();
      })
    );
  }

  function snippetFor(note, query) {
    if (!query) return stripInline(note.summary || note.question || "");
    const blob = stripInline(noteSearchBlob(note)).replace(/\s+-\s+/g, " ").replace(/\s+/g, " ");
    const idx = blob.toLowerCase().indexOf(query.toLowerCase());
    if (idx < 0) return stripInline(note.summary || "");
    const start = Math.max(0, idx - 22);
    const end = Math.min(blob.length, idx + query.length + 54);
    return (start > 0 ? "…" : "") + blob.slice(start, end) + (end < blob.length ? "…" : "");
  }

  function renderSearchResults(rawQuery) {
    const q = rawQuery.trim();
    const pool =
      state.searchCategory === "ALL" ? notes : notes.filter((n) => n.categoryLabel === state.searchCategory);

    if (!q && state.searchCategory === "ALL") {
      const recentIds = loadJsonArray(HISTORY_KEY);
      const recentNotes = recentIds.map((id) => notes.find((n) => n.id === id)).filter(Boolean).slice(0, 5);
      const displayList = recentNotes.length ? recentNotes : notes.slice(0, 5);
      state.searchMatches = displayList;
      state.searchIndex = 0;

      const hotThemes = themeIndex.slice(0, 8);
      els.searchCount.textContent = recentNotes.length ? "最近阅读与热门主题" : "快捷浏览与热门主题";
      els.searchResults.innerHTML = `
        <div class="search-empty-section">
          <div class="search-empty-label"><span>热门主题</span><span class="section-actions"><button class="search-lucky-btn" type="button" id="searchScenarioBtn">场景快查</button><button class="search-lucky-btn" type="button" id="searchLuckyBtn">随手读一篇 →</button></span></div>
          <div class="search-theme-pills">
            ${hotThemes.map((t) => `<button class="search-theme-pill" type="button" data-search-theme="${escapeHtml(t.theme)}">${escapeHtml(t.theme)}</button>`).join("")}
          </div>
        </div>
        <div class="search-empty-section">
          <div class="search-empty-label"><span>${recentNotes.length ? "最近阅读" : "从这里开始"}</span></div>
          ${displayList
            .map(
              (note, index) => `
              <button class="search-result-item${index === 0 ? " active" : ""}" type="button" role="option" data-search-id="${escapeHtml(note.id)}">
                <div class="search-result-meta"><span>${escapeHtml(note.categoryLabel)}</span><span>${escapeHtml(note.order || "")}</span></div>
                <div class="search-result-title">${escapeHtml(prettyTitle(note.title))}</div>
                <div class="search-result-snippet">${escapeHtml(snippetFor(note, ""))}</div>
              </button>`
            )
            .join("")}
        </div>`;

      els.searchResults.querySelector("#searchLuckyBtn")?.addEventListener("click", openLuckyArticle);
      els.searchResults.querySelector("#searchScenarioBtn")?.addEventListener("click", () => {
        closeSearch();
        openThemeModal(null, "scenarios");
      });
      els.searchResults.querySelectorAll("[data-search-theme]").forEach((btn) =>
        btn.addEventListener("click", () => {
          closeSearch();
          openThemeModal(btn.dataset.searchTheme);
        })
      );
      wireSearchResultItems();
      return;
    }

    const list = q
      ? pool.filter((note) => noteSearchBlob(note).toLowerCase().includes(q.toLowerCase()))
      : pool.slice(0, 16);
    state.searchMatches = list.slice(0, 16);
    state.searchIndex = 0;

    if (!state.searchMatches.length) {
      els.searchResults.innerHTML = '<div class="empty">没有找到相关内容，换个关键词或切换分类试试</div>';
      els.searchCount.textContent = "0 条结果";
      return;
    }

    els.searchCount.textContent = q
      ? `找到 ${list.length} 篇相关内容${list.length > 16 ? "，显示前 16 篇" : ""}`
      : `${state.searchCategory} · 显示前 ${state.searchMatches.length} 篇`;

    els.searchResults.innerHTML = state.searchMatches
      .map(
        (note, index) => `
        <button class="search-result-item${index === 0 ? " active" : ""}" type="button" role="option" data-search-id="${escapeHtml(note.id)}">
          <div class="search-result-meta"><span>${escapeHtml(note.categoryLabel)}</span><span>${escapeHtml(note.order || "")}</span></div>
          <div class="search-result-title">${highlightText(prettyTitle(note.title), q)}</div>
          <div class="search-result-snippet">${highlightText(snippetFor(note, q), q)}</div>
        </button>`
      )
      .join("");

    wireSearchResultItems();
  }

  function wireSearchResultItems() {
    els.searchResults.querySelectorAll("[data-search-id]").forEach((btn, idx) => {
      btn.addEventListener("mouseenter", () => {
        state.searchIndex = idx;
        syncSearchActive();
      });
      btn.addEventListener("click", () => {
        const q = els.homeSearch.value.trim();
        closeSearch();
        openArticle(btn.dataset.searchId, { highlightQuery: q });
      });
    });
  }

  function syncSearchActive() {
    els.searchResults.querySelectorAll(".search-result-item").forEach((el, idx) => {
      const active = idx === state.searchIndex;
      el.classList.toggle("active", active);
      if (active) el.scrollIntoView({ block: "nearest" });
    });
  }

  function openSearch() {
    closeThemeModal();
    closeLibraryDrawer();
    els.searchModal.classList.add("open");
    els.searchModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("search-open");
    renderSearchFilters();
    renderSearchResults(els.homeSearch.value);
    requestAnimationFrame(() => els.homeSearch.focus());
  }

  function closeSearch() {
    els.searchModal.classList.remove("open");
    els.searchModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("search-open");
  }

  /* Cross-category Theme Index & Scenarios modal */
  function renderThemeModal(activeTheme, mode) {
    const curMode = mode || state.themeMode || "themes";
    state.themeMode = curMode;
    els.themeModal.querySelectorAll("[data-theme-mode]").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.themeMode === curMode));
    });

    if (curMode === "scenarios") {
      if (els.themeSubtitle) {
        els.themeSubtitle.textContent = "遇到真实处境时，直接按场景找到最对症的卡片";
      }
      const activeSc = SCENARIOS.find((s) => s.id === state.activeScenario) || SCENARIOS[0];
      state.activeScenario = activeSc.id;
      els.themeCloud.innerHTML = SCENARIOS.map(
        (s) =>
          `<button class="scenario-btn${s.id === activeSc.id ? " active" : ""}" type="button" data-scenario-id="${escapeHtml(s.id)}">${escapeHtml(s.label)}</button>`
      ).join("");
      els.themeCloud.querySelectorAll("[data-scenario-id]").forEach((btn) =>
        btn.addEventListener("click", () => {
          state.activeScenario = btn.dataset.scenarioId;
          renderThemeModal(null, "scenarios");
        })
      );
      const list = getScenarioNotes(activeSc.id);
      els.themeListHead.innerHTML = `<strong>${escapeHtml(activeSc.label)}</strong><span>${escapeHtml(activeSc.desc)}</span>`;
      els.themeArticles.innerHTML = list.length
        ? list
            .map(
              (note) => `
              <div class="drawer-item">
                <button class="drawer-item-main" type="button" data-theme-note="${escapeHtml(note.id)}">
                  <div class="drawer-item-meta"><span>${escapeHtml(note.categoryLabel)}</span><span>${escapeHtml(note.order || "")}</span>${state.visited.has(note.id) ? "<span>已读</span>" : ""}</div>
                  <div class="drawer-item-title">${escapeHtml(prettyTitle(note.title))}</div>
                  <div class="scenario-snippet">${escapeHtml(stripInline(note.summary || note.question || ""))}</div>
                </button>
              </div>`
            )
            .join("")
        : '<div class="empty">暂未匹配到卡片</div>';
      els.themeArticles.querySelectorAll("[data-theme-note]").forEach((btn) =>
        btn.addEventListener("click", () => {
          closeThemeModal();
          openArticle(btn.dataset.themeNote);
        })
      );
      return;
    }

    const chosen = themeIndex.find((t) => t.theme === activeTheme) || themeIndex[0];
    if (!chosen) return;
    state.activeTheme = chosen.theme;
    if (els.themeSubtitle) {
      els.themeSubtitle.textContent = `全库共 ${themeIndex.length} 个核心主题，跨领域串联全部内容`;
    }
    els.themeCloud.innerHTML = themeIndex
      .map(
        (t) =>
          `<button class="theme-index-pill${t.theme === chosen.theme ? " active" : ""}" type="button" role="option" data-theme-pill="${escapeHtml(t.theme)}"><span>${escapeHtml(t.theme)}</span><small>${t.count}</small></button>`
      )
      .join("");
    els.themeCloud.querySelectorAll("[data-theme-pill]").forEach((btn) =>
      btn.addEventListener("click", () => renderThemeModal(btn.dataset.themePill, "themes"))
    );

    const catCount = new Set(chosen.notes.map((n) => n.categoryLabel)).size;
    els.themeListHead.innerHTML = `<strong>${escapeHtml(chosen.theme)}</strong><span>${chosen.count} 篇 · 跨 ${catCount} 个领域</span>`;
    els.themeArticles.innerHTML = chosen.notes
      .map(
        (note) => `
        <div class="drawer-item">
          <button class="drawer-item-main" type="button" data-theme-note="${escapeHtml(note.id)}">
            <div class="drawer-item-meta"><span>${escapeHtml(note.categoryLabel)}</span><span>${escapeHtml(note.order || "")}</span>${state.visited.has(note.id) ? "<span>已读</span>" : ""}</div>
            <div class="drawer-item-title">${escapeHtml(prettyTitle(note.title))}</div>
          </button>
        </div>`
      )
      .join("");
    els.themeArticles.querySelectorAll("[data-theme-note]").forEach((btn) =>
      btn.addEventListener("click", () => {
        closeThemeModal();
        openArticle(btn.dataset.themeNote);
      })
    );
  }

  function openThemeModal(theme, mode = "themes") {
    closeSearch();
    closeLibraryDrawer();
    renderThemeModal(theme || state.activeTheme, mode);
    els.themeModal.classList.add("open");
    els.themeModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("search-open");
  }

  function closeThemeModal() {
    if (!els.themeModal) return;
    els.themeModal.classList.remove("open");
    els.themeModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("search-open");
  }

  /* Library Drawer (favorites / recent / progress) */
  function renderLibraryTab(tab) {
    state.activeLibTab = tab;
    els.libraryDrawer.querySelectorAll("[data-lib-tab]").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.libTab === tab));
    });

    if (tab === "fav") {
      const favNotes = [...state.favorites].map((id) => notes.find((n) => n.id === id)).filter(Boolean);
      if (!favNotes.length) {
        els.libraryBody.innerHTML = '<div class="empty">还没有收藏的文章。<br>在阅读页点击标题旁的「收藏」，把重要干货留在这里。</div>';
        return;
      }
      els.libraryBody.innerHTML = favNotes
        .map(
          (note) => `
          <div class="drawer-item">
            <button class="drawer-item-main" type="button" data-lib-note="${escapeHtml(note.id)}">
              <div class="drawer-item-meta"><span>${escapeHtml(note.categoryLabel)}</span><span>${escapeHtml(note.order || "")}</span></div>
              <div class="drawer-item-title">${escapeHtml(prettyTitle(note.title))}</div>
            </button>
            <button class="drawer-remove" type="button" data-unfav="${escapeHtml(note.id)}" title="取消收藏" aria-label="取消收藏">×</button>
          </div>`
        )
        .join("");
      els.libraryBody.querySelectorAll("[data-lib-note]").forEach((btn) =>
        btn.addEventListener("click", () => {
          closeLibraryDrawer();
          openArticle(btn.dataset.libNote);
        })
      );
      els.libraryBody.querySelectorAll("[data-unfav]").forEach((btn) =>
        btn.addEventListener("click", () => toggleFavorite(btn.dataset.unfav))
      );
      return;
    }

    if (tab === "excerpts") {
      const excerpts = loadExcerpts();
      if (!excerpts.length) {
        els.libraryBody.innerHTML = '<div class="empty">还没有划词摘录。<br>在阅读页选中任意一段文字，点击悬浮工具栏的「收进摘录」，即可永久保存在这里并同步到首页第三幕。</div>';
        return;
      }
      els.libraryBody.innerHTML = excerpts
        .map(
          (ex) => `
          <div class="drawer-item">
            <button class="drawer-item-main" type="button" data-lib-note="${escapeHtml(ex.noteId)}">
              <div class="drawer-item-meta"><span>${escapeHtml(ex.categoryLabel || "精读")}</span><span>${escapeHtml(ex.order || "")}</span></div>
              <div class="drawer-item-title">${escapeHtml(prettyTitle(ex.title || ""))}</div>
              <p class="excerpt-quote-text">${escapeHtml(ex.text)}</p>
            </button>
            <button class="drawer-remove" type="button" data-del-excerpt="${escapeHtml(ex.id)}" title="删除摘录" aria-label="删除摘录">×</button>
          </div>`
        )
        .join("");
      els.libraryBody.querySelectorAll("[data-lib-note]").forEach((btn) =>
        btn.addEventListener("click", () => {
          closeLibraryDrawer();
          openArticle(btn.dataset.libNote);
        })
      );
      els.libraryBody.querySelectorAll("[data-del-excerpt]").forEach((btn) =>
        btn.addEventListener("click", () => {
          deleteExcerpt(btn.dataset.delExcerpt);
          renderLibraryTab("excerpts");
          renderActDailySlot(2);
          if (document.body.classList.contains("reader-view")) applyExcerptEchoes(state.selectedId);
        })
      );
      return;
    }

    if (tab === "recent") {
      const recentNotes = loadJsonArray(HISTORY_KEY).map((id) => notes.find((n) => n.id === id)).filter(Boolean);
      if (!recentNotes.length) {
        els.libraryBody.innerHTML = '<div class="empty">暂时还没有阅读记录，先随手打开一篇看看。</div><button class="drawer-cta" type="button" id="libLuckyBtn">随手读一篇 →</button>';
        els.libraryBody.querySelector("#libLuckyBtn")?.addEventListener("click", openLuckyArticle);
        return;
      }
      els.libraryBody.innerHTML = recentNotes
        .map(
          (note) => `
          <div class="drawer-item">
            <button class="drawer-item-main" type="button" data-lib-note="${escapeHtml(note.id)}">
              <div class="drawer-item-meta"><span>${escapeHtml(note.categoryLabel)}</span><span>${escapeHtml(note.order || "")}</span></div>
              <div class="drawer-item-title">${escapeHtml(prettyTitle(note.title))}</div>
            </button>
          </div>`
        )
        .join("");
      els.libraryBody.querySelectorAll("[data-lib-note]").forEach((btn) =>
        btn.addEventListener("click", () => {
          closeLibraryDrawer();
          openArticle(btn.dataset.libNote);
        })
      );
      return;
    }

    if (tab === "daily") {
      const note = getDailyNote(state.dailyOffset);
      const quote = extractQuote(note);
      els.libraryBody.innerHTML = `
        <div class="daily-card">
          <div class="daily-card-badge"><span>今日处世签</span><span>·</span><span>${escapeHtml(note.categoryLabel)}</span></div>
          <p class="daily-card-quote">${escapeHtml(quote)}</p>
          <div class="daily-card-source">出处<strong>${escapeHtml(prettyTitle(note.title))}</strong></div>
          <div class="daily-card-actions">
            <button class="daily-shuffle-btn" type="button" id="dailyShuffleBtn">换一张</button>
            <button class="daily-open-btn" type="button" id="dailyOpenBtn">去读全文 →</button>
          </div>
        </div>
        <p class="muted" style="margin:14px 4px 0;font-size:12.5px;line-height:1.6;">每天固定推荐一张，随时点「换一张」随手抽卡。打开网页 20 秒也能有所收获。</p>`;
      els.libraryBody.querySelector("#dailyShuffleBtn")?.addEventListener("click", () => {
        state.dailyOffset += 1;
        renderLibraryTab("daily");
      });
      els.libraryBody.querySelector("#dailyOpenBtn")?.addEventListener("click", () => {
        closeLibraryDrawer();
        openArticle(note.id);
      });
      return;
    }

    // stats tab
    const totalDone = notes.filter((n) => state.visited.has(n.id)).length;
    const streak = calcStreak();
    const memos = listAllMemos();
    const catRows = categories
      .map((c) => {
        const list = notes.filter((n) => n.categoryLabel === c.label);
        const done = list.filter((n) => state.visited.has(n.id)).length;
        const pct = list.length ? Math.round((done / list.length) * 100) : 0;
        return `<div class="stats-cat-row">
          <div class="stats-cat-head"><b>${escapeHtml(c.label)}</b><span>${done} / ${list.length} 篇（${pct}%）</span></div>
          <div class="stats-track"><i style="width:${pct}%"></i></div>
        </div>`;
      })
      .join("");
    const memoListHtml = memos.length
      ? `<div class="memo-preview-list">
          <div class="memo-preview-title">我的心得（${memos.length}）</div>
          ${memos
            .slice(0, 8)
            .map(
              (m) => `<div class="drawer-item">
                <button class="drawer-item-main" type="button" data-lib-note="${escapeHtml(m.note.id)}">
                  <div class="drawer-item-meta"><span>${escapeHtml(m.note.categoryLabel)}</span><span>${escapeHtml(m.note.order || "")}</span></div>
                  <div class="drawer-item-title">${escapeHtml(prettyTitle(m.note.title))}</div>
                  <div class="memo-preview-text">${escapeHtml(m.text)}</div>
                </button>
              </div>`
            )
            .join("")}
        </div>`
      : "";
    els.libraryBody.innerHTML = `
      <div class="stats-summary-grid">
        <div class="stats-box"><strong>${totalDone}</strong><span>已读篇数</span></div>
        <div class="stats-box"><strong>${state.favorites.size}</strong><span>我的收藏</span></div>
        <div class="stats-box"><strong>${streak}</strong><span>连续阅读天</span></div>
      </div>
      ${catRows}
      <button class="drawer-cta" type="button" id="libLuckyBtn">随手读一篇未读内容 →</button>
      <div class="backup-row">
        <button class="backup-btn" type="button" id="backupExportBtn">导出记录</button>
        <button class="backup-btn" type="button" id="backupImportBtn">导入记录</button>
        <input id="backupFileInput" type="file" accept="application/json,.json" hidden>
      </div>
      <div class="backup-status" id="backupStatus" hidden></div>
      <div class="shortcut-hint">电脑快捷键：← / → 切篇 · Space 播停 · F 专注 · S 收藏 · Ctrl K 搜索</div>
      ${memoListHtml}`;
    els.libraryBody.querySelector("#libLuckyBtn")?.addEventListener("click", openLuckyArticle);
    const backupStatus = els.libraryBody.querySelector("#backupStatus");
    const showBackup = (msg) => {
      if (!backupStatus) return;
      backupStatus.textContent = msg;
      backupStatus.hidden = false;
    };
    els.libraryBody.querySelector("#backupExportBtn")?.addEventListener("click", () => {
      const count = exportUserBackup();
      showBackup(`已导出 ${count} 项本机记录`);
    });
    const fileInput = els.libraryBody.querySelector("#backupFileInput");
    els.libraryBody.querySelector("#backupImportBtn")?.addEventListener("click", () => fileInput?.click());
    fileInput?.addEventListener("change", () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      importUserBackup(file, (_ok, msg) => {
        showBackup(msg);
        window.setTimeout(() => renderLibraryTab("stats"), 900);
      });
    });
    els.libraryBody.querySelectorAll("[data-lib-note]").forEach((btn) =>
      btn.addEventListener("click", () => {
        closeLibraryDrawer();
        openArticle(btn.dataset.libNote);
      })
    );
  }

  function openLibraryDrawer(tab) {
    closeSearch();
    closeThemeModal();
    renderLibraryTab(tab || state.activeLibTab);
    els.libraryDrawer.classList.add("open");
    els.libraryDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("search-open");
  }

  function closeLibraryDrawer() {
    if (!els.libraryDrawer) return;
    els.libraryDrawer.classList.remove("open");
    els.libraryDrawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("search-open");
  }

  /* Lightbox */
  function openLightbox(src, caption) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = caption || "";
    els.lightboxCaption.textContent = caption || "";
    els.lightbox.classList.add("open");
    els.lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    els.lightbox.classList.remove("open");
    els.lightbox.setAttribute("aria-hidden", "true");
  }

  /* Wire events */
  $("brandHome").addEventListener("click", () => {
    const inReader = document.body.classList.contains("reader-view");
    showHome({ restorePosition: inReader });
  });
  $("backHome").addEventListener("click", () => showHome({ restorePosition: true }));
  $("continueReading").addEventListener("click", () => openArticle(state.selectedId));
  $("navSearch").addEventListener("click", openSearch);
  $("navThemes")?.addEventListener("click", () => openThemeModal());
  $("navLibrary")?.addEventListener("click", () => openLibraryDrawer());
  $("heroSearchTrigger").addEventListener("click", openSearch);
  $("actLinkExcerpts")?.addEventListener("click", () => openLibraryDrawer("excerpts"));
  $("actLinkContinue")?.addEventListener("click", () => openArticle(state.selectedId));
  $("actLinkLucky")?.addEventListener("click", openLuckyArticle);
  $("actOpenThemes")?.addEventListener("click", () => openThemeModal(null, "themes"));
  $("actOpenScenarios")?.addEventListener("click", () => openThemeModal(null, "scenarios"));
  $("actOpenStats")?.addEventListener("click", () => openLibraryDrawer("stats"));
  $("actOpenFav")?.addEventListener("click", () => openLibraryDrawer("fav"));
  $("actOpenLucky")?.addEventListener("click", openLuckyArticle);
  els.searchClose.addEventListener("click", closeSearch);
  els.searchBackdrop.addEventListener("click", closeSearch);
  els.themeClose?.addEventListener("click", closeThemeModal);
  els.themeBackdrop?.addEventListener("click", closeThemeModal);
  els.themeModal?.querySelectorAll("[data-theme-mode]").forEach((btn) =>
    btn.addEventListener("click", () => renderThemeModal(state.activeTheme, btn.dataset.themeMode))
  );
  window.addEventListener("beforeunload", stopTts);
  els.libraryClose?.addEventListener("click", closeLibraryDrawer);
  els.libraryBackdrop?.addEventListener("click", closeLibraryDrawer);
  els.libraryDrawer?.querySelectorAll("[data-lib-tab]").forEach((btn) =>
    btn.addEventListener("click", () => renderLibraryTab(btn.dataset.libTab))
  );
  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightboxBtn.addEventListener("click", closeLightbox);

  els.focusToggle.addEventListener("click", () => {
    applyFocusMode(!document.body.classList.contains("focus-mode"));
  });
  els.focusExit.addEventListener("click", () => applyFocusMode(false));
  els.backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.querySelectorAll("[data-font-size]").forEach((btn) => {
    if (btn.tagName === "BUTTON") {
      btn.addEventListener("click", () => applyFontSize(btn.dataset.fontSize));
    }
  });
  document.querySelectorAll("[data-font-family]").forEach((btn) => {
    if (btn.tagName === "BUTTON") {
      btn.addEventListener("click", () => applyFontFamily(btn.dataset.fontFamily));
    }
  });
  document.querySelectorAll("[data-paper-tone]").forEach((btn) => {
    if (btn.tagName === "BUTTON") {
      btn.addEventListener("click", () => applyPaperTone(btn.dataset.paperTone));
    }
  });
  $("mobileFontToggle")?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-font-size") || "md";
    const next = FONT_SIZES[(FONT_SIZES.indexOf(cur) + 1) % FONT_SIZES.length];
    applyFontSize(next);
  });
  $("mobileToneToggle")?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-paper-tone") || "white";
    const next = PAPER_TONES[(PAPER_TONES.indexOf(cur) + 1) % PAPER_TONES.length];
    applyPaperTone(next);
  });

  els.homeSearch.addEventListener("input", () => renderSearchResults(els.homeSearch.value));
  els.homeSearch.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && state.searchMatches.length) {
      event.preventDefault();
      state.searchIndex = (state.searchIndex + 1) % state.searchMatches.length;
      syncSearchActive();
    } else if (event.key === "ArrowUp" && state.searchMatches.length) {
      event.preventDefault();
      state.searchIndex = (state.searchIndex - 1 + state.searchMatches.length) % state.searchMatches.length;
      syncSearchActive();
    } else if (event.key === "Enter" && state.searchMatches[state.searchIndex]) {
      const target = state.searchMatches[state.searchIndex];
      const q = els.homeSearch.value.trim();
      closeSearch();
      openArticle(target.id, { highlightQuery: q });
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch();
      return;
    }
    if (event.key === "Escape") {
      if (els.lightbox.classList.contains("open")) closeLightbox();
      else if (els.searchModal.classList.contains("open")) closeSearch();
      else if (els.themeModal?.classList.contains("open")) closeThemeModal();
      else if (els.libraryDrawer?.classList.contains("open")) closeLibraryDrawer();
      else if (els.reader.classList.contains("chapter-drawer-open")) closeChapterDrawer();
      else if (els.tocPanel.classList.contains("open")) closeMobileToc();
      else if (document.body.classList.contains("focus-mode")) applyFocusMode(false);
      return;
    }
    // Single-key desktop reading shortcuts (disabled when typing or inside modals)
    const tag = (event.target?.tagName || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea" || tag === "select" || event.target?.isContentEditable;
    const modalOpen =
      els.searchModal.classList.contains("open") ||
      els.themeModal?.classList.contains("open") ||
      els.libraryDrawer?.classList.contains("open") ||
      els.lightbox.classList.contains("open");
    if (typing || modalOpen || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!document.body.classList.contains("reader-view")) return;

    const k = event.key.toLowerCase();
    if (event.key === "ArrowLeft") {
      const prev = getAdjacentNote(selectedNote(), -1);
      if (prev) openArticle(prev.id);
    } else if (event.key === "ArrowRight") {
      const next = getAdjacentNote(selectedNote(), 1);
      if (next) openArticle(next.id);
    } else if (k === "f") {
      applyFocusMode(!document.body.classList.contains("focus-mode"));
    } else if (k === "s") {
      toggleFavorite(state.selectedId);
    } else if (event.code === "Space" && (apMode === "audio" || noteAudioConfig(state.selectedId))) {
      event.preventDefault();
      startAudioOrTts(selectedNote());
    }
  });

  document.querySelectorAll("[data-tree-filter]").forEach((btn) =>
    btn.addEventListener("click", () => {
      treeFilterMode = btn.dataset.treeFilter || "all";
      renderTree();
    })
  );

  function syncRouteFromUrl() {
    const hashId = parseHashNoteId();
    if (hashId) openArticle(hashId, { pushHash: false, saveOrigin: false });
    else showHome({ pushHash: false, restorePosition: true });
  }

  window.addEventListener("popstate", syncRouteFromUrl);
  window.addEventListener("hashchange", syncRouteFromUrl);

  els.readerSearch.addEventListener("input", (event) => {
    state.query = event.target.value;
    renderTree();
  });

  $("mobileBack").addEventListener("click", () => {
    closeMobileToc();
    closeChapterDrawer();
    if (window.matchMedia("(max-width: 640px)").matches) {
      els.reader.classList.remove("article-open");
    } else {
      showHome();
    }
  });

  $("foldChaptersBtn")?.addEventListener("click", () => {
    if (els.reader.classList.contains("chapter-drawer-open")) closeChapterDrawer();
    else openChapterDrawer();
  });
  $("chapterBackdrop")?.addEventListener("click", closeChapterDrawer);
  $("tocBackdrop")?.addEventListener("click", closeMobileToc);
  $("foldSplitToggle")?.addEventListener("click", () => {
    applyFoldSplit(!document.body.classList.contains("fold-split"));
  });

  els.mobileToc.addEventListener("click", () => {
    closeChapterDrawer();
    const open = els.tocPanel.classList.toggle("open");
    els.reader.classList.toggle("toc-drawer-open", open);
    els.mobileToc.setAttribute("aria-expanded", String(open));
  });

  // Single-screen thumb bottom bar actions
  $("mbChapters")?.addEventListener("click", () => {
    if (els.reader.classList.contains("chapter-drawer-open")) closeChapterDrawer();
    else openChapterDrawer();
  });
  $("mbPrev")?.addEventListener("click", () => {
    const prev = getAdjacentNote(selectedNote(), -1);
    if (prev) openArticle(prev.id);
  });
  $("mbNext")?.addEventListener("click", () => {
    const next = getAdjacentNote(selectedNote(), 1);
    if (next) openArticle(next.id);
  });
  $("mbTts")?.addEventListener("click", () => {
    startAudioOrTts(selectedNote());
  });
  $("mbToc")?.addEventListener("click", () => {
    closeChapterDrawer();
    const open = els.tocPanel.classList.toggle("open");
    els.reader.classList.toggle("toc-drawer-open", open);
    els.mobileToc.setAttribute("aria-expanded", String(open));
  });

  // Close slide-over chapter drawer immediately after selecting a chapter
  els.tree.addEventListener("click", (event) => {
    if (event.target.closest(".tree-note")) {
      closeChapterDrawer();
    }
  });

  let lastViewportWidth = window.innerWidth;
  let foldResizeTimer = null;

  window.addEventListener(
    "scroll",
    () => {
      if (document.body.classList.contains("reader-view")) {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        localStorage.setItem(scrollStorageKey(state.selectedId), String(Math.round(window.scrollY)));
        if (maxScroll > 0) {
          localStorage.setItem(ratioStorageKey(state.selectedId), String((window.scrollY / maxScroll).toFixed(5)));
        }
        updateTocActive();
        updateReadingProgress();
        els.backToTop?.classList.toggle("is-visible", window.scrollY > 420);
      } else {
        els.backToTop?.classList.remove("is-visible");
      }
    },
    { passive: true }
  );

  // Seamless fold / unfold reading position continuity (Mate X6 outer <-> inner)
  function restoreRatioOnFoldChange() {
    if (!document.body.classList.contains("reader-view")) return;
    const savedRatio = Number(localStorage.getItem(ratioStorageKey(state.selectedId)));
    if (!Number.isFinite(savedRatio) || savedRatio <= 0) return;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (maxScroll > 0) {
      window.scrollTo({ top: Math.round(savedRatio * maxScroll) });
      updateTocActive();
      updateReadingProgress();
    }
  }

  window.addEventListener("resize", () => {
    const w = window.innerWidth;
    if (Math.abs(w - lastViewportWidth) < 40) return;
    lastViewportWidth = w;
    clearTimeout(foldResizeTimer);
    foldResizeTimer = window.setTimeout(restoreRatioOnFoldChange, 140);
  });

  /* Selection floating toolbar (copy / save excerpt) */
  const selToolbar = $("selectionToolbar");
  const selCopyBtn = $("selCopyBtn");
  const selSaveBtn = $("selSaveBtn");
  let lastSelectedText = "";

  function hideSelectionToolbar() {
    if (!selToolbar) return;
    selToolbar.hidden = true;
    lastSelectedText = "";
    if (selSaveBtn) selSaveBtn.textContent = "收进摘录";
  }

  function updateSelectionToolbar() {
    if (!selToolbar || !document.body.classList.contains("reader-view")) {
      hideSelectionToolbar();
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) {
      hideSelectionToolbar();
      return;
    }
    const text = sel.toString().replace(/\s+/g, " ").trim();
    if (text.length < 4 || text.length > 500) {
      hideSelectionToolbar();
      return;
    }
    const range = sel.getRangeAt(0);
    const common = range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    if (!common || !els.detail.contains(common) || common.closest("textarea, input, button")) {
      hideSelectionToolbar();
      return;
    }
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      hideSelectionToolbar();
      return;
    }
    lastSelectedText = text;
    if (selSaveBtn) selSaveBtn.textContent = "收进摘录";
    const clampedLeft = Math.min(Math.max(rect.left + rect.width / 2, 92), window.innerWidth - 92);
    const topPos = Math.max(rect.top - 10, 68);
    selToolbar.style.left = `${Math.round(clampedLeft)}px`;
    selToolbar.style.top = `${Math.round(topPos)}px`;
    selToolbar.hidden = false;
  }

  els.detail.addEventListener("mouseup", () => window.setTimeout(updateSelectionToolbar, 10));
  els.detail.addEventListener("touchend", () => window.setTimeout(updateSelectionToolbar, 60));
  document.addEventListener("selectionchange", () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) hideSelectionToolbar();
  });
  selToolbar?.addEventListener("mousedown", (e) => e.preventDefault());
  selCopyBtn?.addEventListener("click", () => {
    if (!lastSelectedText) return;
    copyTextWithFallback(lastSelectedText).then(() => {
      selCopyBtn.textContent = "已复制";
      window.setTimeout(() => {
        selCopyBtn.textContent = "复制";
        hideSelectionToolbar();
      }, 800);
    });
  });
  selSaveBtn?.addEventListener("click", () => {
    if (!lastSelectedText) return;
    const saved = saveExcerpt(state.selectedId, lastSelectedText);
    selSaveBtn.textContent = saved ? "已收进摘录" : "已存在";
    if (saved) applyExcerptEchoes(state.selectedId);
    window.setTimeout(() => {
      hideSelectionToolbar();
      window.getSelection()?.removeAllRanges();
    }, 850);
  });

  $("actRefreshAllDaily")?.addEventListener("click", () => {
    state.dailyOffsets = state.dailyOffsets.map((n) => n + 1);
    renderActTripleDaily();
  });
  window.addEventListener("scroll", hideSelectionToolbar, { passive: true });

  /* Init */
  applyFontSize(localStorage.getItem(FONT_KEY) || "md");
  applyFontFamily(localStorage.getItem(FONT_FAMILY_KEY) || "sans");
  applyPaperTone(localStorage.getItem(PAPER_KEY) || "white");
  applyFocusMode(localStorage.getItem(FOCUS_KEY) === "true");
  applyFoldSplit(localStorage.getItem(SPLIT_KEY) === "true");
  renderHome();
  const initialHashId = parseHashNoteId();
  if (initialHashId) {
    openArticle(initialHashId, { pushHash: false, saveOrigin: false });
  }
})();
