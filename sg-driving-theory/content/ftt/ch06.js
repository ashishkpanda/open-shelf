(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc";
  const ME = "#2563eb";
  const sc = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;
  // point on a circle around the roundabout centre (320,150); angles grow clockwise on screen
  const pt = (r, deg, cx = 320, cy = 150) =>
    `${(cx + r * Math.cos(deg * Math.PI / 180)).toFixed(1)} ${(cy + r * Math.sin(deg * Math.PI / 180)).toFixed(1)}`;

  // A vehicle that drives several legs one after another, pausing between them.
  // legs: [{ d: pathData, t: [start, duration], v: vehicleSvg }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // Roundabout centred at 320,150 (ring radius 100, island 38, arms 132 wide).
  // Bottom approach (northbound) has three lanes: A x=265, B x=287, C x=309.
  function roundabout() {
    const dash = `stroke="${LINE}" stroke-width="2.5" stroke-dasharray="14 10"`;
    return `<rect x="254" y="0" width="132" height="360" fill="${ROAD}"/>
      <rect x="0" y="84" width="640" height="132" fill="${ROAD}"/>
      <circle cx="320" cy="150" r="100" fill="${ROAD}"/>
      <circle cx="320" cy="150" r="38" fill="#4ade80" stroke="${LINE}" stroke-width="3"/>
      <circle cx="320" cy="150" r="14" fill="#15803d"/>
      <line x1="320" y1="262" x2="320" y2="360" stroke="${LINE}" stroke-width="3"/>
      <line x1="320" y1="0" x2="320" y2="40" stroke="${LINE}" stroke-width="3"/>
      <line x1="0" y1="150" x2="210" y2="150" stroke="${LINE}" stroke-width="3"/>
      <line x1="430" y1="150" x2="640" y2="150" stroke="${LINE}" stroke-width="3"/>
      <line x1="276" y1="262" x2="276" y2="360" ${dash}/><line x1="298" y1="262" x2="298" y2="360" ${dash}/>
      <line x1="256" y1="256" x2="318" y2="256" stroke="${LINE}" stroke-width="3" stroke-dasharray="7 5"/>`;
  }
  const rbCar = (c, o) => sc(0.72, S.car(c, o));
  const laneLetters = () =>
    S.text(265, 350, "A", { size: 15, fill: "#fff" }) + S.text(287, 350, "B", { size: 15, fill: "#fff" }) + S.text(309, 350, "C", { size: 15, fill: "#fff" });

  // Route data inside the roundabout
  const R_LEFT = "M265 400 L265 252 Q265 205 220 205 L-40 205";
  const R_AHEAD = `M287 400 L287 252 Q287 232 ${pt(78, 110)} A78 78 0 0 1 ${pt(78, 235)} Q287 70 287 40 L287 -40`;
  const R_RIGHT = `M309 400 L309 252 Q309 215 ${pt(54, 115)} A54 54 0 1 1 ${pt(54, 345)} Q400 105 440 105 L700 105`;

  // A small curved "no overtaking zone" icon set for the points scene
  const roadTwoWay = (y = 180) => S.roadH(y, 120);

  SGDT.addChapter("ftt", {
    n: 6,
    title: "Roundabouts, overtaking & being overtaken",
    pages: "52–59",
    summary: "How to approach, enter, drive round and leave a roundabout, which lane to use, how to overtake safely, where never to overtake, and what to do when someone overtakes you.",
    targetMin: 7,

    scenes: [
      { id: "intro", title: "Chapter 6", dur: 7,
        text: "In this chapter you'll learn how to get through a roundabout smoothly, how to overtake safely, and how to behave when another driver overtakes you.",
        visual: () => S.title("Chapter 6", "Roundabouts, overtaking & being overtaken", "Approach · enter · circulate · exit · lane choice · the overtaking routine · no-overtaking places") },

      // ---------------- Roundabouts ----------------
      { id: "rb-approach", title: "Approaching a roundabout",
        text: "As a roundabout comes up, ease off and slow down. Work out early which exit you want, then get into the right lane for it. All the while, keep track of how fast the traffic around you is going and where it is.",
        visual: () => S.points("Coming up to a roundabout", [
          { t: "Slow down", icon: "🐢" },
          { t: "Decide your exit as early as you can", icon: "🧭" },
          { t: "Move into the correct lane for that exit", icon: "↔️" },
          { t: "Keep watching the speed and position of traffic around you", icon: "👀" }], { gap: 2.6 }) },

      { id: "rb-early-lane", title: "Pick your lane early", dur: 14,
        text: "Here's a driver who wants to turn right at the roundabout. They slow down well back, signal, and move into the right-hand lane while there's still plenty of room, rather than cutting across at the last moment.",
        visual: () => S.grass(
          roundabout() +
          S.route("el", "M265 420 L265 345 C265 320 309 320 309 295 L309 272") +
          S.mover("el", rbCar(ME, { indicate: "right" }), "move@1+6") +
          laneLetters() +
          S.label(500, 270, "Slow down early", { a: "fade@1+0.5", size: 15 }) +
          S.label(500, 305, "Signal, then move to lane C", { a: "fade@3.5+0.5", size: 15 }) +
          S.label(500, 340, "Settled before the give-way line", { a: "fade@7+0.5", size: 15, bg: "#15803d" })) },

      { id: "rb-enter", title: "Entering: give way to the right", dur: 14,
        text: "Singapore roundabouts run clockwise, so traffic already on the roundabout reaches you from your right. Give way to it, unless road markings tell you otherwise. Wait for a safe gap, then go.",
        visual: () => S.grass(
          roundabout() +
          S.route("circ", `M700 180 L440 180 Q420 180 ${pt(78, 20)} A78 78 0 0 1 ${pt(78, 160)} Q232 195 200 195 L-40 195`) +
          S.mover("circ", rbCar("#dc2626"), "move@0.5+6") +
          trip("en", [
            { d: "M287 400 L287 268", t: [0.3, 2.2], v: rbCar(ME, { brake: true }) },
            { d: R_AHEAD.replace("M287 400 L287 252", "M287 268 L287 252"), t: [7, 4.5], v: rbCar(ME) }]) +
          `<defs><marker id="cw6" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#0f172a"/></marker></defs>
           <path d="M470 60 A150 150 0 0 1 480 235" stroke="#0f172a" stroke-width="4" fill="none" marker-end="url(#cw6)"${A("draw@0.5+1.5")}/>` +
          S.text(548, 150, "clockwise", { size: 16, a: "fade@1.2+0.5" }) +
          S.label(140, 290, "Wait: traffic from the right", { a: "show@2+5", bg: "#b91c1c", size: 15 }) +
          S.label(140, 290, "Gap clear: go", { a: "fade@7+0.5", bg: "#15803d", size: 15 })) },

      { id: "rb-blocked", title: "Don't enter if your exit is blocked", dur: 14,
        text: "Before you enter, look at the traffic already on the roundabout, and look at your exit too. If you can see the exit road is jammed, stay where you are. Driving in would leave you stuck on the roundabout, blocking everyone.",
        visual: () => S.grass(
          roundabout() +
          S.at(170, 195, rbCar("#94a3b8", { brake: true }), "out@7+0.6", 180) +
          S.at(110, 195, rbCar("#f59e0b", { brake: true }), "out@7+0.6", 180) +
          S.at(50, 195, rbCar("#16a34a", { brake: true }), "out@7+0.6", 180) +
          trip("bk", [
            { d: "M265 400 L265 270", t: [0.3, 2.2], v: rbCar(ME, { brake: true, indicate: "left" }) },
            { d: R_LEFT.replace("M265 400 L265 252", "M265 270 L265 252"), t: [8, 3.5], v: rbCar(ME, { indicate: "left" }) }]) +
          `<rect x="20" y="182" width="190" height="28" rx="6" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 4"${A("show@2.5+4.5")}/>` +
          S.label(120, 270, "Exit jammed: don't go in", { a: "show@2.5+4.5", bg: "#b91c1c", size: 15 }) +
          S.label(120, 270, "Exit clear: now enter", { a: "fade@7.6+0.5", bg: "#15803d", size: 15 })) },

      { id: "rb-inside", title: "Once you're on the roundabout", dur: 15,
        text: "Once you're on it, watch for vehicles cutting across in front of you and give way to them. Take extra care as you pass each exit, and when you plan to leave at the next one. Signal early if you change lanes, and signal left just before you leave.",
        visual: () => S.grass(
          roundabout() +
          trip("in", [
            { d: `M309 400 L309 252 Q309 215 ${pt(54, 115)} A54 54 0 0 1 ${pt(54, 300)}`, t: [0.3, 6], v: rbCar(ME) },
            { d: `M${pt(54, 300)} A54 54 0 0 1 ${pt(54, 345)} Q400 105 440 105 L700 105`, t: [7.5, 3.5], v: rbCar(ME, { indicate: "left" }) }]) +
          S.label(140, 60, "Careful past each exit", { a: "fade@2+0.5", size: 15 }) +
          S.label(520, 60, "Signal LEFT to leave", { a: "fade@7.3+0.5", size: 15, bg: "#b45309" }) +
          laneLetters()) },

      { id: "rb-change-lane", title: "Changing lanes on the roundabout", dur: 15,
        text: "If you need to move across a lane while you're on the roundabout, for example to get ready for your exit, signal early so the drivers around you know what you're about to do. Then check, and move over smoothly.",
        visual: () => S.grass(
          roundabout() +
          trip("cl", [
            { d: `M309 400 L309 252 Q309 215 ${pt(54, 115)} A54 54 0 0 1 ${pt(54, 250)}`, t: [0.3, 4.5], v: rbCar(ME) },
            { d: `M${pt(54, 250)} A54 54 0 0 1 ${pt(54, 268)} Q${pt(72, 290)} ${pt(80, 310)} A80 80 0 0 1 ${pt(80, 345)} Q412 105 440 105 L700 105`, t: [6.5, 5], v: rbCar(ME, { indicate: "left" }) }]) +
          S.label(140, 60, "Signal early", { a: "fade@4.8+0.5", size: 15, bg: "#b45309" }) +
          S.label(140, 95, "Then move over smoothly", { a: "fade@6.8+0.5", size: 15 })) },

      { id: "rb-lanes", title: "Which lane goes where", dur: 16,
        text: "With three approach lanes, the usual pattern is simple. Lane A on the left heads for exit A, the first one on the left. Lane B leads to exit B straight ahead. Lane C on the right takes you round to exit C on the right.",
        visual: () => S.grass(
          roundabout() +
          S.route("ra", R_LEFT) + S.route("rb", R_AHEAD) + S.route("rc", R_RIGHT) +
          S.mover("ra", rbCar("#f59e0b", { indicate: "left" }), "move@1+4") +
          S.mover("rb", rbCar("#16a34a"), "move@4+5") +
          S.mover("rc", rbCar("#dc2626", { indicate: "right" }), "move@7.5+7") +
          laneLetters() +
          S.text(30, 238, "A", { size: 22, weight: 800, a: "pop@1.5+0.4" }) +
          S.text(262, 22, "B", { size: 22, weight: 800, a: "pop@4.5+0.4" }) +
          S.text(610, 92, "C", { size: 22, weight: 800, a: "pop@8+0.4" }) +
          S.label(120, 290, "A → A (left)", { a: "fade@1+0.5", size: 14 }) +
          S.label(120, 322, "B → B (ahead)", { a: "fade@4+0.5", size: 14 }) +
          S.label(500, 290, "C → C (right)", { a: "fade@7.5+0.5", size: 14 })) },

      { id: "rb-remember", title: "The one rule to remember",
        text: "If you remember just one thing about roundabouts, make it this: traffic coming from your right has priority over you.",
        visual: () => S.fact("➡️ first", "Traffic from your right has priority", "Singapore roundabouts go clockwise, so that's the traffic already coming round towards you") },

      // ---------------- Overtaking ----------------
      { id: "ot-section", title: "Overtaking", dur: 6,
        text: "Now for overtaking. It's one of the riskiest things you'll do on the road, so let's take it step by step.",
        visual: () => S.title("Part 2", "Overtaking", "Judge it · check it · do it · get back in") },

      { id: "ot-hard", title: "Why overtaking is hard",
        text: "Overtaking isn't the same as simply changing lanes or passing a car. You have to judge the space ahead of you, and also how fast and how far away any oncoming vehicles are. It takes real skill and good judgement.",
        visual: () => S.grass(
          roadTwoWay() +
          S.at(300, 150, S.lorry(), "") +
          S.at(200, 150, S.car(ME, { indicate: "right" }), "") +
          S.route("onc", "M700 210 L-60 210") + S.mover("onc", S.car("#f59e0b"), "move@2+9") +
          `<line x1="230" y1="120" x2="460" y2="120" stroke="#0f172a" stroke-width="3" marker-end="url(#ar6)"${A("draw@1.5+1")}/>
           <defs><marker id="ar6" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#0f172a"/></marker></defs>` +
          S.label(340, 60, "1  Space ahead?", { a: "fade@1.5+0.5", size: 15 }) +
          S.label(500, 290, "2  Speed & distance of oncoming traffic?", { a: "fade@4+0.5", size: 15, bg: "#b45309" })) },

      { id: "ot-before", title: "Before you overtake",
        text: "Before you even think about pulling out: check there are no signs or road markings banning overtaking. Watch the vehicle ahead and read its driver's signals. Keep a safe following distance. Make sure there's room to get back into your lane past any oncoming traffic, and check your mirrors in case someone is already overtaking you.",
        visual: () => S.points("Before overtaking, check…", [
          { t: "No sign or road marking forbids overtaking here", icon: "🚫" },
          { t: "What the driver ahead is signalling or planning", icon: "🚗" },
          { t: "You're keeping a safe following distance", icon: "↔️" },
          { t: "Oncoming traffic leaves room to get back in", icon: "⚠️" },
          { t: "Mirrors: is anyone trying to overtake YOU?", icon: "🪞" }], { gap: 3.4 }) },

      { id: "ot-room", title: "Is there room to get back?", dur: 14,
        text: "Before you commit, ask yourself: if I pull out now, can I get past and back into my lane before that oncoming car arrives? If the answer is anything but a clear yes, stay behind and wait.",
        visual: () => S.grass(
          roadTwoWay() +
          S.at(300, 150, S.lorry(), "") +
          S.at(200, 150, S.car(ME), "") +
          S.route("oc3", "M700 210 L-60 210") + S.mover("oc3", S.car("#f59e0b"), "move@1+8") +
          `<rect x="170" y="186" width="250" height="46" rx="6" fill="#dc2626" opacity=".25"${A("show@2+5")}/>` +
          S.label(320, 60, "Not enough room: stay behind", { a: "show@2+5", bg: "#b91c1c", size: 15 }) +
          S.label(320, 60, "Road clear: now you can plan the pass", { a: "fade@8+0.5", bg: "#15803d", size: 15 })) },

      { id: "ot-demo", title: "The overtake, step by step", dur: 18,
        text: "Now the overtake itself. Signal your intention early. Check your blind spot, then move out to the right. Tap your horn as you're about to pass, in case the driver hasn't seen you. Keep a safe gap as you go by. Then signal that you're moving back to the left.",
        visual: () => S.grass(
          roadTwoWay() +
          S.route("lo", "M120 150 L380 150") + S.mover("lo", S.lorry(), "move@0+15") +
          trip("ov", [
            { d: "M20 150 L40 150", t: [0, 2.5], v: S.car(ME, { indicate: "right" }) },
            { d: "M40 150 C100 150 110 208 170 208 L430 208", t: [2.5, 6.5], v: S.car(ME, { indicate: "right" }) },
            { d: "M430 208 L470 208", t: [9.5, 2], v: S.car(ME, { indicate: "left" }) },
            { d: "M470 208 C520 208 530 150 590 150 L700 150", t: [13.5, 3], v: S.car(ME, { indicate: "left" }) }]) +
          `<g${A("show@6+1.5")}>${S.text(330, 112, "📣", { size: 26 })}</g>` +
          S.label(320, 40, "Signal early", { a: "show@0+2.5" }) +
          S.label(320, 40, "Blind spot clear → move right", { a: "show@2.5+3.5" }) +
          S.label(320, 40, "Tap the horn, keep a safe gap", { a: "show@6+3.5" }) +
          S.label(320, 40, "Signal to keep left", { a: "show@9.5+4" }) +
          S.label(320, 40, "Back in, safely ahead", { a: "fade@13.5+0.5" })) },

      { id: "ot-mirror", title: "When to move back in", dur: 13,
        text: "So when is it safe to pull back in? Look in your rear-view mirror. Once you can see the vehicle you've just overtaken in it, there's enough room to keep left again.",
        visual: () => S.split(
          `<rect x="20" y="40" width="280" height="110" rx="40" fill="#1f2937"/>
           <rect x="34" y="52" width="252" height="86" rx="32" fill="#bae6fd"/>
           <rect x="34" y="110" width="252" height="28" fill="#64748b"/>` +
          `<g${A("fade@2+1")}><rect x="128" y="88" width="64" height="40" rx="4" fill="#e5e7eb" stroke="#0f172a" stroke-width="2"/>
            <rect x="140" y="96" width="40" height="14" fill="#93c5fd"/><circle cx="140" cy="128" r="6" fill="#111"/><circle cx="180" cy="128" r="6" fill="#111"/></g>` +
          S.text(160, 185, "Rear-view mirror", { size: 18 }) +
          S.tick(160, 240, "pop@3.5+0.4") +
          S.text(160, 290, "Whole vehicle visible", { size: 17, fill: "#15803d", a: "fade@3.8+0.5" }) +
          S.text(160, 315, "→ safe to keep left", { size: 17, fill: "#15803d", a: "fade@4.2+0.5" }),
          "The mirror test", ["Glance in the rear-view mirror", "See the overtaken vehicle? You've left enough room", "Now move back to the left"], { start: 1.5, gap: 2.8 }) },

      { id: "no-ot-places", title: "Places you must not overtake",
        text: "Some places are simply too risky for overtaking. Don't overtake near or around a sharp bend, near a pedestrian crossing, near a road junction, on a narrow bridge, or on a steep slope or incline.",
        visual: () => S.points("Don't overtake…", [
          { t: "Near or around a sharp bend", icon: "↪️" },
          { t: "Near a pedestrian crossing", icon: "🚶" },
          { t: "Near a road junction", icon: "✚" },
          { t: "On a narrow bridge", icon: "🌉" },
          { t: "On a steep slope or incline", icon: "⛰️" }], { gap: 2.2 }) },

      { id: "no-ot-crossing", title: "Why not near a crossing or junction?", dur: 15,
        text: "Near a pedestrian crossing, the vehicle you're passing may be hiding someone stepping out. Near a junction, a car may pull out or turn across your path. Either way, you'd be on the wrong side of the road with nowhere to go.",
        visual: () => S.grass(
          roadTwoWay() +
          `<g fill="${LINE}">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="430" y="${126 + i * 16}" width="36" height="9"/>`).join("")}</g>` +
          S.at(370, 150, S.lorry(), "") +
          S.route("wk", "M448 100 L448 165") + S.mover("wk", S.walker(), "move@2+3") +
          S.at(250, 208, S.car(ME, { indicate: "right" }), "") +
          `<path d="M275 208 L470 208" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 6" fill="none"${A("draw@1+1.5")}/>` +
          S.cross(448, 260, "pop@4.5+0.4") +
          S.label(320, 40, "Hidden pedestrian = no overtaking", { a: "fade@4.8+0.5", bg: "#b91c1c", size: 15 })) },

      { id: "no-ot-bend", title: "Why not on a bend?", dur: 12,
        text: "Here's why. On a sharp bend you can't see what's coming round the corner. By the time the oncoming car appears, it's too late to get back in.",
        visual: () => S.split(
          `<path d="M90 380 C90 170 250 190 250 -20" stroke="${ROAD}" stroke-width="110" fill="none"/>
           <path d="M90 380 C90 170 250 190 250 -20" stroke="${LINE}" stroke-width="3" stroke-dasharray="16 12" fill="none"/>
           <g fill="#15803d"><circle cx="200" cy="250" r="26"/><circle cx="225" cy="285" r="22"/><circle cx="180" cy="292" r="20"/></g>` +
          S.at(68, 270, S.lorry(), "", -90) +
          S.at(68, 345, S.car(ME, { indicate: "right" }), "", -90) +
          `<path d="M80 330 C 110 270 150 200 175 150" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 6" fill="none"${A("draw@1+1.5")}/>` +
          S.at(268, 40, S.car("#f59e0b"), "fade@3+0.6", 100) +
          S.cross(175, 140, "pop@4+0.4"),
          "Can't see = can't overtake", ["You can't see oncoming traffic round the bend", "No room to get back in time", "Wait for a long, clear straight"], { start: 1.5, gap: 3 }) },

      { id: "ot-one", title: "One vehicle at a time", dur: 14,
        text: "Faced with a line of slow vehicles, don't try to pass them all in one long run. Pass one, tuck back into a safe gap, then reassess. A long overtake keeps you on the wrong side of the road for far too long.",
        visual: () => S.grass(
          roadTwoWay() +
          S.route("l1", "M170 150 L360 150") + S.mover("l1", S.lorry(), "move@0+12") +
          S.route("l2", "M330 150 L520 150") + S.mover("l2", S.lorry("#0891b2"), "move@0+12") +
          `<path d="M30 150 C80 150 90 208 140 208 L520 208 C570 208 580 150 620 150" stroke="#dc2626" stroke-width="4" stroke-dasharray="9 6" fill="none"${A("draw@0.5+2 out@3.5+0.5")}/>` +
          S.cross(320, 260, "show@1.5+2.5") +
          trip("one", [
            { d: "M-20 150 L40 150", t: [3.5, 1], v: S.car(ME, { indicate: "right" }) },
            { d: "M40 150 C90 150 100 208 150 208 L330 208 C370 208 375 150 410 150", t: [4.5, 5], v: S.car(ME, { indicate: "right" }) },
            { d: "M410 150 L450 150", t: [9.5, 2], v: S.car(ME) }]) +
          S.label(320, 40, "Not both in one go", { a: "show@0.5+3.5", bg: "#b91c1c", size: 15 }) +
          S.label(320, 40, "One at a time, then reassess", { a: "fade@4+0.5", bg: "#15803d", size: 15 })) },

      { id: "no-ot-more", title: "Three more don'ts",
        text: "Three more rules. Overtake only one vehicle at a time. If the vehicle you're passing suddenly speeds up, don't keep trying: drop back. And never overtake when your view ahead is blocked or unclear.",
        visual: () => S.points("Also…", [
          { t: "Only overtake ONE vehicle at a time", icon: "1️⃣" },
          { t: "If the vehicle ahead suddenly speeds up, give up and drop back", icon: "🔙" },
          { t: "Never overtake when your view ahead is restricted", icon: "🌫️" }], { gap: 3.2 }) },

      { id: "ot-speedup", title: "When the other driver speeds up", dur: 13,
        text: "Watch what happens here. You start to pass, but the lorry speeds up. Don't race it. Ease off, slip back behind it, and wait for a better chance.",
        visual: () => S.grass(
          roadTwoWay() +
          S.route("su", "M150 150 L330 150 L700 150") + S.mover("su", S.lorry(), "move@0+11") +
          trip("sp", [
            { d: "M-40 150 L60 150 C110 150 120 208 170 208 L260 208", t: [0.5, 4], v: S.car(ME, { indicate: "right" }) },
            { d: "M260 208 L300 208", t: [4.5, 2], v: S.car(ME, { indicate: "right", brake: true }) },
            { d: "M300 208 C350 208 360 150 410 150 L460 150", t: [7, 3.5], v: S.car(ME, { indicate: "left" }) }]) +
          S.label(330, 40, "Lorry speeds up!", { a: "show@3+3.5", bg: "#b91c1c" }) +
          S.label(330, 40, "Ease off and drop back in", { a: "fade@6.5+0.5", bg: "#15803d" }) +
          S.route("oc2", "M700 210 L-60 210") + S.mover("oc2", S.car("#f59e0b"), "move@8+4")) },

      // ---------------- Being overtaken ----------------
      { id: "ot-signs-check", title: "Read the vehicle ahead", dur: 13,
        text: "The driver in front can change everything. If they're signalling right, they may be about to turn or overtake themselves, so don't try to pass. Hang back at a safe following distance and watch what they do.",
        visual: () => S.grass(
          roadTwoWay() +
          trip("ah", [
            { d: "M260 150 L300 150", t: [0, 5], v: S.car("#f59e0b", { indicate: "right" }) },
            { d: "M300 150 C340 150 350 175 380 200 L455 260 L455 400", t: [6.5, 3], v: S.car("#f59e0b", { indicate: "right" }) }]) +
          `<rect x="400" y="238" width="90" height="122" fill="${ROAD}"/>` +
          S.at(180, 150, S.car(ME, { brake: true }), "") +
          `<line x1="205" y1="128" x2="275" y2="128" stroke="#0f172a" stroke-width="2"${A("fade@1.5+0.5")}/>` +
          S.text(240, 120, "safe gap", { size: 14, a: "fade@1.5+0.5" }) +
          S.label(320, 60, "Signalling right? Don't pass. Wait.", { a: "fade@2.5+0.5", size: 15 })) },

      { id: "being-ot", title: "When you're being overtaken", dur: 16,
        text: "When someone overtakes you, help them get past. Slow down a little, and keep close to the side of the road if you need to. Don't try to overtake anyone else while it's happening, and never race the car that's passing you.",
        visual: () => S.grass(
          roadTwoWay() +
          S.route("me", "M-40 150 L140 150 C190 150 200 132 250 132 L520 132") + S.mover("me", S.car(ME, { brake: true }), "move@0+11") +
          S.route("pa", "M-140 150 L60 150 C110 150 120 208 170 208 L440 208 C490 208 500 150 560 150 L760 150") +
          S.mover("pa", S.car("#dc2626", { indicate: "right" }), "move@1.5+9") +
          S.label(320, 40, "Slow down, make it easy", { a: "fade@1+0.5", size: 15 }) +
          S.label(320, 290, "Keep close to the side if needed", { a: "fade@4+0.5", size: 15 }) +
          S.label(320, 325, "No racing · no overtaking now", { a: "fade@7+0.5", size: 15, bg: "#b91c1c" })) },

      { id: "no-race", title: "Never race", dur: 13,
        text: "It can be tempting to speed up when someone passes you. Don't. If you race, the other driver is stuck on the wrong side of the road for longer, facing oncoming traffic. Let them go.",
        visual: () => S.compare("Someone's overtaking you", [
          { h: "Do", tone: "good", items: ["Ease off a little", "Keep close to the side if necessary", "Let them get back in safely"] },
          { h: "Don't", tone: "bad", items: ["Speed up or race them", "Start overtaking someone yourself", "Drift towards the centre line"] }], { gap: 3 }) },

      { id: "recap", title: "Recap",
        text: "Quick recap. Approach roundabouts slowly in the right lane, give way to traffic from your right, and don't enter if your exit is blocked. Signal left to leave. Overtake one vehicle at a time, only where it's allowed and you can see clearly. When you're being overtaken, slow down and never race.",
        visual: () => S.points("Remember", [
          { t: "Roundabout: slow, right lane, give way to the right", icon: "🔄" },
          { t: "Exit blocked? Don't enter. Signal left to leave", icon: "⬅️" },
          { t: "Overtake: signal, blind spot, horn tap, safe gap, mirror test", icon: "🚗" },
          { t: "Never near bends, crossings, junctions, narrow bridges, steep slopes", icon: "🚫" },
          { t: "Being overtaken: slow down, keep left, don't race", icon: "🤝" }], { gap: 2.6 }) },
    ],

    checkpoints: [
      { after: "rb-remember",
        q: "You're waiting to enter a roundabout. Which traffic do you normally give way to?",
        o: ["Traffic on your left", "Traffic already on the roundabout coming from your right", "Traffic waiting at the next entry", "Nobody, if you got there first"], a: 1,
        e: "Roundabouts run clockwise in Singapore, so traffic on the roundabout reaches you from the right. It has priority unless markings say otherwise.",
        ref: "FTT p.52" },
      { after: "recap",
        q: "You have just overtaken a car. When is it safe to move back to the left?",
        o: ["As soon as your front bumper is past its front bumper", "Straight after you tap your horn", "Once you can see that car in your rear-view mirror", "After counting two seconds"], a: 2,
        e: "Seeing the overtaken vehicle in your rear-view mirror shows you've left it enough room.",
        ref: "FTT p.56" },
    ],

    cards: [
      { f: "Approaching a roundabout: 4 things", b: "Slow down, decide your exit early, get in the correct lane, watch the speed and position of traffic around you.", ref: "FTT p.52" },
      { f: "Entering a roundabout: give way to…", b: "Traffic on your right already in the roundabout (unless road markings say otherwise).", ref: "FTT p.52" },
      { f: "Your exit road is jammed. Enter the roundabout?", b: "No. Don't enter if you can see your exit is blocked.", ref: "FTT p.52" },
      { f: "Signal when leaving a roundabout", b: "Signal left as you're about to leave.", ref: "FTT p.52" },
      { f: "Three-lane roundabout approach: lanes A, B, C", b: "A → first exit on the left; B → straight ahead; C → exit on the right.", ref: "FTT p.52" },
      { f: "Why is overtaking harder than changing lanes?", b: "You must judge the space ahead AND the speed and distance of oncoming vehicles.", ref: "FTT p.53" },
      { f: "Before moving out to overtake, check your…", b: "Blind spot, after signalling early.", ref: "FTT p.55" },
      { f: "When to tap the horn when overtaking", b: "As you're about to pass: the driver ahead might not have noticed you.", ref: "FTT p.55" },
      { f: "Safe to move back left after overtaking when…", b: "You can see the overtaken vehicle in your rear-view mirror.", ref: "FTT p.56" },
      { f: "5 places not to overtake", b: "Near/around a sharp bend, near a pedestrian crossing, near a road junction, on a narrow bridge, on a steep slope.", ref: "FTT p.56–57" },
      { f: "How many vehicles may you overtake at once?", b: "Only one at a time.", ref: "FTT p.58" },
      { f: "The vehicle you're overtaking speeds up", b: "Don't persist. Drop back.", ref: "FTT p.58" },
      { f: "Being overtaken: 4 rules", b: "Slow down to make it easy, keep close to the side if needed, don't overtake others meanwhile, don't race.", ref: "FTT p.59" },
    ],

    questions: [
      { q: "What should you do with your speed as you approach a roundabout?",
        o: ["Reduce it", "Keep it steady so you don't hold anyone up", "Increase it to find a gap", "Match the fastest car on the roundabout"], a: 0,
        e: "Slowing down on the approach gives you time to pick your lane and judge the traffic.", ref: "FTT p.52", see: "rb-approach" },
      { q: "When should you decide which roundabout exit you need?",
        o: ["Once you're on the roundabout", "As you pass the first exit", "As early as possible on the approach", "After checking your mirror at the give-way line"], a: 2,
        e: "Deciding early lets you get into the correct lane in good time.", ref: "FTT p.52", see: "rb-approach" },
      { q: "You're about to enter a roundabout and can see that the road at your exit is jammed. What should you do?",
        o: ["Enter and wait on the roundabout", "Enter but use a different exit", "Sound your horn to clear the exit", "Don't enter until your exit is clear"], a: 3,
        e: "Entering with a blocked exit would leave you stuck on the roundabout, blocking other traffic.", ref: "FTT p.52", see: "rb-blocked" },
      { q: "Unless road markings show otherwise, who has priority as you enter a roundabout?",
        o: ["You, because you're going straight", "Traffic on your right already in the roundabout", "Traffic entering from your left", "Whichever vehicle is larger"], a: 1,
        e: "Traffic already circulating reaches you from the right and has priority.", ref: "FTT p.52", see: "rb-enter" },
      { q: "Which signal should you give as you're about to leave a roundabout?",
        o: ["Right signal", "Hazard lights", "Left signal", "No signal is needed"], a: 2,
        e: "Signal left as you get ready to leave so others know you're exiting.", ref: "FTT p.52", see: "rb-inside" },
      { q: "While on a roundabout, a vehicle crosses in front of you. What should you do?",
        o: ["Look out for it and give way", "Speed up to close the gap", "Sound your horn and keep going", "Change lanes without signalling to avoid it"], a: 0,
        e: "Once on the roundabout you should watch for and give way to vehicles crossing in front of you.", ref: "FTT p.52", see: "rb-inside" },
      { q: "On a three-lane approach to a roundabout, you are in the right-hand lane (C). Generally, which exit is this lane for?",
        o: ["The first exit on the left", "Straight ahead", "Any exit you like", "The exit on the right"], a: 3,
        e: "The general rule is lane A to exit A (left), lane B to exit B (ahead) and lane C to exit C (right).", ref: "FTT p.52", see: "rb-lanes" },
      { q: "Why does overtaking need more judgement than simply changing lanes?",
        o: ["You need to judge the space ahead and the speed and distance of oncoming vehicles", "You need to use a lower gear", "You must always use the horn", "You need to turn on your headlights"], a: 0,
        e: "Overtaking on a two-way road means estimating oncoming traffic as well as the room ahead.", ref: "FTT p.53", see: "ot-hard" },
      { q: "Before overtaking, why should you check your rear-view and wing mirrors?",
        o: ["To check your lane position", "To see whether someone is already trying to overtake you", "To check that your signal is working", "To look for a police car"], a: 1,
        e: "If someone behind is already overtaking you, pulling out would put you in their path.", ref: "FTT p.54", see: "ot-before" },
      { q: "What should you check just before you move out to the right to overtake?",
        o: ["Your fuel gauge", "Your left wing mirror only", "That your blind spot is clear", "The speedometer"], a: 2,
        e: "Mirrors don't show everything. Check the blind spot so you don't move into a vehicle you can't see.", ref: "FTT p.55", see: "ot-demo" },
      { q: "Why does the handbook suggest tapping your horn as you are about to pass the vehicle ahead?",
        o: ["To ask the driver to speed up", "To tell oncoming traffic to slow down", "It is required by law on every overtake", "The driver ahead might not have noticed you"], a: 3,
        e: "A short tap warns a driver who may not have seen you coming up alongside.", ref: "FTT p.55", see: "ot-demo" },
      { q: "Which of these is a place where you should NOT overtake?",
        o: ["A long straight road with a clear view", "On a narrow bridge", "A dual carriageway with no oncoming traffic", "A road with a broken centre line and a clear view"], a: 1,
        e: "Narrow bridges leave no room to escape, so overtaking there is unsafe. Bends, crossings, junctions and steep slopes are also off limits.", ref: "FTT p.57", see: "no-ot-places" },
      { q: "There are two slow lorries ahead of you, one behind the other. How should you overtake?",
        o: ["Pass both in one go to save time", "Pass both only if you sound your horn", "Overtake one vehicle at a time", "Wait for both to signal left"], a: 2,
        e: "Overtake only one vehicle at a time; passing several in one go keeps you on the wrong side for too long.", ref: "FTT p.58", see: "no-ot-more" },
      { q: "You're overtaking when the vehicle ahead suddenly speeds up. What should you do?",
        o: ["Accelerate harder to get past", "Stay alongside until it slows", "Flash your headlights at it", "Don't persist; drop back behind it"], a: 3,
        e: "Carrying on turns the overtake into a race. Ease off and return behind it.", ref: "FTT p.58", see: "ot-speedup" },
      { q: "Another car is overtaking you. What should you do?",
        o: ["Slow down and make it easy for it to pass", "Speed up so it can finish quickly", "Move towards the centre line", "Overtake the vehicle ahead of you at the same time"], a: 0,
        e: "Easing off shortens the time the other car spends alongside you.", ref: "FTT p.59", see: "being-ot" },
      { q: "While you are being overtaken, which action is correct?",
        o: ["Race the passing vehicle", "Overtake the car in front of you", "Brake sharply to a stop", "Keep close to the side of the road if necessary"], a: 3,
        e: "Keeping to the side gives the overtaking driver more room. Racing or overtaking others at the same time is dangerous.", ref: "FTT p.59", see: "being-ot" },
    ],
  });
})();
