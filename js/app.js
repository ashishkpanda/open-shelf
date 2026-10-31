// App shell: hash router, theory selector, flow steps, home / overview / results views.
(function () {
  const { esc, fmt } = SGDT;
  const view = document.getElementById("view");
  const select = document.getElementById("theory-select");
  const steps = document.getElementById("steps");

  // Theories still being written show as "coming soon"
  const COMING = [
    { id: "ftt", short: "FTT", title: "Final Theory Test", blurb: "Car handling, defensive driving and emergencies, for Class 3/3A." },
    { id: "rtt", short: "RTT", title: "Riding Theory Test", blurb: "Motorcycle control, riding techniques and safety, for Class 2B." },
  ].filter(c => !SGDT.theories[c.id]);
  const all = [...SGDT.order.map(id => SGDT.theories[id]), ...COMING];

  select.innerHTML = `<option value="">Choose…</option>` + all.map(t =>
    `<option value="${t.id}" ${SGDT.theories[t.id] ? "" : "disabled"}>${esc(t.short)} · ${esc(t.title)}${SGDT.theories[t.id] ? "" : " (coming soon)"}</option>`).join("");
  select.onchange = () => { if (select.value) location.hash = `#/${select.value}`; };

  const STEPS = [
    { key: "overview", label: "Overview", href: th => `#/${th.id}` },
    { key: "lesson", label: "1 · Lessons", href: th => { const p = SGDT.load(th.id); return p.last ? `#/${th.id}/${p.last.route}` : `#/${th.id}/lesson/${th.chapters[0] ? th.chapters[0].n : 0}`; } },
    { key: "cards", label: "2 · Flashcards", href: th => `#/${th.id}/cards` },
    { key: "tests", label: "3 · Practice tests", href: th => `#/${th.id}/tests` },
    { key: "results", label: "4 · Results", href: th => `#/${th.id}/results` },
  ];
  function renderSteps(th, active) {
    if (!th) { steps.hidden = true; return; }
    steps.hidden = false;
    steps.innerHTML = STEPS.map(s => `<a href="${s.href(th)}" class="whitespace-nowrap px-3 py-2 border-b-2 ${s.key === active ? "border-amber-400 text-white font-semibold" : "border-transparent text-slate-400 hover:text-white"}">${s.label}</a>`).join("");
  }

  // ---------- views ----------
  function home() {
    view.innerHTML = `
      <section class="text-center max-w-2xl mx-auto py-6 sm:py-10">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">Pass your Singapore theory test</h1>
        <p class="text-slate-600 mt-3">Animated lessons with checkpoint questions, flashcards, and four full practice tests that show how ready you are and what to revise.</p>
      </section>
      <h2 class="font-semibold mb-3">Pick your theory</h2>
      <div class="grid gap-4 sm:grid-cols-3">${all.map(t => {
        const ready = !!SGDT.theories[t.id];
        return `<${ready ? `a href="#/${t.id}"` : "div"} class="block bg-white rounded-xl border p-5 ${ready ? "hover:border-amber-400 hover:shadow" : "opacity-60"}">
          <div class="flex items-center justify-between"><span class="text-2xl font-black">${esc(t.short)}</span>
            ${ready ? `<span class="text-xs bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5">Available</span>` : `<span class="text-xs bg-slate-100 text-slate-600 rounded-full px-2 py-0.5">Coming soon</span>`}</div>
          <p class="font-semibold mt-1">${esc(t.title)}</p>
          <p class="text-sm text-slate-600 mt-1">${esc(t.blurb)}</p>
        </${ready ? "a" : "div"}>`;
      }).join("")}</div>
      <p class="text-xs text-slate-500 mt-6">Your progress is saved in this browser only.</p>`;
  }

  function overview(th) {
    const p = SGDT.load(th.id);
    const lessonsTotal = th.chapters.length;
    const lessonsDone = th.chapters.filter(c => (p.watched[c.n] || 0) >= 0.95).length;
    const mins = th.chapters.reduce((s, c) => s + SGDT.timeline(c).total, 0) / 60;
    const cards = th.chapters.flatMap(c => c.cards);
    const cardsKnown = cards.filter(c => p.cards[c.id] === 1).length;
    const st = SGDT.tests.stats(th, p);
    const step = (n, title, desc, href, prog, cta) => `
      <a href="${href}" class="bg-white rounded-xl border p-5 flex flex-col hover:border-amber-400 hover:shadow">
        <span class="text-xs font-semibold text-amber-600 uppercase tracking-wide">Step ${n}</span>
        <span class="font-bold text-lg">${title}</span>
        <span class="text-sm text-slate-600 mt-1">${desc}</span>
        <span class="mt-auto pt-4 text-sm"><span class="text-slate-500">${prog}</span> <span class="float-right font-semibold text-amber-700">${cta} ▶</span></span>
      </a>`;
    view.innerHTML = `
      <h1 class="text-2xl font-extrabold">${esc(th.title)} <span class="text-slate-400 font-bold">(${esc(th.short)})</span></h1>
      <p class="text-slate-600 mt-1 mb-5">${esc(th.blurb)}</p>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        ${step(1, "Lessons", `${lessonsTotal} animated chapters, about ${Math.round(mins)} minutes, with checkpoint questions.`, STEPS[1].href(th), `${lessonsDone}/${lessonsTotal} done`, p.last ? "Continue" : "Start")}
        ${step(2, "Flashcards", "Quick-fire revision of signs, rules and numbers.", `#/${th.id}/cards`, `${cardsKnown}/${cards.length} known`, "Practise")}
        ${step(3, "Practice tests", `${th.test.tests} full tests · ${th.test.questions} questions · pass ${th.test.pass}.`, `#/${th.id}/tests`, `${st.testsTaken || 0}/${th.test.tests} taken`, "Test")}
        ${step(4, "Results", "Your pass confidence and the chapters to revise.", `#/${th.id}/results`, st.attempts ? `${Math.round(st.confidence * 100)}% confidence` : "No tests yet", "View")}
      </div>
      <details class="mt-8 text-sm text-slate-600">
        <summary class="cursor-pointer">Reset progress for ${esc(th.short)}</summary>
        <div class="mt-2 flex items-center gap-3">This clears lessons, flashcards and test history in this browser.
          <button id="reset" class="border border-rose-300 text-rose-700 rounded-md px-3 py-1">Reset</button><span id="reset-msg"></span></div>
      </details>`;
    const btn = view.querySelector("#reset");
    let armed = false;
    btn.onclick = () => {
      if (!armed) { armed = true; btn.textContent = "Tap again to confirm"; return; }
      SGDT.reset(th.id); overview(th);
    };
  }

  function results(th) {
    const p = SGDT.load(th.id), st = SGDT.tests.stats(th, p), t = th.test;
    if (!st.attempts) {
      view.innerHTML = `<h1 class="text-xl font-bold mb-2">Results</h1>
        <div class="bg-white rounded-xl border p-6"><p>Take a practice test to see your pass confidence and the chapters to work on.</p>
        <a href="#/${th.id}/tests" class="inline-block mt-4 bg-amber-400 font-semibold rounded-md px-4 py-2">Go to practice tests ▶</a></div>`;
      return;
    }
    const pct = Math.round(st.confidence * 100);
    const colour = st.confidence >= 0.8 ? "#059669" : st.confidence >= 0.5 ? "#16a34a" : st.confidence >= 0.2 ? "#d97706" : "#dc2626";
    const attempts = p.attempts.map((a, i) => ({ a, i })).sort((x, y) => y.a.date - x.a.date);
    view.innerHTML = `
      <h1 class="text-xl font-bold mb-4">Results</h1>
      <div class="grid gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section class="bg-white rounded-xl border p-5 text-center">
          <p class="text-sm text-slate-500">Pass confidence</p>
          <div class="relative w-40 h-40 mx-auto my-3">
            <svg viewBox="0 0 120 120" class="w-full h-full -rotate-90"><circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" stroke-width="12"/>
              <circle cx="60" cy="60" r="52" fill="none" stroke="${colour}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * 52 * st.confidence).toFixed(1)} 999"/></svg>
            <div class="absolute inset-0 flex items-center justify-center text-4xl font-black" style="color:${colour}">${pct}%</div>
          </div>
          <p class="font-bold text-lg" style="color:${colour}">${st.band}</p>
          ${st.lowData ? `<p class="text-xs bg-amber-50 text-amber-800 rounded px-2 py-1 mt-2 inline-block">Low data: take at least 2 tests for a steadier estimate</p>` : ""}
          <p class="text-xs text-slate-500 mt-3 text-left">This is an estimate, not a guarantee. It treats each real-test question as a ${Math.round(st.p * 100)}% chance of being right (your recent accuracy, with newer tests weighted more) and works out the chance of getting at least ${t.pass} out of ${t.questions}. Retaking the same test can inflate it, so try all ${t.tests}.</p>
          <div class="grid grid-cols-2 gap-2 mt-4 text-sm">
            <div class="bg-slate-50 rounded p-2"><div class="text-slate-500 text-xs">Best</div><div class="font-bold">${st.bestAttempt.score}/${st.bestAttempt.total}</div></div>
            <div class="bg-slate-50 rounded p-2"><div class="text-slate-500 text-xs">Latest</div><div class="font-bold">${st.latest.score}/${st.latest.total}</div></div>
          </div>
        </section>
        <section>
          <h2 class="font-semibold mb-2">Sections to practise</h2>
          ${st.weak.length ? `<ol class="grid gap-2 mb-6">${st.weak.map(w => {
            const ch = SGDT.chapter(th, w.n);
            return `<li class="bg-white border rounded-xl p-4">
              <div class="flex items-center gap-3"><span class="flex-1 font-semibold">${w.n}. ${esc(ch ? ch.title : "")}</span>
                <span class="text-sm font-bold text-rose-600">${Math.round(w.acc * 100)}%</span></div>
              <div class="h-1.5 bg-slate-100 rounded mt-2"><div class="h-full bg-rose-400 rounded" style="width:${w.acc * 100}%"></div></div>
              <div class="flex flex-wrap gap-2 mt-3 text-sm">
                <a href="#/${th.id}/lesson/${w.n}" class="bg-amber-400 font-semibold rounded-md px-3 py-1.5">▶ Rewatch lesson</a>
                <a href="#/${th.id}/cards?ch=${w.n}" class="border rounded-md px-3 py-1.5 bg-white">Flashcards</a></div>
            </li>`;
          }).join("")}</ol>` : `<p class="bg-emerald-50 text-emerald-800 rounded-xl p-4 mb-6">No weak chapters: every chapter is at 90% or better in your latest tests.</p>`}
          <h2 class="font-semibold mb-2">Test history</h2>
          <ul class="bg-white border rounded-xl divide-y">${attempts.map(({ a, i }) => `
            <li><a href="#/${th.id}/test/${a.test}/review/${i}" class="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 text-sm">
              <span class="font-semibold w-16">Test ${a.test}</span><span class="flex-1 text-slate-500">${new Date(a.date).toLocaleDateString()} · ${a.timed ? "timed" : "untimed"} · ${fmt(a.secs)}</span>
              <span class="font-bold ${a.score >= t.pass ? "text-emerald-600" : "text-rose-600"}">${a.score}/${a.total}</span></a></li>`).join("")}</ul>
        </section>
      </div>`;
  }

  // ---------- router ----------
  function route() {
    SGDT.player.stop(); SGDT.tests.stop(); SGDT.flashcards.stop();
    const [path, query] = location.hash.replace(/^#\/?/, "").split("?");
    const q = new URLSearchParams(query || "");
    const parts = path.split("/").filter(Boolean);
    const th = SGDT.theories[parts[0]];
    select.value = th ? th.id : "";
    window.scrollTo(0, 0);
    if (!th) { renderSteps(null); home(); return; }
    const [, kind, a, b, c] = parts;
    try { localStorage.setItem("sgdt:theory", th.id); } catch (e) {}
    if (kind === "lesson") { renderSteps(th, "lesson"); SGDT.player.render(view, th, +a, b); }
    else if (kind === "cards") { renderSteps(th, "cards"); SGDT.flashcards.render(view, th, q.get("ch")); }
    else if (kind === "tests") { renderSteps(th, "tests"); SGDT.tests.renderList(view, th); }
    else if (kind === "test" && b === "review") { renderSteps(th, "tests"); SGDT.tests.renderReview(view, th, +a, +c); }
    else if (kind === "test") { renderSteps(th, "tests"); SGDT.tests.renderRunner(view, th, +a); }
    else if (kind === "results") { renderSteps(th, "results"); results(th); }
    else { renderSteps(th, "overview"); overview(th); }
  }
  window.addEventListener("hashchange", route);
  route();
})();
