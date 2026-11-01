(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, size, fill, spec, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="${anchor}" ${FONT}${A(spec)}>${SGDT.esc(str)}</text>`;

  // One carriageway of an expressway, all traffic heading EAST (right).
  // Singapore keeps left, so the LEFT edge (road shoulder) is at the TOP of the picture
  // and the right-hand (outermost) lane is at the bottom, next to the centre divider.
  // Lane centres: 0 = left lane y140, 1 = centre lane y200, 2 = right lane y260.
  const LANE = [140, 200, 260];
  const xway = () => `
    <rect x="0" y="80" width="640" height="30" fill="#64748b"/>
    <rect x="0" y="110" width="640" height="180" fill="#475569"/>
    <line x1="0" y1="110" x2="640" y2="110" stroke="#f8fafc" stroke-width="3"/>
    <line x1="0" y1="170" x2="640" y2="170" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>
    <line x1="0" y1="230" x2="640" y2="230" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>
    <line x1="0" y1="290" x2="640" y2="290" stroke="#facc15" stroke-width="3"/>
    <rect x="0" y="292" width="640" height="16" fill="#cbd5e1"/>
    <line x1="0" y1="76" x2="640" y2="76" stroke="#94a3b8" stroke-width="5"/>
    ${[...Array(17)].map((_, i) => `<rect x="${i * 40 + 2}" y="70" width="4" height="12" fill="#64748b"/>`).join("")}`;
  // Speedometer dial with a needle that swings to `deg` (0 = straight up)
  const dial = (spec) => `
    <circle cx="160" cy="200" r="110" fill="#0f172a"/><circle cx="160" cy="200" r="98" fill="#1e293b"/>
    ${[...Array(9)].map((_, i) => { const a = (-120 + i * 30) * Math.PI / 180;
      return `<line x1="${(160 + 80 * Math.sin(a)).toFixed(1)}" y1="${(200 - 80 * Math.cos(a)).toFixed(1)}" x2="${(160 + 94 * Math.sin(a)).toFixed(1)}" y2="${(200 - 94 * Math.cos(a)).toFixed(1)}" stroke="#e2e8f0" stroke-width="3"/>`; }).join("")}
    <path d="M 227 115 A 98 98 0 0 1 252 160" stroke="#ef4444" stroke-width="8" fill="none"/>
    <g transform="translate(160 200)"><g${A(spec)}><g transform="rotate(30)"><polygon points="-4,0 4,0 0,-82" fill="#f59e0b"/></g></g></g>
    <circle cx="160" cy="200" r="10" fill="#f59e0b"/>
    ${T(160, 260, "km/h", 18, "#e2e8f0")}`;

  SGDT.addChapter("ftt", {
    n: 12,
    title: "Expressways",
    pages: "101–102",
    summary: "Who may not use expressways, joining and leaving, speed limits, lane use, road shoulders and missed exits.",
    targetMin: 4,
    scenes: [
      { id: "ch12-title", title: "Expressways",
        text: "Expressways let traffic flow faster and more smoothly than ordinary roads. Everything happens sooner at these speeds, so you need to react earlier and quicker. Full concentration and alertness are a must.",
        visual: () => S.title("Chapter 12 · Driving in traffic", "Expressways", "Joining, cruising, lane use, the road shoulder and leaving safely.") },

      { id: "xw-banned", title: "Who can't use expressways",
        text: "To keep traffic moving, many vehicles are banned from expressways. These include bicycles and e-bikes, tricycles, trishaws, invalid carriages, motorcycles with side-cars and three-wheeled vans. Learner drivers are banned too. So is slow construction plant such as road rollers, cranes, forklifts, excavators, tractors, bulldozers, low trailers and ready-mix concrete trucks.",
        visual: () => S.compare("Not allowed on expressways", [
          { h: "🚲 Small or slow", tone: "bad", items: ["Bicycles and e-bikes", "Tricycles and trishaws", "Invalid carriages", "Motorcycles with side-cars", "3-wheeled vans"] },
          { h: "🔰 Learners", tone: "bad", items: ["Vehicles driven by learner drivers"] },
          { h: "🚜 Heavy plant", tone: "bad", items: ["Road rollers, pavers, graders", "Mobile cranes, forklifts, excavators", "Tractors, dumpers, wheel loaders, bulldozers", "Low trailers, ready-mix concrete trucks", "Mobile concrete pumps, hydrant dispensers"] },
        ], { start: 1, gap: 4 }) },

      { id: "xw-join", title: "Joining the expressway",
        text: "To join, signal as soon as you're on the slip road leading onto the expressway. Use the slip road to build your speed up to match the traffic already on the expressway, then merge smoothly into a gap.",
        dur: 15,
        visual: () => S.grass(
          xway() +
          `<path d="M -20 20 C 120 20 200 95 330 95 L 470 95" stroke="#475569" stroke-width="34" fill="none"/>` +
          S.route("jn-a", "M -60 200 L 700 200") +
          S.mover("jn-a", S.car("#64748b"), "move@0.5+10") +
          S.route("jn-b", "M -260 140 L 700 140") +
          S.mover("jn-b", S.car("#94a3b8"), "move@0.5+7") +
          S.route("jn-me", "M -20 20 C 120 20 200 95 330 95 L 420 95 C 460 95 470 140 520 140 L 700 140") +
          S.mover("jn-me", S.car("#2563eb", { indicate: "right" }), "move@1+11") +
          S.label(150, 40, "Signal on the slip road", { a: "fade@1.5+0.5 out@6+0.4", size: 15 }) +
          S.label(320, 30, "Match the expressway speed", { a: "fade@6+0.5 out@10+0.4", size: 15 }) +
          S.label(320, 30, "Merge smoothly into a gap", { a: "fade@10.2+0.4", bg: "#15803d", size: 15 }) +
          T(560, 335, "Shoulder is on your left (top)", 13, "#14532d", "fade@2+0.5")) },

      { id: "xw-speed", title: "Expressway speed limits",
        text: "Once on, drive at a steady speed close to the expressway's limit, or your vehicle's own limit if that's lower. Most expressways have a limit of 80 or 90 kilometres per hour. The KPE's limit is 70 or 80.",
        say: "Once on, drive at a steady speed close to the expressway's limit, or your vehicle's own limit if that's lower. Most expressways have a limit of 80 or 90 kilometres per hour. The K P E's limit is 70 or 80.",
        visual: () => S.signGrid("Speed limits", [
          { svg: sign.prohibit(sign.txt("80", { size: 40, y: 14 })), label: "Expressways", sub: "most are 80…" },
          { svg: sign.prohibit(sign.txt("90", { size: 40, y: 14 })), label: "Expressways", sub: "…or 90 km/h" },
          { svg: sign.prohibit(sign.txt("70", { size: 40, y: 14 })), label: "KPE", sub: "70 or 80 km/h" },
        ], { cols: 3, gap: 1.5 }) },

      { id: "xw-steady", title: "Steady speed, safe gap",
        text: "Glance at your speedometer every so often, because high speed feels normal after a while on the expressway. Keep a safe following distance from the vehicle ahead, and never race other vehicles or weave in and out of traffic.",
        visual: () => S.split(
          dial("pulse@2+3"),
          "Cruising", ["Steady speed near the limit", "Check the speedometer regularly", "Safe following distance", "No racing, no weaving between lanes"], { start: 1.5, gap: 2.2 }) },

      { id: "xw-gap", title: "Keep your distance",
        text: "At expressway speeds you cover a lot of ground every second. If the vehicle in front brakes hard, the gap you left is all the room you have to stop. So hold a safe following distance and don't creep up close.",
        dur: 13,
        visual: () => S.grass(
          xway() +
          S.route("gp-front", "M 200 200 L 760 200") +
          S.mover("gp-front", S.car("#64748b"), "move@0.5+12") +
          S.route("gp-me", "M -20 200 L 520 200") +
          S.mover("gp-me", S.car("#2563eb"), "move@0.5+12") +
          `<g${A("fade@3+0.5 out@10+0.5")}><line x1="250" y1="235" x2="390" y2="235" stroke="#facc15" stroke-width="4"/>
            <line x1="250" y1="225" x2="250" y2="245" stroke="#facc15" stroke-width="4"/><line x1="390" y1="225" x2="390" y2="245" stroke="#facc15" stroke-width="4"/></g>` +
          S.label(320, 40, "Safe following distance", { a: "fade@3+0.5", bg: "#15803d" }) +
          S.label(320, 330, "Your stopping room if the car ahead brakes", { a: "fade@6+0.5", size: 15 })) },

      { id: "xw-right-lane", title: "The right outermost lane",
        text: "The right outermost lane is for overtaking and for emergency vehicles. Don't cruise in it. If you move out to overtake, return to an inner lane as soon as it's safe to do so.",
        dur: 13,
        visual: () => S.grass(
          xway() +
          S.route("rl-slow", "M 180 200 L 520 200") +
          S.mover("rl-slow", S.lorry(), "move@0.5+11") +
          S.route("rl-me", "M -40 200 L 120 200 C 180 200 190 260 250 260 L 470 260 C 530 260 540 200 600 200 L 700 200") +
          S.mover("rl-me", S.car("#2563eb", { indicate: "right" }), "move@0.5+11") +
          S.label(330, 330, "Right lane: overtaking & emergency vehicles", { a: "fade@1+0.5", size: 15 }) +
          S.label(470, 40, "Done? Move back in", { a: "fade@7.5+0.5", bg: "#15803d", size: 15 })) },

      { id: "xw-hogging", title: "Don't hog the centre lanes",
        text: "Slower vehicles should keep to the left. A slow car sitting in a centre lane holds up everyone behind it and slows the whole flow. Worse, it tempts faster drivers to overtake dangerously on the left.",
        dur: 14,
        visual: () => S.grass(
          xway() +
          S.route("hg-hog", "M 150 200 L 420 200") +
          S.mover("hg-hog", S.car("#a16207"), "move@0.5+12") +
          S.at(110, 200, S.car("#64748b", { brake: true }), "fade@1+0.4") +
          S.at(50, 200, S.car("#94a3b8", { brake: true }), "fade@1.4+0.4") +
          S.route("hg-left", "M -40 140 L 700 140") +
          S.mover("hg-left", S.car("#dc2626"), "move@5+6") +
          S.cross(330, 140, "pop@7.5+0.4") +
          S.label(300, 330, "Road hog holds up the lane", { a: "fade@1.5+0.5 out@5+0.4", bg: "#b91c1c", size: 15 }) +
          S.label(300, 330, "…and invites risky passing on the left", { a: "fade@5.3+0.5", bg: "#b91c1c", size: 15 }) +
          S.label(320, 40, "Slower? Keep left", { a: "fade@9.5+0.5", bg: "#15803d" })) },

      { id: "xw-shoulder", title: "The road shoulder",
        text: "Never stop or park on the expressway, and that includes the road shoulder. Driving along the shoulder is an offence. The only time you may stop there is if you break down or have an accident. And never drop off or pick up passengers on an expressway.",
        visual: () => S.compare("Road shoulder rules", [
          { h: "Not allowed", tone: "bad", items: ["Stopping or parking on the expressway or its shoulder", "Driving along the shoulder (an offence)", "Letting passengers out or picking them up"] },
          { h: "Allowed", tone: "good", items: ["Stopping on the shoulder after a breakdown", "Stopping on the shoulder after an accident"] },
        ], { start: 1, gap: 4 }) },

      { id: "xw-exit", title: "Leaving the expressway",
        text: "Plan your exit early. Signal left and move into the left lane well before the exit. Only when you're on the deceleration lane should you slow down, to a speed that suits the road you're joining.",
        dur: 15,
        visual: () => S.grass(
          xway() +
          `<path d="M 340 95 L 470 95 C 540 95 570 25 700 10" stroke="#475569" stroke-width="34" fill="none"/>` +
          S.route("ex-me", "M -40 260 L 60 260 C 110 260 120 200 170 200 L 210 200 C 250 200 260 140 300 140 L 330 140 C 370 140 380 95 430 95 L 470 95 C 540 95 570 25 700 10") +
          S.mover("ex-me", S.car("#2563eb", { indicate: "left" }), "move@0.5+12") +
          S.route("ex-o", "M -200 200 L 700 200") +
          S.mover("ex-o", S.car("#64748b"), "move@4+8") +
          S.label(160, 330, "Plan early · signal left · left lane", { a: "fade@1+0.5 out@7+0.4", size: 15 }) +
          S.label(160, 330, "Slow down on the deceleration lane", { a: "fade@7.3+0.5", bg: "#15803d", size: 15 }) +
          T(540, 60, "EXIT", 18, "#14532d", "fade@2+0.5")) },

      { id: "xw-missed", title: "Missed your exit?",
        text: "If you miss your exit, don't stop and don't reverse. Simply carry on to the next exit and find your way back from there.",
        dur: 12,
        visual: () => S.grass(
          xway() +
          `<path d="M 140 95 L 230 95 C 300 95 330 25 460 10" stroke="#475569" stroke-width="34" fill="none"/>` +
          S.route("ms-me", "M -40 140 L 400 140") +
          S.mover("ms-me", S.car("#2563eb"), "move@0.5+3.5 show@0+4.6") +
          S.at(400, 140, S.car("#2563eb", { brake: true }), "show@4.6+3") +
          `<g${A("show@4.8+2.8")}><path d="M 370 165 L 240 165" stroke="#dc2626" stroke-width="5" stroke-dasharray="10 6"/><polygon points="240,155 220,165 240,175" fill="#dc2626"/></g>` +
          S.cross(400, 140, "show@4.8+2.8") +
          S.label(400, 330, "Reversing back: never!", { a: "show@4.8+2.8", bg: "#b91c1c" }) +
          S.route("ms-ok", "M 400 140 L 700 140") +
          S.mover("ms-ok", S.car("#2563eb"), "move@7.8+3 show@7.6+99") +
          S.label(400, 330, "Carry on to the next exit", { a: "fade@7.8+0.4", bg: "#15803d" })) },

      { id: "xw-spot", title: "Spot the mistakes",
        text: "Let's test your eye. Four drivers here are doing something wrong. One is weaving between lanes. One is driving along the road shoulder. One is cruising in the right outermost lane with nobody to overtake. And one has stopped to pick up a passenger. Did you get them all?",
        dur: 20,
        visual: () => S.grass(
          xway() +
          S.route("sp-weave", "M -40 140 L 80 140 C 120 140 120 200 160 200 C 200 200 200 140 240 140 C 280 140 280 200 320 200 L 700 200") +
          S.mover("sp-weave", S.car("#dc2626"), "move@0.5+9") +
          S.route("sp-shoulder", "M -40 95 L 700 95") +
          S.mover("sp-shoulder", S.car("#f59e0b"), "move@3.5+10") +
          S.route("sp-right", "M -40 260 L 700 260") +
          S.mover("sp-right", S.car("#7c3aed"), "move@7+10") +
          S.at(520, 95, S.car("#0d9488", { brake: true })) +
          S.at(520, 60, S.walker(), "fade@1+0.5") +
          S.label(320, 330, "1 · Weaving in and out of lanes", { a: "show@2+3.3", bg: "#b91c1c", size: 15 }) +
          S.label(320, 330, "2 · Driving on the road shoulder", { a: "show@5.5+3.3", bg: "#b91c1c", size: 15 }) +
          S.label(320, 330, "3 · Cruising in the right outermost lane", { a: "show@9+3.3", bg: "#b91c1c", size: 15 }) +
          S.label(320, 330, "4 · Stopping to pick up a passenger", { a: "show@12.5+3.3", bg: "#b91c1c", size: 15 }) +
          S.cross(560, 40, "pop@12.5+0.4") +
          S.label(320, 330, "All four break expressway rules", { a: "fade@16+0.5", size: 15 })) },

      { id: "ch12-recap", title: "Recap",
        text: "To recap: learners and slow vehicles can't use expressways. Signal on the slip road and match speed to merge. Most limits are 80 or 90, the KPE's 70 or 80. Use the right lane only to overtake, keep left if slower, keep off the shoulder unless you break down, and never reverse after missing an exit.",
        say: "To recap: learners and slow vehicles can't use expressways. Signal on the slip road and match speed to merge. Most limits are 80 or 90, the K P E's 70 or 80. Use the right lane only to overtake, keep left if slower, keep off the shoulder unless you break down, and never reverse after missing an exit.",
        visual: () => S.points("Remember", [
          { icon: "🔰", t: "No learners, bicycles, e-bikes or heavy plant" },
          { icon: "➡️", t: "Signal on the slip road; match speed, then merge" },
          { icon: "🔢", t: "Most limits 80 or 90 km/h; KPE 70 or 80 km/h" },
          { icon: "↘️", t: "Right outermost lane: overtaking and emergency vehicles" },
          { icon: "🛑", t: "Shoulder only for breakdowns or accidents" },
          { icon: "🚫", t: "Missed the exit? Carry on to the next one" },
        ], { gap: 2.3 }) },
    ],

    checkpoints: [
      { after: "ch12-recap",
        q: "When joining an expressway, when should you signal your intention?",
        o: ["Only once you reach the end of the slip road", "As soon as you are on the slip road leading to the expressway", "After you have merged into the left lane", "There's no need to signal when joining"], a: 1,
        e: "Signal once you're on the slip road, then build your speed to match the expressway traffic so you can merge smoothly.",
        ref: "FTT p.101" },
    ],

    cards: [
      { f: "Why do expressways demand more concentration?", b: "Traffic flows faster, so you must react earlier and quicker.", ref: "FTT p.101" },
      { f: "Can a learner driver use an expressway?", b: "No. Vehicles driven by learner drivers are prohibited.", ref: "FTT p.101" },
      { f: "Name some vehicles banned from expressways", b: "Bicycles, e-bikes, tricycles, trishaws, invalid carriages, motorcycles with side-cars, 3-wheeled vans, low trailers and heavy plant such as cranes, forklifts and road rollers.", ref: "FTT p.101" },
      { f: "When do you signal to join an expressway?", b: "Once you're on the slip road. Then build up to the expressway's speed and merge.", ref: "FTT p.101" },
      { f: "Speed limit of most expressways", b: "80 km/h or 90 km/h.", ref: "FTT p.102" },
      { f: "Speed limit on the KPE", b: "70 km/h or 80 km/h.", ref: "FTT p.102" },
      { f: "What is the right outermost lane for?", b: "Overtaking and emergency vehicles. Return to an inner lane as soon as it's safe.", ref: "FTT p.102" },
      { f: "Why is road hogging dangerous?", b: "It holds up traffic and pushes faster drivers into overtaking on the left.", ref: "FTT p.102" },
      { f: "Is driving on the expressway shoulder allowed?", b: "No, it's an offence. Stop there only after a breakdown or accident.", ref: "FTT p.102" },
      { f: "Picking up a passenger on the expressway?", b: "Not allowed: don't let down or pick up passengers on an expressway.", ref: "FTT p.102" },
      { f: "Where do you slow down when leaving an expressway?", b: "On the deceleration lane, to a speed suitable for the road you're joining.", ref: "FTT p.102" },
      { f: "You've missed your exit. What now?", b: "Don't reverse. Carry on to the next exit.", ref: "FTT p.102" },
    ],

    questions: [
      { q: "Which of these is prohibited from using an expressway?",
        o: ["A taxi", "A car driven by a learner driver", "A motorcycle without a side-car", "A light goods vehicle"], a: 1,
        e: "Vehicles driven by learner drivers are on the list of vehicles banned from expressways, to keep traffic flowing smoothly.", ref: "FTT p.101", see: "xw-banned" },
      { q: "What should you do on the slip road before joining the expressway?",
        o: ["Slow right down and wait for a large gap", "Stop at the end of the slip road", "Build up your speed to match the expressway traffic", "Switch on your hazard lights"], a: 2,
        e: "Matching the speed of the traffic already on the expressway lets you merge smoothly into it.", ref: "FTT p.101", see: "xw-join" },
      { q: "What are the speed limits of most expressways in Singapore?",
        o: ["60 km/h and 70 km/h", "70 km/h and 80 km/h", "90 km/h and 100 km/h", "80 km/h and 90 km/h"], a: 3,
        e: "Most expressways are signed at 80 km/h or 90 km/h; the KPE is lower, at 70 or 80 km/h.", ref: "FTT p.102", see: "xw-speed" },
      { q: "The right outermost lane of an expressway is meant for…",
        o: ["Overtaking and emergency vehicles", "Heavy vehicles", "Vehicles about to leave the expressway", "Slow-moving vehicles"], a: 0,
        e: "Use it only to overtake, then return to an inner lane when safe; it also needs to stay clear for emergency vehicles.", ref: "FTT p.102", see: "xw-right-lane" },
      { q: "A slower vehicle stays in a centre lane of the expressway. What is a likely result?",
        o: ["Traffic flows more smoothly", "Faster vehicles may overtake dangerously on the left", "Other drivers will slow to a stop", "Nothing; centre lanes are for slower vehicles"], a: 1,
        e: "Road hogging holds up traffic and tempts faster drivers to pass on the left. Slower vehicles should keep left.", ref: "FTT p.102", see: "xw-hogging" },
      { q: "When may you stop on the road shoulder of an expressway?",
        o: ["To answer a phone call", "To let a passenger out", "To check a map", "If your vehicle breaks down or is in an accident"], a: 3,
        e: "Stopping, parking or driving on the shoulder is otherwise not allowed; a breakdown or accident is the exception.", ref: "FTT p.102", see: "xw-shoulder" },
      { q: "You realise you have just driven past your expressway exit. What should you do?",
        o: ["Reverse carefully along the shoulder", "Stop and wait for a gap to reverse", "Continue to the next exit", "Make a U-turn at the next gap"], a: 2,
        e: "Never reverse on an expressway. Carry on to the next exit instead.", ref: "FTT p.102", see: "xw-missed" },
      { q: "Where should you reduce your speed when leaving an expressway?",
        o: ["On the deceleration lane", "In the right outermost lane", "Well before signalling", "Only after joining the next road"], a: 0,
        e: "Plan early, signal left and move into the left lane, then slow down once you're on the deceleration lane.", ref: "FTT p.102", see: "xw-exit" },
    ],
  });
})();
