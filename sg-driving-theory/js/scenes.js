// Scene drawing helpers + a tiny clock-driven animator.
//
// Every animated element carries data-a="type@start+duration ..." (seconds from scene start).
// The player calls SGDT.anim.apply(items, t) every frame, so seeking, pausing and playback
// speed are exact; nothing depends on CSS animation timing.
//
//   fade@1+0.5   fade in from t=1 over 0.5s        out@6+0.5    fade out
//   pop@1+0.4    scale + fade in                   show@2+3     visible only from t=2 to t=5
//   move@0+4     travel along data-path (svg)      blink@0+10   flash on/off (indicators)
//   draw@0+2     stroke draws itself (svg paths)   pulse@2+3    gentle scale pulse (highlight)
//   slide@0+0.5  slide up + fade in
(function () {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const easeInOut = p => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const easeOutBack = p => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

  function parse(spec) {
    return spec.trim().split(/\s+/).map(tok => {
      const m = tok.match(/^(\w+)@([\d.]+)\+([\d.]+)$/);
      if (!m) { console.warn("bad anim spec", tok); return null; }
      return { type: m[1], s: +m[2], d: Math.max(0.001, +m[3]) };
    }).filter(Boolean);
  }

  function prepare(root) {
    return [...root.querySelectorAll("[data-a]")].map(el => {
      const item = { el, anims: parse(el.dataset.a), svg: el instanceof SVGElement,
        bx: +(el.dataset.x || 0), by: +(el.dataset.y || 0), br: +(el.dataset.r || 0) };
      if (el.dataset.path) {
        item.path = root.querySelector(el.dataset.path);
        item.len = item.path ? item.path.getTotalLength() : 0;
      }
      if (item.anims.some(a => a.type === "draw") && el.getTotalLength) {
        item.drawLen = el.getTotalLength();
        el.style.strokeDasharray = item.drawLen;
      }
      return item;
    });
  }

  // The last time any animation in the scene finishes (used to size scenes automatically).
  function lastEnd(items) {
    let end = 0;
    items.forEach(it => it.anims.forEach(a => { if (a.type !== "blink" && a.type !== "show") end = Math.max(end, a.s + a.d); }));
    return end;
  }

  function apply(items, t) {
    for (const it of items) {
      let op = 1, sc = 1, x = it.bx, y = it.by, r = it.br, dy = 0, hidden = false;
      for (const a of it.anims) {
        const p = clamp((t - a.s) / a.d, 0, 1);
        switch (a.type) {
          case "fade": op *= easeInOut(p); break;
          case "out": op *= 1 - easeInOut(p); break;
          case "pop": op *= clamp(p * 2, 0, 1); sc *= p === 0 ? 0.5 : 0.5 + 0.5 * easeOutBack(p); break;
          case "slide": op *= easeInOut(p); dy += (1 - easeInOut(p)) * 12; break;
          case "show": if (t < a.s || t >= a.s + a.d) hidden = true; break;
          case "blink": if (t >= a.s && t < a.s + a.d && Math.floor((t - a.s) / 0.4) % 2 === 1) op *= 0.15; break;
          case "pulse": if (t >= a.s && t < a.s + a.d) sc *= 1 + 0.08 * Math.sin((t - a.s) * Math.PI * 2 / 0.9) ** 2; break;
          case "move":
            if (it.path && it.len) {
              const L = it.len * easeInOut(p);
              const pt = it.path.getPointAtLength(L);
              const pt2 = it.path.getPointAtLength(Math.min(it.len, L + 1));
              const pt0 = it.path.getPointAtLength(Math.max(0, L - 1));
              x = pt.x; y = pt.y;
              r = Math.atan2(pt2.y - pt0.y, pt2.x - pt0.x) * 180 / Math.PI;
            }
            break;
          case "draw": if (it.drawLen) it.el.style.strokeDashoffset = it.drawLen * (1 - easeInOut(p)); break;
        }
      }
      const st = it.el.style;
      st.opacity = hidden ? 0 : op;
      st.visibility = hidden || op < 0.01 ? "hidden" : "visible";
      if (it.svg) {
        if (x || y || r || sc !== 1 || dy) it.el.setAttribute("transform", `translate(${x} ${y + dy}) rotate(${r}) scale(${sc})`);
      } else {
        st.transform = `translateY(${dy}px) scale(${sc})`;
      }
    }
  }

  SGDT.anim = { prepare, apply, lastEnd };

  // ---------------- drawing helpers ----------------
  const e = s => SGDT.esc(s);
  const A = spec => (spec ? ` data-a="${spec}"` : "");
  // place(x, y) — base position for an animated svg group (its children draw around 0,0)
  const P = (x, y, r) => ` data-x="${x}" data-y="${y}"${r ? ` data-r="${r}"` : ""} transform="translate(${x} ${y})${r ? ` rotate(${r})` : ""}"`;

  const S = {};
  S.A = A; S.P = P;

  // 640x360 SVG stage
  S.svg = (inner, bg = "#e2e8f0") =>
    `<svg viewBox="0 0 640 360" class="block w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <rect width="640" height="360" fill="${bg}"/>${inner}</svg>`;

  S.text = (x, y, str, o = {}) =>
    `<text x="${x}" y="${y}" font-size="${o.size || 22}" font-weight="${o.weight || 600}" fill="${o.fill || "#0f172a"}"
      text-anchor="${o.anchor || "middle"}" font-family="ui-sans-serif,system-ui,sans-serif"${A(o.a)}>${e(str)}</text>`;

  // ---------- HTML layouts (stage uses container units, so text scales with player width) ----------
  S.title = (kicker, title, sub) => `
    <div class="st-pad h-full flex flex-col justify-center bg-gradient-to-br from-slate-900 to-slate-700 text-white">
      <div class="st-kicker text-amber-300 font-semibold uppercase tracking-wider"${A("slide@0.2+0.6")}>${e(kicker)}</div>
      <div class="st-h1 font-extrabold leading-tight mt-[1cqw]"${A("slide@0.5+0.7")}>${e(title)}</div>
      ${sub ? `<div class="st-body text-slate-300 mt-[2cqw] max-w-[80%]"${A("fade@1.2+0.8")}>${e(sub)}</div>` : ""}
    </div>`;

  // Bullet points that appear one after another. items: string or {t, icon}
  S.points = (heading, items, o = {}) => {
    const start = o.start ?? 0.6, gap = o.gap ?? 2.2;
    return `<div class="st-pad h-full flex flex-col justify-center bg-white">
      <div class="st-h2 font-bold text-slate-900 mb-[2cqw]"${A("slide@0+0.5")}>${e(heading)}</div>
      <ul class="space-y-[1.6cqw]">${items.map((it, i) => {
        const t = typeof it === "string" ? { t: it } : it;
        return `<li class="flex gap-[1.5cqw] items-start st-body"${A(`slide@${(start + i * gap).toFixed(2)}+0.5`)}>
          <span class="shrink-0 st-icon">${t.icon || "•"}</span><span>${t.html || e(t.t)}</span></li>`;
      }).join("")}</ul></div>`;
  };

  // A big fact: number + label (e.g. "50 km/h" / "default speed limit")
  S.fact = (value, label, note, o = {}) => `
    <div class="st-pad h-full flex flex-col items-center justify-center text-center ${o.bg || "bg-amber-50"}">
      <div class="st-huge font-black ${o.color || "text-amber-600"}"${A("pop@0.3+0.6")}>${e(value)}</div>
      <div class="st-h2 font-bold text-slate-900 mt-[1cqw]"${A("slide@0.9+0.5")}>${e(label)}</div>
      ${note ? `<div class="st-body text-slate-600 mt-[2cqw] max-w-[85%]"${A("fade@1.8+0.6")}>${e(note)}</div>` : ""}
    </div>`;

  // Two columns: do / don't, or compare. cols: [{h, items, tone:"good"|"bad"|"info"}]
  S.compare = (heading, cols, o = {}) => {
    const tone = { good: "bg-emerald-50 border-emerald-400 text-emerald-900", bad: "bg-rose-50 border-rose-400 text-rose-900", info: "bg-sky-50 border-sky-400 text-sky-900" };
    const start = o.start ?? 0.5;
    return `<div class="st-pad h-full flex flex-col justify-center bg-white">
      ${heading ? `<div class="st-h2 font-bold mb-[2cqw]"${A("slide@0+0.5")}>${e(heading)}</div>` : ""}
      <div class="grid grid-cols-${cols.length} gap-[2cqw]">${cols.map((c, i) => `
        <div class="border-l-[0.6cqw] rounded-[1cqw] p-[2cqw] ${tone[c.tone || "info"]}"${A(`slide@${start + i * (o.gap ?? 1.5)}+0.5`)}>
          <div class="st-h3 font-bold mb-[1cqw]">${e(c.h)}</div>
          <ul class="space-y-[0.8cqw] st-small">${c.items.map(x => `<li>${e(x)}</li>`).join("")}</ul>
        </div>`).join("")}</div></div>`;
  };

  // Visual on the left (svg string, viewBox 0 0 320 360), text on the right.
  S.split = (svgInner, heading, items, o = {}) => {
    const start = o.start ?? 1, gap = o.gap ?? 2.2;
    return `<div class="h-full grid grid-cols-2 bg-white">
      <div class="h-full" style="background:${o.bg || "#e2e8f0"}">
        <svg viewBox="0 0 320 360" class="block w-full h-full">${svgInner}</svg></div>
      <div class="st-pad flex flex-col justify-center">
        <div class="st-h2 font-bold mb-[1.5cqw]"${A("slide@0.2+0.5")}>${e(heading)}</div>
        <ul class="space-y-[1.2cqw]">${items.map((t, i) =>
          `<li class="st-small flex gap-[1cqw]"${A(`slide@${(start + i * gap).toFixed(2)}+0.5`)}><span class="text-amber-500">▸</span><span>${e(t)}</span></li>`).join("")}</ul>
      </div></div>`;
  };

  // ---------- top-down road drawing (640x360 svg coordinates; Singapore keeps LEFT) ----------
  const ROAD = "#475569", LINE = "#f8fafc";
  S.roadH = (y, w = 120, o = {}) =>
    `<rect x="${o.x0 ?? 0}" y="${y - w / 2}" width="${(o.x1 ?? 640) - (o.x0 ?? 0)}" height="${w}" fill="${ROAD}"/>
     ${o.centre === false ? "" : `<line x1="${o.x0 ?? 0}" y1="${y}" x2="${o.x1 ?? 640}" y2="${y}" stroke="${o.centreColor || LINE}" stroke-width="3" stroke-dasharray="${o.solid ? "0" : "22 16"}"/>`}`;
  S.roadV = (x, w = 120, o = {}) =>
    `<rect x="${x - w / 2}" y="${o.y0 ?? 0}" width="${w}" height="${(o.y1 ?? 360) - (o.y0 ?? 0)}" fill="${ROAD}"/>
     ${o.centre === false ? "" : `<line x1="${x}" y1="${o.y0 ?? 0}" x2="${x}" y2="${o.y1 ?? 360}" stroke="${o.centreColor || LINE}" stroke-width="3" stroke-dasharray="${o.solid ? "0" : "22 16"}"/>`}`;
  S.grass = (inner) => S.svg(inner, "#bbf7d0");

  // Vehicles are drawn pointing RIGHT (+x), centred on 0,0, so path movement can rotate them.
  S.car = (color = "#2563eb", o = {}) => `
    <rect x="-22" y="-11" width="44" height="22" rx="6" fill="${color}" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="4" y="-8" width="10" height="16" rx="2" fill="#bfdbfe" opacity=".9"/>
    <rect x="-16" y="-8" width="7" height="16" rx="2" fill="#bfdbfe" opacity=".7"/>
    ${o.indicate ? `<g data-a="blink@0+999"><circle cx="${o.indicate === "left" ? 19 : 19}" cy="${o.indicate === "left" ? -10 : 10}" r="3.5" fill="#f59e0b"/>
      <circle cx="-19" cy="${o.indicate === "left" ? -10 : 10}" r="3.5" fill="#f59e0b"/></g>` : ""}
    ${o.brake ? `<rect x="-23" y="-9" width="3" height="5" fill="#ef4444"/><rect x="-23" y="4" width="3" height="5" fill="#ef4444"/>` : ""}`;
  S.bus = (color = "#16a34a") => `
    <rect x="-40" y="-13" width="80" height="26" rx="4" fill="${color}" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="30" y="-10" width="7" height="20" rx="1" fill="#bfdbfe"/>`;
  S.lorry = (color = "#ea580c") => `
    <rect x="-42" y="-13" width="58" height="26" rx="2" fill="#e5e7eb" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="18" y="-12" width="22" height="24" rx="3" fill="${color}" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="31" y="-9" width="6" height="18" fill="#bfdbfe"/>`;
  S.bike = (color = "#7c3aed") => `
    <rect x="-14" y="-4" width="28" height="8" rx="4" fill="#1f2937"/>
    <circle cx="2" cy="0" r="6" fill="${color}" stroke="#0f172a"/>`;
  S.walker = (color = "#db2777") => `<circle r="7" fill="${color}" stroke="#0f172a" stroke-width="1.5"/><circle cx="3" r="3" fill="#fde68a"/>`;

  // An invisible motion path + a vehicle that follows it.
  S.route = (id, d, show) => `<path id="${id}" d="${d}" fill="none" ${show ? `stroke="${show}" stroke-width="3" stroke-dasharray="6 6"` : `stroke="none"`}/>`;
  S.mover = (pathId, inner, spec) => `<g data-path="#${pathId}"${A(spec)}>${inner}</g>`;
  S.at = (x, y, inner, spec, r) => `<g${P(x, y, r)}${A(spec)}>${inner}</g>`;

  S.label = (x, y, str, o = {}) => `<g${P(x, y)}${A(o.a)}>
    <rect x="${-(str.length * (o.size || 16) * 0.3) - 10}" y="${-(o.size || 16) * 0.9}" width="${str.length * (o.size || 16) * 0.6 + 20}" height="${(o.size || 16) * 1.5}" rx="6"
      fill="${o.bg || "#0f172a"}" opacity=".88"/>
    <text y="${(o.size || 16) * 0.2}" text-anchor="middle" font-size="${o.size || 16}" font-weight="700" fill="${o.fill || "#fff"}"
      font-family="ui-sans-serif,system-ui,sans-serif">${e(str)}</text></g>`;

  S.tick = (x, y, spec) => S.at(x, y, `<circle r="16" fill="#16a34a"/><path d="M-7 0 l5 6 l10 -12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`, spec);
  S.cross = (x, y, spec) => S.at(x, y, `<circle r="16" fill="#dc2626"/><path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, spec);

  SGDT.S = S;
})();
