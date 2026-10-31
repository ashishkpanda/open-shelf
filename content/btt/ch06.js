(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  // Top-down geometry: Singapore keeps LEFT, so eastbound traffic uses the upper half of a road,
  // westbound the lower half, southbound the right half and northbound the left half.
  const W = "#f8fafc", ROAD = "#475569";
  const COL = { r: "#ef4444", a: "#f59e0b", g: "#22c55e" };
  const L = (x1, y1, x2, y2, o = {}) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || W}" stroke-width="${o.w || 3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.cap ? ` stroke-linecap="round"` : ""}${A(o.a)}/>`;

  // One lit lamp. glyph: undefined = round ball, "arrow" = right arrow, "B" = letter B
  const lampOn = (cy, c, glyph) =>
    glyph === "arrow" ? `<circle cy="${cy}" r="16" fill="#111827"/><g transform="translate(0 ${cy})">${sign.arrow(90, { fill: c, scale: 0.36 })}</g>`
    : glyph === "B" ? `<circle cy="${cy}" r="16" fill="#111827"/><text y="${cy + 8}" text-anchor="middle" font-size="24" font-weight="900" fill="${c}" font-family="Arial,Helvetica,sans-serif">B</text>`
    : `<circle cy="${cy}" r="16" fill="${c}"/><circle cx="-5" cy="${cy - 5}" r="5" fill="#fff" opacity=".35"/>`;
  // Traffic-light head drawn about 0,0 (48x120). o.r / o.a / o.g = arrays of anim specs for the lit lamp
  // ("" = always lit). Several specs give several lit periods (each element supports one show window).
  const head = (o = {}) => {
    let s = `<rect x="-24" y="-60" width="48" height="120" rx="9" fill="#0f172a" stroke="#334155" stroke-width="2"/>`;
    [["r", -36], ["a", 0], ["g", 36]].forEach(([k, cy]) => {
      s += `<circle cy="${cy}" r="16" fill="#1f2937"/>`;
      (o[k] || []).forEach(sp => { s += `<g${A(sp)}>${lampOn(cy, COL[k], o.glyph)}</g>`; });
    });
    return s;
  };
  // Two-column head: round lamps on the left, right-turn arrow lamps on the right
  const head2 = (balls, arrows) => `<g transform="translate(-25 0)">${head(balls)}</g><g transform="translate(25 0)">${head(Object.assign({ glyph: "arrow" }, arrows))}</g>`;
  const placed = (x, y, sc, inner, spec) => S.at(x, y, `<g transform="scale(${sc})">${inner}</g>`, spec);

  const crossroads = () => S.roadH(180, 120, { centre: false }) + S.roadV(320, 120, { centre: false }) +
    L(0, 180, 260, 180, { dash: "22 16" }) + L(380, 180, 640, 180, { dash: "22 16" }) +
    L(320, 0, 320, 120, { dash: "22 16" }) + L(320, 240, 320, 360, { dash: "22 16" });
  const stopLines = () => L(255, 120, 255, 180, { w: 5 }) + L(385, 180, 385, 240, { w: 5 }) +
    L(320, 115, 380, 115, { w: 5 }) + L(260, 245, 320, 245, { w: 5 });
  const cornerHeads = spec => [[230, 95], [410, 95], [230, 265], [410, 265]].map(([x, y]) => placed(x, y, 0.4, head(spec), "")).join("");
  const stopGo = (id, d1, d2, veh, t1, t2, t3, d3 = 3) =>
    S.route(id + "a", d1) + S.route(id + "b", d2) +
    S.mover(id + "a", veh, `move@${t1}+${t2 - t1} show@0+${t3}`) +
    S.mover(id + "b", veh, `show@${t3}+90 move@${t3}+${d3}`);
  const greenMan = (x, y, a) => S.at(x, y, `<rect x="-14" y="-20" width="28" height="40" rx="4" fill="#0f172a"/>
    <g fill="#22c55e" stroke="#22c55e" stroke-width="3" stroke-linecap="round"><circle cy="-10" r="3.5" stroke="none"/>
    <path d="M0 -5 V5 M0 5 L-5 13 M0 5 L5 13 M-6 -1 L6 -1" fill="none"/></g>`, a);

  // ---- police officer, front view, about 0,0. Officer's RIGHT arm is on the viewer's LEFT. ----
  // pose: "down" | "up" (raised upright) | "out" (straight out sideways) | "across" (forearm across chest)
  const arm = (side, pose) => {
    const sx = side === "right" ? -22 : 22, k = side === "right" ? -1 : 1;
    const pts = {
      down: [[sx + 6 * k, -5], [sx + 8 * k, 22]],
      up: [[sx + 14 * k, -42], [sx + 14 * k, -78]],
      out: [[sx + 30 * k, -36], [sx + 62 * k, -36]],
      across: [[sx + 10 * k, -6], [sx - 34 * k, -14]],
    }[pose];
    return `<polyline points="${sx},-34 ${pts[0].join(",")} ${pts[1].join(",")}" fill="none" stroke="#111827" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${pts[1][0]}" cy="${pts[1][1]}" r="6" fill="#fff" stroke="#0f172a"/>`;
  };
  const officer = (r, l) => `
    <rect x="-16" y="28" width="13" height="44" rx="4" fill="#111827"/><rect x="3" y="28" width="13" height="44" rx="4" fill="#111827"/>
    <rect x="-23" y="-40" width="46" height="72" rx="10" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/>
    <rect x="-23" y="-12" width="46" height="6" fill="#f8fafc"/><rect x="-23" y="4" width="46" height="6" fill="#f8fafc"/>
    ${arm("right", r)}${arm("left", l)}
    <circle cy="-56" r="15" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/><rect x="-10" y="-62" width="20" height="10" rx="3" fill="#fcd9b6"/>`;
  // coloured approach arrow (x1,y1)->(x2,y2)
  const arw = (x1, y1, x2, y2, c) => {
    const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI + 90;
    return L(x1, y1, x2, y2, { c, w: 7 }) + `<polygon points="0,-11 10,3 -10,3" fill="${c}" transform="translate(${x2} ${y2}) rotate(${ang.toFixed(0)})"/>`;
  };
  const STATE = { stop: "#dc2626", go: "#16a34a", ready: "#f59e0b" };
  // Mini junction, officer in the middle facing DOWN (towards the viewer). front = bottom, behind = top,
  // his right = screen left, his left = screen right. st: {front, behind, right, left} = stop|go|ready|turn
  const copJunction = st => {
    const cx = 160, cy = 268;
    let s = `<rect x="${cx - 22}" y="${cy - 84}" width="44" height="168" fill="${ROAD}"/><rect x="${cx - 150}" y="${cy - 22}" width="300" height="44" fill="${ROAD}"/>
      <circle cx="${cx}" cy="${cy}" r="9" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><path d="M${cx - 5} ${cy + 6} L${cx} ${cy + 13} L${cx + 5} ${cy + 6}" fill="#0f172a"/>`;
    const lab = (x, y, t) => `<text x="${x}" y="${y}" font-size="13" font-weight="700" text-anchor="middle" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">${t}</text>`;
    if (st.front === "turn") s += `<path d="M${cx} ${cy + 80} V${cy + 30} Q${cx} ${cy + 12} ${cx + 18} ${cy + 12} H${cx + 28}" fill="none" stroke="${STATE.go}" stroke-width="7"/>` +
      `<polygon points="0,-11 10,3 -10,3" fill="${STATE.go}" transform="translate(${cx + 34} ${cy + 12}) rotate(90)"/>`;
    else s += arw(cx, cy + 80, cx, cy + 36, STATE[st.front]);
    s += arw(cx, cy - 80, cx, cy - 36, STATE[st.behind]) + arw(cx - 146, cy, cx - 56, cy, STATE[st.right]) + arw(cx + 146, cy, cx + 56, cy, STATE[st.left]);
    s += lab(cx + 52, cy + 78, "Front") + lab(cx + 50, cy - 70, "Behind") + lab(cx - 105, cy - 30, "His right") + lab(cx + 105, cy - 30, "His left");
    return s;
  };
  const copScene = (r, l, st) => `<rect width="320" height="360" fill="#e2e8f0"/>` +
    S.at(160, 98, `<g transform="scale(.95)">${officer(r, l)}</g>`, "pop@0.3+0.5") + `<g${A("fade@1.5+0.6")}>${copJunction(st)}</g>`;

  // ---- hand-signal pictures, rear view, about 0,0 ----
  const carRear = armSvg => `<rect x="-44" y="-14" width="88" height="40" rx="10" fill="#dc2626" stroke="#0f172a" stroke-width="2"/>
    <rect x="-34" y="-34" width="68" height="26" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
    <rect x="-40" y="4" width="14" height="8" rx="2" fill="#fca5a5"/><rect x="26" y="4" width="14" height="8" rx="2" fill="#fca5a5"/>
    <rect x="-38" y="26" width="16" height="10" fill="#111"/><rect x="22" y="26" width="16" height="10" fill="#111"/>${armSvg}`;
  const limb = (pts, c = "#fcd9b6") => `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  const motion = d => `<path d="${d}" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4 3"/>`;
  const updown = (x, y) => motion(`M${x} ${y - 6} V${y - 20} M${x - 4} ${y - 15} L${x} ${y - 21} L${x + 4} ${y - 15} M${x} ${y + 6} V${y + 20} M${x - 4} ${y + 15} L${x} ${y + 21} L${x + 4} ${y + 15}`);
  const DRIVER = {
    right: limb("34,-20 56,-20"),
    left: limb("34,-20 54,-20") + motion("M54 -32 A12 12 0 1 1 42 -20"),
    slow: limb("34,-20 54,-12") + updown(56, -12),
    stop: limb("34,-20 46,-20 46,-46"),
  };
  const rider = armSvg => `<rect x="-6" y="18" width="12" height="38" rx="5" fill="#111827"/>
    <rect x="-22" y="20" width="44" height="7" rx="3" fill="#334155"/>
    <rect x="-15" y="-22" width="30" height="40" rx="8" fill="#16a34a" stroke="#0f172a" stroke-width="2"/>
    <circle cy="-34" r="12" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>${armSvg}`;
  // rear view: rider's right arm is on the viewer's right
  const RIDER = {
    right: limb("14,-16 54,-16", "#111827"),
    left: limb("-14,-16 -54,-16", "#111827"),
    slow: limb("14,-16 46,-4", "#111827") + updown(50, -4),
    stop: limb("14,-16 30,-16 30,-46", "#111827"),
  };

  SGDT.addChapter("btt", {
    n: 6,
    title: "Traffic lights, police & hand signals",
    pages: "44–49",
    summary: "Every traffic-light signal, intelligent road studs, police officers' signals and hand signals.",
    targetMin: 6,
    scenes: [
      { id: "intro", title: "Signals that tell you when to go",
        text: "Signals tell you when you may go and when you must wait. We'll cover traffic lights and arrows, road studs, the signals police officers give, and the hand signals drivers and riders use.",
        visual: () => S.title("Chapter 6 · Signs & signals", "Traffic lights, police & hand signals",
          "Every light and arrow, what a police officer's arms mean, and how to signal by hand.") },

      { id: "basic-lights", title: "Red, amber, green", dur: 14,
        text: "Red means stop. Amber also means stop, unless you are already so close to the stop line that you can't stop safely. Green means go, but only once you've checked it is safe.",
        visual: () => S.split(`<g transform="translate(160 180) scale(2.2)">${head({ g: ["show@0.5+4"], a: ["show@4.5+3"], r: ["show@7.5+30"] })}</g>`,
          "The three lights", ["Red: stop", "Amber: stop, unless too close to stop safely", "Green: go, if it is safe"], { start: 1, gap: 3.5 }) },

      { id: "all-red", title: "Red and all-red",
        text: "At red, wait behind the stop line. Some junctions add an all-red period, when every approach shows red at once, for safety or to let people cross. Don't creep forward. Wait until the green light is for you.",
        visual: () => S.grass(crossroads() + stopLines() + cornerHeads({ r: [""] }) +
          S.at(228, 150, S.car("#2563eb", { brake: true }), "") + S.at(412, 210, S.car("#ea580c", { brake: true }), "", 180) +
          S.at(350, 88, S.car("#0891b2", { brake: true }), "", 90) + S.at(290, 272, S.car("#7c3aed", { brake: true }), "", -90) +
          S.route("arw", "M 245 60 L 400 60") + S.mover("arw", S.walker(), "move@2+5") +
          S.label(520, 330, "ALL RED: nobody moves", { a: "fade@1+0.5", bg: "#dc2626" })) },

      { id: "amber", title: "Amber: stop if you safely can", dur: 15,
        text: "When the light turns amber, stop. The only exception is if you are so close to the stop line that you couldn't stop safely. Here the front car is too close and carries on, while the car behind has room and stops.",
        visual: () => S.grass(S.roadH(180, 120) + L(400, 120, 400, 180, { w: 5 }) +
          placed(440, 62, 0.5, head({ g: ["show@0+1.6"], a: ["show@1.6+3"], r: ["show@4.6+40"] }), "") +
          S.route("amA", "M 230 150 L 720 150") + S.mover("amA", S.car("#0891b2"), "move@0+2.6") +
          S.route("amB", "M -40 150 L 372 150") + S.mover("amB", S.car("#2563eb", { brake: true }), "move@0.6+4") +
          S.label(560, 250, "Too close: carry on", { a: "fade@1.8+0.5" }) +
          S.label(200, 250, "Room to stop: STOP", { a: "fade@3.5+0.5", bg: "#dc2626" })) },

      { id: "flashing-amber", title: "Flashing amber", dur: 15,
        text: "A flashing amber light means the signals are out of order. Proceed with caution: slow down, be ready to stop, and give way to traffic coming from your right.",
        visual: () => S.grass(crossroads() + cornerHeads({ a: ["blink@0+999"] }) +
          S.route("fan", "M 290 420 L 290 -40") + S.mover("fan", S.car("#ea580c"), "move@2+4") +
          stopGo("fae", "M -40 150 L 226 150", "M 226 150 L 720 150", S.car("#2563eb", { brake: true }), 0.3, 2.6, 7, 3) +
          S.label(140, 300, "Give way to traffic from your right", { a: "fade@2.5+0.5" })) },

      { id: "green", title: "Green: look before you go", dur: 15,
        text: "Green means go, but it doesn't promise the junction is clear. Before moving off, look right and look left to make sure it is safe to proceed.",
        visual: () => S.grass(crossroads() + L(255, 120, 255, 180, { w: 5 }) +
          placed(230, 95, 0.4, head({ r: ["show@0+3"], g: ["show@3+40"] }), "") +
          S.at(228, 150, S.car("#2563eb"), "show@0+7.5") +
          S.route("gr", "M 228 150 L 720 150") + S.mover("gr", S.car("#2563eb"), "show@7.5+90 move@7.5+3") +
          S.label(290, 320, "1. Look right", { a: "fade@3.8+0.5" }) + S.label(350, 40, "2. Look left", { a: "fade@5.2+0.5" }) +
          S.tick(520, 100, "pop@7+0.4")) },

      { id: "green-arrow", title: "Green and flickering green arrows",
        text: "A green arrow means go, but only in the direction it points, and only once oncoming traffic is clear. When a green arrow starts to flicker, it's about to be cancelled. If you haven't crossed the stop line yet, don't go.",
        visual: () => S.split(`<g transform="translate(160 180) scale(2.2)">${head({ glyph: "arrow", g: ["show@0.5+7", "show@7.5+60 blink@7.5+60"] })}</g>`,
          "Green arrows", ["Go only in the arrow's direction", "Make sure oncoming traffic is clear first", "Flickering: the arrow is about to end", "Not past the stop line yet? Don't go"], { start: 1, gap: 3.2 }) },

      { id: "turn-arrows", title: "Right-turn arrow lights",
        text: "Many junctions have arrow lights just for turning right. A green arrow means go that way. An amber arrow means get ready to stop behind the stop line. A red arrow means stop, even when nothing is coming the other way.",
        visual: () => S.signGrid("Right-turn arrows", [
          { svg: `<g transform="scale(.85)">${head({ glyph: "arrow", g: [""] })}</g>`, label: "Green arrow", sub: "Go in that direction" },
          { svg: `<g transform="scale(.85)">${head({ glyph: "arrow", a: [""] })}</g>`, label: "Amber arrow", sub: "Ready to stop behind the line" },
          { svg: `<g transform="scale(.85)">${head({ glyph: "arrow", r: [""] })}</g>`, label: "Red arrow", sub: "Stop, even if no oncoming traffic" },
        ], { cols: 3, start: 1.5, gap: 3.5 }) },

      { id: "combined", title: "Lights in combination",
        text: "Lights often appear together. Green ball and green arrow: straight-ahead and right-turning traffic may both go. Green ball with amber arrow: straight ahead goes, right-turners get ready to stop. Green ball with red arrow: straight ahead goes, right-turners stop behind the line.",
        visual: () => S.signGrid("Read both columns", [
          { svg: `<g transform="scale(.82)">${head2({ g: [""] }, { g: [""] })}</g>`, label: "All go", sub: "Straight and right turn" },
          { svg: `<g transform="scale(.82)">${head2({ g: [""] }, { a: [""] })}</g>`, label: "Straight goes", sub: "Right-turners: ready to stop" },
          { svg: `<g transform="scale(.82)">${head2({ g: [""] }, { r: [""] })}</g>`, label: "Straight goes", sub: "Right-turners: stop" },
        ], { cols: 3, start: 2, gap: 4 }) },

      { id: "green-b", title: "Green 'B' for buses", dur: 15,
        text: "A green 'B' light is for buses only. It lets buses move out of a bus bay or side lane and get going ahead of other vehicles. If you're not driving a bus, keep waiting for your own green.",
        visual: () => S.grass(S.roadH(180, 120) + `<polygon points="160,120 190,84 412,84 412,120" fill="${ROAD}"/>` +
          L(412, 84, 412, 180, { w: 5 }) +
          placed(500, 64, 0.5, `<g transform="translate(-25 0)">${head({ r: [""] })}</g><g transform="translate(25 -36)"><rect x="-24" y="-24" width="48" height="48" rx="9" fill="#0f172a"/>${lampOn(0, COL.g, "B")}</g>`, "") +
          S.at(386, 150, S.car("#2563eb", { brake: true }), "") + S.at(330, 150, S.car("#94a3b8", { brake: true }), "") +
          S.route("gbb", "M 300 102 L 400 102 Q 470 102 500 150 L 720 150") + S.mover("gbb", S.bus(), "move@2+6") +
          S.label(220, 290, "B is for buses only: cars keep waiting", { a: "fade@2.5+0.5" })) },

      { id: "advance-warning", title: "Advanced warning lights",
        text: "Before a bend where you can't see the traffic lights ahead in good time, you may find advanced warning lights: two flashing amber lights, a 'light signals ahead' sign and a blue 'prepare to stop' sign. Slow down and be ready to stop.",
        visual: () => S.split(
          S.at(160, 62, `<g transform="scale(.85)">${sign.warning(`<rect x="-8" y="-10" width="16" height="40" rx="3" fill="#111"/><circle cy="-1" r="4.5" fill="#ef4444" stroke="none"/><circle cy="10" r="4.5" fill="#f59e0b" stroke="none"/><circle cy="21" r="4.5" fill="#22c55e" stroke="none"/>`)}</g>`, "pop@0.5+0.5") +
          S.at(160, 140, `<circle r="20" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>`, "blink@0+999") +
          S.at(160, 212, sign.panel(130, 62, sign.C.blue, sign.txt("PREPARE", { y: -4, size: 18, fill: "#fff" }) + sign.txt("TO STOP", { y: 20, size: 18, fill: "#fff" })), "pop@1+0.5") +
          S.at(160, 292, `<circle r="20" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>`, "blink@0.4+999"),
          "Advanced warning lights", ["Placed before bends where the lights ahead are hard to see", "Two flashing amber lights + two signs", "Slow down and be prepared to stop"], { start: 2, gap: 4 }) },

      { id: "road-studs", title: "Intelligent road studs", dur: 15,
        text: "Intelligent road studs are small lights set into the road at a crossing. They start blinking when the Green Man comes on. If you're turning and see them flash, watch out and give way to the people crossing.",
        visual: () => S.grass(S.roadH(110, 120) + S.roadV(320, 110, { y0: 170 }) +
          L(265, 200, 375, 200, { dash: "10 6", w: 4 }) + L(265, 238, 375, 238, { dash: "10 6", w: 4 }) +
          [272, 290, 308, 326, 344, 362].map(x => `<circle cx="${x}" cy="194" r="4" fill="#fde047" stroke="#a16207"${A("blink@1+999")}/>`).join("") +
          greenMan(410, 214, "pop@1+0.4") +
          S.route("rsw", "M 395 219 L 245 219") + S.mover("rsw", S.walker(), "move@1.5+5") +
          stopGo("rsc", "M 700 140 L 420 140 Q 345 140 345 178", "M 345 178 L 345 420",
            S.car("#2563eb", { indicate: "left" }), 0.3, 3.2, 8, 2.5) +
          S.label(500, 290, "Studs flashing: give way", { a: "fade@2+0.5" })) },

      { id: "police-first", title: "Police signals come first",
        text: "When a police officer is directing traffic, the officer's signals take priority over road signs, traffic lights, road markings and the usual traffic rules. If your light is green but the officer tells you to stop, you stop.",
        visual: () => S.fact("👮", "The officer overrides everything", "Police signals take precedence over signs, traffic lights, road markings and traffic rules.") },

      { id: "police-a", title: "Both arms raised",
        text: "Both arms raised high means every vehicle, approaching from any direction, must stop. In these pictures, the officer faces the bottom of the junction, so 'front' is the bottom approach.",
        visual: () => S.split(copScene("up", "up", { front: "stop", behind: "stop", right: "stop", left: "stop" }),
          "Both arms up", ["All directions: STOP"], { start: 2.5 }) },

      { id: "police-b", title: "Arms down by the sides",
        text: "With the officer standing with arms down, traffic from in front and from behind must stop. Traffic approaching from his right and his left may go.",
        visual: () => S.split(copScene("down", "down", { front: "stop", behind: "stop", right: "go", left: "go" }),
          "Arms down", ["Front and behind: STOP", "From his right and left: GO"], { start: 2.5, gap: 2.5 }) },

      { id: "police-c", title: "Right arm raised",
        text: "Right arm raised straight up: vehicles from his right, from in front and from behind must stop. Only vehicles approaching from his left may go.",
        visual: () => S.split(copScene("up", "down", { front: "stop", behind: "stop", right: "stop", left: "go" }),
          "Right arm up", ["His right, front and behind: STOP", "From his left: GO"], { start: 2.5, gap: 2.5 }) },

      { id: "police-d", title: "Left arm stretched out",
        text: "Left arm stretched out sideways: front and behind stop. Vehicles from his right may go. Vehicles from his left should get ready to stop, because the signal is about to change.",
        visual: () => S.split(copScene("down", "out", { front: "stop", behind: "stop", right: "go", left: "ready" }),
          "Left arm out", ["Front and behind: STOP", "From his right: GO", "From his left: get ready to stop"], { start: 2.5, gap: 2.5 }) },

      { id: "police-e", title: "Right arm out, left arm up",
        text: "Right arm out to the side and left arm raised: vehicles from his left, front and behind must stop. Vehicles from his right should get ready to stop, as the signal is about to change.",
        visual: () => S.split(copScene("out", "up", { front: "stop", behind: "stop", right: "ready", left: "stop" }),
          "Right arm out, left arm up", ["His left, front and behind: STOP", "From his right: get ready to stop"], { start: 2.5, gap: 2.5 }) },

      { id: "police-f", title: "Waving right-turners through",
        text: "Left arm raised, right forearm across the chest: vehicles in front of the officer that are turning right may go. Traffic from every other direction must stop.",
        visual: () => S.split(copScene("across", "up", { front: "turn", behind: "stop", right: "stop", left: "stop" }),
          "Right-turners go", ["Right-turning vehicles in front: GO", "Everyone else: STOP"], { start: 2.5, gap: 2.5 }) },

      { id: "hand-when", title: "When to give a hand signal",
        text: "Give a clear signal, in good time, so others know what you plan to do. You signal before you turn or move left or right, slow down or stop, pull out of a parking place, or pull out to pass.",
        visual: () => S.points("Signal clearly, in good time, before you…", [
          { icon: "↪️", t: "Turn or move to the right or left" },
          { icon: "🐢", t: "Slow down or stop" },
          { icon: "🅿️", t: "Pull out from a parking place" },
          { icon: "⏩", t: "Pull out to pass" },
        ], { start: 1.5, gap: 2.8 }) },

      { id: "hand-driver", title: "A driver's hand signals",
        text: "Drivers sit on the right, so they signal with the right arm out of the window. Arm held straight out: moving out or turning right. Arm out, turning in a circle: moving in or turning left. Arm out, moving up and down: slowing down. Arm raised: stopping.",
        visual: () => S.signGrid("Driver (seen from behind)", [
          { svg: carRear(DRIVER.right), label: "Turning right", sub: "Arm straight out" },
          { svg: carRear(DRIVER.left), label: "Turning left", sub: "Arm out, circling" },
          { svg: carRear(DRIVER.slow), label: "Slowing down", sub: "Arm moving up and down" },
          { svg: carRear(DRIVER.stop), label: "Stopping", sub: "Arm raised" },
        ], { cols: 4, start: 3, gap: 3.2 }) },

      { id: "hand-rider", title: "Motorcyclist & cyclist signals",
        text: "Riders signal with their arms too. Right arm straight out: moving out or turning right. Left arm straight out: moving in or turning left. Right arm out, moving up and down: slowing down. Right arm raised: stopping.",
        visual: () => S.signGrid("Rider (seen from behind)", [
          { svg: rider(RIDER.right), label: "Turning right", sub: "Right arm out" },
          { svg: rider(RIDER.left), label: "Turning left", sub: "Left arm out" },
          { svg: rider(RIDER.slow), label: "Slowing down", sub: "Right arm, up and down" },
          { svg: rider(RIDER.stop), label: "Stopping", sub: "Right arm raised" },
        ], { cols: 4, start: 2, gap: 3 }) },

      { id: "recap", title: "Recap",
        text: "To recap: amber means stop unless you can't safely. Flashing amber means the lights are faulty, so give way to the right. Red arrows mean wait even with no oncoming traffic. Green 'B' is for buses only, and a police officer's signals beat everything else.",
        visual: () => S.points("Remember", [
          { icon: "🟠", t: "Amber = stop, unless too close to stop safely" },
          { icon: "⚠️", t: "Flashing amber = lights faulty; give way to the right" },
          { icon: "🔴", t: "Red arrow = wait, even with no oncoming traffic" },
          { icon: "🚌", t: "Green B = buses only" },
          { icon: "👮", t: "Police signals override lights, signs and markings" },
        ], { start: 1, gap: 2.4 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "Your traffic light is green, but a police officer directing traffic at the junction signals you to stop. What do you do?",
        o: ["Go, because the green light gives you right of way", "Stop, because the officer's signal takes precedence", "Sound your horn to alert the officer", "Go if no vehicles are coming"], a: 1,
        e: "A police officer directing traffic overrides traffic lights, signs, markings and the usual rules.",
        ref: "BTT p.47" },
    ],

    cards: [
      { f: "Amber light?", b: "Stop, unless you are so close to the stop line that you can't stop safely.", ref: "BTT p.44" },
      { f: "All-red period?", b: "Every approach shows red at once. Don't move until your green appears.", ref: "BTT p.44" },
      { f: "Flashing amber?", b: "Signals out of order: proceed with caution and give way to traffic on the right.", ref: "BTT p.44" },
      { f: "Green light?", b: "Go, after looking right and left to make sure it's safe.", ref: "BTT p.44" },
      { f: "Green arrow?", b: "Go only in that direction, once oncoming traffic is clear.", ref: "BTT p.44" },
      { f: "Flickering green arrow?", b: "About to be cancelled. Don't go if you haven't crossed the stop line.", ref: "BTT p.44" },
      { f: "Green 'B' light?", b: "Go for buses only, so they can leave a bus bay or side lane ahead of other traffic.", ref: "BTT p.45" },
      { f: "Advanced warning lights?", b: "Two flashing ambers + signs before a bend with poor view of the lights: slow down, be ready to stop.", ref: "BTT p.45" },
      { f: "Red right-turn arrow?", b: "Stop behind the stop line; don't turn right even if there's no oncoming traffic.", ref: "BTT p.45" },
      { f: "Intelligent road studs blinking?", b: "The Green Man is on: turning vehicles give way to pedestrians.", ref: "BTT p.46" },
      { f: "Police officer, both arms raised?", b: "Vehicles from all directions stop.", ref: "BTT p.47" },
      { f: "Police officer, right arm raised?", b: "From his right, front and behind: stop. From his left: go.", ref: "BTT p.47" },
      { f: "Driver's arm out of the window, circling?", b: "I'm moving in to the left or turning left.", ref: "BTT p.49" },
      { f: "Rider's right arm raised?", b: "I'm stopping.", ref: "BTT p.49" },
    ],

    questions: [
      { q: "Some junctions have an 'all red' period. What should you do during it?",
        o: ["Move off slowly, as the junction is clear", "Turn left if the way is clear", "Stay stopped until the green light shows for you", "Move up past the stop line ready to go"], a: 2,
        e: "During an all-red period every approach shows red, often so pedestrians can cross. Wait for your own green.", ref: "BTT p.44", see: "all-red" },
      { q: "The light turns amber as you approach. You are still a good distance from the stop line. What should you do?",
        o: ["Stop at the stop line", "Speed up to get through", "Continue, as amber means proceed with caution", "Sound your horn and go"], a: 0,
        e: "Amber means stop. You only continue if you are already so close that you can't stop safely.", ref: "BTT p.44", see: "amber" },
      { q: "Traffic lights at a junction are flashing amber. What does this mean?",
        o: ["The lights are about to turn green", "Only buses may proceed", "Pedestrians are crossing", "The lights are out of order: proceed with caution and give way to traffic on your right"], a: 3,
        e: "Flashing amber means the signals have failed. Go carefully and give way to traffic from the right.", ref: "BTT p.44", see: "flashing-amber" },
      { q: "The green arrow you are waiting at begins to flicker, and you are still behind the stop line. What should you do?",
        o: ["Go quickly before it changes", "Don't proceed, because the signal is about to be cancelled", "Go, but only if you signal", "Reverse away from the stop line"], a: 1,
        e: "A flickering green arrow is about to be cancelled. If you haven't crossed the stop line, don't go.", ref: "BTT p.44", see: "green-arrow" },
      { q: "You want to turn right. The right-turn arrow is red, but there is no oncoming traffic at all. What should you do?",
        o: ["Turn carefully since the road is clear", "Turn only if a vehicle behind you sounds its horn", "Stop behind the stop line and wait", "Edge into the junction to get ready"], a: 2,
        e: "A red arrow means stop behind the stop line for that direction, even when nothing is coming the other way.", ref: "BTT p.45", see: "turn-arrows" },
      { q: "A traffic light shows a green 'B'. Who may go?",
        o: ["Buses only", "All vehicles in the bus lane", "Bicycles only", "Vehicles turning into a bus bay"], a: 0,
        e: "A green 'B' gives buses a head start out of a bus bay or side lane, ahead of other vehicles.", ref: "BTT p.45", see: "green-b" },
      { q: "Before a bend you see two flashing amber lights with a blue 'prepare to stop' sign. What should you do?",
        o: ["Speed up before the lights ahead change", "Stop immediately at the sign", "Ignore them unless the lights ahead are visible", "Slow down and be prepared to stop"], a: 3,
        e: "Advanced warning lights sit before bends where the traffic lights ahead are hard to see. Slow down and be ready to stop.", ref: "BTT p.45", see: "advance-warning" },
      { q: "You want to turn right. The lights show a green ball and an amber right-turn arrow. What does this mean for you?",
        o: ["Turn right, you have priority", "Get ready to stop, as the right-turn arrow is ending", "Proceed straight ahead instead", "Wait for the green ball to turn amber"], a: 1,
        e: "Green ball with an amber arrow: straight-ahead traffic may go, but right-turners must get ready to stop.", ref: "BTT p.46", see: "combined" },
      { q: "You are turning at a junction and the intelligent road studs on the crossing start blinking. What does it tell you?",
        o: ["The traffic lights are faulty", "Your green arrow is about to end", "The Green Man is on: give way to pedestrians crossing", "A bus is about to leave the bus bay"], a: 2,
        e: "Intelligent road studs blink when the Green Man is lit, warning turning vehicles to give way to pedestrians.", ref: "BTT p.46", see: "road-studs" },
      { q: "Road markings and a traffic sign tell you one thing, but a police officer directing traffic signals something different. Which do you follow?",
        o: ["The road markings", "The traffic sign", "Whichever is safest in your opinion", "The police officer's signals"], a: 3,
        e: "Signals from a police officer directing traffic take precedence over signs, lights, markings and traffic rules.", ref: "BTT p.47", see: "police-first" },
      { q: "A police officer at a junction raises only his right arm straight up. Vehicles from which direction may proceed?",
        o: ["From his left", "From his right", "From in front of him", "From behind him"], a: 0,
        e: "Right arm raised: traffic from his right, front and behind stops; only traffic from his left may proceed.", ref: "BTT p.47", see: "police-c" },
      { q: "The driver in front holds their right arm out of the window and moves it in a circle. What do they intend to do?",
        o: ["Turn right", "Move in to the left or turn left", "Stop", "Let you overtake"], a: 1,
        e: "Because drivers signal with the right arm, a circling arm out of the window signals moving in or turning left.", ref: "BTT p.49", see: "hand-driver" },
    ],
  });
})();
