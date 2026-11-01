// Shared namespace, content registry, progress store and small helpers.
window.SGDT = (function () {
  const theories = {};      // id -> theory meta + chapters
  const order = [];

  function addTheory(meta) {
    theories[meta.id] = Object.assign({ chapters: [] }, meta);
    order.push(meta.id);
  }

  // Chapters register themselves; ids for checkpoints, cards and questions are derived here.
  function addChapter(theoryId, ch) {
    const th = theories[theoryId];
    ch.theory = theoryId;
    ch.scenes = ch.scenes || [];
    ch.checkpoints = (ch.checkpoints || []).map((c, i) => Object.assign({ id: `${theoryId}-c${ch.n}-k${i}` }, c));
    ch.cards = (ch.cards || []).map((c, i) => Object.assign({ id: `${theoryId}-c${ch.n}-f${i}`, chapter: ch.n }, c));
    ch.questions = (ch.questions || []).map((q, i) => Object.assign({ id: `${theoryId}-c${ch.n}-q${i}`, chapter: ch.n }, q));
    th.chapters.push(ch);
    th.chapters.sort((a, b) => a.n - b.n);
  }

  function chapter(th, n) { return th.chapters.find(c => c.n === n); }

  // Scene length: explicit `dur`, else enough time to read/hear the narration at ~150 words/min.
  function sceneDur(s) {
    if (s.dur) return s.dur;
    const words = (s.say || s.text || "").split(/\s+/).filter(Boolean).length;
    return Math.max(4, Math.round((words / 2.5 + 1.5) * 10) / 10);
  }
  // Start/end times of each scene and the chapter's checkpoints (checkpoint fires at the end of its `after` scene).
  function timeline(ch) {
    let t = 0;
    const scenes = ch.scenes.map(s => { const d = sceneDur(s); const r = { scene: s, start: t, end: t + d }; t += d; return r; });
    const checkpoints = ch.checkpoints.map(c => {
      const sc = scenes.find(x => x.scene.id === c.after);
      return Object.assign({ time: sc ? sc.end : t }, c);
    });
    return { scenes, checkpoints, total: t };
  }

  // Each chapter's questions are dealt round-robin across the tests (offset by chapter so
  // test 1 doesn't always get each chapter's first question), giving every test even coverage.
  function testQuestions(th, testNo) {
    const out = [];
    th.chapters.forEach(ch => {
      ch.questions.forEach((q, i) => {
        if ((i + ch.n) % th.test.tests === testNo - 1) out.push(q);
      });
    });
    return shuffle(out, rng(`${th.id}-test-${testNo}`));
  }

  function allQuestions(th) { return th.chapters.flatMap(c => c.questions); }

  // ---------- progress store (localStorage, per theory) ----------
  const KEY = id => `sgdt:v1:${id}`;
  function emptyProgress() {
    return { checkpoints: {}, watched: {}, cards: {}, attempts: [], inProgress: {}, settings: { audio: false, rate: 1, timer: true } };
  }
  function load(id) {
    try {
      const raw = localStorage.getItem(KEY(id));
      return raw ? Object.assign(emptyProgress(), JSON.parse(raw)) : emptyProgress();
    } catch (e) { return emptyProgress(); }
  }
  function save(id, p) {
    try { localStorage.setItem(KEY(id), JSON.stringify(p)); } catch (e) { /* storage unavailable: progress lasts this visit only */ }
  }
  function update(id, fn) { const p = load(id); fn(p); save(id, p); return p; }
  function reset(id) { try { localStorage.removeItem(KEY(id)); } catch (e) {} }

  // ---------- helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  }
  // Deterministic PRNG from a string seed (mulberry32 over a string hash).
  function rng(seed) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const params = new URLSearchParams(location.search);
  const debug = params.get("debug") === "1";

  return { theories, order, addTheory, addChapter, chapter, sceneDur, timeline, testQuestions, allQuestions,
    load, save, update, reset, esc, fmt, rng, shuffle, debug };
})();
