// Chapter 1: Mandatory & prohibitory signs (BTT printed pp. 9–13)
(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A, C = sign.C;
  const K = "#111";

  // ---------- local glyphs (our own simple drawings) ----------
  const at = (x, y, g, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  const whiteArrow = (deg, o = {}) => sign.arrow(deg, { fill: "#fff", scale: o.scale });

  // Rear view of a small car (for "no overtaking")
  const carRear = fill => `<g fill="${fill}" stroke="none">
      <path d="M-10 -6 L-7 -15 H7 L10 -6 Z"/><rect x="-14" y="-7" width="28" height="13" rx="2"/>
      <rect x="-13" y="5" width="6" height="6" rx="1"/><rect x="7" y="5" width="6" height="6" rx="1"/>
      <path d="M-7 -7 L-5 -12 H5 L7 -7 Z" fill="#fff"/></g>`;
  const wheel = (x, y, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}" stroke="#fff" stroke-width="1.5"/>`;
  // Lorry seen from the side, facing right
  const lorry = () => `<g fill="${K}" stroke="none">
      <rect x="-26" y="-16" width="32" height="20" rx="1"/><path d="M8 -9 H18 L25 -2 V4 H8 Z"/>
      <rect x="-27" y="4" width="53" height="3"/></g>${wheel(-18, 8)}${wheel(-6, 8)}${wheel(17, 8)}`;
  // Long articulated vehicle with several axles
  const multiAxle = () => `<g fill="${K}" stroke="none">
      <rect x="-32" y="-14" width="42" height="17" rx="1"/><path d="M12 -10 H21 L28 -3 V4 H12 Z"/>
      <rect x="-32" y="3" width="60" height="3"/></g>${wheel(-26, 8, 4)}${wheel(-17, 8, 4)}${wheel(-2, 8, 4)}${wheel(20, 8, 4)}`;
  // Motorcycle side view
  const moto = () => `<g fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="-15" cy="8" r="7"/><circle cx="15" cy="8" r="7"/>
      <path d="M-15 8 L-5 -2 H7 L15 8 M7 -2 L11 -10 H16"/></g>
      <rect x="-9" y="-7" width="14" height="5" rx="2" fill="${K}"/>
      <circle cx="-1" cy="-21" r="4" fill="${K}"/><path d="M-1 -17 L-3 -7 L5 -4" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // Pedal bicycle side view
  const bicycle = () => `<g fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="-13" cy="6" r="8"/><circle cx="13" cy="6" r="8"/>
      <path d="M-13 6 L-4 -6 H9 L13 6 M-4 -6 L1 6 L9 -6 M-6 -10 H0 M9 -6 L7 -12 H12"/></g>`;
  // Horn (bugle shape)
  const horn = () => `<path d="M-28 -5 H-8 L18 -17 V17 L-8 5 H-28 Z" fill="${K}"/><rect x="-32" y="-7" width="5" height="14" rx="1" fill="${K}"/>`;
  // Small black triangles used on width / height limit signs
  const tri = (x, y, deg) => `<polygon points="0,-6 6,5 -6,5" transform="translate(${x} ${y}) rotate(${deg})" fill="${K}"/>`;

  // ---------- signs ----------
  const SG = {
    rightOnly: () => sign.mandatory(whiteArrow(90)),
    leftOnly: () => sign.mandatory(whiteArrow(-90)),
    ahead: () => sign.mandatory(whiteArrow(0)),
    rightAhead: () => sign.mandatory(at(-2, 2, sign.bendArrow("right"))),
    leftAhead: () => sign.mandatory(at(2, 2, sign.bendArrow("left"))),
    keepLeft: () => sign.mandatory(whiteArrow(225)),
    split: () => sign.mandatory(at(-19, 6, whiteArrow(225, { scale: 0.58 })) + at(19, 6, whiteArrow(135, { scale: 0.58 }))),
    stop: () => sign.stop(),
    stopChildren: () => {
      const oct = r => [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(" ");
      return `<polygon points="${oct(50)}" fill="#fff" stroke="#0f172a" stroke-width="1"/><polygon points="${oct(45)}" fill="${C.red}"/>`
        + sign.txt("STOP", { y: 2, size: 27, fill: "#fff" }) + sign.txt("CHILDREN", { y: 24, size: 13, fill: "#fff" });
    },
    giveWay: () => sign.giveWay() + sign.txt("GIVE", { y: -11, size: 17 }) + sign.txt("WAY", { y: 5, size: 14 }),
    noEntry: () => sign.noEntry(),
    // Blue disc with red border; one slash = no waiting, a cross = no stopping
    noWaiting: () => `<circle r="50" fill="${C.blue}"/><line x1="-31" y1="-31" x2="31" y2="31" stroke="${C.red}" stroke-width="10"/>
      <circle r="44" fill="none" stroke="${C.red}" stroke-width="12"/><circle r="50" fill="none" stroke="#0f172a" stroke-width="1"/>`,
    noStopping: () => `<circle r="50" fill="${C.blue}"/><path d="M-31 -31 L31 31 M31 -31 L-31 31" stroke="${C.red}" stroke-width="10"/>
      <circle r="44" fill="none" stroke="${C.red}" stroke-width="12"/><circle r="50" fill="none" stroke="#0f172a" stroke-width="1"/>`,
    noWaitingHours: () => at(0, -24, SG.noWaiting(), 0.6) +
      `<rect x="-50" y="9" width="100" height="44" rx="3" fill="${C.yellow}" stroke="#0f172a" stroke-width="1.5"/>` +
      sign.txt("No Loading/Unloading", { y: 21, size: 8.5, weight: 700 }) +
      sign.txt("Mon–Fri 7.30–9.30 am", { y: 34, size: 8, weight: 600 }) +
      sign.txt("Sat 7.30–9.30 am", { y: 46, size: 8, weight: 600 }),
    noRight: () => sign.prohibitSlash(at(-2, 4, sign.bendArrow("right", { stroke: K }), 0.8)),
    noLeft: () => sign.prohibitSlash(at(2, 4, sign.bendArrow("left", { stroke: K }), 0.8)),
    width: () => sign.prohibit(tri(-30, 0, 90) + tri(30, 0, -90) + sign.txt("2.3m", { y: 7, size: 19 })),
    height: () => sign.prohibit(tri(0, -21, 180) + tri(0, 21, 0) + sign.txt("4.5m", { y: 8, size: 22 })),
    weight: () => sign.prohibit(sign.txt("10", { y: 6, size: 34 }) + sign.txt("TONNES", { y: 23, size: 12 })),
    speed: n => sign.prohibit(sign.txt(String(n), { y: 13, size: 38, weight: 700 })),
    noHorn: () => sign.prohibitSlash(horn()),
    noOvertake: () => sign.prohibitSlash(at(-15, 2, carRear(C.red), 0.9) + at(15, 2, carRear(K), 0.9)),
    noLorries: () => sign.prohibitSlash(lorry()),
    noAxles: () => sign.prohibitSlash(at(0, 2, multiAxle(), 0.9)),
    noMoto: () => sign.prohibitSlash(at(0, 2, moto(), 0.95)),
    noMotoCycle: () => sign.prohibitSlash(at(-2, -13, moto(), 0.55) + at(2, 16, bicycle(), 0.6)),
  };

  const sc = (svg, s = 0.4) => `<g transform="scale(${s})">${svg}</g>`;

  SGDT.addChapter("btt", {
    n: 1,
    title: "Mandatory & prohibitory signs",
    pages: "9–13",
    summary: "Blue circles you must obey, red rings that forbid, plus STOP, GIVE WAY, parking, size and speed-limit signs.",
    targetMin: 6,
    scenes: [
      { id: "intro", title: "Signs that give orders",
        text: "Welcome to road signs, part one. This chapter covers the signs that give orders: the ones telling you what you must do, and the ones telling you what you must not do.",
        visual: () => S.title("Chapter 1 · Signs", "Mandatory & prohibitory signs", "Must do, must not do, STOP and GIVE WAY.") },

      { id: "why-signs", title: "Why we have signs",
        text: "Road signs do two big jobs. Some control how traffic moves, such as which way you may turn or how fast you may go. Others warn you about hazards or give you useful information.",
        visual: () => S.points("Signs have two jobs", [
          { t: "Control traffic: where you may go, how fast, who goes first", icon: "🚦" },
          { t: "Warn and inform: hazards ahead and handy information", icon: "⚠️" },
        ], { start: 2, gap: 4 }) },

      { id: "shape-code", title: "Shapes tell you the type",
        text: "Here is a shortcut that makes signs much easier. Circles give orders. A blue circle tells you what you must do. A red ring tells you what you must not do. Triangles are warnings, which we cover in the next chapter.",
        visual: () => S.signGrid("Read the shape first", [
          { svg: SG.ahead(), label: "Blue circle", sub: "you MUST" },
          { svg: SG.noOvertake(), label: "Red ring", sub: "you must NOT" },
          { svg: sign.warning(""), label: "Red triangle", sub: "warning (Chapter 2)" },
          { svg: SG.stop(), label: "Octagon", sub: "STOP" },
        ], { start: 2, gap: 2.4 }) },

      { id: "mandatory-intro", title: "Mandatory signs are compulsory",
        text: "Signs with a blue background and a white symbol are mandatory signs. They are compulsory, not friendly advice. Disobeying one is an offence.",
        visual: () => S.fact("Blue circle", "= you MUST do this", "Mandatory signs are compulsory. Disobeying one is an offence.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "turn-only", title: "Turn right / left only, ahead only",
        text: "A plain straight arrow shows the only way you may go. Arrow pointing right: you must turn right. Pointing left: you must turn left. Pointing up: you must go straight ahead.",
        visual: () => S.signGrid("One arrow, one choice", [
          { svg: SG.rightOnly(), label: "Turn right only" },
          { svg: SG.leftOnly(), label: "Turn left only" },
          { svg: SG.ahead(), label: "Ahead only" },
        ], { start: 1.5, gap: 2.5 }) },

      { id: "turn-ahead", title: "Turn right / left ahead",
        text: "Now look for an arrow that goes up and then bends. These mean turn right ahead and turn left ahead. A straight sideways arrow means turn here, while a bent arrow shows the turn comes a little further on.",
        visual: () => S.signGrid("Bent arrow = turn ahead", [
          { svg: SG.rightOnly(), label: "Turn right only", sub: "straight arrow" },
          { svg: SG.rightAhead(), label: "Turn right ahead", sub: "bent arrow" },
          { svg: SG.leftAhead(), label: "Turn left ahead", sub: "bent arrow" },
        ], { start: 1.5, gap: 2.5 }) },

      { id: "keep-left", title: "Keep left",
        text: "A single arrow pointing diagonally down to the left means keep left. You will often find it on a traffic island or divider. Pass on the left-hand side of it.",
        visual: () => S.signCard(SG.keepLeft(), "Keep left", "Pass on the left of the sign.", "One arrow, angled down to the left.", { kicker: "Mandatory" }) },

      { id: "split-traffic", title: "Split traffic",
        text: "Two arrows angled down, one to each side, mean split traffic. Here vehicles may pass on either side of the sign. Do not confuse it with keep left, which has just one arrow.",
        visual: () => S.signCard(SG.split(), "Split traffic", "Vehicles may pass on either side.", "Two arrows = two sides allowed.", { kicker: "Mandatory" }) },

      { id: "stop", title: "STOP",
        text: "The red eight-sided sign is STOP. You must come to a complete stop before the white line, then give way to traffic coming from both your right and your left.",
        visual: () => S.signCard(SG.stop(), "Stop", "Stop completely before the white line. Give way to traffic from the right and the left.", "Eight sides always means stop.", { kicker: "Mandatory" }) },

      { id: "stop-demo", title: "STOP in action", dur: 13,
        text: "Here is how it looks. The car stops behind the white line, even though the road looks quiet. The driver checks right and left, lets the traffic pass, and only then moves off.",
        visual: () => S.grass(
          S.roadH(260, 100) + S.roadV(230, 100, { y0: 0, y1: 210, centre: true }) +
          `<rect x="180" y="205" width="100" height="10" fill="#475569"/>` +
          `<line x1="180" y1="200" x2="230" y2="200" stroke="#fff" stroke-width="6"/>` +
          S.at(130, 120, sc(SG.stop(), 0.45), "pop@0.2+0.5") +
          S.route("sd1", "M 205 -30 L 205 178") +
          S.mover("sd1", S.car("#2563eb", { indicate: "left" }), "move@0.3+3.2 out@7.6+0.01") +
          S.route("sd2", "M 205 178 C 205 225 215 235 260 235 L 720 235") +
          S.mover("sd2", S.car("#2563eb"), "fade@7.6+0.01 move@7.6+4") +
          S.route("sd3", "M 700 285 L -60 285") +
          S.mover("sd3", S.car("#dc2626"), "move@3.6+3.2") +
          S.route("sd4", "M -60 235 L 700 235") +
          S.mover("sd4", S.car("#f59e0b"), "move@4.2+3.2") +
          S.label(430, 150, "Stop at the line", { a: "fade@3.4+0.4 out@6+0.4" }) +
          S.label(430, 150, "Look right and left", { a: "fade@6.2+0.4 out@8+0.4" }) +
          S.label(430, 150, "Go when it is clear", { a: "fade@8.2+0.4" })) },

      { id: "stop-children", title: "Stop for children",
        text: "The same octagon may show the word CHILDREN under STOP. It means you must stop to let children cross the road.",
        visual: () => S.signCard(SG.stopChildren(), "Stop for children to cross", "Stop and let the children cross the road.", "Same shape as STOP, plus the word CHILDREN.", { kicker: "Mandatory" }) },

      { id: "give-way", title: "GIVE WAY",
        text: "The upside-down red triangle means give way. Slow down, and stop if you need to. Traffic on the major road has priority, so let it pass before you join.",
        visual: () => S.signCard(SG.giveWay(), "Give way", "Slow down, stop if necessary, and give way to traffic on the major road.", "The only triangle that points down.", { kicker: "Mandatory" }) },

      { id: "stop-vs-giveway", title: "STOP or GIVE WAY?",
        text: "So what is the difference? At a STOP sign you must always stop at the line, every single time. At a GIVE WAY sign you slow down, and you only need to stop if traffic on the major road means you cannot go safely.",
        visual: () => S.compare("STOP vs GIVE WAY", [
          { h: "STOP (octagon)", tone: "bad", items: ["Always stop before the white line", "Give way to traffic from the right and left"] },
          { h: "GIVE WAY (triangle, point down)", tone: "info", items: ["Slow down; stop only if needed", "Give way to traffic on the major road"] },
        ], { start: 2, gap: 4 }) },

      { id: "no-entry", title: "No entry",
        text: "Now the must-not signs, called prohibitory signs. Failing to obey one is an offence. A solid red circle with a white bar across it means no entry for all vehicles. Do not drive past it.",
        visual: () => S.signCard(SG.noEntry(), "No entry for all vehicles", "No vehicle may go past this sign.", "Red disc with a white bar: do not enter.", { kicker: "Prohibitory" }) },

      { id: "stopping-signs", title: "No stopping & no waiting",
        text: "Three signs with a blue centre and red border control stopping. Careful: this blue does not mean must do. A red cross means no stopping. One red slash means no waiting. With a plate below, there is no waiting and no loading or unloading during the hours shown.",
        visual: () => S.signGrid("Blue centre, red border", [
          { svg: SG.noStopping(), label: "No stopping", sub: "red cross" },
          { svg: SG.noWaiting(), label: "No waiting", sub: "one slash" },
          { svg: SG.noWaitingHours(), label: "No waiting + no loading", sub: "during the stated hours" },
        ], { start: 4, gap: 3 }) },

      { id: "stop-vs-wait", title: "Cross or slash?",
        text: "Here is how to remember them. Two crossed lines: no stopping at all. One line: no waiting, but you may stop just long enough for passengers to get in or out, then move on.",
        visual: () => S.compare("Cross or slash?", [
          { h: "✕  No stopping", tone: "bad", items: ["Do not stop here at all"] },
          { h: "╲  No waiting", tone: "info", items: ["You may stop only to let people board or alight", "Then drive on; no waiting around"] },
        ], { start: 2, gap: 3.5 }) },

      { id: "turn-bans", title: "No right turn / no left turn",
        text: "A black bent arrow inside a red ring, crossed with a red slash, bans that turn. This one is no right turn, and this one is no left turn. Compare them with the blue turn signs, which order you to turn.",
        visual: () => S.signGrid("Crossed-out turns", [
          { svg: SG.noRight(), label: "No right turn" },
          { svg: SG.noLeft(), label: "No left turn" },
          { svg: SG.rightAhead(), label: "Compare: turn right ahead", sub: "blue = you must" },
        ], { start: 1.5, gap: 2.6 }) },

      { id: "size-limits", title: "Width, height & weight limits",
        text: "These three keep out vehicles that are too big. Arrows at the sides show a width limit, here 2.3 metres. Arrows above and below show a height limit, here 4.5 metres. A figure in tonnes is a weight limit, here 10 tonnes.",
        visual: () => S.signGrid("Too big? Keep out", [
          { svg: SG.width(), label: "Width limit", sub: "over 2.3 m: no entry" },
          { svg: SG.height(), label: "Height limit", sub: "over 4.5 m: no entry" },
          { svg: SG.weight(), label: "Weight limit", sub: "over 10 t: no entry" },
        ], { start: 2.5, gap: 4 }) },

      { id: "size-detail", title: "Police escort rule",
        text: "The numbers on these signs can be changed to suit each road. The weight limit counts your vehicle loaded or empty. And driving a vehicle taller than 4.5 metres, or heavier than 10 tonnes, without a police escort is an offence.",
        visual: () => S.points("Good to know", [
          { t: "The figures can be changed to suit each place", icon: "🔢" },
          { t: "Weight limit applies laden or unladen", icon: "⚖️" },
          { t: "Over 4.5 m tall or over 10 tonnes with no police escort = offence", icon: "🚓" },
        ], { start: 1.5, gap: 4 }) },

      { id: "speed-limits", title: "Speed limits",
        text: "A number inside a red ring is a speed limit. It is a maximum: you must not go faster than that number of kilometres per hour. You will see limits such as 40, 50, 60, 70, 80 and 90.",
        visual: () => S.signGrid("Number in a red ring = maximum speed", [40, 50, 60, 70, 80, 90].map(n =>
          ({ svg: SG.speed(n), label: `${n} km/h`, sub: "do not exceed" })), { cols: 6, start: 2, gap: 1.2 }) },

      { id: "no-horn", title: "No sounding of horn",
        text: "A horn crossed out with a red slash means no sounding of horn. The only exception is when you need it to prevent an accident.",
        visual: () => S.signCard(SG.noHorn(), "No sounding of horn", "Do not use your horn here, except to prevent an accident.", "Horn crossed out: keep quiet unless it avoids a crash.", { kicker: "Prohibitory" }) },

      { id: "no-overtaking", title: "No overtaking",
        text: "Two cars side by side under a red slash means no overtaking. Stay behind the vehicle in front and do not pull out to pass it.",
        visual: () => S.signCard(SG.noOvertake(), "No overtaking", "Do not overtake other vehicles.", "Two cars side by side, crossed out.", { kicker: "Prohibitory" }) },

      { id: "vehicle-bans", title: "No entry for certain vehicles",
        text: "A picture of a vehicle crossed out means that kind of vehicle may not enter. These ban lorries, vehicles with three or more axles, motorcycles, and motorcycles together with pedal cycles.",
        visual: () => S.signGrid("Crossed-out vehicle = not allowed in", [
          { svg: SG.noLorries(), label: "No lorries" },
          { svg: SG.noAxles(), label: "No vehicles with 3+ axles" },
          { svg: SG.noMoto(), label: "No motorcycles" },
          { svg: SG.noMotoCycle(), label: "No motorcycles or pedal cycles" },
        ], { start: 2, gap: 2.4 }) },

      { id: "recap", title: "Recap",
        text: "Let us recap. Blue circles give orders you must follow. Red rings say what you must not do. STOP means stop at the line every time, while give way means slow down and stop only if needed. Cross means no stopping; one slash means no waiting.",
        visual: () => S.points("Recap", [
          { t: "Blue circle: you MUST", icon: "🔵" },
          { t: "Red ring: you must NOT", icon: "⭕" },
          { t: "STOP: always stop at the line, give way right and left", icon: "🛑" },
          { t: "GIVE WAY: slow down, stop only if needed", icon: "🔻" },
          { t: "Cross = no stopping · slash = no waiting", icon: "🅿️" },
        ], { start: 1, gap: 3 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "A round sign shows a white arrow on a blue background. What kind of sign is it?",
        o: ["A warning about a hazard ahead", "A compulsory instruction you must obey", "A suggestion you can ignore if the road is clear", "Information about a nearby facility"], a: 1,
        e: "Blue circles with white symbols are mandatory signs. They are compulsory, and disobeying them is an offence.",
        ref: "BTT p.9" },
    ],

    cards: [
      { f: "What does a blue circle sign tell you?", b: "Something you MUST do. Mandatory signs are compulsory; disobeying is an offence.", ref: "BTT p.9" },
      { f: "What does a red ring sign tell you?", b: "Something you must NOT do (prohibitory). Ignoring it is an offence.", ref: "BTT p.11" },
      { f: S.cardSign(SG.rightAhead()), b: "Turn right ahead.", ref: "BTT p.9" },
      { f: S.cardSign(SG.keepLeft()), b: "Keep left.", ref: "BTT p.9" },
      { f: S.cardSign(SG.split()), b: "Split traffic: vehicles may pass on either side.", ref: "BTT p.9" },
      { f: S.cardSign(SG.stop()), b: "Stop before the white line. Give way to traffic from the right and left.", ref: "BTT p.10" },
      { f: S.cardSign(SG.giveWay()), b: "Give way: slow down, stop if necessary, give way to traffic on the major road.", ref: "BTT p.10" },
      { f: S.cardSign(SG.noStopping()), b: "No stopping.", ref: "BTT p.11" },
      { f: S.cardSign(SG.noWaiting()), b: "No waiting: you may stop only to let passengers board or alight.", ref: "BTT p.11" },
      { f: S.cardSign(SG.height()), b: "Height limit: no entry for vehicles over 4.5 m tall.", ref: "BTT p.12" },
      { f: "Driving a vehicle over 4.5 m tall or over 10 tonnes without a police escort?", b: "It is an offence.", ref: "BTT p.12" },
      { f: S.cardSign(SG.noHorn()), b: "No sounding of horn, except to prevent an accident.", ref: "BTT p.13" },
      { f: S.cardSign(SG.noAxles()), b: "No entry for vehicles with 3 or more axles.", ref: "BTT p.13" },
    ],

    questions: [
      { q: "You see this blue sign with a red border and a single red slash. What does it mean?", img: SG.noWaiting(),
        o: ["No stopping at any time, for any reason", "No waiting; you may stop only to let passengers board or alight", "No entry for all vehicles", "Parking allowed for a short time only"], a: 1,
        e: "One red slash on blue is no waiting. A brief stop to let people get in or out is allowed, but not waiting.",
        ref: "BTT p.11", see: "stop-vs-wait" },
      { q: "A blue sign with a red border has a red cross on it. What does it tell you?", img: SG.noStopping(),
        o: ["No waiting, but boarding and alighting are allowed", "No loading or unloading", "No stopping", "No entry for all vehicles"], a: 2,
        e: "A red cross on a blue background with a red border means no stopping.",
        ref: "BTT p.11", see: "stopping-signs" },
      { q: "You reach a STOP sign at a junction. What must you do?",
        o: ["Stop before the white line and give way to traffic from the right and left", "Slow down and stop only if there is traffic on the major road", "Stop only if traffic is coming from the right", "Sound your horn and proceed carefully"], a: 0,
        e: "STOP means a full stop before the white line every time, then give way to traffic from both directions.",
        ref: "BTT p.10", see: "stop" },
      { q: "What should you do when you see this sign?", img: SG.giveWay(),
        o: ["Stop at the line every time, even if the road is empty", "Speed up to join the traffic quickly", "Give way only to pedestrians", "Slow down, stop if necessary, and give way to traffic on the major road"], a: 3,
        e: "GIVE WAY means slow down and stop if needed so that traffic on the major road can go first.",
        ref: "BTT p.10", see: "give-way" },
      { q: "What is this blue sign with one arrow angled down to the left telling you?", img: SG.keepLeft(),
        o: ["Turn left ahead", "Keep left", "No right turn", "Road bends to the left"], a: 1,
        e: "A blue circle with one white arrow angled down to the left means keep left.",
        ref: "BTT p.9", see: "keep-left" },
      { q: "A blue sign shows two arrows angled down, one to each side. What does it mean?", img: SG.split(),
        o: ["Vehicles may pass on either side", "Keep left only", "Road narrows on both sides", "Dual carriageway ends"], a: 0,
        e: "Two arrows pointing down to each side is split traffic: you may pass on either side.",
        ref: "BTT p.9", see: "split-traffic" },
      { q: "A road has a 4.5 m height-limit sign. Your vehicle is 4.8 m tall. When may you drive it there?",
        o: ["Only at night when traffic is light", "Only if you drive slowly", "Only with a police escort", "Whenever you like, as long as it is empty"], a: 2,
        e: "Driving a vehicle with an overall height above 4.5 m without a police escort is an offence.",
        ref: "BTT p.12", see: "size-detail" },
      { q: "What does a red-ringed sign showing \"10 TONNES\" mean?", img: SG.weight(),
        o: ["Vehicles carrying more than 10 tonnes of load only are banned", "Maximum of 10 vehicles on the bridge", "Speed limit of 10 km/h", "No entry for vehicles weighing more than 10 tonnes, loaded or empty"], a: 3,
        e: "The weight limit applies to the vehicle's weight laden or unladen, so an empty vehicle over the limit is banned too.",
        ref: "BTT p.12", see: "size-limits" },
      { q: "This blue sign has an arrow that goes up and then bends left. What does it mean?", img: SG.leftAhead(),
        o: ["No left turn", "Turn left ahead", "Keep left", "Turn left only, here"], a: 1,
        e: "A blue circle with an arrow that goes up and then bends left means turn left ahead.",
        ref: "BTT p.9", see: "turn-ahead" },
      { q: "Under this sign, when may you sound your horn?", img: SG.noHorn(),
        o: ["To greet a friend", "To tell slow drivers to hurry", "Only between 7 am and 10 pm", "Only to prevent an accident"], a: 3,
        e: "Sounding the horn is prohibited here except when it is needed to prevent an accident.",
        ref: "BTT p.13", see: "no-horn" },
      { q: "A long multi-wheeled vehicle is crossed out in a red ring. What does the sign mean?", img: SG.noAxles(),
        o: ["No entry for vehicles with 3 or more axles", "No entry for lorries only", "No overtaking by heavy vehicles", "Height limit for lorries"], a: 0,
        e: "The crossed-out long multi-wheeled vehicle bans vehicles with three or more axles.",
        ref: "BTT p.13", see: "vehicle-bans" },
      { q: "A motorcycle and a bicycle are crossed out in a red ring. What does the sign mean?", img: SG.noMotoCycle(),
        o: ["No entry for motorcycles only", "Cycling lane ahead", "No entry for motorcycles and pedal cycles", "Motorcycles must give way to cyclists"], a: 2,
        e: "Both a motorcycle and a pedal cycle are crossed out, so neither may enter.",
        ref: "BTT p.13", see: "vehicle-bans" },
    ],
  });
})();
