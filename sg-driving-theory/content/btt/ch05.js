(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers (640x360 top-down scenes; Singapore keeps LEFT) ----------
  // Geometry note: a vehicle heading right (+x) has its LEFT side towards the top of the screen,
  // so eastbound traffic uses the upper half of a road and westbound traffic the lower half.
  const W = "#f8fafc", Y = "#facc15", RED = "#dc2626", ROAD = "#475569";
  const L = (x1, y1, x2, y2, o = {}) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || W}" stroke-width="${o.w || 3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${A(o.a)}/>`;
  const R = (x, y, w, h, fill, o = {}) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${o.rx ? ` rx="${o.rx}"` : ""}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}${A(o.a)}/>`;
  const Pth = (d, o = {}) =>
    `<path d="${d}" fill="${o.fill || "none"}" stroke="${o.c || W}" stroke-width="${o.w || 3}" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${A(o.a)}/>`;
  // zig-zag path along x at height y
  const zigD = (x0, x1, y, amp = 7, step = 22) => {
    let d = `M${x0} ${y}`, up = true;
    for (let x = x0 + step / 2; x <= x1; x += step / 2) { d += ` L${x} ${y + (up ? -amp : amp)}`; up = !up; }
    return d;
  };
  // white arrow head, tip at local (0,-12) before rotation
  const head = (x, y, deg, c = W) => `<polygon points="0,-12 10,2 -10,2" fill="${c}" transform="translate(${x} ${y}) rotate(${deg})"/>`;
  // Lane arrow painted on the road, pointing up, about 70 units tall. dirs: "S", "L", "R" in any mix.
  const rArrow = (dirs, c = W) => {
    let s = `<g fill="none" stroke="${c}" stroke-width="7">` + `<path d="M0 34 V4"/>`;
    let h = "";
    if (dirs.includes("S")) { s += `<path d="M0 6 V-20"/>`; h += head(0, -20, 0, c); }
    if (dirs.includes("L")) { s += `<path d="M0 10 Q0 -8 -16 -8"/>`; h += head(-16, -8, -90, c); }
    if (dirs.includes("R")) { s += `<path d="M0 10 Q0 -8 16 -8"/>`; h += head(16, -8, 90, c); }
    return s + `</g>` + h;
  };
  // Zebra stripes across a horizontal road: stripes run along the road, stacked across it
  const zebra = (x, y0, y1, w = 40) => {
    let s = "";
    for (let y = y0 + 4; y + 10 <= y1; y += 18) s += R(x, y, w, 10, W);
    return s;
  };
  // Two-phase move: approach and stop (phase a), then continue (phase b) from time t3.
  const stopGo = (id, d1, d2, veh, t1, t2, t3, d3 = 3) =>
    S.route(id + "a", d1) + S.route(id + "b", d2) +
    S.mover(id + "a", veh, `move@${t1}+${t2 - t1} show@0+${t3}`) +
    S.mover(id + "b", veh, `show@${t3}+90 move@${t3}+${d3}`);
  // Little pedestrian signal box with a lit green man
  const greenMan = (x, y, a) => S.at(x, y, `<rect x="-14" y="-20" width="28" height="40" rx="4" fill="#0f172a"/>
    <g fill="#22c55e" stroke="#22c55e" stroke-width="3" stroke-linecap="round"><circle cy="-10" r="3.5" stroke="none"/>
    <path d="M0 -5 V5 M0 5 L-5 13 M0 5 L5 13 M-6 -1 L6 -1" fill="none"/></g>`, a);
  // Crossroads with centre lines kept out of the junction box
  const crossroads = () => S.roadH(180, 120, { centre: false }) + S.roadV(320, 120, { centre: false }) +
    L(0, 180, 260, 180, { dash: "22 16" }) + L(380, 180, 640, 180, { dash: "22 16" }) +
    L(320, 0, 320, 120, { dash: "22 16" }) + L(320, 240, 320, 360, { dash: "22 16" });
  // T-junction: main road across the top, side road joining from below
  const tJunction = () => S.roadH(110, 120) + S.roadV(320, 110, { y0: 170 });
  // Road with a kerb marking along the bottom (the left-hand kerb for westbound traffic)
  const kerbRoad = (marking, extra = "") => S.grass(S.roadH(200, 180) + marking +
    S.at(430, 262, S.car("#64748b"), "", 180) + extra);

  // ---------- small marking pictures for grids (drawn about 0,0 in a ~120 box) ----------
  const tile = inner => `<rect x="-55" y="-55" width="110" height="110" rx="6" fill="${ROAD}"/>${inner}`;
  const checker = x => { let s = ""; for (let y = -50; y < 50; y += 10) s += R(x + ((y / 10) % 2 ? 5 : 0), y, 5, 5, Y); return s; };
  const raisedZebraPic = () => tile(checker(-34) + checker(26) + [-44, -26, -8, 10, 28].map(y => R(-22, y, 44, 9, W)).join(""));
  const humpPic = () => {
    let s = R(-18, -55, 36, 110, Y);
    for (let y = -55; y + 30 <= 55; y += 16) s += `<path d="M-18 ${y} L18 ${y + 22} L18 ${y + 30} L-18 ${y + 8} Z" fill="#111"/>`;
    return tile(s);
  };
  const busHumpPic = () => {
    let s = "";
    for (let y = -52; y + 18 <= 52; y += 12) s += L(-18, y, 18, y + 18, { c: Y, w: 3 });
    return tile(checker(-34) + checker(26) + s);
  };
  const arrowTile = dirs => `<rect x="-36" y="-55" width="72" height="110" rx="5" fill="#64748b" stroke="#0f172a" stroke-width="1.5"/><g transform="translate(0 6) scale(1.15)">${rArrow(dirs)}</g>`;
  // a yellow kerb-line sample for cards
  const kerbPic = inner => `<rect x="-55" y="-40" width="110" height="80" rx="6" fill="${ROAD}"/><rect x="-55" y="40" width="110" height="12" fill="#86efac"/>${inner}`;

  SGDT.addChapter("btt", {
    n: 5,
    title: "Road markings & arrows",
    pages: "35–43",
    summary: "Lines across and along the road, yellow kerb lines, bus lanes, special markings, lane arrows and merging.",
    targetMin: 9,
    scenes: [
      { id: "intro", title: "Paint is a rule too",
        text: "Paint on the road carries the same weight as a sign on a pole. In this chapter we'll read lines across the road, lines along it, special markings on it, and the lane arrows.",
        visual: () => S.title("Chapter 5 · Signs & signals", "Road markings & arrows",
          "Lines across the road, lines along it, markings painted on it, and the arrows that tell you where each lane goes.") },

      { id: "families", title: "Three families of markings",
        text: "It helps to sort markings into three families. Lines across the road tell you where to stop or give way. Lines along the road deal with overtaking, parking and lanes. Markings on the road warn or guide you.",
        visual: () => S.points("Three families of markings", [
          { icon: "↔️", t: "ACROSS the road: where to stop or give way" },
          { icon: "↕️", t: "ALONG the road: centre lines, kerb lines, lanes" },
          { icon: "🔷", t: "ON the road: warnings, pockets, arrows" },
        ], { start: 2, gap: 3.5 }) },

      { id: "give-way-lines", title: "Give-way lines", dur: 15,
        text: "Two parallel broken white lines across your side of the road mean give way. You are joining a major road, so let its traffic go first, then pull out when there is a safe gap.",
        visual: () => S.grass(tJunction() +
          L(265, 182, 320, 182, { dash: "8 6", w: 4 }) + L(265, 191, 320, 191, { dash: "8 6", w: 4 }) +
          S.route("gwm", "M 700 140 L -60 140") + S.mover("gwm", S.car("#ea580c"), "move@2+4") +
          S.route("gwe", "M -60 80 L 700 80") + S.mover("gwe", S.car("#0891b2"), "move@0.5+5") +
          stopGo("gw", "M 292 400 L 292 215", "M 292 215 L 292 180 Q 292 140 252 140 L -60 140",
            S.car("#2563eb", { indicate: "left" }), 0.3, 2.6, 7, 3.5) +
          S.label(470, 250, "Give way to the major road", { a: "fade@2.6+0.5 out@6.6+0.4" }) +
          S.tick(470, 250, "pop@7+0.4")) },

      { id: "stop-line", title: "Stop line", dur: 15,
        text: "A single solid white line across the road is a stop line. You must stop completely, close to the line and just before it, never on or past it. Move off only when it is safe.",
        visual: () => S.grass(tJunction() + L(265, 184, 320, 184, { w: 6 }) +
          S.at(235, 220, `<g transform="scale(.32)">${sign.stop()}</g>`, "pop@0.3+0.4") +
          S.route("slm", "M 700 140 L -60 140") + S.mover("slm", S.car("#ea580c"), "move@3+4") +
          stopGo("sl", "M 292 400 L 292 212", "M 292 212 L 292 180 Q 292 140 252 140 L -60 140",
            S.car("#2563eb", { indicate: "left" }), 0.3, 2.8, 8, 3.5) +
          S.label(470, 250, "Full stop before the line", { a: "fade@2.8+0.5" })) },

      { id: "crossing-lines", title: "Signalised crossing lines", dur: 15,
        text: "A pair of white lines across a road, with Green Man and Red Man signals, marks a crossing. This older style is being phased out. When the Green Man is lit, turning vehicles must give way to people crossing.",
        visual: () => S.grass(tJunction() +
          L(265, 200, 375, 200, { dash: "10 6", w: 4 }) + L(265, 238, 375, 238, { dash: "10 6", w: 4 }) +
          greenMan(410, 214, "pop@0.5+0.4") +
          S.route("cw1", "M 395 219 L 245 219") + S.mover("cw1", S.walker(), "move@1+5") +
          S.route("cw2", "M 400 228 L 250 228") + S.mover("cw2", S.walker("#0d9488"), "move@1.8+5") +
          stopGo("cl", "M 700 140 L 420 140 Q 345 140 345 182", "M 345 182 L 345 420",
            S.car("#2563eb", { indicate: "left" }), 0.3, 3.2, 8, 2.5) +
          S.label(500, 290, "Turning? Give way on Green Man", { a: "fade@3+0.5" })) },

      { id: "zebra", title: "Zebra crossing", dur: 14,
        text: "At a zebra crossing, slow down as you approach. Stop if anyone, on foot or on a bicycle, is crossing or looks about to cross, and wait until they are safely over.",
        visual: () => S.grass(S.roadH(180, 140, { x1: 300 }) + S.roadH(180, 140, { x0: 340 }) + R(300, 110, 40, 140, ROAD) +
          zebra(300, 110, 250) +
          S.route("zw", "M 320 285 L 320 75") + S.mover("zw", S.walker(), "move@1.5+5") +
          S.route("zc", "M 700 215 L 380 215") + S.mover("zc", S.car("#ea580c", { brake: true }), "move@0.3+2.5") +
          stopGo("zb", "M -40 145 L 262 145", "M 262 145 L 700 145", S.car("#2563eb", { brake: true }), 0.3, 2.6, 7, 3) +
          S.label(320, 40, "Slow down · stop for people crossing", { a: "fade@1+0.5" })) },

      { id: "humps", title: "Raised zebras and humps",
        text: "Some zebra crossings sit on a raised hump, so slow down for the bump as well as for people. A plain road hump and a bus-friendly hump carry one simple message: slow down.",
        visual: () => S.signGrid("Slow down for these", [
          { svg: raisedZebraPic(), label: "Raised zebra crossing", sub: "Stop for people · mind the hump" },
          { svg: humpPic(), label: "Hump", sub: "Slow down" },
          { svg: busHumpPic(), label: "Bus-friendly hump", sub: "Slow down" },
        ], { cols: 3, start: 1, gap: 2.5 }) },

      { id: "broken-centre", title: "Broken white centre line", dur: 16,
        text: "A broken white line down the middle marks the centre of a two-way road. Keep to the left of it. You may cross it, for example to overtake, but only when you can see the road ahead is clear and safe.",
        visual: () => S.grass(S.roadH(180, 140) +
          S.route("bl", "M 150 145 L 420 145") + S.mover("bl", S.lorry(), "move@0+9") +
          S.route("bc", "M -40 145 L 130 145 C 180 145 190 215 240 215 L 430 215 C 480 215 490 145 540 145 L 700 145") +
          S.mover("bc", S.car("#2563eb"), "move@1+7.5") +
          S.label(320, 50, "Cross only when clear and safe", { a: "fade@1+0.5" }) + S.tick(320, 300, "pop@6+0.4")) },

      { id: "solid-centre", title: "Continuous white centre line",
        text: "A continuous single white line is also a centre line, and you still keep left of it. It adds one rule: no parking on either side of the road, at any time. As before, cross it only when the way ahead is clearly safe.",
        visual: () => S.grass(S.roadH(180, 140, { solid: true }) +
          S.at(220, 128, S.car("#64748b"), "fade@1.5+0.5") + S.cross(220, 92, "pop@2.5+0.4") +
          S.at(440, 232, S.car("#64748b"), "fade@1.5+0.5", 180) + S.cross(440, 270, "pop@3+0.4") +
          S.label(320, 40, "No parking on EITHER side · all times", { a: "fade@3.5+0.5" })) },

      { id: "double-white", title: "Double white lines", dur: 18,
        text: "Two unbroken white lines side by side are stricter. Never cross them, so no U-turns and no right turns here. You may overtake only if you stay entirely on your side of them. There is no parking on either side at any time.",
        visual: () => S.grass(S.roadH(180, 140, { centre: false }) + S.roadV(330, 100, { y0: 250 }) +
          L(0, 176, 640, 176, { w: 3 }) + L(0, 184, 640, 184, { w: 3 }) +
          S.at(200, 145, S.car("#2563eb", { indicate: "right" }), "") +
          S.route("dw", "M 222 145 Q 330 145 345 300", "#ef4444") +
          S.cross(300, 180, "pop@2+0.4") + S.label(300, 50, "No right turn · no U-turn", { a: "fade@2.5+0.5" }) +
          S.at(520, 230, S.car("#64748b"), "fade@5+0.5", 180) + S.cross(520, 270, "pop@6+0.4") +
          S.label(470, 320, "No parking either side", { a: "fade@6.5+0.5" })) },

      { id: "single-yellow", title: "Single yellow line",
        text: "A single unbroken yellow line along the kerb means no parking on that side of the road from 7 am to 7 pm. The exception is Sundays and public holidays, when it doesn't apply.",
        visual: () => kerbRoad(L(0, 283, 640, 283, { c: Y, w: 4 }),
          S.cross(430, 222, "pop@2+0.4") + S.label(320, 60, "No parking 7am – 7pm", { a: "fade@1+0.5" }) +
          S.label(320, 330, "Free on Sundays & public holidays", { a: "fade@4+0.5", bg: "#15803d" })) },

      { id: "double-yellow", title: "Double yellow lines",
        text: "Double unbroken yellow lines mean no parking on that side at any time, any day. You may stop only to let passengers get in or out there and then, without waiting around.",
        visual: () => kerbRoad(L(0, 279, 640, 279, { c: Y, w: 3.5 }) + L(0, 286, 640, 286, { c: Y, w: 3.5 }),
          S.cross(430, 222, "pop@2+0.4") + S.label(320, 60, "No parking · at all times", { a: "fade@1+0.5" }) +
          S.at(470, 305, S.walker(), "pop@4+0.4") +
          S.label(260, 330, "Quick pick-up / drop-off only", { a: "fade@4.5+0.5", bg: "#15803d" })) },

      { id: "single-zigzag", title: "Single yellow zig-zag",
        text: "A single yellow zig-zag line also means no parking at any time on that side, with the same quick passenger pick-up and drop-off allowed. Break this rule and you'll get a fine plus demerit points.",
        visual: () => kerbRoad(Pth(zigD(0, 640, 281, 6, 24), { c: Y, w: 3.5 }),
          S.cross(430, 222, "pop@2+0.4") + S.label(320, 60, "No parking · at all times", { a: "fade@1+0.5" }) +
          S.label(260, 330, "Quick pick-up / drop-off only", { a: "fade@3.5+0.5", bg: "#15803d" }) +
          S.label(560, 330, "Fine + demerits", { a: "fade@6+0.5", bg: RED })) },

      { id: "double-zigzag", title: "Double yellow zig-zag",
        text: "Double yellow zig-zag lines are the strictest of all: no stopping at any time on that side, not even to drop someone off. Again, it's a fine and demerit points if you do.",
        visual: () => kerbRoad(Pth(zigD(0, 640, 276, 6, 24), { c: Y, w: 3 }) + Pth(zigD(0, 640, 287, 6, 24), { c: Y, w: 3 }),
          S.cross(430, 222, "pop@2+0.4") + S.label(320, 60, "NO STOPPING · at all times", { a: "fade@1+0.5", bg: RED }) +
          S.at(470, 305, S.walker(), "pop@3.5+0.4") + S.cross(500, 312, "pop@4+0.4")) },

      { id: "yellow-recap", title: "Yellow kerb lines compared",
        text: "Quick recap of the yellow kerb lines. Single line: no parking from 7 am to 7 pm, Monday to Saturday. Double line or single zig-zag: no parking ever, but a quick passenger stop is fine. Double zig-zag: no stopping at all.",
        visual: () => S.compare("Yellow lines on your side of the road", [
          { h: "No parking", tone: "info", items: ["Single yellow: 7am–7pm, except Sundays & public holidays", "Double yellow: at all times", "Single yellow zig-zag: at all times", "Passengers may get in or out immediately"] },
          { h: "No stopping", tone: "bad", items: ["Double yellow zig-zag: at all times", "Not even to drop someone off", "Zig-zag offences: fine + demerit points"] },
        ], { start: 1.5, gap: 6 }) },

      { id: "slip-lanes", title: "Accelerating & decelerating lanes", dur: 16,
        text: "Where a slip road joins or leaves the main road, a broken white line marks the edge between them. On the left, a car uses the accelerating lane to pick up speed before merging. On the right, a car moves into a decelerating lane to slow down and turn off.",
        visual: () => S.grass(S.roadH(200, 120) + `<polygon points="0,100 300,100 400,140 0,140" fill="${ROAD}"/>` +
          `<polygon points="450,140 530,100 640,100 640,140" fill="${ROAD}"/>` +
          L(0, 140, 400, 140, { dash: "14 10", w: 4 }) + L(450, 140, 640, 140, { dash: "14 10", w: 4 }) +
          S.text(150, 92, "Accelerating lane", { size: 16 }) + S.text(560, 92, "Decelerating lane", { size: 16 }) +
          S.route("acc", "M -30 120 L 240 120 C 310 120 320 170 390 170 L 720 170") +
          S.mover("acc", S.car("#2563eb", { indicate: "right" }), "move@0.5+7") +
          S.route("dec", "M -30 170 L 440 170 C 500 170 520 120 580 120 L 720 120") +
          S.mover("dec", S.car("#ea580c", { indicate: "left" }), "move@4+7")) },

      { id: "school-zone", title: "School zone",
        text: "Sections of road painted brick red mark a school zone. Slow down and keep a sharp lookout for children, who may step out without looking.",
        visual: () => S.grass(`<defs><pattern id="ch5-brick" width="20" height="10" patternUnits="userSpaceOnUse">
            <rect width="20" height="10" fill="#b4423a"/><path d="M0 0 H20 M0 5 H20 M10 0 V5 M0 5 V10 M20 5 V10" stroke="#7f1d1d" stroke-width="1"/></pattern></defs>` +
          S.roadH(180, 140) + R(120, 110, 90, 140, "url(#ch5-brick)") + R(420, 110, 90, 140, "url(#ch5-brick)") +
          S.route("szc", "M -40 145 L 700 145") + S.mover("szc", S.car("#2563eb"), "move@0.5+9") +
          S.at(330, 96, S.walker("#f59e0b"), "pop@2+0.4") + S.at(350, 90, S.walker("#22c55e"), "pop@2.4+0.4") +
          S.label(320, 320, "School zone: slow down, watch for children", { a: "fade@1+0.5" })) },

      { id: "yellow-box", title: "Yellow box", dur: 17,
        text: "A yellow box with a cross keeps a junction clear. If traffic in the left lane has come to a standstill, don't drive into the box. Stop short of it, so vehicles from the side road can come out onto the main road.",
        visual: () => S.grass(S.roadH(180, 120, { centre: false }) + S.roadV(320, 80, { y1: 120, centre: false }) +
          L(0, 180, 640, 180, { dash: "22 16" }) +
          `<g stroke="${Y}" stroke-width="4" fill="none"><rect x="282" y="123" width="76" height="54"/><path d="M282 123 L358 177 M358 123 L282 177"/></g>` +
          S.at(90, 150, S.car("#94a3b8"), "") + S.at(145, 150, S.car("#94a3b8"), "") +
          S.at(222, 150, S.car("#2563eb", { brake: true }), "") +
          S.at(420, 150, S.car("#94a3b8"), "") + S.at(475, 150, S.car("#94a3b8"), "") + S.at(530, 150, S.car("#94a3b8"), "") +
          S.label(140, 100, "Left lane at a standstill", { a: "fade@1+0.5" }) +
          S.route("ybs", "M 335 -40 L 335 130 Q 335 210 405 210 L 720 210") +
          S.mover("ybs", S.car("#ea580c", { indicate: "left" }), "move@3+5") +
          S.label(220, 290, "Wait OUTSIDE the box", { a: "fade@2+0.5" }) + S.tick(222, 250, "pop@6+0.4")) },

      { id: "chevron", title: "Chevron areas", dur: 14,
        text: "White diagonal stripes inside a white border form a chevron area. They are painted to channel traffic along the right path. Don't drive on a chevron area, and never park on one.",
        visual: () => S.grass(`<defs><pattern id="ch5-hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="16" height="16" fill="${ROAD}"/><rect width="5" height="16" fill="${W}"/></pattern></defs>` +
          S.roadH(180, 160, { centre: false }) + L(0, 180, 280, 180, { w: 3 }) +
          `<polygon points="280,180 640,150 640,210" fill="url(#ch5-hatch)" stroke="${W}" stroke-width="4"/>` +
          S.route("chA", "M -40 135 L 700 128") + S.mover("chA", S.car("#2563eb"), "move@0.5+6") +
          S.route("chB", "M 700 232 L -40 225") + S.mover("chB", S.car("#ea580c"), "move@1+6") +
          S.cross(520, 180, "pop@3+0.4") + S.label(460, 300, "No driving or parking on chevrons", { a: "fade@3.5+0.5" })) },

      { id: "bus-lane-users", title: "Who may use a bus lane",
        text: "Bus lanes keep buses moving. During the restricted hours, only buses, bicycles, and emergency and police vehicles may use them. School and factory buses may drive in a bus lane, but must not stop there to pick up or drop off passengers.",
        visual: () => S.points("Bus lanes in restricted hours", [
          { icon: "🚌", t: "Buses, bicycles, emergency and police vehicles may use them" },
          { icon: "🚗", t: "Everyone else keeps out" },
          { icon: "🏫", t: "School & factory buses may drive in them..." },
          { icon: "🚫", t: "...but may not stop to pick up or set down passengers there" },
        ], { start: 1, gap: 3.6 }) },

      { id: "normal-bus-lane", title: "Normal bus lane", dur: 22,
        text: "A normal bus lane has a continuous yellow line, with short yellow bars across the lane at intervals. Keep out on weekdays from 7.30 to 9.30 am and from 5 to 8 pm. It's open to all on weekends and public holidays. Where the yellow line is broken, you may cross it to turn into or out of a side road.",
        visual: () => S.grass(S.roadH(190, 200, { centre: false }) + S.roadV(220, 80, { y1: 92, centre: false }) +
          L(0, 156, 120, 156, { c: Y, w: 4 }) + L(120, 156, 320, 156, { c: Y, w: 4, dash: "14 10" }) + L(320, 156, 640, 156, { c: Y, w: 4 }) +
          L(0, 222, 640, 222, { dash: "22 16" }) +
          [420, 560].map(x => L(x, 102, x, 148, { c: Y, w: 4 })).join("") +
          S.text(490, 132, "BUS", { size: 22, fill: Y, weight: 800 }) +
          S.label(490, 330, "Mon–Fri 7.30–9.30am & 5–8pm", { a: "fade@3+0.5" }) +
          S.route("nbc", "M -30 190 L 90 190 Q 170 190 190 140 Q 205 110 205 70 L 205 -40") +
          S.mover("nbc", S.car("#2563eb", { indicate: "left" }), "move@9+5") +
          S.label(220, 290, "Broken yellow: cross to turn", { a: "fade@10+0.5", bg: "#15803d" }) +
          S.route("nbb", "M -60 124 L 720 124") + S.mover("nbb", S.bus(), "move@1+6")) },

      { id: "full-day-bus-lane", title: "Full-day bus lane",
        text: "A full-day bus lane has an extra red line running beside the yellow one. Its hours are much longer: Monday to Saturday, from 7.30 in the morning to 11 at night. Only Sundays and public holidays are free.",
        visual: () => S.grass(S.roadH(190, 200, { centre: false }) +
          L(0, 154, 640, 154, { c: Y, w: 4 }) + L(0, 162, 640, 162, { c: RED, w: 4 }) + L(0, 224, 640, 224, { dash: "22 16" }) +
          [160, 420].map(x => L(x, 102, x, 146, { c: Y, w: 4 })).join("") +
          S.route("fdb", "M -60 124 L 720 124") + S.mover("fdb", S.bus(), "move@1+7") +
          S.label(320, 40, "Red line = full-day bus lane", { a: "fade@1.5+0.5", bg: RED }) +
          S.label(320, 330, "Mon–Sat 7.30am – 11pm", { a: "fade@5+0.5" })) },

      { id: "bus-priority-box", title: "Bus priority box", dur: 17,
        text: "Next to some bus bays you'll see a yellow box with an arrow: a bus priority box, also called mandatory give-way to buses. Slow down, stop before the give-way line, and let the bus pull out of the bay first.",
        visual: () => S.grass(S.roadH(180, 120) + `<polygon points="100,120 140,82 330,82 360,120" fill="${ROAD}"/>` +
          Pth("M100 120 L140 82 L330 82 L360 120", { w: 2, dash: "8 6" }) +
          R(362, 122, 98, 56, Y) + Pth("M378 128 Q 378 152 408 152 H 432", { c: ROAD, w: 8 }) + head(434, 152, 90, ROAD) +
          L(352, 122, 352, 178, { dash: "6 5", w: 3 }) + L(358, 122, 358, 178, { dash: "6 5", w: 3 }) +
          S.text(190, 106, "BUS", { size: 16, fill: W }) +
          S.route("bpb", "M 230 100 L 300 100 Q 385 100 420 150 L 720 150") + S.mover("bpb", S.bus(), "move@2.5+5") +
          stopGo("bpc", "M -40 150 L 328 150", "M 328 150 L 720 150", S.car("#2563eb", { brake: true }), 0.3, 2.5, 8, 3) +
          S.label(320, 290, "Stop at the line · bus goes first", { a: "fade@2.5+0.5" })) },

      { id: "red-chevron", title: "Red chevrons at bus stops", dur: 14,
        text: "Where a bus stop has a separator island, its chevron area may be painted red and white. The red warns you that vehicles will be merging out of the bus stop. As with any chevron, don't drive or park on it.",
        visual: () => S.grass(S.roadH(180, 200, { centre: false }) + R(0, 60, 640, 20, "#bbf7d0") +
          `<polygon points="120,80 160,120 470,120 520,80" fill="#bbf7d0"/>` +
          `<rect x="160" y="120" width="320" height="18" rx="9" fill="${RED}" stroke="${W}" stroke-width="2"/>` +
          [180, 210, 240, 270, 300, 330, 360, 390, 420, 450].map(x => Pth(`M${x} 123 L${x + 9} 129 L${x} 135`, { w: 3 })).join("") +
          L(0, 210, 640, 210, { dash: "22 16" }) +
          S.route("rcb", "M 220 100 L 460 100 Q 530 100 570 160 L 720 160") +
          S.mover("rcb", S.bus(), "move@1.5+5") +
          S.route("rcc", "M -40 170 L 720 170") + S.mover("rcc", S.car("#2563eb", { brake: true }), "move@0.5+7") +
          S.label(320, 300, "Red = watch for merging vehicles", { a: "fade@2+0.5", bg: RED })) },

      { id: "white-zigzag", title: "Zig-zags at a crossing", dur: 18,
        text: "White zig-zag lines along the road warn that a pedestrian crossing is close. In that zone you must never stop, must not overtake, and shouldn't wait around. Pedestrians mustn't cross on the zig-zag section either; they should use the crossing.",
        visual: () => S.grass(S.roadH(180, 140, { centre: false }) + R(430, 110, 40, 140, ROAD) + zebra(430, 110, 250) +
          Pth(zigD(130, 420, 117, 6, 22)) + Pth(zigD(130, 420, 180, 6, 22)) + Pth(zigD(130, 420, 243, 6, 22)) +
          L(0, 180, 130, 180, { dash: "22 16" }) + L(480, 180, 640, 180, { dash: "22 16" }) +
          S.at(250, 145, S.car("#94a3b8"), "fade@1+0.4") + S.cross(250, 100, "pop@1.5+0.4") +
          S.label(250, 40, "No stopping", { a: "fade@1.5+0.5", bg: RED }) +
          S.route("wzo", "M 130 145 Q 190 215 250 215", "#ef4444") + S.cross(190, 200, "pop@5+0.4") +
          S.label(470, 40, "No overtaking", { a: "fade@5+0.5", bg: RED }) +
          S.at(320, 280, S.walker(), "pop@9+0.4") + S.cross(345, 300, "pop@10+0.4") +
          S.label(330, 340, "Walkers: use the crossing", { a: "fade@10+0.5" })) },

      { id: "right-turn-pocket", title: "Right-turn pocket", dur: 15,
        text: "At many junctions, curved broken lines mark a right-turn pocket. When turning right, move forward into the pocket and wait inside it until oncoming traffic has cleared, then finish the turn.",
        visual: () => S.grass(crossroads() +
          Pth("M 262 178 Q 318 178 322 240", { dash: "8 7", w: 3 }) + Pth("M 262 124 Q 376 126 378 240", { dash: "8 7", w: 3 }) +
          S.route("rto", "M 700 210 L -60 210") + S.mover("rto", S.car("#ea580c"), "move@2.5+4") +
          stopGo("rtp", "M -40 150 L 250 150 Q 300 150 320 172", "M 320 172 Q 345 195 350 240 L 350 420",
            S.car("#2563eb", { indicate: "right" }), 0.3, 3, 7.5, 3) +
          S.label(500, 70, "Wait inside the pocket", { a: "fade@3+0.5" }) + S.tick(500, 110, "pop@7.5+0.4")) },

      { id: "traffic-calming", title: "Traffic calming markings", dur: 13,
        text: "Rows of white triangles along both edges are traffic calming markings. They make the road look narrower than it really is, which nudges drivers to slow down. Take the hint.",
        visual: () => S.grass(S.roadH(180, 140) +
          [60, 150, 240, 330, 420, 510, 600].map(x => `<polygon points="${x - 10},113 ${x + 10},113 ${x},140" fill="${W}"/><polygon points="${x - 10},247 ${x + 10},247 ${x},220" fill="${W}"/>`).join("") +
          S.route("tcc", "M -40 160 L 700 160") + S.mover("tcc", S.car("#2563eb"), "move@0.5+10") +
          S.label(320, 40, "Looks narrow → slow down", { a: "fade@1.5+0.5" })) },

      { id: "dashed-crossing", title: "Dashed pedestrian crossing lines", dur: 15,
        text: "Some crossings are edged with dashed lines. These stand out clearly from the solid stop line, so everyone can see exactly where the crossing area is. Stop at the stop line and let people cross.",
        visual: () => S.grass(S.roadH(180, 120, { centre: false }) + L(0, 180, 380, 180, { dash: "22 16" }) + L(470, 180, 640, 180, { dash: "22 16" }) +
          L(392, 122, 392, 180, { w: 6 }) + L(402, 120, 402, 240, { dash: "6 6", w: 3 }) + L(458, 120, 458, 240, { dash: "6 6", w: 3 }) +
          greenMan(500, 80, "pop@0.5+0.4") +
          S.route("dcw", "M 430 270 L 430 90") + S.mover("dcw", S.walker(), "move@1.5+5") +
          stopGo("dcc", "M -40 150 L 366 150", "M 366 150 L 720 150", S.car("#2563eb", { brake: true }), 0.3, 2.8, 8, 3) +
          S.label(220, 290, "Stop at the solid line", { a: "fade@2.5+0.5" })) },

      { id: "crossing-ahead", title: "Pedestrian crossing ahead", dur: 13,
        text: "A marking painted in your lane well before a zebra crossing is an early warning that the crossing is coming up. Start watching for pedestrians and be ready to give way to them.",
        visual: () => S.grass(S.roadH(180, 140, { x1: 500 }) + S.roadH(180, 140, { x0: 540 }) + R(500, 110, 40, 140, ROAD) + zebra(500, 110, 250) +
          `<polygon points="250,145 300,133 350,145 300,157" fill="none" stroke="${W}" stroke-width="4"${A("pulse@1+3")}/>` +
          S.route("cac", "M -40 145 L 470 145") + S.mover("cac", S.car("#2563eb", { brake: true }), "move@0.5+6") +
          S.at(520, 290, S.walker(), "pop@3+0.4") +
          S.label(300, 60, "Zebra crossing ahead", { a: "fade@1+0.5" })) },

      { id: "direction-arrows", title: "Lane direction arrows",
        text: "Arrows painted in a lane show which way that lane goes. Only travel in a direction the arrow allows: straight, left, right, or one of the combinations. Pick your lane early so you aren't forced into a late change.",
        visual: () => S.signGrid("Go only where the arrow points", [
          { svg: arrowTile("S"), label: "Straight" }, { svg: arrowTile("L"), label: "Left" }, { svg: arrowTile("R"), label: "Right" },
          { svg: arrowTile("SL"), label: "Straight or left" }, { svg: arrowTile("SR"), label: "Straight or right" },
          { svg: arrowTile("LR"), label: "Left or right" }, { svg: arrowTile("SLR"), label: "Any of the three" },
        ], { cols: 4, start: 1, gap: 1.4 }) },

      { id: "merging", title: "Merging arrows", dur: 15,
        text: "Curved merging arrows warn that two lanes are about to become one. Neither lane has priority. Vehicles from the two lanes take turns, one from each, like the teeth of a zip.",
        visual: () => S.grass(R(0, 120, 640, 60, ROAD) + `<polygon points="0,180 540,180 420,240 0,240" fill="${ROAD}"/>` +
          L(0, 180, 420, 180, { dash: "22 16" }) +
          [150, 290].map(x => Pth(`M${x} 225 Q ${x + 18} 225 ${x + 32} 200`, { w: 5 }) + head(x + 34, 198, 40)).join("") +
          S.route("mg1", "M -40 150 L 720 150") + S.mover("mg1", S.car("#2563eb"), "move@0.5+5") +
          S.route("mg2", "M -40 210 L 380 210 C 440 210 460 150 520 150 L 720 150") + S.mover("mg2", S.car("#ea580c", { indicate: "left" }), "move@1.6+5") +
          S.route("mg3", "M -40 150 L 720 150") + S.mover("mg3", S.car("#0891b2"), "move@2.7+5") +
          S.route("mg4", "M -40 210 L 380 210 C 440 210 460 150 520 150 L 720 150") + S.mover("mg4", S.car("#7c3aed", { indicate: "left" }), "move@3.8+5") +
          S.label(320, 300, "Take turns: one from each lane", { a: "fade@3+0.5" })) },

      { id: "recap", title: "Recap",
        text: "To recap: broken lines across the road mean give way, a solid one means stop. Never cross double white lines. Know your yellow kerb lines and bus lane hours. Keep off chevrons and yellow boxes when traffic is stuck, and merge in turn.",
        visual: () => S.points("Remember", [
          { icon: "🛑", t: "Broken double line across = give way · solid line = stop" },
          { icon: "⏸️", t: "Double white centre lines: never cross" },
          { icon: "🟨", t: "Yellow kerb lines: parking / stopping limits" },
          { icon: "🚌", t: "Bus lanes: yellow = peak hours, red line = full day" },
          { icon: "🔀", t: "Keep off chevrons · merge alternately" },
        ], { start: 1, gap: 2.6 }) },
    ],

    checkpoints: [
      { after: "chevron",
        q: "Traffic is crawling and a chevron area beside you is empty. May you drive across it to get ahead?",
        o: ["Yes, if you indicate first", "No, you must not drive or park on a chevron area", "Yes, but only outside peak hours", "Only to park briefly"], a: 1,
        e: "Chevron areas channel traffic. Driving or parking on them is not allowed at any time.",
        ref: "BTT p.39" },
      { after: "recap",
        q: "You are turning right at a junction with a right-turn pocket, and oncoming traffic is still coming. What should you do?",
        o: ["Wait behind the stop line until the junction is empty", "Turn quickly between oncoming cars", "Move into the pocket and wait there until it is clear to turn", "Stop in the middle of the oncoming lane"], a: 2,
        e: "A right-turn pocket is where right-turning vehicles wait until it is clear to complete the turn.",
        ref: "BTT p.42" },
    ],

    cards: [
      { f: "Two broken white lines across the road?", b: "Give way to traffic on the major road.", ref: "BTT p.35" },
      { f: "Single solid white line across the road?", b: "Stop line: stop close to and before it.", ref: "BTT p.35" },
      { f: "Raised zebra, hump, bus-friendly hump?", b: "Slow down (and at a raised zebra, stop for people crossing).", ref: "BTT p.36" },
      { f: "Continuous single white centre line?", b: "Keep left of it; no parking on either side at any time.", ref: "BTT p.37" },
      { f: "Double white centre lines?", b: "Never cross: no U-turn or right turn. Overtake only if you stay entirely left. No parking either side.", ref: "BTT p.37" },
      { f: "Single yellow kerb line?", b: "No parking 7am–7pm on that side, except Sundays & public holidays.", ref: "BTT p.38" },
      { f: "Double yellow kerb lines / single yellow zig-zag?", b: "No parking at any time; immediate passenger pick-up or drop-off is allowed.", ref: "BTT p.38" },
      { f: "Double yellow zig-zag lines?", b: "No stopping at any time. Fine and demerit points if broken.", ref: "BTT p.38" },
      { f: "Brick-red road sections?", b: "School zone: slow down and watch for children.", ref: "BTT p.39" },
      { f: "Normal bus lane hours?", b: "Mon–Fri 7.30–9.30am and 5–8pm (not Sat, Sun or public holidays).", ref: "BTT p.40" },
      { f: "Full-day bus lane?", b: "Extra red line beside the yellow. Mon–Sat 7.30am–11pm.", ref: "BTT p.40" },
      { f: "Yellow box with arrow beside a bus bay?", b: "Bus priority box: stop at the give-way line and let buses leave the bay.", ref: "BTT p.41" },
      { f: "Red-and-white chevrons at a bus stop?", b: "Vehicles merge out from the bus stop here. No driving or parking on it.", ref: "BTT p.41" },
      { f: "White zig-zags near a crossing?", b: "No stopping, no overtaking, no waiting. Pedestrians must not cross there.", ref: "BTT p.42" },
      { f: "Merging arrows?", b: "Two lanes become one; vehicles from each lane go alternately.", ref: "BTT p.43" },
    ],

    questions: [
      { q: "You reach two parallel broken white lines across your road where it joins a busier road. What do they tell you?",
        o: ["Give way to traffic on the major road", "Stop only if the lights are red", "The major road must give way to you", "Pedestrians have priority here"], a: 0,
        e: "Parallel broken white lines across the road are give-way lines: traffic on the major road goes first.", ref: "BTT p.35", see: "give-way-lines" },
      { q: "Where exactly should you stop at a single solid white line across the road?",
        o: ["With your front wheels on the line", "A car length past the line", "Anywhere within 10 metres of it", "Close to the line and before it"], a: 3,
        e: "A stop line means a complete stop close to it and before it, not on or beyond it.", ref: "BTT p.35", see: "stop-line" },
      { q: "You are turning into a road at a crossing marked with white lines, and the Green Man is lit. What must you do?",
        o: ["Sound your horn and continue", "Give way to the pedestrians crossing", "Turn before the pedestrians reach your lane", "Stop only if a police officer is present"], a: 1,
        e: "When the Green Man is lit, turning vehicles must give way to people on the crossing.", ref: "BTT p.35", see: "crossing-lines" },
      { q: "A cyclist is waiting at the kerb beside a zebra crossing, about to cross. What should you do?",
        o: ["Carry on, as zebra crossings are only for pedestrians", "Flash your lights to hurry them", "Slow down and stop to let them cross", "Speed up to clear the crossing first"], a: 2,
        e: "At a zebra crossing you slow down and stop for pedestrians or cyclists who are crossing or about to cross.", ref: "BTT p.35", see: "zebra" },
      { q: "When may you cross a broken white centre line on a two-way road?",
        o: ["Only when you can see the road ahead is clear and it is safe", "Never, under any circumstances", "Only at night", "Whenever you are in a hurry"], a: 0,
        e: "You keep left of the centre line and may cross it only when the way ahead is clear and safe.", ref: "BTT p.37", see: "broken-centre" },
      { q: "A two-way road has a single continuous white line down the centre. Where may you park?",
        o: ["On the left side only", "On the right side only", "On either side outside peak hours", "On neither side, at any time"], a: 3,
        e: "A continuous white centre line means no parking on either side of the road at all times.", ref: "BTT p.37", see: "solid-centre" },
      { q: "On a road with unbroken double white lines in the centre, which manoeuvre is NOT allowed?",
        o: ["Keeping to the left of the lines", "Overtaking while staying entirely left of the lines", "Making a right turn across the lines", "Driving at the speed limit"], a: 2,
        e: "Double white lines must never be crossed, so right turns and U-turns are not allowed there.", ref: "BTT p.37", see: "double-white" },
      { q: "When may you NOT park beside a single unbroken yellow line?",
        o: ["7am to 7pm, except Sundays and public holidays", "At all times, every day", "Only on weekdays during peak hours", "Only at night"], a: 0,
        e: "A single yellow line means no parking from 7am to 7pm on that side, except on Sundays and public holidays.", ref: "BTT p.38", see: "single-yellow" },
      { q: "What may you do beside unbroken double yellow lines?",
        o: ["Park for up to 10 minutes", "Park on Sundays and public holidays", "Wait for a passenger who is still shopping", "Stop briefly to let a passenger get in or out immediately"], a: 3,
        e: "Double yellow lines mean no parking at any time, except for immediately picking up or setting down passengers.", ref: "BTT p.38", see: "double-yellow" },
      { q: "What does a single yellow zig-zag line along the kerb mean?",
        o: ["No stopping at any time, even for passengers", "No parking at any time, except to pick up or drop off passengers immediately", "No parking from 7am to 7pm only", "Bus lane during peak hours"], a: 1,
        e: "A single yellow zig-zag means no parking at all times, but an immediate passenger pick-up or drop-off is allowed.", ref: "BTT p.38", see: "single-zigzag" },
      { q: "Your passenger asks to be dropped off beside double yellow zig-zag lines. What should you do?",
        o: ["Drop them off quickly; brief stops are allowed", "Stop with your hazard lights on", "Drive on and stop somewhere permitted, since stopping is not allowed there", "Stop only if no traffic is behind you"], a: 2,
        e: "Double yellow zig-zag lines mean no stopping at any time, and breaking this rule brings a fine and demerit points.", ref: "BTT p.38", see: "double-zigzag" },
      { q: "Why are rows of white triangles painted along both edges of some roads?",
        o: ["To make the road look narrower and encourage drivers to slow down", "To mark a bus lane", "To show where parking is allowed", "To warn of a school bus stop"], a: 0,
        e: "Traffic calming markings visually narrow the road so motorists naturally slow down.", ref: "BTT p.42", see: "traffic-calming" },
      { q: "Traffic in the left lane has stopped just before a yellow box at a side road. What should you do?",
        o: ["Move into the box so you are ready to go", "Wait outside the box so side-road vehicles can enter the main road", "Use the box to switch lanes", "Sound your horn at the side-road traffic"], a: 1,
        e: "Don't enter a yellow box when the left lane is at a standstill; keep it clear for vehicles coming out of the side road.", ref: "BTT p.39", see: "yellow-box" },
      { q: "You are in a lane marked only with a left-turn arrow, but you want to go straight. What is correct?",
        o: ["Go straight carefully if the road is clear", "Go straight if you signal right", "Stop in the lane and wait to change lanes", "Follow the arrow and turn left"], a: 3,
        e: "You may only proceed in the directions shown by the lane arrows, so plan your lane earlier next time.", ref: "BTT p.43", see: "direction-arrows" },
      { q: "During which hours must you keep out of a normal bus lane?",
        o: ["Mon–Sat, 7.30am to 11pm", "Mon–Fri, 7.30–9.30am and 5–8pm", "Every day, 7am to 7pm", "Mon–Fri, 6–9am only"], a: 1,
        e: "Normal bus lanes operate Monday to Friday, 7.30–9.30am and 5–8pm, and not on weekends or public holidays.", ref: "BTT p.40", see: "normal-bus-lane" },
      { q: "A bus lane has a red line running alongside its yellow line. What does that tell you?",
        o: ["It is a full-day bus lane, in force Mon–Sat 7.30am to 11pm", "It is a normal bus lane with peak-hour times", "Buses may not use it at night", "It is a bicycle lane"], a: 0,
        e: "The extra red line marks a full-day bus lane, which runs Monday to Saturday from 7.30am to 11pm.", ref: "BTT p.40", see: "full-day-bus-lane" },
      { q: "A school bus is travelling along a bus lane during its operating hours. Which is true?",
        o: ["It must leave the bus lane immediately", "It may stop in the bus lane to drop off children", "It may use the bus lane but must not stop there to pick up or set down passengers", "It may only use the lane on weekends"], a: 2,
        e: "Non-scheduled buses such as school and factory buses may use bus lanes, but may not stop in them for passengers.", ref: "BTT p.40", see: "bus-lane-users" },
      { q: "You approach a bus priority box (yellow box with an arrow) beside a bus bay as a bus signals to pull out. What do you do?",
        o: ["Speed up to pass before the bus moves", "Stop inside the yellow box", "Sound your horn and continue", "Stop before the give-way line and let the bus out"], a: 3,
        e: "A bus priority box is a mandatory give-way to buses: stop before the give-way line and let buses exit the bay.", ref: "BTT p.41", see: "bus-priority-box" },
      { q: "On the white zig-zag lines approaching a pedestrian crossing, which of these is allowed?",
        o: ["Stopping to drop off a passenger", "Driving through steadily without overtaking", "Overtaking a slow vehicle", "Waiting for a friend"], a: 1,
        e: "White zig-zags mean no stopping at any time, no overtaking and no waiting near the crossing.", ref: "BTT p.42", see: "white-zigzag" },
      { q: "Merging arrows show two lanes becoming one. Who has the right of way?",
        o: ["Always the vehicle in the left lane", "Always the vehicle in the right lane", "Vehicles from the two lanes, alternately", "Whichever vehicle is faster"], a: 2,
        e: "Where lanes merge, vehicles from each lane take turns to move into the single lane.", ref: "BTT p.43", see: "merging" },
    ],
  });
})();
