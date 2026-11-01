// Original SVG traffic-sign drawings (standard shapes/colours, our own artwork).
// Every sign is drawn centred on 0,0 at roughly 100x100 units. Glyphs are SVG drawn in the same space.
(function () {
  const S = SGDT.S, A = S.A, e = SGDT.esc;
  const C = { red: "#d7262e", blue: "#0ea5e9", navy: "#1e3a8a", green: "#15803d", brown: "#7c4a1e", black: "#111", white: "#fff", yellow: "#facc15" };

  const sign = {};
  sign.C = C;

  // ---- base shapes; `g` is the glyph svg ----
  sign.mandatory = g => `<circle r="50" fill="${C.blue}" stroke="#0f172a" stroke-width="2.5"/><g fill="#fff" stroke="#fff">${g}</g>`;
  sign.prohibit = g => `<circle r="50" fill="#fff"/><g>${g}</g><circle r="44" fill="none" stroke="${C.red}" stroke-width="12"/><circle r="50" fill="none" stroke="#0f172a" stroke-width="1"/>`;
  sign.prohibitSlash = g => `<circle r="50" fill="#fff"/><g>${g}</g><circle r="44" fill="none" stroke="${C.red}" stroke-width="12"/>
    <line x1="-31" y1="-31" x2="31" y2="31" stroke="${C.red}" stroke-width="11"/><circle r="50" fill="none" stroke="#0f172a" stroke-width="1"/>`;
  sign.noEntry = () => `<circle r="50" fill="${C.red}" stroke="#0f172a" stroke-width="1"/><rect x="-36" y="-9" width="72" height="18" fill="#fff"/>`;
  sign.stop = () => {
    const pts = [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return `${(50 * Math.cos(a)).toFixed(1)},${(50 * Math.sin(a)).toFixed(1)}`; }).join(" ");
    const inner = [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return `${(45 * Math.cos(a)).toFixed(1)},${(45 * Math.sin(a)).toFixed(1)}`; }).join(" ");
    return `<polygon points="${pts}" fill="#fff" stroke="#0f172a" stroke-width="1"/><polygon points="${inner}" fill="${C.red}"/>
      <text y="9" text-anchor="middle" font-size="27" font-weight="800" fill="#fff" font-family="Arial,Helvetica,sans-serif">STOP</text>`;
  };
  sign.giveWay = (txt = "") => `<polygon points="-52,-40 52,-40 0,50" fill="${C.red}" stroke="#0f172a" stroke-width="1"/>
    <polygon points="-36,-31 36,-31 0,32" fill="#fff"/>${txt ? `<text y="-12" text-anchor="middle" font-size="11" font-weight="800" font-family="Arial,Helvetica,sans-serif">${e(txt)}</text>` : ""}`;
  // Warning: white triangle, red border, black glyph (glyph area roughly x -22..22, y -12..30)
  sign.warning = g => `<polygon points="0,-50 54,44 -54,44" fill="${C.red}" stroke="#0f172a" stroke-width="1" stroke-linejoin="round"/>
    <polygon points="0,-30 38,35 -38,35" fill="#fff"/><g fill="#111" stroke="#111">${g}</g>`;
  // Rectangular panel: (w, h, bg, glyph, border colour)
  sign.panel = (w, h, bg, g = "", border = "#fff") =>
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="${bg}" stroke="${border}" stroke-width="3"/>
     <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="none" stroke="#0f172a" stroke-width="1"/>${g}`;
  sign.square = (bg, g, border) => sign.panel(96, 96, bg, g, border);

  // ---- common glyph pieces ----
  sign.txt = (str, o = {}) => `<text x="${o.x || 0}" y="${o.y ?? 12}" text-anchor="middle" font-size="${o.size || 34}" font-weight="${o.weight || 800}"
      fill="${o.fill || "#111"}" stroke="none" font-family="Arial,Helvetica,sans-serif">${e(str)}</text>`;
  // Straight arrow pointing up, centred; rotate with deg (90 = right)
  sign.arrow = (deg = 0, o = {}) => `<g transform="rotate(${deg})${o.scale ? ` scale(${o.scale})` : ""}" stroke="none" fill="${o.fill || "currentColor"}">
      <polygon points="0,-34 22,-8 8,-8 8,32 -8,32 -8,-8 -22,-8"/></g>`;
  // Arrow that goes up then bends right (mirror for left)
  sign.bendArrow = (dir = "right", o = {}) => `<g transform="${dir === "left" ? "scale(-1 1)" : ""}" fill="none" stroke="${o.stroke || "#fff"}" stroke-width="11" stroke-linejoin="round">
      <path d="M-10 32 V-4 Q-10 -14 0 -14 H14"/><polygon points="12,-30 34,-14 12,2" fill="${o.stroke || "#fff"}" stroke="none"/></g>`;

  // ---- scene layouts for signs ----
  // One sign large on the left, its name + meaning appearing on the right.
  S.signCard = (signSvg, name, meaning, tip, o = {}) => `
    <div class="h-full grid grid-cols-[2fr_3fr] bg-white">
      <div class="h-full flex items-center justify-center" style="background:${o.bg || "#f1f5f9"}">
        <svg viewBox="-70 -70 140 140" class="w-[80%] h-[80%]"><g${A("pop@0.2+0.6")}>${signSvg}</g></svg></div>
      <div class="st-pad flex flex-col justify-center">
        ${o.kicker ? `<div class="st-kicker text-amber-600 font-semibold uppercase tracking-wider"${A("fade@0.3+0.5")}>${e(o.kicker)}</div>` : ""}
        <div class="st-h2 font-bold"${A("slide@0.6+0.5")}>${e(name)}</div>
        <div class="st-body text-slate-700 mt-[1.2cqw]"${A("slide@1.4+0.5")}>${e(meaning)}</div>
        ${tip ? `<div class="st-small mt-[2cqw] bg-amber-50 border-l-[0.5cqw] border-amber-400 p-[1.2cqw] rounded"${A("slide@3+0.5")}>💡 ${e(tip)}</div>` : ""}
      </div></div>`;

  // A grid of signs that pop in one by one, each with a short label. items: [{svg, label}]
  S.signGrid = (heading, items, o = {}) => {
    const start = o.start ?? 0.8, gap = o.gap ?? 1.6, cols = o.cols || Math.min(items.length, 4);
    return `<div class="st-pad h-full flex flex-col justify-center bg-white">
      ${heading ? `<div class="st-h2 font-bold mb-[1.5cqw]"${A("slide@0+0.5")}>${e(heading)}</div>` : ""}
      <div class="grid gap-[1.5cqw]" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${items.map((it, i) => `
        <div class="flex flex-col items-center text-center"${A(`pop@${(start + i * gap).toFixed(2)}+0.5`)}>
          <svg viewBox="-60 -60 120 120" class="w-[70%] aspect-square">${it.svg}</svg>
          <div class="st-small font-semibold mt-[0.6cqw] leading-tight">${e(it.label)}</div>
          ${it.sub ? `<div class="st-tiny text-slate-500 leading-tight">${e(it.sub)}</div>` : ""}
        </div>`).join("")}</div></div>`;
  };

  // Standalone sign picture for flashcards / question images
  S.cardSign = signSvg => `<svg viewBox="-60 -60 120 120" class="w-full h-full">${signSvg}</svg>`;

  SGDT.sign = sign;
})();
