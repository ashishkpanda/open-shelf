(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc";
  const ME = "#7c3aed";
  const sc = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;
  // Motorcycle seen from above, pointing right, with optional indicators / brake light.
  const moto = (c = ME, o = {}) => `<g transform="scale(1.4)">${S.bike(c)}
    ${o.indicate ? `<g data-a="blink@0+999"><circle cx="12" cy="${o.indicate === "left" ? -6 : 6}" r="2.6" fill="#f59e0b"/>
      <circle cx="-13" cy="${o.indicate === "left" ? -6 : 6}" r="2.6" fill="#f59e0b"/></g>` : ""}
    ${o.brake ? `<rect x="-16.5" y="-2" width="3" height="4" fill="#ef4444"/>` : ""}</g>`;

  // A vehicle that travels several legs, pausing between them. legs: [{ d, t: [start, duration], v }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // Crossroads centred at 320,180; both roads 120 wide.
  // Lanes: northbound x=290, southbound x=350, eastbound y=150, westbound y=210.
  function xroads() {
    const dash = `stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16"`;
    return S.roadH(180, 120, { centre: false }) + S.roadV(320, 120, { centre: false }) +
      `<line x1="0" y1="180" x2="245" y2="180" ${dash}/><line x1="395" y1="180" x2="640" y2="180" ${dash}/>
       <line x1="320" y1="0" x2="320" y2="105" ${dash}/><line x1="320" y1="255" x2="320" y2="360" ${dash}/>
       <g stroke="${LINE}" stroke-width="4">
         <line x1="262" y1="246" x2="318" y2="246"/><line x1="322" y1="114" x2="378" y2="114"/>
         <line x1="254" y1="122" x2="254" y2="178"/><line x1="386" y1="182" x2="386" y2="238"/></g>`;
  }
  // Yellow box over the crossroads
  const yBox = () => `<g stroke="#facc15" stroke-width="5" fill="none" opacity=".95">
      <rect x="262" y="122" width="116" height="116"/><line x1="262" y1="122" x2="378" y2="238"/><line x1="378" y1="122" x2="262" y2="238"/></g>`;
  // traffic light head on a pole (base at x, y+40)
  const tlight = (x, y, lit, spec) => `<g transform="translate(${x} ${y})"${A(spec)}>
    <rect x="-3" y="0" width="6" height="40" fill="#334155"/>
    <rect x="-11" y="-46" width="22" height="50" rx="4" fill="#1e293b"/>
    <circle cy="-34" r="6" fill="${lit === "red" ? "#ef4444" : "#475569"}"/>
    <circle cy="-20" r="6" fill="${lit === "amber" ? "#f59e0b" : "#475569"}"/>
    <circle cy="-6" r="6" fill="${lit === "green" ? "#22c55e" : "#475569"}"/></g>`;

  // Roundabout centred at 320,150: ring radius 100, island 38, arms 132 wide.
  // Bottom approach lanes (northbound): A x=265, B x=287, C x=309.
  const pt = (r, deg, cx = 320, cy = 150) =>
    `${(cx + r * Math.cos(deg * Math.PI / 180)).toFixed(1)} ${(cy + r * Math.sin(deg * Math.PI / 180)).toFixed(1)}`;
  function roundabout() {
    const dash = `stroke="${LINE}" stroke-width="2.5" stroke-dasharray="14 10"`;
    return `<rect x="254" y="0" width="132" height="360" fill="${ROAD}"/>
      <rect x="0" y="84" width="640" height="132" fill="${ROAD}"/>
      <circle cx="320" cy="150" r="100" fill="${ROAD}"/>
      <circle cx="320" cy="150" r="38" fill="#4ade80" stroke="${LINE}" stroke-width="3"/>
      <line x1="320" y1="262" x2="320" y2="360" stroke="${LINE}" stroke-width="3"/>
      <line x1="320" y1="0" x2="320" y2="40" stroke="${LINE}" stroke-width="3"/>
      <line x1="0" y1="150" x2="210" y2="150" stroke="${LINE}" stroke-width="3"/>
      <line x1="430" y1="150" x2="640" y2="150" stroke="${LINE}" stroke-width="3"/>
      <line x1="276" y1="262" x2="276" y2="360" ${dash}/><line x1="298" y1="262" x2="298" y2="360" ${dash}/>
      <line x1="256" y1="254" x2="318" y2="254" stroke="${LINE}" stroke-width="3" stroke-dasharray="7 5"/>`;
  }
  // letter tag that rides along with a vehicle (drawn above it)
  const tag = L => `<text x="0" y="-14" text-anchor="middle" font-size="16" font-weight="900" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">${L}</text>`;
  const rbCar = (c, o) => sc(0.75, S.car(c, o));
  const rbMoto = o => sc(0.85, moto(ME, o));

  SGDT.addChapter("rtt", {
    n: 8,
    title: "Intersections, give-way rules, yellow boxes & roundabouts",
    pages: "56–60",
    summary: "Riding safely through junctions: who gives way, using lanes and traffic lights, what to do on amber, the yellow box rules and how to ride through a roundabout.",
    targetMin: 6,

    scenes: [
      { id: "intro", title: "Chapter 8",
        text: "Junctions are where paths cross, so they're where many accidents happen. In this chapter: who gives way, riding through traffic lights, yellow boxes and roundabouts.",
        visual: () => S.title("Chapter 8", "Intersections & roundabouts", "Give-way rules · lanes and lights · amber · yellow boxes · roundabouts") },

      { id: "why-junctions", title: "Why junctions are risky",
        text: "At a junction, vehicles and people come together from several directions and their paths criss-cross. Obey the rules, but be ready for those who don't. Read the situation early, decide what you'll do, and keep re-checking, because it keeps changing. Some drivers misjudge the lights and go against them, so always expect the unexpected.",
        visual: () => S.points("At every junction", [
          { t: "Paths criss-cross from many directions", icon: "✚" },
          { t: "Obey the rules, and expect others not to", icon: "⚠️" },
          { t: "Read the situation early and keep re-checking", icon: "👀" },
          { t: "Some drivers will go against the lights", icon: "🚦" }], { gap: 2.8 }) },

      { id: "lookout-decide", title: "Look out for, and decide on",
        text: "As you approach, look out for the traffic lights, vehicles crossing, oncoming vehicles, and pedestrians waiting or crossing. And decide where you'll start signalling, where you'll change lanes, where you'll end up, and the path you'll turn on.",
        visual: () => S.compare("Approaching a junction", [
          { h: "Look out for", tone: "info", items: ["Traffic lights", "Vehicles crossing the road", "Oncoming vehicles", "Pedestrians waiting or crossing"] },
          { h: "Decide on", tone: "good", items: ["Where to start signalling", "Where to change lanes", "Your final position", "Your turning path"] }], { gap: 4 }) },

      { id: "stop-giveway", title: "STOP and GIVE WAY signs",
        text: "Coming to a major road, slow down gradually and give way to its traffic. A STOP sign means stop behind the stop line and give way. A GIVE WAY sign means slow down, and stop if you need to. Approaching a side road, slow down and look right, then left, ready to stop.",
        visual: () => S.signGrid("Joining or passing a main road", [
          { svg: sign.stop(), label: "STOP", sub: "Stop behind the line, then give way" },
          { svg: sign.giveWay(), label: "GIVE WAY", sub: "Slow down; stop if necessary" },
          { svg: sign.warning(`<path d="M0 30 V-14 M0 4 L-18 -10" stroke-width="7" fill="none" stroke-linecap="round"/>`), label: "Side road", sub: "Slow down, look right then left" }], { cols: 3, gap: 2.5 }) },

      { id: "uncontrolled", title: "Uncontrolled junctions",
        text: "At a junction with no traffic lights, who goes first depends on where you're heading. Going straight, or turning left, give way to traffic going straight from your right. Turning right, you give way to almost everyone.",
        visual: () => S.points("No traffic lights: who goes first?", [
          { t: "Going straight: give way to straight traffic from the right", icon: "⬆️" },
          { t: "Turning left: give way to straight traffic from the right", icon: "⬅️" },
          { t: "Turning right: give way to almost everyone", icon: "➡️" }], { gap: 2.6 }) },

      { id: "gw-straight", title: "Going straight across", dur: 11,
        text: "Going straight across? The car coming straight from your right goes first. Wait for it, then cross.",
        visual: () => S.grass(
          xroads() +
          S.route("r1", "M700 210 L-60 210") + S.mover("r1", S.car("#f59e0b"), "move@1+4") +
          trip("gs", [
            { d: "M290 400 L290 268", t: [0.3, 2], v: moto(ME, { brake: true }) },
            { d: "M290 268 L290 -40", t: [5.5, 3.5], v: moto(ME) }]) +
          S.label(130, 50, "Straight from the right: first", { a: "fade@1.2+0.5", size: 14 }) +
          S.tick(520, 300, "pop@5.5+0.4")) },

      { id: "gw-left", title: "Turning left", dur: 11,
        text: "Turning left? Again, let traffic going straight from your right pass first, because you're both heading into the same lane.",
        visual: () => S.grass(
          xroads() +
          S.route("r3", "M700 210 L-60 210") + S.mover("r3", S.car("#f59e0b"), "move@1+4") +
          trip("gl", [
            { d: "M290 400 L290 268", t: [0.3, 2], v: moto(ME, { brake: true, indicate: "left" }) },
            { d: "M290 268 Q290 210 230 210 L-40 210", t: [5.5, 3], v: moto(ME, { indicate: "left" }) }]) +
          S.label(130, 50, "Straight from the right: first", { a: "fade@1.2+0.5", size: 14 }) +
          S.tick(520, 300, "pop@5.5+0.4")) },

      { id: "gw-right", title: "Turning right", dur: 16,
        text: "Turning right has the lowest priority. Give way to straight-ahead traffic from every direction, to vehicles turning right from your right, and to vehicles turning left from the opposite direction. Only then make your turn.",
        visual: () => S.grass(
          xroads() +
          S.route("s1", "M350 -40 L350 400") + S.mover("s1", S.car("#16a34a"), "move@1+3") +
          S.route("s2", "M-60 150 L700 150") + S.mover("s2", S.car("#a855f7"), "move@1.5+3.5") +
          S.route("s3", "M700 210 L-60 210") + S.mover("s3", S.car("#f59e0b"), "move@2.5+3.5") +
          S.route("t1", "M700 210 L420 210 Q290 210 290 120 L290 -40") + S.mover("t1", S.car("#dc2626", { indicate: "right" }), "move@4.5+3.5") +
          S.route("t2", "M350 -40 L350 110 Q350 150 400 150 L700 150") + S.mover("t2", S.car("#0d9488", { indicate: "left" }), "move@6+3") +
          trip("gr", [
            { d: "M290 400 L290 268", t: [0.3, 2], v: moto(ME, { brake: true, indicate: "right" }) },
            { d: "M290 268 L290 220 Q290 150 350 150 L700 150", t: [9.5, 3.5], v: moto(ME, { indicate: "right" }) }]) +
          S.label(130, 30, "Straight: every direction", { a: "fade@1+0.5", size: 13 }) +
          S.label(130, 60, "Right-turners from the right", { a: "fade@4.5+0.5", size: 13 }) +
          S.label(130, 90, "Left-turners from opposite", { a: "fade@6+0.5", size: 13 }) +
          S.tick(560, 300, "pop@9.5+0.4")) },

      { id: "lane-markings", title: "Lane markings and shared lanes",
        text: "At most controlled junctions, each lane is marked for certain directions. Obey the markings, and get into the right lane early instead of switching suddenly. Turning right from a shared lane for right and straight? Signal early, so straight-on traffic behind can pick another lane. Going straight? Avoid the shared lane, or you may hold up right-turners when the straight-ahead light goes red.",
        visual: () => S.compare("Shared right-turn / straight-on lane", [
          { h: "Turning right from it", tone: "info", items: ["Signal early", "Lets straight-on traffic behind switch lanes"] },
          { h: "Going straight", tone: "good", items: ["Avoid the shared lane", "Don't hold up right-turners when straight-on turns red"] }], { gap: 4 }) },

      { id: "amber", title: "When the light turns amber", dur: 20,
        text: "Never speed up as you approach traffic lights. Ease off so you can slow down evenly if they change. When the light has just turned amber, rider A still has room, so stops at the line. Rider B is too close to stop safely, so may carry on.",
        visual: () => S.grass(
          S.roadH(180, 120) + `<line x1="430" y1="122" x2="430" y2="178" stroke="${LINE}" stroke-width="5"/>` +
          tlight(452, 70, "green", "show@0+4") + tlight(452, 70, "amber", "show@4+99") +
          trip("ba", [
            { d: "M-40 150 L120 150", t: [0.3, 3.5], v: moto(ME) + tag("A") },
            { d: "M120 150 L408 150", t: [4, 5], v: moto(ME, { brake: true }) + tag("A") }]) +
          S.route("bb", "M330 150 L760 150") + S.mover("bb", moto("#0d9488") + tag("B"), "move@3.5+4") +
          S.label(320, 40, "Amber!", { a: "fade@4+0.3", bg: "#b45309" }) +
          S.label(560, 250, "B: too close to stop: may proceed", { a: "fade@5+0.4", size: 14 }) +
          S.label(240, 290, "A: room to stop: stops at the line", { a: "fade@8.5+0.4", size: 14, bg: "#15803d" })) },

      { id: "at-lights", title: "At the lights",
        text: "Always stop before the white stop line, never on the pedestrian crossing. When your light turns green, look left and right for other vehicles before moving off. At complicated junctions with many lights, obey the ones facing you.",
        visual: () => S.points("Stopping and going at the lights", [
          { t: "Stop behind the white line, clear of the crossing", icon: "🛑" },
          { t: "Green? Look left and right before moving off", icon: "👀" },
          { t: "Many lights? Obey the ones facing you", icon: "🚦" }], { gap: 3 }) },

      { id: "pedestrians", title: "Pedestrians when turning",
        text: "When you turn left or right at traffic lights, the pedestrian lights on either side may be green too. Go carefully. If people are crossing, come to a complete stop and wait until they've cleared your path. Never turn in the face of a pedestrian.",
        visual: () => S.grass(
          xroads() +
          `<g fill="${LINE}">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="392" y="${124 + i * 20}" width="20" height="10"/>`).join("")}</g>` +
          S.route("wk", "M402 108 L402 252") + S.mover("wk", S.walker(), "move@1+8") +
          trip("pt", [
            { d: "M290 400 L290 230 Q292 180 330 160", t: [0.3, 3.5], v: moto(ME, { indicate: "right", brake: true }) },
            { d: "M330 160 Q350 150 400 150 L700 150", t: [9.5, 3], v: moto(ME, { indicate: "right" }) }]) +
          S.label(500, 60, "Pedestrians crossing: stop and wait", { a: "fade@3.5+0.4", size: 14, bg: "#b91c1c" }) +
          S.tick(560, 300, "pop@9.5+0.4")) },

      { id: "flashing-amber", title: "Flashing amber",
        text: "If the amber light keeps flashing, the traffic lights are out of order. Slow down, watch for other vehicles, and look out for a police officer directing traffic. Obey their hand signals.",
        visual: () => S.split(
          `<g transform="translate(160 190) scale(2.4)">${tlight(0, 0, "none")}</g>
           <circle cx="160" cy="142" r="14.4" fill="#f59e0b"${A("blink@0+999")}/>`,
          "Lights out of order", ["Amber flashing continuously", "Slow down; watch other vehicles", "Obey a police officer's hand signals"], { start: 1, gap: 2.4 }) },

      { id: "courtesy", title: "Junction courtesy and safety",
        text: "Always slow down near junctions, ready to give way or stop. Watch for changing lights and vehicles crossing your path. Cyclists, pedestrians and motorcyclists are the most at risk here. And in a traffic jam, it's courteous to let vehicles out of a side road, even where there's no yellow box.",
        visual: () => S.points("Junction manners", [
          { t: "Slow down; be ready to give way or stop", icon: "🐢" },
          { t: "Watch for changing lights and crossing vehicles", icon: "🚦" },
          { t: "Cyclists, pedestrians and motorcyclists are most vulnerable", icon: "🏍️" },
          { t: "In a jam, let side-road traffic out", icon: "🤝" }], { gap: 2.8 }) },

      { id: "yellow-box", title: "The yellow box rule", dur: 19,
        text: "A yellow box junction must be kept clear. It's an offence to ride into one and cause an obstruction, even if your light is green. So if your exit is blocked, wait behind the stop line until there's room on the other side.",
        visual: () => S.grass(
          xroads() + yBox() +
          [420, 470, 520, 570, 620].map(x => S.at(x, 150, S.car("#94a3b8"))).join("") +
          tlight(232, 60, "green") +
          trip("yb", [
            { d: "M-40 150 L228 150", t: [0.3, 3], v: moto(ME, { brake: true }) },
            { d: "M228 150 L229 150", t: [12, 0.1], v: moto(ME) }]) +
          S.label(500, 90, "Exit jammed", { a: "fade@2+0.4", bg: "#b91c1c" }) +
          S.label(320, 300, "Even on green: wait behind the line", { a: "fade@4+0.5" }) +
          S.tick(200, 100, "pop@5+0.4")) },

      { id: "box-exceptions", title: "When you may wait in the box",
        text: "There are three situations where you won't be penalised for waiting in the box. One: you're turning, your exit is blocked, but you won't be blocking anyone if the lights change. Two: you're waiting to turn right because of oncoming traffic. Three: you're turning, but pedestrians on the crossing are holding you up.",
        visual: () => S.points("OK to wait in a yellow box when…", [
          { t: "Turning, exit blocked, but not blocking others if the lights change", icon: "1️⃣" },
          { t: "Waiting to turn right across oncoming traffic", icon: "2️⃣" },
          { t: "Turning, but held up by pedestrians crossing", icon: "3️⃣" }], { gap: 3.5 }) },

      { id: "box-right-turn", title: "Waiting to turn right in the box", dur: 17,
        text: "Here's situation two. The rider waits in the box for a gap in oncoming traffic. If the lights turn red before a gap comes, the rider should go ahead, complete the turn and clear the box.",
        visual: () => S.grass(
          xroads() + yBox() +
          S.route("o1", "M350 -40 L350 400") + S.mover("o1", S.car("#16a34a"), "move@2+3.5") +
          S.route("o2", "M350 -40 L350 400") + S.mover("o2", S.car("#f59e0b"), "move@4.5+3.5") +
          trip("rt", [
            { d: "M290 400 L290 190", t: [0.3, 3], v: moto(ME, { indicate: "right", brake: true }) },
            { d: "M290 190 Q292 150 340 150 L700 150", t: [9.5, 3.5], v: moto(ME, { indicate: "right" }) }]) +
          S.label(140, 60, "Waiting for oncoming traffic: OK", { a: "fade@3+0.4", size: 14, bg: "#15803d" }) +
          S.label(140, 300, "Lights turn red? Complete the turn", { a: "fade@9+0.4", size: 14 })) },

      { id: "roundabout-approach", title: "Approaching a roundabout",
        text: "Approaching a roundabout, slow down and decide early which exit you want. Get into the right lane, and keep track of the speed and position of the traffic around you.",
        visual: () => S.points("Approaching a roundabout", [
          { t: "Reduce your speed", icon: "🐢" },
          { t: "Decide your exit as early as possible", icon: "🧭" },
          { t: "Get into the correct lane", icon: "🛣️" },
          { t: "Watch the speed and position of traffic around you", icon: "👀" }], { gap: 2.2 }) },

      { id: "roundabout-enter", title: "Entering and riding round", dur: 15,
        text: "Give way to traffic already on the roundabout coming from your right, unless markings say otherwise. Here the car goes first, then the rider enters. Don't go in at all if you can see your exit is blocked.",
        visual: () => S.grass(
          roundabout() +
          S.route("circ", `M${pt(75, 300)} A75 75 0 1 1 ${pt(75, 165)} Q230 205 190 205 L-40 205`) +
          S.mover("circ", rbCar("#dc2626"), "fade@0.3+0.5 move@0.5+5") +
          trip("rg", [
            { d: "M287 400 L287 268", t: [0.3, 2], v: rbMoto({ brake: true }) },
            { d: `M287 268 L287 250 Q287 232 ${pt(78, 110)} A78 78 0 0 1 ${pt(78, 235)} Q287 70 287 40 L287 -40`, t: [6, 4], v: rbMoto() }]) +
          S.label(510, 290, "Traffic from the right first", { a: "fade@1.5+0.5" }) +
          S.label(510, 40, "Exit blocked? Don't enter", { a: "fade@8+0.5", bg: "#b91c1c" }) +
          S.text(540, 150, "clockwise ↻", { size: 18, a: "fade@1.5+0.5" })) },

      { id: "roundabout-inside", title: "Once you're on the roundabout",
        text: "Once you're on it, give way to vehicles crossing in front of you. Take care as you pass each exit, and when you're about to leave by the next one. Signal early when changing lanes, and signal left as you're about to leave.",
        visual: () => S.points("On the roundabout", [
          { t: "Give way to vehicles crossing in front of you", icon: "✋" },
          { t: "Take care passing exits and before your exit", icon: "👀" },
          { t: "Signal early when changing lanes", icon: "💡" },
          { t: "Signal LEFT just before you leave", icon: "⬅️" }], { gap: 2.4 }) },

      { id: "roundabout-lanes", title: "Choosing a roundabout lane", dur: 15,
        text: "As a general rule, the left lane, A, is for the first exit on the left. The middle lane, B, goes straight on. The right lane, C, is for exits further round to the right. Each rider stays in their matching lane.",
        visual: () => S.grass(
          roundabout() +
          S.route("ra", "M265 400 L265 250 Q265 205 220 205 L-40 205") +
          S.route("rb", `M287 400 L287 250 Q287 232 ${pt(78, 110)} A78 78 0 0 1 ${pt(78, 235)} Q287 70 287 40 L287 -40`) +
          S.route("rc", `M309 400 L309 250 Q309 215 ${pt(54, 115)} A54 54 0 1 1 ${pt(54, 345)} Q400 105 440 105 L700 105`) +
          S.mover("ra", sc(0.85, moto("#f59e0b", { indicate: "left" })), "move@1+4") +
          S.mover("rb", sc(0.85, moto("#16a34a")), "move@3+5") +
          S.mover("rc", sc(0.85, moto("#dc2626", { indicate: "right" })), "move@5.5+6.5") +
          S.text(265, 352, "A", { size: 16, fill: "#fff" }) + S.text(287, 352, "B", { size: 16, fill: "#fff" }) + S.text(309, 352, "C", { size: 16, fill: "#fff" }) +
          S.label(120, 255, "A → first exit left", { a: "fade@1+0.5", size: 14 }) +
          S.label(120, 290, "B → straight on", { a: "fade@3+0.5", size: 14 }) +
          S.label(120, 325, "C → exits to the right", { a: "fade@5.5+0.5", size: 14 })) },

      { id: "recap", title: "Recap",
        text: "Recap. Give way to major-road traffic and obey STOP and GIVE WAY signs. With no lights, straight traffic from the right goes first. Don't speed up for the lights. Never block a yellow box. And at roundabouts, give way to the right and signal left to leave.",
        visual: () => S.points("Chapter 8 recap", [
          { t: "STOP: stop at the line. GIVE WAY: slow, stop if needed", icon: "🛑" },
          { t: "No lights: straight traffic from the right first", icon: "✚" },
          { t: "Amber: stop if you safely can", icon: "🚦" },
          { t: "Never enter a yellow box with your exit blocked", icon: "🟨" },
          { t: "Roundabout: give way to the right, signal left to exit", icon: "🔄" }], { gap: 2.2 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "You approach a junction where the amber light is flashing continuously. What does this mean?",
        o: ["You must stop and wait for green", "The traffic lights are out of order: slow down and watch for traffic and police", "You have priority over all other traffic", "The junction is closed"], a: 1,
        e: "A continuously flashing amber means the lights are faulty. Slow down, look out for other vehicles and obey any police officer directing traffic.",
        ref: "RTT p.58" },
    ],

    cards: [
      { f: "Things to look out for approaching a junction?", b: "Traffic lights, vehicles crossing, oncoming vehicles, pedestrians waiting or crossing.", ref: "RTT p.56" },
      { f: "Joining a major road?", b: "Slow down gradually and give way to traffic on the major road.", ref: "RTT p.56" },
      { f: "Uncontrolled junction, going straight or turning left: give way to…?", b: "Traffic going straight from your right.", ref: "RTT p.56" },
      { f: "Uncontrolled junction, turning right: give way to…?", b: "Straight traffic from all directions, right-turners from your right, left-turners from the opposite direction.", ref: "RTT p.57" },
      { f: "Going straight at a junction with a shared right/straight lane?", b: "Avoid the shared lane so you don't block right-turners.", ref: "RTT p.57" },
      { f: "Light just turned amber and you're too close to stop safely?", b: "You may proceed. If there's enough distance, stop at the stop line.", ref: "RTT p.57" },
      { f: "Your light turns green. Before moving off?", b: "Look left and right for other vehicles.", ref: "RTT p.58" },
      { f: "Flashing amber light?", b: "Lights out of order: slow down, watch traffic, obey any police officer.", ref: "RTT p.58" },
      { f: "Pedestrians crossing as you turn at the lights?", b: "Stop completely and wait until they've cleared your path. Never turn in the face of a pedestrian.", ref: "RTT p.58" },
      { f: "STOP sign vs GIVE WAY sign?", b: "STOP: stop behind the line and give way. GIVE WAY: slow down, stop if necessary.", ref: "RTT p.59" },
      { f: "Approaching a side road: look which way first?", b: "Right, then left. Be ready to stop.", ref: "RTT p.59" },
      { f: "Yellow box rule?", b: "Offence to enter and cause an obstruction, even on green. Three exceptions for waiting turners.", ref: "RTT p.59" },
      { f: "Waiting in a yellow box to turn right and the light turns red?", b: "Complete your turn and clear the box.", ref: "RTT p.60" },
      { f: "Roundabout lanes A, B, C?", b: "A: first exit left · B: straight on · C: exits to the right.", ref: "RTT p.60" },
    ],

    questions: [
      { q: "You are riding towards a junction with a major road. What should you do?",
        o: ["Speed up to join before traffic arrives", "Slow down gradually and give way to traffic on the major road", "Sound your horn and continue", "Expect major-road traffic to give way to you"], a: 1,
        e: "Approaching a major road, slow down gradually and give way to the traffic already on it.", ref: "RTT p.56", see: "stop-giveway" },
      { q: "What must you do at a junction with a STOP sign?",
        o: ["Slow down and continue if it looks clear", "Stop only if a vehicle is coming", "Stop behind the stop line and give way to traffic on the main road", "Stop after the stop line so you can see better"], a: 2,
        e: "At a STOP sign you must stop behind the stop line and give way to traffic on the main road.", ref: "RTT p.59", see: "stop-giveway" },
      { q: "At a junction without traffic lights, you want to go straight across. Whom must you give way to?",
        o: ["Traffic going straight from your right", "Traffic going straight from your left", "Only vehicles turning left", "Nobody"], a: 0,
        e: "When crossing straight over an uncontrolled junction, give way to traffic going straight from your right.", ref: "RTT p.56", see: "gw-straight" },
      { q: "At an uncontrolled junction you're turning right. Which vehicles must you give way to?",
        o: ["Only oncoming vehicles", "Only vehicles from your left", "Only pedestrians", "Straight traffic from all directions, right-turners from your right and left-turners from the opposite direction"], a: 3,
        e: "A right-turner gives way to straight traffic from every direction, plus right-turners from the right and left-turners from opposite.", ref: "RTT p.57", see: "gw-right" },
      { q: "You're going straight at a junction where one lane is shared by straight-on and right-turning traffic. What should you do?",
        o: ["Use the shared lane, as it is usually shorter", "Avoid the shared lane", "Straddle the shared lane and the next lane", "Use the shared lane and signal right"], a: 1,
        e: "Avoid the shared lane when going straight, so you don't block right-turners when the straight-ahead light turns red.", ref: "RTT p.57", see: "lane-markings" },
      { q: "The traffic light has just turned amber and you are so near the stop line that you cannot stop safely. What may you do?",
        o: ["Brake as hard as possible", "Stop on the pedestrian crossing", "Swerve into the next lane", "Proceed through the junction"], a: 3,
        e: "If you're too close to stop safely before the line when the light turns amber, you may proceed.", ref: "RTT p.57", see: "amber" },
      { q: "How should you ride as you approach a signalised junction?",
        o: ["Accelerate to get through before the lights change", "Reduce your speed, ready for the lights to change", "Keep your speed exactly the same", "Ride close to the vehicle ahead"], a: 1,
        e: "Don't accelerate towards a signalised junction. Easing off lets you slow down evenly if the light turns amber.", ref: "RTT p.57", see: "amber" },
      { q: "You're turning left at a traffic light junction and pedestrians are crossing the road you're turning into. What should you do?",
        o: ["Sound your horn and turn", "Weave around them carefully", "Come to a complete stop and wait until they've cleared your path", "Turn quickly before they reach your side"], a: 2,
        e: "Pedestrian lights may be green while you turn. Stop fully and go only once they've cleared your path. Never turn in the face of a pedestrian.", ref: "RTT p.58", see: "pedestrians" },
      { q: "Your traffic light is green, but traffic beyond a yellow box junction is jammed and there's no room on the other side. What should you do?",
        o: ["Wait behind the stop line until your exit is clear", "Enter the box because the light is green", "Enter the box and stop in the middle", "Sound your horn at the traffic ahead"], a: 0,
        e: "Entering a yellow box and causing an obstruction is an offence even when the lights are in your favour.", ref: "RTT p.59", see: "yellow-box" },
      { q: "You're waiting inside a yellow box to turn right, but oncoming traffic hasn't left a gap and the light turns red. What should you do?",
        o: ["Stay in the box until the next green", "Reverse out of the box", "Complete your turn and clear the box", "Go straight ahead instead"], a: 2,
        e: "Riders waiting in the box to turn right should complete the turn and clear the box if the lights turn red.", ref: "RTT p.60", see: "box-right-turn" },
      { q: "You're about to enter a roundabout and can see that your exit is blocked. What should you do?",
        o: ["Enter and wait on the roundabout", "Do not enter the roundabout", "Enter and use a different exit", "Enter and sound your horn"], a: 1,
        e: "Don't enter a roundabout if you can see that your exit is blocked.", ref: "RTT p.60", see: "roundabout-enter" },
      { q: "When should you signal left at a roundabout?",
        o: ["As you enter, whatever your exit", "Never at roundabouts", "Only when using lane C", "When you are about to leave the roundabout"], a: 3,
        e: "Signal left as you're about to leave the roundabout so others know your intention.", ref: "RTT p.60", see: "roundabout-inside" },
    ],
  });
})();
