// Flashcards: filter by chapter / weak chapters, flip, "Got it" / "Again" (again-cards come back 3 cards later).
(function () {
  const { esc } = SGDT;
  let onKey = null;
  function stop() { if (onKey) document.removeEventListener("keydown", onKey); onKey = null; }

  const face = s => (/^\s*<svg/.test(s) ? `<div class="w-32 h-32 sm:w-44 sm:h-44 mx-auto">${s}</div>` : `<p>${esc(s)}</p>`);

  function render(view, th, filter) {
    stop();
    let prog = SGDT.load(th.id);
    const weak = (SGDT.tests.stats(th, prog).weak || []).map(w => w.n);
    filter = filter || "all";
    const pick = c => filter === "all" || (filter === "weak" ? weak.includes(c.chapter) : c.chapter === +filter);
    const deck = th.chapters.flatMap(c => c.cards).filter(pick);
    // Unknown cards first, each group shuffled
    const r = SGDT.rng(String(Date.now()));
    const known = c => prog.cards[c.id] === 1;
    let queue = [...SGDT.shuffle(deck.filter(c => !known(c)), r), ...SGDT.shuffle(deck.filter(known), r)];
    let pos = 0, flipped = false;

    view.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 class="text-xl font-bold">Flashcards</h1>
        <select id="filter" class="border rounded-md px-2 py-1.5 bg-white text-sm max-w-full">
          <option value="all">All chapters</option>
          <option value="weak" ${weak.length ? "" : "disabled"}>Weak chapters only${weak.length ? ` (${weak.length})` : " (take a test first)"}</option>
          ${th.chapters.filter(c => c.cards.length).map(c => `<option value="${c.n}">${c.n}. ${esc(c.title)}</option>`).join("")}
        </select>
      </div>
      <div class="flex items-center gap-3 mb-4 text-sm">
        <div class="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden"><div id="bar" class="h-full bg-emerald-500 transition-all"></div></div>
        <span id="count" class="text-slate-600 whitespace-nowrap"></span>
      </div>
      <div id="area"></div>`;
    const $ = id => view.querySelector("#" + id);
    $("filter").value = String(filter);
    $("filter").onchange = e => { location.hash = `#/${th.id}/cards${e.target.value === "all" ? "" : "?ch=" + e.target.value}`; };

    function progress() {
      const k = deck.filter(known).length;
      $("bar").style.width = deck.length ? `${k / deck.length * 100}%` : "0";
      $("count").textContent = `${k}/${deck.length} known`;
    }

    function show() {
      progress();
      flipped = false;
      if (!deck.length) { $("area").innerHTML = `<p class="text-slate-500">No flashcards here yet.</p>`; return; }
      if (pos >= queue.length) {
        $("area").innerHTML = `<div class="bg-white rounded-xl border p-6 text-center">
          <p class="text-2xl">🎉</p><p class="font-bold text-lg mt-1">Deck finished</p>
          <p class="text-slate-600 mt-1">${deck.filter(known).length} of ${deck.length} cards marked as known.</p>
          <div class="flex flex-wrap justify-center gap-2 mt-4">
            <button id="again" class="bg-amber-400 font-semibold rounded-md px-4 py-2">Go through again</button>
            <a href="#/${th.id}/tests" class="border rounded-md px-4 py-2">Practice tests ▶</a></div></div>`;
        $("again").onclick = () => render(view, th, filter);
        return;
      }
      const c = queue[pos], ch = SGDT.chapter(th, c.chapter);
      $("area").innerHTML = `
        <div class="flip mx-auto max-w-xl h-72 sm:h-80 cursor-pointer select-none" id="card" tabindex="0" role="button" aria-label="Flip card">
          <div class="flip-inner">
            <div class="flip-face bg-white rounded-2xl shadow-lg border flex flex-col items-center justify-center p-6 text-center">
              <p class="text-xs uppercase tracking-wide text-slate-400 mb-3">Chapter ${c.chapter}${known(c) ? " · known" : ""}</p>
              <div class="text-xl font-semibold">${face(c.f)}</div>
              <p class="text-xs text-slate-400 mt-auto">Tap or press space to flip</p>
            </div>
            <div class="flip-face flip-back bg-slate-900 text-white rounded-2xl shadow-lg flex flex-col items-center justify-center p-6 text-center">
              <div class="text-lg">${face(c.b)}</div>
              <p class="text-xs text-slate-400 mt-4">${esc(c.ref)}</p>
              <a href="#/${th.id}/lesson/${c.chapter}" class="text-xs text-amber-300 hover:underline mt-1">▶ ${esc(ch ? ch.title : "")} lesson</a>
            </div>
          </div>
        </div>
        <div class="flex justify-center gap-3 mt-5">
          <button id="no" class="rounded-lg px-5 py-2.5 border-2 border-rose-300 text-rose-700 bg-white font-semibold disabled:opacity-30" disabled>↺ Again</button>
          <button id="yes" class="rounded-lg px-5 py-2.5 bg-emerald-500 text-white font-semibold disabled:opacity-30" disabled>✓ Got it</button>
        </div>
        <p class="text-center text-xs text-slate-400 mt-2">Card ${pos + 1} of ${queue.length}</p>`;
      const card = $("card");
      const flip = () => { flipped = !flipped; card.classList.toggle("flipped", flipped); $("yes").disabled = $("no").disabled = false; };
      card.onclick = ev => { if (ev.target.closest("a")) return; flip(); };
      $("yes").onclick = () => answer(true);
      $("no").onclick = () => answer(false);
    }

    function answer(ok) {
      const c = queue[pos];
      prog = SGDT.update(th.id, p => { p.cards[c.id] = ok ? 1 : 0; });
      if (!ok) queue.splice(Math.min(queue.length, pos + 4), 0, c);
      pos++;
      show();
    }

    onKey = ev => {
      if (/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
      const card = $("card");
      if (!card) return;
      if (ev.key === " ") { ev.preventDefault(); card.click(); }
      else if (flipped && (ev.key === "ArrowRight" || ev.key === "y")) answer(true);
      else if (flipped && (ev.key === "ArrowLeft" || ev.key === "n")) answer(false);
    };
    document.addEventListener("keydown", onKey);
    show();
  }

  SGDT.flashcards = { render, stop };
})();
