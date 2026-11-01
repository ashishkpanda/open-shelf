// Lesson player: plays a chapter's scenes on a clock like a video, with checkpoint quizzes,
// optional narration (Web Speech API), chapter/section list and deep links.
(function () {
  const { esc, fmt } = SGDT;
  let active = null;

  function stop() { if (active) { active.destroy(); active = null; } }

  // ---------- narration ----------
  const speech = {
    ok: "speechSynthesis" in window,
    voice: null,
    pickVoice() {
      if (!this.ok || this.voice) return;
      const vs = speechSynthesis.getVoices();
      this.voice = vs.find(v => /en[-_]SG/i.test(v.lang)) || vs.find(v => /en[-_]GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
    },
    cancel() { if (this.ok) speechSynthesis.cancel(); },
    // Speak text sentence by sentence (long single utterances get cut off in some browsers).
    say(text, rate, onDone) {
      if (!this.ok) { onDone(); return; }
      this.cancel(); this.pickVoice();
      const parts = text.match(/[^.!?]+[.!?]*/g) || [text];
      let left = parts.length;
      parts.forEach(p => {
        const u = new SpeechSynthesisUtterance(p.trim());
        if (this.voice) u.voice = this.voice;
        u.rate = Math.min(2, Math.max(0.5, rate));
        u.onend = u.onerror = () => { if (--left === 0) onDone(); };
        speechSynthesis.speak(u);
      });
    },
  };
  if (speech.ok) speechSynthesis.onvoiceschanged = () => { speech.voice = null; speech.pickVoice(); };

  function render(view, th, chN, sceneId) {
    stop();
    const ch = SGDT.chapter(th, chN) || th.chapters[0];
    if (!ch) { view.innerHTML = `<p class="text-slate-500">No lessons have been added yet.</p>`; return; }
    if (ch.n !== chN) { location.hash = `#/${th.id}/lesson/${ch.n}`; return; }

    const tl = SGDT.timeline(ch);
    const total = tl.total;
    let prog = SGDT.load(th.id);
    const idx = th.chapters.indexOf(ch);
    const next = th.chapters[idx + 1], prev = th.chapters[idx - 1];

    view.innerHTML = `
      <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section>
          <div class="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h1 class="text-lg sm:text-xl font-bold">${ch.n}. ${esc(ch.title)}</h1>
            <span class="text-sm text-slate-500">Handbook pp. ${esc(ch.pages)} · ${fmt(total)}</span>
          </div>
          <div id="player-box" class="relative rounded-xl overflow-hidden shadow-lg bg-slate-900">
            <!-- Checkpoint quiz covers the whole player (not just the stage) so it has room on phones -->
            <div id="quiz" class="absolute inset-0 z-40 bg-slate-900/95 flex overflow-y-auto p-2 sm:p-6" hidden role="dialog" aria-modal="true" aria-labelledby="quiz-q">
              <div class="m-auto bg-white rounded-xl shadow-2xl w-full max-w-xl p-4 sm:p-6">
                <p class="text-xs font-semibold uppercase tracking-wide text-amber-600 mb-1">Checkpoint question</p>
                <h3 id="quiz-q" class="font-semibold sm:text-lg mb-3"></h3>
                <div id="quiz-opts" class="grid gap-2"></div>
                <div id="quiz-fb" class="mt-3 text-sm" hidden></div>
                <div class="mt-4 flex justify-end">
                  <button id="quiz-go" disabled class="bg-amber-500 text-slate-900 font-semibold rounded-md px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-amber-400">Continue ▶</button>
                </div>
              </div>
            </div>
            <div class="stage" id="stage">
              <div id="stage-scene" class="scene"></div>
              <div id="debug" class="absolute top-1 left-1 z-30 bg-black/75 text-lime-300 font-mono text-xs rounded px-2 py-1" hidden></div>
              <button id="big-play" class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/55 text-white">
                <span class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center text-3xl shadow-xl">▶</span>
                <span class="mt-3 text-sm font-semibold">Play lesson</span>
              </button>
              <div id="endcard" class="absolute inset-0 z-30 bg-slate-900/90 text-white flex flex-col items-center justify-center text-center p-4 gap-3" hidden>
                <div class="text-3xl">✓</div>
                <div class="text-lg sm:text-xl font-bold">Chapter complete</div>
                <div class="flex flex-wrap justify-center gap-2 mt-2">
                  ${next ? `<a href="#/${th.id}/lesson/${next.n}" class="bg-amber-400 text-slate-900 font-semibold rounded-md px-4 py-2">Next: ${esc(next.title)} ▶</a>`
                         : `<a href="#/${th.id}/cards" class="bg-amber-400 text-slate-900 font-semibold rounded-md px-4 py-2">All lessons done. On to flashcards ▶</a>`}
                  <a href="#/${th.id}/cards?ch=${ch.n}" class="bg-white/10 hover:bg-white/20 rounded-md px-4 py-2">Flashcards for this chapter</a>
                  <button id="replay" class="bg-white/10 hover:bg-white/20 rounded-md px-4 py-2">↺ Replay</button>
                </div>
              </div>
            </div>
            <div id="subtitle" class="bg-slate-950 text-slate-100 text-sm sm:text-base px-4 py-3 min-h-[4.5rem] leading-snug" aria-live="polite"></div>
            <div class="bg-slate-800 text-white px-3 pt-2 pb-3">
              <div class="scrub" id="scrub">
                <input id="seek" type="range" min="0" max="${total}" step="0.1" value="0" aria-label="Seek">
                ${tl.checkpoints.map(c => `<span class="mark bg-white/80" data-cp="${c.id}" style="left:${(c.time / total * 100).toFixed(2)}%" title="Checkpoint quiz"></span>`).join("")}
              </div>
              ${tl.checkpoints.length ? `<div class="flex justify-end gap-3 mt-1 text-[11px] text-slate-400">
                <span class="flex items-center gap-1"><span class="inline-block w-2 h-2 rounded-full bg-white/80"></span>Quiz ahead</span>
                <span class="flex items-center gap-1"><span class="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>Quiz answered</span>
              </div>` : ""}
              <div class="flex flex-wrap items-center gap-1 sm:gap-2 mt-2 text-sm">
                <button id="play" class="w-10 h-9 rounded bg-white/10 hover:bg-white/20" aria-label="Play">▶</button>
                <button id="back10" class="px-2 h-9 rounded bg-white/10 hover:bg-white/20" aria-label="Back 10 seconds">−10s</button>
                <button id="fwd10" class="px-2 h-9 rounded bg-white/10 hover:bg-white/20" aria-label="Forward 10 seconds">+10s</button>
                <span id="clock" class="font-mono text-xs sm:text-sm text-slate-300 px-1">0:00 / ${fmt(total)}</span>
                <span class="flex-1"></span>
                <button id="audio" class="px-2 h-9 rounded bg-white/10 hover:bg-white/20" aria-pressed="false" title="Narration">🔇 Audio off</button>
                <select id="rate" class="h-9 rounded bg-white/10 text-white px-1" aria-label="Playback speed">
                  ${[0.75, 1, 1.25, 1.5, 2].map(r => `<option value="${r}" class="text-slate-900">${r}×</option>`).join("")}
                </select>
                <button id="fs" class="w-10 h-9 rounded bg-white/10 hover:bg-white/20" aria-label="Fullscreen" title="Fullscreen">⛶</button>
              </div>
            </div>
          </div>
          <div class="flex justify-between mt-3 text-sm">
            ${prev ? `<a class="text-slate-600 hover:text-slate-900" href="#/${th.id}/lesson/${prev.n}">◀ ${esc(prev.title)}</a>` : "<span></span>"}
            ${next ? `<a class="text-slate-600 hover:text-slate-900 text-right" href="#/${th.id}/lesson/${next.n}">${esc(next.title)} ▶</a>` : `<a class="text-slate-600 hover:text-slate-900" href="#/${th.id}/cards">Flashcards ▶</a>`}
          </div>
        </section>
        <aside>
          <h2 class="font-semibold mb-2">Chapters</h2>
          <ol id="chapters" class="grid gap-2"></ol>
        </aside>
      </div>`;

    const $ = id => view.querySelector("#" + id);
    const stage = $("stage-scene"), seek = $("seek"), playBtn = $("play"), audioBtn = $("audio"), rateSel = $("rate");
    let t = 0, playing = false, rate = prog.settings.rate || 1, audio = !!prog.settings.audio && speech.ok;
    let sceneIdx = -1, items = [], quizOpen = false, ended = false;
    let speaking = null, holdSince = 0, raf = 0, lastFrame = 0, lastSave = 0;
    rateSel.value = String(rate);
    if (!speech.ok) { audioBtn.disabled = true; audioBtn.title = "Narration isn't supported in this browser"; }

    const answered = id => !!prog.checkpoints[id];
    const sceneAt = time => { for (let i = tl.scenes.length - 1; i >= 0; i--) if (time >= tl.scenes[i].start) return i; return 0; };

    function showScene(i) {
      sceneIdx = i;
      const s = tl.scenes[i].scene;
      let html;
      try { html = s.visual(); } catch (err) { console.error(err); html = `<div class="p-6 text-rose-600">Scene failed to draw</div>`; }
      stage.innerHTML = html;
      items = SGDT.anim.prepare(stage);
      $("subtitle").textContent = s.text;
      view.querySelectorAll("[data-scene]").forEach(el => {
        const on = +el.dataset.scene === i;
        el.classList.toggle("bg-amber-100", on);
        el.classList.toggle("font-semibold", on);
      });
    }

    function narrate(i) {
      if (!audio) return;
      const s = tl.scenes[i].scene;
      speaking = { scene: i };
      const token = speaking;
      speech.say(s.say || s.text, rate, () => { if (speaking === token) speaking = null; });
    }

    // Move the clock. natural = normal playback (fires checkpoints, starts narration); seeks pass false.
    function setTime(nt, natural) {
      if (natural) {
        const cp = tl.checkpoints.find(c => !answered(c.id) && t < c.time - 0.02 && nt >= c.time - 0.02);
        if (cp) { t = cp.time - 0.02; draw(); openQuiz(cp); return; }
        if (audio && speaking && speaking.scene === sceneIdx) {
          const end = tl.scenes[sceneIdx].end - 0.05;
          if (nt >= end) {
            holdSince = holdSince || performance.now();
            if (performance.now() - holdSince < 12000) nt = end;  // wait for narration (with a safety limit)
          }
        } else holdSince = 0;
      }
      t = Math.min(total, Math.max(0, nt));
      const i = sceneAt(t);
      if (i !== sceneIdx) {
        showScene(i);
        if (natural) narrate(i); else { speaking = null; speech.cancel(); }
      }
      draw();
      if (natural && t >= total) finish();
    }

    function draw() {
      if (sceneIdx < 0) return;
      SGDT.anim.apply(items, t - tl.scenes[sceneIdx].start);
      seek.value = t;
      $("clock").textContent = `${fmt(t)} / ${fmt(total)}`;
      if (SGDT.debug) { const d = $("debug"); d.hidden = false; d.textContent = `t=${t.toFixed(1)}s  scene ${sceneIdx} "${tl.scenes[sceneIdx].scene.id}" +${(t - tl.scenes[sceneIdx].start).toFixed(1)}s`; }
      if (performance.now() - lastSave > 3000) saveProgress();
    }

    function saveProgress() {
      lastSave = performance.now();
      prog = SGDT.update(th.id, p => {
        p.watched[ch.n] = Math.max(p.watched[ch.n] || 0, Math.round(t / total * 100) / 100);
        p.last = { route: `lesson/${ch.n}`, t: Math.round(t) };
      });
    }

    function loop(now) {
      const dt = Math.min(0.25, (now - (lastFrame || now)) / 1000);
      lastFrame = now;
      if (playing && !quizOpen) setTime(t + dt * rate, true);
      raf = requestAnimationFrame(loop);
    }

    function play() {
      if (quizOpen) return;
      if (ended) { ended = false; $("endcard").hidden = true; setTime(0, false); }
      playing = true; $("big-play").hidden = true;
      playBtn.textContent = "❚❚"; playBtn.setAttribute("aria-label", "Pause");
      if (audio) {
        if (speaking && speechSynthesis.paused) speechSynthesis.resume();
        else if (!speaking && t - tl.scenes[sceneIdx].start < 1) narrate(sceneIdx);
      }
    }
    function pause() {
      playing = false;
      playBtn.textContent = "▶"; playBtn.setAttribute("aria-label", "Play");
      if (speech.ok && speaking) speechSynthesis.pause();
    }
    function finish() {
      pause(); ended = true; speaking = null; speech.cancel();
      $("endcard").hidden = false;
      prog = SGDT.update(th.id, p => { p.watched[ch.n] = 1; });
      renderChapters();
    }
    function seekTo(nt) {
      ended = false; $("endcard").hidden = true;
      speaking = null; speech.cancel();
      setTime(nt, false);
      if (playing && audio && t - tl.scenes[sceneIdx].start < 1) narrate(sceneIdx);
    }

    // ---------- checkpoint quiz ----------
    function openQuiz(cp) {
      quizOpen = true; pause();
      const order = SGDT.shuffle(cp.o.map((_, i) => i), SGDT.rng(cp.id));
      $("quiz-q").textContent = cp.q;
      $("quiz-fb").hidden = true;
      const go = $("quiz-go"); go.disabled = true;
      const box = $("quiz-opts");
      box.innerHTML = order.map(i => `<button data-i="${i}" class="text-left border-2 border-slate-200 rounded-lg px-3 py-2 hover:border-slate-400 transition-colors">${esc(cp.o[i])}</button>`).join("");
      box.querySelectorAll("button").forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (i === cp.a) {
          b.className = "text-left border-2 rounded-lg px-3 py-2 border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
          box.querySelectorAll("button").forEach(x => x.disabled = true);
          const fb = $("quiz-fb"); fb.hidden = false;
          fb.innerHTML = `<p class="text-emerald-700 font-semibold">✓ Correct</p><p class="text-slate-700 mt-1">${esc(cp.e)}</p><p class="text-xs text-slate-400 mt-1">${esc(cp.ref)}</p>`;
          go.disabled = false; go.focus();
          prog = SGDT.update(th.id, p => { p.checkpoints[cp.id] = true; });
          const mark = view.querySelector(`[data-cp="${cp.id}"]`); if (mark) mark.className = "mark bg-emerald-400";
          renderChapters();
        } else {
          b.className = "text-left border-2 rounded-lg px-3 py-2 border-rose-400 bg-rose-50 text-rose-800 line-through";
          b.disabled = true;
          const fb = $("quiz-fb"); fb.hidden = false;
          fb.innerHTML = `<p class="text-rose-700">Not quite. Try again.</p>`;
        }
      });
      $("quiz").hidden = false;
      box.querySelector("button").focus();
    }
    $("quiz-go").onclick = () => { $("quiz").hidden = true; quizOpen = false; play(); };

    // ---------- chapter / section list ----------
    function renderChapters() {
      $("chapters").innerHTML = th.chapters.map(c => {
        const ctl = c === ch ? tl : SGDT.timeline(c);
        const done = (prog.watched[c.n] || 0) >= 0.95;
        const cps = c.checkpoints.filter(k => prog.checkpoints[k.id]).length;
        const open = c === ch;
        return `<li class="rounded-lg border ${open ? "border-amber-400 bg-white shadow" : "border-slate-200 bg-white"}">
          <a href="#/${th.id}/lesson/${c.n}" class="flex items-start gap-2 px-3 py-2">
            <span class="shrink-0 w-6 h-6 rounded-full text-xs flex items-center justify-center ${done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600"}">${done ? "✓" : c.n}</span>
            <span class="flex-1 text-sm leading-snug">${esc(c.title)}
              <span class="block text-xs text-slate-500">${fmt(ctl.total)} · quiz ${cps}/${c.checkpoints.length}${c.tested === false ? " · not examined" : ""}</span></span>
          </a>
          ${open ? `<ol class="pb-2 px-2 text-sm">${tl.scenes.map((s, i) => `
            <li><button data-scene="${i}" class="w-full text-left flex gap-2 px-2 py-1 rounded hover:bg-slate-100 ${i === sceneIdx ? "bg-amber-100 font-semibold" : ""}">
              <span class="font-mono text-xs text-slate-400 pt-0.5 w-10 shrink-0">${fmt(s.start)}</span><span>${esc(s.scene.title)}</span></button></li>`).join("")}
          </ol>` : ""}
        </li>`;
      }).join("");
      $("chapters").querySelectorAll("[data-scene]").forEach(b => b.onclick = () => seekTo(tl.scenes[+b.dataset.scene].start));
    }

    // ---------- controls ----------
    playBtn.onclick = () => (playing ? pause() : play());
    $("big-play").onclick = play;
    $("replay").onclick = () => { seekTo(0); play(); };
    $("back10").onclick = () => seekTo(t - 10);
    $("fwd10").onclick = () => seekTo(t + 10);
    seek.oninput = () => seekTo(+seek.value);
    rateSel.onchange = () => {
      rate = +rateSel.value;
      SGDT.update(th.id, p => { p.settings.rate = rate; });
      if (speaking) { speaking = null; speech.cancel(); }
    };
    function setAudio(on) {
      audio = on && speech.ok;
      audioBtn.textContent = audio ? "🔊 Audio on" : "🔇 Audio off";
      audioBtn.setAttribute("aria-pressed", String(audio));
      if (!audio) { speaking = null; speech.cancel(); }
      else if (playing) narrate(sceneIdx);
    }
    audioBtn.onclick = () => { setAudio(!audio); SGDT.update(th.id, p => { p.settings.audio = audio; }); };
    // Real fullscreen where the browser allows it on an element; iPhone Safari doesn't,
    // so fall back to a CSS "fill the screen" mode there.
    const box = $("player-box");
    const realFs = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    const setFill = on => {
      box.classList.toggle("fill-screen", on);
      document.documentElement.classList.toggle("no-scroll", on);
      $("fs").textContent = on ? "✕" : "⛶";
      $("fs").setAttribute("aria-label", on ? "Exit fullscreen" : "Fullscreen");
    };
    $("fs").onclick = () => {
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (box.classList.contains("fill-screen")) setFill(false);
      else if (realFs && box.requestFullscreen) box.requestFullscreen().catch(() => setFill(true));
      else if (realFs && box.webkitRequestFullscreen) box.webkitRequestFullscreen();
      else setFill(true);
    };
    const onKey = ev => {
      if (/INPUT|SELECT|TEXTAREA|BUTTON/.test(ev.target.tagName) && ev.key !== " ") return;
      if (/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
      if (ev.key === " " || ev.key === "k") { ev.preventDefault(); if (!quizOpen) (playing ? pause() : play()); }
      else if (ev.key === "ArrowLeft" && !quizOpen) seekTo(t - 5);
      else if (ev.key === "ArrowRight" && !quizOpen) seekTo(t + 5);
    };
    document.addEventListener("keydown", onKey);
    const onHide = () => { if (document.hidden && playing) pause(); };
    document.addEventListener("visibilitychange", onHide);

    // ---------- start ----------
    setAudio(audio);
    renderChapters();
    const startScene = sceneId ? tl.scenes.find(s => s.scene.id === sceneId) : null;
    const resume = !startScene && prog.last && prog.last.route === `lesson/${ch.n}` && prog.last.t < total - 2 ? prog.last.t : 0;
    setTime(startScene ? startScene.start : resume, false);
    renderChapters();
    tl.checkpoints.forEach(c => { if (answered(c.id)) { const m = view.querySelector(`[data-cp="${c.id}"]`); if (m) m.className = "mark bg-emerald-400"; } });
    raf = requestAnimationFrame(loop);

    active = {
      destroy() {
        cancelAnimationFrame(raf);
        speech.cancel();
        if (sceneIdx >= 0) saveProgress();
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("visibilitychange", onHide);
        document.documentElement.classList.remove("no-scroll");
      },
    };
  }

  SGDT.player = { render, stop };
})();
