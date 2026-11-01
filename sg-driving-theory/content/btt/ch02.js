// Chapter 2: Warning signs (BTT printed pp. 14–18)
(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A, C = sign.C;
  const K = "#111";

  // ---------- local glyphs (our own simple drawings, inside the warning triangle) ----------
  const at = (x, y, g, s = 1, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ""} scale(${s})">${g}</g>`;
  const road = (d, w = 7) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const mirror = g => `<g transform="scale(-1 1)">${g}</g>`;
  const blackArrow = (x, y, deg, s = 0.42) => at(x, y, sign.arrow(deg, { fill: K }), s);

  // Simple stick person; walking or standing
  const person = (o = {}) => {
    const legs = o.stand ? "M0 3 L-3 15 M0 3 L3 15" : "M0 3 L-6 15 M0 3 L5 15";
    const arms = o.stand ? "M0 -8 L-5 2 M0 -8 L5 2" : "M0 -8 L-6 -1 M0 -8 L6 -2";
    return `<circle cx="0" cy="-15" r="4" fill="${K}" stroke="none"/>
      <path d="M0 -10 L0 3 ${legs} ${arms}${o.stick ? " M6 -2 L8 15" : ""}" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`;
  };
  const carRear = fill => `<g fill="${fill}" stroke="none">
      <path d="M-10 -6 L-7 -15 H7 L10 -6 Z"/><rect x="-14" y="-7" width="28" height="13" rx="2"/>
      <rect x="-13" y="5" width="6" height="6" rx="1"/><rect x="7" y="5" width="6" height="6" rx="1"/>
      <path d="M-7 -7 L-5 -12 H5 L7 -7 Z" fill="#fff"/></g>`;
  const carSide = () => `<g fill="${K}" stroke="none"><path d="M-14 2 V-4 L-8 -5 L-4 -11 H6 L10 -5 L14 -4 V2 Z"/>
      <circle cx="-8" cy="3" r="3.5" stroke="#fff" stroke-width="1.2"/><circle cx="8" cy="3" r="3.5" stroke="#fff" stroke-width="1.2"/></g>`;
  const waves = (x, y, n = 3) => `<path d="M${x} ${y} ${"q3 -4 6 0 q3 4 6 0 ".repeat(n)}" fill="none" stroke="${K}" stroke-width="3"/>`;

  // Roundabout: three curved arrows chasing each other clockwise
  const roundabout = () => {
    const cx = 0, cy = 11, r = 13, pt = deg => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
    return [0, 120, 240].map(a0 => {
      const [x1, y1] = pt(a0 + 15), [x2, y2] = pt(a0 + 95);
      const tip = pt(a0 + 112), back = a0 + 95;
      const nx = Math.cos(back * Math.PI / 180), ny = Math.sin(back * Math.PI / 180);
      const b1 = [x2 + nx * 6, y2 + ny * 6], b2 = [x2 - nx * 6, y2 - ny * 6];
      const f = v => v.toFixed(1);
      return `<path d="M${f(x1)} ${f(y1)} A${r} ${r} 0 0 1 ${f(x2)} ${f(y2)}" fill="none" stroke="${K}" stroke-width="5"/>
        <polygon points="${f(b1[0])},${f(b1[1])} ${f(b2[0])},${f(b2[1])} ${f(tip[0])},${f(tip[1])}" stroke="none"/>`;
    }).join("");
  };

  const G = {
    rightBend: () => road("M-6 30 V8 Q-6 -6 8 -6 H13", 8),
    seriesBends: () => road("M-10 30 C-10 18 10 22 10 10 C10 0 -4 2 -4 -12", 7),
    cross: () => road("M0 -12 V30 M-17 12 H17", 8),
    tJunction: () => road("M0 30 V2 M-15 2 H15", 9),
    sideRight: () => road("M-4 -12 V30 M-4 9 H15", 8),
    yBoth: () => road("M0 30 V12 L-12 -4 M0 12 L12 -4", 8),
    yRight: () => road("M-4 30 V-12 M-4 14 L12 -2", 8),
    merging: () => road("M5 30 V-12 M-17 30 L5 6", 8),
    staggered: () => road("M0 -12 V30 M0 3 H14 M0 20 H-18", 8),
    twoWay: () => blackArrow(-9, 10, 0) + blackArrow(9, 10, 180),
    twoWayAcross: () => blackArrow(0, 4, 90, 0.36) + blackArrow(0, 21, -90, 0.36),
    lanesMerge: () => blackArrow(-9, 11, 30, 0.38) + blackArrow(9, 11, 0, 0.38),
    narrowsRight: () => road("M-10 30 V-8 M12 30 V14 L4 3 V-8", 6),
    narrowsBoth: () => road("M-13 30 V15 L-5 3 V-8 M13 30 V15 L5 3 V-8", 6),
    dualEnds: () => road("M0 -12 V3 Q0 9 -11 15 V30 M0 3 Q0 9 11 15 V30", 7),
    lights: () => `<rect x="-8" y="-13" width="16" height="42" rx="4" stroke="none"/>
      <circle cy="-4" r="5" fill="${C.red}" stroke="none"/><circle cy="8" r="5" fill="#f59e0b" stroke="none"/><circle cy="20" r="5" fill="#16a34a" stroke="none"/>`,
    crossing: () => at(0, 8, person(), 1.05) + `<path d="M-24 28 H24" stroke="${K}" stroke-width="3" stroke-dasharray="5 4"/>`,
    erp: () => sign.txt("E|R|P", { y: 25, size: 17 }),
    expressway: () => `<polygon points="-26,30 -4,-2 4,-2 26,30" stroke="none"/>
      <path d="M0 2 V30" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>
      <rect x="-22" y="6" width="44" height="3" fill="#fff" stroke="none"/><rect x="-20" y="1" width="40" height="5" stroke="none"/>`,
    slippery: () => at(0, -1, carRear(K), 0.6) + road("M-5 10 q4 4 0 8 q-4 4 0 8 M5 10 q4 4 0 8 q-4 4 0 8", 2.5),
    gated: () => `<g stroke="${K}" stroke-width="3.5" fill="none"><path d="M-22 12 H22 M-22 23 H22"/>
      ${[-18, -9, 0, 9, 18].map(x => `<path d="M${x} 29 V6 l-3 4 M${x} 6 l3 4"/>`).join("")}</g>`,
    train: () => `<g stroke="none"><rect x="-18" y="7" width="26" height="13" rx="3"/><rect x="6" y="-1" width="13" height="21"/>
      <rect x="-15" y="0" width="6" height="8"/><circle cx="-11" cy="-6" r="4"/><circle cx="-4" cy="-10" r="3.5"/>
      <rect x="-20" y="19" width="40" height="4"/></g>
      ${[-12, -2, 12].map(x => `<circle cx="${x}" cy="25" r="4.5" stroke="#fff" stroke-width="1.5"/>`).join("")}`,
    uneven: () => `<path d="M-30 30 V27 Q-20 10 -10 27 H6 Q16 10 26 27 H30 V30 Z" stroke="none"/>`,
    hump: () => `<path d="M-30 30 V27 H-14 Q0 8 14 27 H30 V30 Z" stroke="none"/>`,
    slopeUp: () => `<polygon points="-34,33 34,33 34,4" stroke="none"/>` + at(6, 13, carSide(), 0.75, -23),
    slopeDown: () => `<polygon points="-34,4 -34,33 34,33" stroke="none"/>` + at(-6, 13, carSide(), 0.75, 23),
    quay: () => `<rect x="-30" y="12" width="30" height="20" stroke="none"/>` + at(6, 8, carSide(), 0.75, 35) + waves(2, 26, 3),
    children: () => at(-7, 11, person(), 0.95) + at(8, 15, person(), 0.72),
    pedInRoad: () => at(-5, 9, person({ stand: true }), 1.1) + at(11, 16, person({ stand: true }), 0.7),
    elderly: () => at(-7, 11, person({ stand: true, stick: true }), 0.95) + at(8, 11, person({ stand: true }), 0.95),
    horse: () => `<g stroke="none"><ellipse cx="-3" cy="13" rx="14" ry="6"/><path d="M7 11 L13 -3 L22 1 L20 4 L14 3 L12 13 Z"/></g>
      <path d="M-13 15 L-15 29 M-7 16 L-7 29 M2 16 L3 29 M8 15 L10 29 M-16 11 L-24 20" fill="none" stroke="${K}" stroke-width="3"/>`,
    plane: () => at(0, 12, `<g stroke="none"><ellipse rx="21" ry="3.6"/><polygon points="-4,0 -12,-16 -6,-16 8,0"/><polygon points="-4,0 -12,16 -6,16 8,0"/>
      <polygon points="-17,0 -22,-7 -19,-7 -12,0"/><polygon points="-17,0 -22,7 -19,7 -12,0"/></g>`, 1, -28),
    uTurn: () => road("M-9 30 V6 A9 9 0 0 1 9 6 V16", 6) + `<polygon points="2,16 16,16 9,27" stroke="none"/>`,
    uTurnOpp: () => road("M9 -6 V12 A9 9 0 0 1 -9 12 V2", 6) + `<polygon points="-16,2 -2,2 -9,-9" stroke="none"/>`,
  };

  // ---------- signs ----------
  const W = g => sign.warning(g);
  const speed = n => sign.prohibit(sign.txt(String(n), { y: 13, size: 38, weight: 700 }));
  const txtLines = (lines, y0, size, gap, fill = "#fff") => lines.map((t, i) => sign.txt(t, { y: y0 + i * gap, size, fill })).join("");
  // White rectangular plate with a small warning triangle and words underneath
  const plate = (glyph, lines) => sign.panel(84, 116, "#fff", at(0, -30, W(glyph), 0.46) + txtLines(lines, lines.length > 2 ? 10 : 18, lines.length > 2 ? 13 : 16, lines.length > 2 ? 15 : 18, K), "#cbd5e1");
  const blueBox = (y, h, lines, size) => `<rect x="-34" y="${y}" width="68" height="${h}" rx="3" fill="${C.navy}" stroke="#fff" stroke-width="2"/>`
    + txtLines(lines, y + size + 2, size, size + 2);

  const SG = {
    rightBend: () => W(G.rightBend()),
    leftBend: () => W(mirror(G.rightBend())),
    seriesA: () => W(G.seriesBends()),
    seriesB: () => W(mirror(G.seriesBends())),
    cross: () => W(G.cross()),
    tJunction: () => W(G.tJunction()),
    sideRight: () => W(G.sideRight()),
    sideLeft: () => W(mirror(G.sideRight())),
    yBoth: () => W(G.yBoth()),
    yRight: () => W(G.yRight()),
    yLeft: () => W(mirror(G.yRight())),
    merging: () => W(G.merging()),
    staggered: () => W(G.staggered()),
    twoWay: () => W(G.twoWay()),
    twoWayAcross: () => W(G.twoWayAcross()),
    lanesMerge: () => W(G.lanesMerge()),
    narrowsRight: () => W(G.narrowsRight()),
    narrowsLeft: () => W(mirror(G.narrowsRight())),
    narrowsBoth: () => W(G.narrowsBoth()),
    dualEnds: () => W(G.dualEnds()),
    roundabout: () => W(roundabout()),
    lights: () => W(G.lights()),
    crossing: () => W(G.crossing()),
    erp: () => W(G.erp()),
    expressway: () => W(G.expressway()),
    breakdown: () => W(""),
    slippery: () => W(G.slippery()),
    gated: () => W(G.gated()),
    ungated: () => W(G.train()),
    uneven: () => W(G.uneven()),
    hump: () => W(G.hump()),
    slopeUp: () => W(G.slopeUp()),
    slopeDown: () => W(G.slopeDown()),
    quay: () => W(G.quay()),
    children: () => W(G.children()),
    animals: () => W(G.horse()),
    aircraft: () => W(G.plane()),
    pedInRoad: () => W(G.pedInRoad()),
    elderly: () => plate(G.elderly(), ["Elderly", "People"]),
    raisedZebra: () => plate(G.crossing(), ["Raised", "Zebra", "Crossing"]),
    uTurn: () => W(G.uTurn()),
    uTurnOpp: () => W(G.uTurnOpp()),
    friendly: () => `<path d="M-22 -36 A22 22 0 0 1 22 -36 Z" fill="${C.yellow}" stroke="#0f172a" stroke-width="1"/>
      <circle cx="-7" cy="-45" r="2" fill="${K}"/><circle cx="7" cy="-45" r="2" fill="${K}"/><path d="M-7 -40 Q0 -36 7 -40" fill="none" stroke="${K}" stroke-width="1.5"/>`
      + blueBox(-35, 46, ["Friendly", "Streets", "Slow Down"], 11) + at(0, 33, speed(40), 0.34),
    schoolZone40: () => at(0, -24, sign.panel(56, 54, "#f59e0b", at(0, -6, W(G.children()), 0.42) + sign.txt("School Zone", { y: 22, size: 8 }), "#fff"))
      + at(0, 33, speed(40), 0.36),
    schoolStart: () => `<rect x="-34" y="-56" width="68" height="56" rx="4" fill="${C.yellow}" stroke="#0f172a" stroke-width="1"/>`
      + at(0, -27, W(G.children()), 0.5) + blueBox(2, 52, ["School", "Zone", "Drive Carefully"], 12).replace(/font-size="12"([^>]*)>Drive Carefully/, 'font-size="9"$1>Drive Carefully'),
    silver: () => `<rect x="-34" y="-58" width="68" height="42" rx="4" fill="#fff" stroke="#0f172a" stroke-width="1"/>`
      + at(0, -36, W(G.elderly()), 0.38) + blueBox(-14, 34, ["Silver Zone", "Slow Down"], 11) + at(0, 39, speed(30), 0.32),
  };

  const big = (svg, s) => `<g transform="translate(160 180) scale(${s})">${svg}</g>`;

  SGDT.addChapter("btt", {
    n: 2,
    title: "Warning signs",
    pages: "14–18",
    summary: "Red triangles that warn of bends, junctions, narrowing roads, crossings, slopes, hazards and special zones.",
    targetMin: 7,
    scenes: [
      { id: "intro", title: "Signs that warn you",
        text: "Welcome to road signs, part two. This chapter is all about warning signs. They tell you about a hazard ahead so that you have time to slow down and get ready.",
        visual: () => S.title("Chapter 2 · Signs", "Warning signs", "Triangles that tell you what is coming up.") },

      { id: "triangle-rule", title: "Triangle = take care",
        text: "Warning signs are triangles with a red border and a black picture. Whatever the picture shows, the first thing to do is the same: take extra care and slow down as you approach. Then read the picture to see what the hazard is.",
        visual: () => S.split(`<g${A("pop@0.3+0.6")}>${big(SG.rightBend(), 2.4)}</g>`, "Red triangle = warning", [
          "Point up, red border, black picture",
          "Take extra care and slow down",
          "The picture tells you the hazard",
        ], { start: 2, gap: 3.5 }) },

      { id: "bends", title: "Bends",
        text: "A curved line shows a bend in the road. This one bends right, this one bends left, and a wiggly line warns of a series of bends. The direction of the first curve shows which way the road turns first.",
        visual: () => S.signGrid("Bends ahead", [
          { svg: SG.rightBend(), label: "Right bend" },
          { svg: SG.leftBend(), label: "Left bend" },
          { svg: SG.seriesA(), label: "Series of bends" },
          { svg: SG.seriesB(), label: "Series of bends" },
        ], { start: 2, gap: 2.2 }) },

      { id: "bend-rules", title: "What to do at a bend", dur: 15,
        text: "At any bend, slow down and keep left. You cannot see far around a bend, so do not overtake, do not make a U-turn, and do not park there.",
        visual: () => S.svg(
          `<rect width="640" height="360" fill="#bbf7d0"/>` +
          `<path d="M150 400 L150 230 Q150 110 270 110 L700 110" fill="none" stroke="#475569" stroke-width="110"/>` +
          `<path d="M150 400 L150 230 Q150 110 270 110 L700 110" fill="none" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>` +
          S.at(285, 240, `<g transform="scale(0.55)">${SG.rightBend()}</g>`, "pop@0.3+0.5") +
          S.route("bd1", "M 122 420 L 122 235 Q 122 82 270 82 L 700 82") +
          S.mover("bd1", S.car("#2563eb"), "move@0.8+8") +
          S.label(470, 200, "Slow down", { a: "fade@2+0.4" }) +
          S.label(470, 240, "Keep left", { a: "fade@4+0.4" }) +
          S.label(470, 280, "No overtaking, U-turns or parking", { a: "fade@6+0.4" })) },

      { id: "junctions", title: "Junctions",
        text: "Thick black lines show the shape of a junction ahead. A plus sign is a cross junction: watch for traffic approaching it. A T is a T junction. A side road on the right or left warns of vehicles coming out from that side.",
        visual: () => S.signGrid("Junction shapes", [
          { svg: SG.cross(), label: "Cross junction" },
          { svg: SG.tJunction(), label: "T junction" },
          { svg: SG.sideRight(), label: "Side road", sub: "vehicles from the right" },
          { svg: SG.sideLeft(), label: "Side road", sub: "vehicles from the left" },
        ], { start: 2, gap: 2.6 }) },

      { id: "t-junction", title: "T junction",
        text: "The T junction sign means your road ends ahead and meets a road across it. Slow down, and be ready to give way to traffic from both the right and the left.",
        visual: () => S.signCard(SG.tJunction(), "T junction", "Your road ends at a road crossing in front. Slow down and give way to traffic from the right and left.", "The thick line on your side ends at the bar.", { kicker: "Warning" }) },

      { id: "y-junctions", title: "Y junctions & merging traffic",
        text: "A Y shape means a Y junction, with traffic joining from both sides. When only one arm branches off, traffic may join from that side only, right or left. Merging traffic shows a road joining yours from the left, so watch for vehicles moving in.",
        visual: () => S.signGrid("Roads joining at an angle", [
          { svg: SG.yBoth(), label: "Y junction", sub: "joining from right and left" },
          { svg: SG.yRight(), label: "Y junction", sub: "joining from the right" },
          { svg: SG.yLeft(), label: "Y junction", sub: "joining from the left" },
          { svg: SG.merging(), label: "Merging traffic", sub: "joining from the left" },
        ], { start: 2.5, gap: 2.8 }) },

      { id: "staggered", title: "Staggered junction",
        text: "Here side roads join from the right and the left, but not opposite each other: they are offset. This is a staggered junction. Slow down and look out for vehicles from both sides.",
        visual: () => S.signCard(SG.staggered(), "Staggered junction", "Side roads join from the right and the left, a little apart. Watch for vehicles from both sides.", "Two arms, at different heights.", { kicker: "Warning" }) },

      { id: "two-way", title: "Two-way traffic & lanes",
        text: "Arrows show traffic flow. Up and down arrows mean two-way traffic ahead: keep left and expect oncoming vehicles. Side-to-side arrows mean two-way traffic crossing a one-way road. Two arrows coming together mean lanes merging. And a divided road joining into one means the dual carriageway ends.",
        visual: () => S.signGrid("Traffic flow changes", [
          { svg: SG.twoWay(), label: "Two-way traffic ahead", sub: "keep left, expect oncoming" },
          { svg: SG.twoWayAcross(), label: "Two-way traffic across a one-way road", sub: "traffic from right and left" },
          { svg: SG.lanesMerge(), label: "Lanes merging", sub: "from right or left" },
          { svg: SG.dualEnds(), label: "Dual carriageway ends", sub: "keep left, expect oncoming" },
        ], { start: 3, gap: 3.2 }) },

      { id: "narrows", title: "Road narrows",
        text: "When the lines squeeze in, the road gets narrower ahead, either on one side or on both sides. Slow down, and do not overtake, make a U-turn or park, because there is less room for everyone.",
        visual: () => S.signGrid("Less room ahead", [
          { svg: SG.narrowsRight(), label: "Road narrows on one side" },
          { svg: SG.narrowsLeft(), label: "Road narrows on one side" },
          { svg: SG.narrowsBoth(), label: "Road narrows on both sides" },
        ], { start: 2, gap: 2.4 }) },

      { id: "roundabout", title: "Roundabout",
        text: "Three arrows chasing each other in a circle warn of a roundabout ahead. Slow down and stop if you need to. Give way to traffic coming from your right, which is already on the roundabout.",
        visual: () => S.signCard(SG.roundabout(), "Roundabout", "Slow down, stop if necessary, and give way to traffic on your right.", "Traffic goes clockwise, so it comes at you from the right.", { kicker: "Warning" }) },

      { id: "lights-crossing", title: "Traffic lights & crossings",
        text: "A set of traffic lights in the triangle means light signals ahead: slow down, as the lights may change. A person walking over a dashed line warns of a pedestrian crossing: slow down and stop for people crossing there.",
        visual: () => S.signGrid("Be ready to stop", [
          { svg: SG.lights(), label: "Light signals ahead", sub: "lights may change" },
          { svg: SG.crossing(), label: "Pedestrian crossing ahead", sub: "stop for pedestrians" },
        ], { start: 2, gap: 4 }) },

      { id: "erp-expressway", title: "ERP & expressway ahead",
        text: "The ERP sign warns that you are coming to an Electronic Road Pricing zone. If you enter it during restricted hours, you pay a road user charge. The expressway sign warns of an expressway ahead, where certain types of vehicle are not allowed.",
        visual: () => S.signGrid("Coming up", [
          { svg: SG.erp(), label: "ERP zone ahead", sub: "pay a charge during restricted hours" },
          { svg: SG.expressway(), label: "Expressway ahead", sub: "some vehicles not allowed" },
        ], { start: 2, gap: 6 }) },

      { id: "breakdown", title: "Vehicle breakdown sign",
        text: "An empty red triangle is the vehicle breakdown sign. It is the one you carry yourself. If your vehicle breaks down, place it on the road at least 20 metres behind your vehicle to warn traffic coming up behind.",
        visual: () => S.signCard(SG.breakdown(), "Vehicle breakdown sign", "Place it at least 20 metres behind your broken-down vehicle.", "An empty triangle: your own portable warning.", { kicker: "Warning" }) },

      { id: "breakdown-demo", title: "Placing the triangle", dur: 13,
        text: "Here the blue car has broken down. The driver walks back and sets the triangle at least 20 metres behind it, giving drivers behind plenty of warning to slow down and pass safely.",
        visual: () => S.grass(
          S.roadH(200, 130) +
          S.at(500, 167, S.car("#2563eb") + `<g data-a="blink@0+30"><circle cx="19" cy="-10" r="3.5" fill="#f59e0b"/><circle cx="19" cy="10" r="3.5" fill="#f59e0b"/><circle cx="-19" cy="-10" r="3.5" fill="#f59e0b"/><circle cx="-19" cy="10" r="3.5" fill="#f59e0b"/></g>`, "") +
          S.route("bk1", "M 500 138 L 240 138") +
          S.mover("bk1", S.walker(), "move@1+3.5") +
          S.at(240, 165, `<g transform="scale(0.3)">${SG.breakdown()}</g>`, "pop@4.6+0.5") +
          `<g${A("fade@5.4+0.5")}><path d="M240 250 H500 M240 242 V258 M500 242 V258" stroke="#0f172a" stroke-width="3"/></g>` +
          S.label(370, 290, "at least 20 m", { a: "fade@5.6+0.5" }) +
          S.route("bk2", "M -60 167 L 140 167 C 200 167 220 233 280 233 L 700 233") +
          S.mover("bk2", S.car("#f59e0b"), "move@7+5.5")) },

      { id: "road-surface", title: "Road surface",
        text: "Some signs warn about the road surface. A car with wavy tracks means slippery road: slow down and drive carefully. Two bumps mean uneven road, and one bump means a road hump ahead. For both, slow down, keep left and do not overtake.",
        visual: () => S.signGrid("Watch the surface", [
          { svg: SG.slippery(), label: "Slippery road" },
          { svg: SG.uneven(), label: "Uneven road" },
          { svg: SG.hump(), label: "Road hump ahead" },
        ], { start: 2, gap: 3.5 }) },

      { id: "level-crossings", title: "Level crossings",
        text: "A level crossing is where the road crosses a railway. A fence or gate picture means a gated crossing: slow down, as the gate may be closing. A train picture means there is no gate, so slow down and watch for an approaching train.",
        visual: () => S.compare("Gate or no gate?", [
          { h: "Gate picture = gated", tone: "info", items: ["Slow down", "Watch for the gate closing"] },
          { h: "Train picture = ungated", tone: "bad", items: ["Slow down", "Nothing will stop you: watch for the train"] },
        ], { start: 2, gap: 4 }) },

      { id: "level-signs", title: "Level crossing signs", dur: 7,
        text: "Here are the two signs side by side. Fence for a gate, train for no gate.",
        visual: () => S.signGrid("", [
          { svg: SG.gated(), label: "Gated level crossing" },
          { svg: SG.ungated(), label: "Ungated level crossing" },
        ], { start: 0.5, gap: 1.5 }) },

      { id: "slopes", title: "Steep slopes",
        text: "A black wedge shows a steep slope, going up or going down. On either one, keep left and change to a lower gear. Do not overtake, make a U-turn or park on the slope.",
        visual: () => S.signGrid("Steep hills", [
          { svg: SG.slopeUp(), label: "Steep upward slope", sub: "lower gear, keep left" },
          { svg: SG.slopeDown(), label: "Steep downward slope", sub: "lower gear, keep left" },
        ], { start: 2, gap: 3 }) },

      { id: "quay", title: "Quay or river bank",
        text: "A car tipping off an edge into water warns that the road leads to a quay, a river bank or the sea. The road ends ahead, so slow down.",
        visual: () => S.signCard(SG.quay(), "Road leading to quay, river bank or sea", "The road ends ahead at the water. Slow down.", "Car + water = the road runs out.", { kicker: "Warning" }) },

      { id: "people", title: "People on the road",
        text: "Several signs warn about people. Two children walking: watch for children crossing. An adult and child standing: pedestrians in the road ahead. A plate saying Elderly People: watch for elderly or handicapped pedestrians. Raised Zebra Crossing: stop for pedestrians on the raised crossing.",
        visual: () => S.signGrid("Watch for pedestrians", [
          { svg: SG.children(), label: "Children" },
          { svg: SG.pedInRoad(), label: "Pedestrians in road ahead" },
          { svg: SG.elderly(), label: "Elderly or handicapped pedestrians" },
          { svg: SG.raisedZebra(), label: "Raised zebra crossing ahead" },
        ], { start: 2.5, gap: 3.2 }) },

      { id: "animals-aircraft", title: "Animals & aircraft",
        text: "An animal in the triangle means animals may be on the road, so slow down. An aeroplane means low-flying aircraft ahead: be ready for sudden loud noise so it does not startle you.",
        visual: () => S.signGrid("Not just traffic", [
          { svg: SG.animals(), label: "Animals", sub: "slow down" },
          { svg: SG.aircraft(), label: "Low flying aircraft", sub: "sudden noise" },
        ], { start: 1.5, gap: 4.5 }) },

      { id: "u-turns", title: "U-turn ahead",
        text: "A hooked line warns of a U-turn ahead for vehicles. When the U is turned the other way, the U-turning vehicles come from the opposite direction, so watch for them swinging round in front of you.",
        visual: () => S.signGrid("U-turns", [
          { svg: SG.uTurn(), label: "U-turn ahead" },
          { svg: SG.uTurnOpp(), label: "U-turn ahead", sub: "from the opposite direction" },
        ], { start: 1.5, gap: 4 }) },

      { id: "zones", title: "Friendly Streets, school & silver zones",
        text: "Some areas are marked as special zones. Friendly Streets: look out for people on active mobility devices crossing. School zone: look out for children walking or crossing. Silver zone: look out for elderly pedestrians crossing.",
        visual: () => S.signGrid("Special zones", [
          { svg: SG.friendly(), label: "Start of Friendly Streets" },
          { svg: SG.schoolZone40(), label: "School zone, 40 km/h" },
          { svg: SG.schoolStart(), label: "Start of school zone" },
          { svg: SG.silver(), label: "Start of silver zone" },
        ], { start: 2, gap: 3 }) },

      { id: "zone-speeds", title: "Zone speed limits",
        text: "These zones come with lower speeds. In Friendly Streets you must not go above 40 kilometres per hour. School zones and silver zones have a speed-limit sign attached, and you must not go above the limit it shows.",
        visual: () => S.points("Slower in the zones", [
          { t: "Friendly Streets: no more than 40 km/h", icon: "🚲" },
          { t: "School zone: obey the attached limit (e.g. 40 km/h)", icon: "🏫" },
          { t: "Silver zone: obey the attached limit", icon: "👵" },
        ], { start: 1.5, gap: 3.5 }) },

      { id: "recap", title: "Recap",
        text: "Let us recap. Every red triangle means slow down and take care. At bends, narrow roads and steep slopes, keep left and do not overtake, U-turn or park. At a roundabout give way to the right. Put your breakdown triangle at least 20 metres behind your vehicle.",
        visual: () => S.points("Recap", [
          { t: "Red triangle: slow down, take extra care", icon: "⚠️" },
          { t: "Bends, narrowing, steep slopes: keep left, no overtaking, U-turns or parking", icon: "↪️" },
          { t: "Roundabout: give way to traffic on the right", icon: "🔄" },
          { t: "Breakdown triangle: at least 20 m behind", icon: "🔺" },
          { t: "Zones: watch for people and obey the lower limit", icon: "🏫" },
        ], { start: 1, gap: 3 }) },
    ],

    checkpoints: [
      { after: "roundabout",
        q: "You see a warning sign showing a divided road joining into one. What should you expect, and do?",
        o: ["The road is about to split into two separate roads", "A one-way street begins, so all traffic goes your way", "The dual carriageway ends: keep left and watch for oncoming traffic", "Lanes merge, so speed up to get in front"], a: 2,
        e: "Dual carriageway ends means there is no longer a divider between you and oncoming traffic, so keep left and watch for it.",
        ref: "BTT p.16" },
      { after: "recap",
        q: "What is the highest speed you may drive at in Friendly Streets?",
        o: ["30 km/h", "40 km/h", "50 km/h", "60 km/h"], a: 1,
        e: "Vehicles must not go faster than 40 km/h in Friendly Streets, and should look out for active mobility users crossing.",
        ref: "BTT p.18" },
    ],

    cards: [
      { f: "What does a red-bordered triangle sign tell you?", b: "A warning: take extra care and slow down as you approach.", ref: "BTT p.14" },
      { f: S.cardSign(SG.rightBend()), b: "Right bend: slow down, keep left; no overtaking, U-turns or parking.", ref: "BTT p.14" },
      { f: S.cardSign(SG.tJunction()), b: "T junction: slow down, give way to traffic from the right and left.", ref: "BTT p.14" },
      { f: S.cardSign(SG.sideRight()), b: "Side road: beware of vehicles from the right.", ref: "BTT p.14" },
      { f: S.cardSign(SG.yBoth()), b: "Y junction: beware of traffic joining from the right and left.", ref: "BTT p.15" },
      { f: S.cardSign(SG.merging()), b: "Merging traffic: beware of traffic joining from the left.", ref: "BTT p.15" },
      { f: S.cardSign(SG.lanesMerge()), b: "Lanes merging: beware of traffic merging from the right or left.", ref: "BTT p.15" },
      { f: S.cardSign(SG.narrowsBoth()), b: "Road narrows on both sides: slow down; no overtaking, U-turns or parking.", ref: "BTT p.16" },
      { f: S.cardSign(SG.roundabout()), b: "Roundabout: slow down, stop if necessary, give way to traffic on the right.", ref: "BTT p.16" },
      { f: "How far behind your broken-down vehicle should the breakdown triangle go?", b: "At least 20 metres behind it.", ref: "BTT p.17" },
      { f: S.cardSign(SG.gated()), b: "Gated level crossing: slow down, beware of the gate closing.", ref: "BTT p.17" },
      { f: S.cardSign(SG.hump()), b: "Road hump ahead: slow down, keep left, do not overtake.", ref: "BTT p.17" },
      { f: S.cardSign(SG.uTurnOpp()), b: "U-turn ahead from the opposite direction: beware of U-turning vehicles.", ref: "BTT p.18" },
      { f: S.cardSign(SG.schoolZone40()), b: "School zone, speed limit 40 km/h: do not exceed the posted limit.", ref: "BTT p.18" },
    ],

    questions: [
      { q: "You see this sign. What should you do through the bend?", img: SG.rightBend(),
        o: ["Slow down, keep left, and do not overtake, U-turn or park", "Move to the right lane to get a better view", "Keep your speed and overtake before the bend", "Sound your horn and continue at the same speed"], a: 0,
        e: "Bend signs mean slow down and keep left. Overtaking, U-turns and parking are unsafe because you cannot see far ahead.",
        ref: "BTT p.14", see: "bend-rules" },
      { q: "The T junction warning sign tells you to slow down and do what?", img: SG.tJunction(),
        o: ["Give way only to traffic from the right", "Expect the road to continue straight on", "Give way to traffic from the right and left", "Turn left only"], a: 2,
        e: "At a T junction your road ends, so you must give way to traffic from both the right and the left.",
        ref: "BTT p.14", see: "t-junction" },
      { q: "Which hazard is this side-road sign warning you about?", img: SG.sideLeft(),
        o: ["Vehicles coming from the right", "Vehicles coming from the left", "A cross junction with traffic from all sides", "The road ending ahead"], a: 1,
        e: "The side arm is on the left, so watch for vehicles coming out from the left.",
        ref: "BTT p.15", see: "junctions" },
      { q: "What should you watch for when you see this Y junction sign?", img: SG.yRight(),
        o: ["Traffic joining from the left", "Traffic joining from both sides", "Two-way traffic ahead", "Traffic joining from the right"], a: 3,
        e: "The branch is on the right, so traffic may join your road from the right.",
        ref: "BTT p.15", see: "y-junctions" },
      { q: "What kind of junction does this sign warn of?", img: SG.staggered(),
        o: ["A staggered junction, with vehicles from the right and left", "A cross junction", "A T junction", "A roundabout"], a: 0,
        e: "Two side arms at different points along the road show a staggered junction; watch for vehicles from both sides.",
        ref: "BTT p.15", see: "staggered" },
      { q: "A triangle with an up arrow and a down arrow side by side is ahead. What should you do?", img: SG.twoWay(),
        o: ["Use either lane, as both go the same way", "Overtake now before the road narrows", "Slow down, keep left and beware of oncoming traffic", "Stop and wait for a police officer"], a: 2,
        e: "This is two-way traffic ahead. Keep left and expect vehicles coming towards you.",
        ref: "BTT p.15", see: "two-way" },
      { q: "On a one-way road you see this sign. What does it warn of?", img: SG.twoWayAcross(),
        o: ["The road becomes one-way the other way", "Two-way traffic crossing your road, from the right and left", "Lanes merging from the right", "Overtaking is allowed on both sides"], a: 1,
        e: "Opposing side-to-side arrows mean two-way traffic crosses your one-way carriageway; beware of traffic from the right and left.",
        ref: "BTT p.15", see: "two-way" },
      { q: "When approaching a roundabout warning sign, to whom must you give way?",
        o: ["Traffic on your left", "Pedestrians only", "Vehicles behind you", "Traffic on your right"], a: 3,
        e: "Slow down, stop if necessary, and give way to traffic on the right at a roundabout.",
        ref: "BTT p.16", see: "roundabout" },
      { q: "Why should you slow down for this sign?", img: SG.lights(),
        o: ["The traffic lights ahead may change", "There is a railway crossing ahead", "A police checkpoint is ahead", "The road is closed at night"], a: 0,
        e: "Light signals ahead: slow down and be ready for the lights changing.",
        ref: "BTT p.16", see: "lights-crossing" },
      { q: "What does the Electronic Road Pricing Zone ahead sign tell you?", img: SG.erp(),
        o: ["Parking ahead must be paid for electronically", "All vehicles are banned during restricted hours", "A road user charge is payable if you enter the zone during restricted hours", "A toll is charged at all times of day"], a: 2,
        e: "Entering an ERP zone during its restricted hours means paying a road user charge.",
        ref: "BTT p.16", see: "erp-expressway" },
      { q: "What should you know when you see the expressway ahead sign?", img: SG.expressway(),
        o: ["Every vehicle must speed up to at least 80 km/h", "Certain types of vehicles are prohibited from using the expressway", "The expressway is closed ahead", "You must stop and give way before entering"], a: 1,
        e: "The sign warns that an expressway is ahead, and some types of vehicle are not allowed on it.",
        ref: "BTT p.16", see: "erp-expressway" },
      { q: "Your car breaks down on the road. Where should you place the vehicle breakdown sign?",
        o: ["On the roof of your car", "Right beside your car", "At least 5 metres in front of your car", "At least 20 metres behind your car"], a: 3,
        e: "The breakdown triangle goes at least 20 metres behind your vehicle so drivers behind get early warning.",
        ref: "BTT p.17", see: "breakdown" },
      { q: "Approaching a steep downward slope sign, what should you do?", img: SG.slopeDown(),
        o: ["Keep left, change to a lower gear, and do not overtake", "Shift to neutral to save fuel", "Overtake slower vehicles before the slope", "Change to a higher gear to go faster"], a: 0,
        e: "On steep slopes keep left and use a lower gear, and do not overtake, U-turn or park.",
        ref: "BTT p.17", see: "slopes" },
      { q: "This sign shows a train. What does it warn of?", img: SG.ungated(),
        o: ["A train station car park ahead", "A gated level crossing where the gate may close", "An ungated level crossing: beware of a train approaching", "A bus interchange ahead"], a: 2,
        e: "A train picture means an ungated level crossing; there is no gate, so watch for an approaching train.",
        ref: "BTT p.17", see: "level-crossings" },
      { q: "A warning sign shows a car going over an edge into water. What does it mean?", img: SG.quay(),
        o: ["Flooded road ahead", "The road leads to a quay, river bank or sea and ends ahead", "Slippery road", "Ferry terminal: queue here"], a: 1,
        e: "The road leads to a quay, river bank or the sea; slow down because the road ends ahead.",
        ref: "BTT p.17", see: "quay" },
      { q: "Why does the low flying aircraft sign warn drivers?", img: SG.aircraft(),
        o: ["Drones are not allowed here", "An airport car park is ahead", "Planes may land on the road", "There may be sudden noise from low flying aircraft"], a: 3,
        e: "Low flying aircraft can make a sudden loud noise; the sign warns you so you are not startled.",
        ref: "BTT p.18", see: "animals-aircraft" },
    ],
  });
})();
