// Practice tests: list, runner (optional timer, flags, resume), review, and scoring/confidence.
(function () {
  const { esc, fmt } = SGDT;
  let timerId = 0;
  function stop() { clearInterval(timerId); timerId = 0; }

  const qById = th => { const m = {}; SGDT.allQuestions(th).forEach(q => { m[q.id] = q; }); return m; };
  const imgHtml = q => (q.img ? `<div class="w-28 h-28 sm:w-36 sm:h-36 mx-auto mb-3">${SGDT.S.cardSign(q.img)}</div>` : "");

  // ---------- stats: pass confidence + weak chapters ----------
  function binomAtLeast(n, k, p) {
    if (p <= 0) return 0; if (p >= 1) return 1;
    let total = 0, logC = 0;
    for (let i = 0; i <= n; i++) {
      if (i > 0) logC += Math.log(n - i + 1) - Math.log(i);
      if (i >= k) total += Math.exp(logC + i * Math.log(p) + (n - i) * Math.log(1 - p));
    }
    return Math.min(1, total);
  }

  function stats(th, prog) {
    const attempts = prog.attempts.slice().sort((a, b) => b.date - a.date);  // newest first
    const out = { attempts: attempts.length, testsTaken: new Set(attempts.map(a => a.test)).size };
    if (!attempts.length) return out;
    // Recent attempts count more: weight 1, 0.6, 0.36, ...
    let w = 1, num = 0, den = 0;
    attempts.forEach(a => { num += w * a.score; den += w * a.total; w *= 0.6; });
    out.p = num / den;
    out.confidence = binomAtLeast(th.test.questions, th.test.pass, out.p);
    out.lowData = attempts.length < 2;
    out.band = out.confidence >= 0.8 ? "Very likely to pass" : out.confidence >= 0.5 ? "Likely to pass" : out.confidence >= 0.2 ? "Getting there" : "Not ready yet";
    out.bestAttempt = attempts.reduce((b, a) => (a.score / a.total > b.score / b.total ? a : b));
    out.best = out.bestAttempt.score;
    out.latest = attempts[0];
    // Chapter accuracy from the latest attempt of each test
    const latestPerTest = {};
    attempts.forEach(a => { if (!latestPerTest[a.test]) latestPerTest[a.test] = a; });
    const qs = qById(th), per = {};
    Object.values(latestPerTest).forEach(a => Object.keys(a.answers).forEach(id => {
      const q = qs[id]; if (!q) return;
      const c = per[q.chapter] || (per[q.chapter] = { right: 0, total: 0 });
      c.total++; if (a.answers[id] === q.a) c.right++;
    }));
    Object.entries(latestPerTest).forEach(([, a]) => (a.order || []).forEach(id => {
      if (a.answers[id] === undefined && qs[id]) { const c = per[qs[id].chapter] || (per[qs[id].chapter] = { right: 0, total: 0 }); c.total++; }
    }));
    out.chapters = per;
    out.weak = Object.entries(per).map(([n, c]) => ({ n: +n, acc: c.right / c.total, ...c }))
      .filter(c => c.total >= 2 && c.acc < 0.9).sort((a, b) => a.acc - b.acc);
    return out;
  }

  // ---------- test list ----------
  function renderList(view, th) {
    stop();
    const prog = SGDT.load(th.id);
    const t = th.test;
    const ready = n => SGDT.testQuestions(th, n).length;
    view.innerHTML = `
      <h1 class="text-xl font-bold mb-1">Practice tests</h1>
      <p class="text-slate-600 mb-4">Each test follows the real format: ${t.questions} multiple-choice questions, pass mark ${t.pass}/${t.questions}${t.minutes ? `, ${t.minutes} minutes` : ""}. The four tests use different questions.</p>
      <label class="inline-flex items-center gap-3 bg-white rounded-lg border px-4 py-3 mb-5 cursor-pointer">
        <input id="timer" type="checkbox" class="w-5 h-5 accent-amber-500" ${prog.settings.timer ? "checked" : ""}>
        <span><span class="font-semibold">Timed (${t.minutes} min)</span><span class="block text-sm text-slate-500">Like the real test: it submits automatically when time runs out.</span></span>
      </label>
      <div class="grid sm:grid-cols-2 gap-4">${[...Array(t.tests)].map((_, i) => {
        const n = i + 1, att = prog.attempts.filter(a => a.test === n);
        const best = att.length ? Math.max(...att.map(a => a.score)) : null;
        const inprog = prog.inProgress[n];
        const count = ready(n);
        return `<div class="bg-white rounded-xl border p-4 flex flex-col">
          <div class="flex items-baseline justify-between"><h2 class="font-bold text-lg">Test ${n}</h2>
            ${best !== null ? `<span class="text-sm font-semibold ${best >= t.pass ? "text-emerald-600" : "text-rose-600"}">Best ${best}/${t.questions}</span>` : `<span class="text-sm text-slate-400">Not taken</span>`}</div>
          <p class="text-sm text-slate-500 mt-1">${att.length} attempt${att.length === 1 ? "" : "s"}${count < t.questions ? ` · ${count} questions available so far` : ""}</p>
          <div class="mt-auto pt-4 flex flex-wrap gap-2">
            <a href="#/${th.id}/test/${n}" class="bg-amber-400 hover:bg-amber-300 text-slate-900 font-semibold rounded-md px-4 py-2 ${count ? "" : "pointer-events-none opacity-40"}">${inprog ? "Resume" : att.length ? "Retake" : "Start"}</a>
            ${att.length ? `<a href="#/${th.id}/test/${n}/review/${prog.attempts.lastIndexOf(att[att.length - 1])}" class="rounded-md px-4 py-2 border hover:bg-slate-50">Review last</a>` : ""}
          </div></div>`;
      }).join("")}</div>`;
    view.querySelector("#timer").onchange = e => SGDT.update(th.id, p => { p.settings.timer = e.target.checked; });
  }

  // ---------- runner ----------
  function renderRunner(view, th, n) {
    stop();
    const t = th.test, qs = qById(th);
    let prog = SGDT.load(th.id);
    let st = prog.inProgress[n];
    if (!st || !st.order || st.order.some(id => !qs[id])) {
      const attemptNo = prog.attempts.filter(a => a.test === n).length;
      const rand = SGDT.rng(`${th.id}-${n}-${attemptNo}-${Date.now()}`);
      const order = SGDT.testQuestions(th, n).map(q => q.id);
      if (!order.length) { location.hash = `#/${th.id}/tests`; return; }
      st = { order, opts: {}, answers: {}, flags: {}, cur: 0, elapsed: 0, timed: !!prog.settings.timer };
      order.forEach(id => { st.opts[id] = SGDT.shuffle(qs[id].o.map((_, i) => i), rand); });
    }
    const save = () => { prog = SGDT.update(th.id, p => { p.inProgress[n] = st; }); };
    save();
    const limit = t.minutes * 60;

    view.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h1 class="text-lg font-bold">Test ${n}</h1>
        <div class="flex items-center gap-2">
          <span id="timer" class="font-mono text-sm px-3 py-1.5 rounded-md bg-white border"></span>
          <button id="submit" class="bg-slate-900 text-white rounded-md px-4 py-1.5 text-sm font-semibold">Submit</button>
        </div>
      </div>
      <div id="confirm" class="bg-amber-50 border border-amber-300 rounded-xl p-4 mb-4" hidden></div>
      <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section class="bg-white rounded-xl border p-4 sm:p-6">
          <div class="flex justify-between text-sm text-slate-500 mb-3"><span id="qnum"></span>
            <button id="flag" class="hover:text-amber-600"></button></div>
          <div id="qimg"></div>
          <h2 id="qtext" class="font-semibold text-lg mb-4"></h2>
          <div id="opts" class="grid gap-2"></div>
          <div class="flex justify-between mt-6">
            <button id="prev" class="rounded-md px-4 py-2 border hover:bg-slate-50 disabled:opacity-30">◀ Previous</button>
            <button id="next" class="rounded-md px-4 py-2 bg-amber-400 hover:bg-amber-300 font-semibold disabled:opacity-30">Next ▶</button>
          </div>
        </section>
        <aside>
          <div class="text-sm text-slate-600 mb-2"><span id="answered"></span></div>
          <div id="grid" class="grid grid-cols-10 lg:grid-cols-7 gap-1"></div>
          <p class="text-xs text-slate-500 mt-2">⚑ = flagged for review</p>
        </aside>
      </div>`;
    const $ = id => view.querySelector("#" + id);

    function show() {
      const id = st.order[st.cur], q = qs[id];
      $("qnum").textContent = `Question ${st.cur + 1} of ${st.order.length}`;
      $("qimg").innerHTML = imgHtml(q);
      $("qtext").textContent = q.q;
      $("flag").textContent = st.flags[id] ? "⚑ Flagged" : "⚐ Flag for review";
      $("flag").className = st.flags[id] ? "text-amber-600 font-semibold" : "hover:text-amber-600";
      $("opts").innerHTML = st.opts[id].map((oi, k) => {
        const on = st.answers[id] === oi;
        return `<button data-oi="${oi}" class="text-left border-2 rounded-lg px-3 py-2.5 flex gap-3 ${on ? "border-amber-500 bg-amber-50" : "border-slate-200 hover:border-slate-400"}">
          <span class="shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold ${on ? "bg-amber-500 border-amber-500 text-white" : "border-slate-300"}">${"ABCD"[k]}</span><span>${esc(q.o[oi])}</span></button>`;
      }).join("");
      $("opts").querySelectorAll("button").forEach(b => b.onclick = () => { st.answers[id] = +b.dataset.oi; save(); show(); });
      $("prev").disabled = st.cur === 0;
      $("next").disabled = st.cur === st.order.length - 1;
      const done = Object.keys(st.answers).length;
      $("answered").textContent = `${done}/${st.order.length} answered`;
      $("grid").innerHTML = st.order.map((qid, i) => `<button data-i="${i}" class="h-8 rounded text-xs font-semibold border
        ${i === st.cur ? "ring-2 ring-slate-900" : ""} ${st.answers[qid] !== undefined ? "bg-slate-700 text-white border-slate-700" : "bg-white"} ${st.flags[qid] ? "!bg-amber-400 !text-slate-900" : ""}">${st.flags[qid] ? "⚑" : i + 1}</button>`).join("");
      $("grid").querySelectorAll("button").forEach(b => b.onclick = () => { st.cur = +b.dataset.i; save(); show(); });
    }
    $("prev").onclick = () => { st.cur--; save(); show(); };
    $("next").onclick = () => { st.cur++; save(); show(); };
    $("flag").onclick = () => { const id = st.order[st.cur]; st.flags[id] = !st.flags[id]; save(); show(); };

    function tick() {
      if (st.timed) {
        const left = limit - st.elapsed;
        $("timer").textContent = `⏱ ${fmt(left)}`;
        $("timer").className = `font-mono text-sm px-3 py-1.5 rounded-md border ${left <= 300 ? "bg-rose-50 border-rose-300 text-rose-700" : "bg-white"}`;
        if (left <= 0) { finish(true); return; }
      } else $("timer").textContent = `Untimed · ${fmt(st.elapsed)}`;
    }
    timerId = setInterval(() => { if (!document.hidden) { st.elapsed++; if (st.elapsed % 5 === 0) save(); tick(); } }, 1000);
    tick();

    $("submit").onclick = () => {
      const left = st.order.filter(id => st.answers[id] === undefined).length;
      const flagged = st.order.filter(id => st.flags[id]).length;
      const c = $("confirm"); c.hidden = false;
      c.innerHTML = `<p class="font-semibold">Submit your test?</p>
        <p class="text-sm text-slate-600 mt-1">${left ? `${left} question${left === 1 ? " is" : "s are"} unanswered (marked wrong). ` : "All questions answered. "}${flagged ? `${flagged} flagged.` : ""}</p>
        <div class="flex gap-2 mt-3"><button id="yes" class="bg-slate-900 text-white rounded-md px-4 py-1.5 text-sm font-semibold">Submit now</button>
        <button id="no" class="border rounded-md px-4 py-1.5 text-sm bg-white">Keep going</button></div>`;
      c.querySelector("#yes").onclick = () => finish(false);
      c.querySelector("#no").onclick = () => { c.hidden = true; };
    };

    function finish(timedOut) {
      stop();
      const score = st.order.filter(id => st.answers[id] === qs[id].a).length;
      const attempt = { test: n, date: Date.now(), timed: st.timed, timedOut, secs: st.elapsed, order: st.order, answers: st.answers, score, total: st.order.length };
      let idx = 0;
      SGDT.update(th.id, p => { p.attempts.push(attempt); idx = p.attempts.length - 1; delete p.inProgress[n]; });
      location.hash = `#/${th.id}/test/${n}/review/${idx}`;
    }
    show();
  }

  // ---------- review ----------
  function renderReview(view, th, n, idx) {
    stop();
    const prog = SGDT.load(th.id), a = prog.attempts[idx], qs = qById(th), t = th.test;
    if (!a) { location.hash = `#/${th.id}/tests`; return; }
    const passed = a.score >= t.pass;
    const per = {};
    a.order.forEach(id => { const q = qs[id]; if (!q) return; const c = per[q.chapter] || (per[q.chapter] = { r: 0, t: 0 }); c.t++; if (a.answers[id] === q.a) c.r++; });
    let filter = "wrong";
    view.innerHTML = `
      <div class="rounded-xl p-5 sm:p-6 mb-5 text-white ${passed ? "bg-emerald-600" : "bg-rose-600"}">
        <p class="text-sm opacity-90">Test ${n} · ${new Date(a.date).toLocaleString()} · ${a.timed ? `timed${a.timedOut ? " (time ran out)" : ""}` : "untimed"} · ${fmt(a.secs)}</p>
        <p class="text-4xl font-black mt-1">${a.score}/${a.total}</p>
        <p class="font-semibold">${passed ? "Pass ✓" : `Below the pass mark of ${t.pass}`}</p>
        <div class="flex flex-wrap gap-2 mt-4">
          <a href="#/${th.id}/results" class="bg-white text-slate-900 font-semibold rounded-md px-4 py-2">See results & weak areas</a>
          <a href="#/${th.id}/tests" class="bg-white/20 hover:bg-white/30 rounded-md px-4 py-2">All tests</a>
        </div>
      </div>
      <h2 class="font-semibold mb-2">By chapter</h2>
      <div class="grid sm:grid-cols-2 gap-2 mb-6">${Object.entries(per).sort((x, y) => x[0] - y[0]).map(([c, v]) => {
        const ch = SGDT.chapter(th, +c), pct = v.r / v.t;
        return `<a href="#/${th.id}/lesson/${c}" class="bg-white border rounded-lg px-3 py-2 flex items-center gap-3 hover:border-slate-400">
          <span class="flex-1 text-sm">${c}. ${esc(ch ? ch.title : "")}</span>
          <span class="text-sm font-semibold ${pct >= 0.9 ? "text-emerald-600" : "text-rose-600"}">${v.r}/${v.t}</span></a>`;
      }).join("")}</div>
      <div class="flex items-center justify-between mb-2"><h2 class="font-semibold">Questions</h2>
        <div class="text-sm flex gap-1"><button data-f="wrong" class="px-3 py-1 rounded-md border">Wrong only</button><button data-f="all" class="px-3 py-1 rounded-md border">All</button></div></div>
      <ol id="qlist" class="grid gap-3"></ol>`;
    function list() {
      view.querySelectorAll("[data-f]").forEach(b => b.className = `px-3 py-1 rounded-md border ${b.dataset.f === filter ? "bg-slate-900 text-white" : "bg-white"}`);
      const items = a.order.map((id, i) => ({ q: qs[id], i, mine: a.answers[id] })).filter(x => x.q && (filter === "all" || x.mine !== x.q.a));
      view.querySelector("#qlist").innerHTML = items.length ? items.map(({ q, i, mine }) => {
        const ok = mine === q.a;
        return `<li class="bg-white border rounded-xl p-4">
          <p class="text-xs text-slate-500 mb-1">Q${i + 1} · Chapter ${q.chapter} · ${esc(q.ref)}</p>
          ${imgHtml(q)}
          <p class="font-semibold">${esc(q.q)}</p>
          <p class="mt-2 text-sm ${ok ? "text-emerald-700" : "text-rose-700"}">${ok ? "✓" : "✗"} Your answer: ${mine === undefined ? "<em>not answered</em>" : esc(q.o[mine])}</p>
          ${ok ? "" : `<p class="text-sm text-emerald-700">✓ Correct: ${esc(q.o[q.a])}</p>`}
          <p class="text-sm text-slate-600 mt-2">${esc(q.e)}</p>
          <a class="inline-block text-sm text-amber-700 hover:underline mt-2" href="#/${th.id}/lesson/${q.chapter}${q.see ? "/" + q.see : ""}">▶ Review this in the lesson</a>
        </li>`;
      }).join("") : `<li class="text-slate-500">No wrong answers. Well done!</li>`;
    }
    view.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; list(); });
    list();
  }

  SGDT.tests = { renderList, renderRunner, renderReview, stats, stop };
})();
