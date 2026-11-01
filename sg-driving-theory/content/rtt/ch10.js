(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, size, fill, spec, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="${anchor}" ${FONT}${A(spec)}>${SGDT.esc(str)}</text>`;
  // top-down bike with a flashing indicator (vehicles point right: left side = -y)
  const ind = (side, x = 19, y = 10) => `<g data-a="blink@0+999"><circle cx="${x}" cy="${side === "left" ? -y : y}" r="3.5" fill="#f59e0b"/><circle cx="${-x}" cy="${side === "left" ? -y : y}" r="3.5" fill="#f59e0b"/></g>`;
  // one-way, two-lane eastbound road: left lane centred y = 150, right lane y = 210
  const oneWay = () => `<rect x="0" y="120" width="640" height="120" fill="#475569"/>
    <line x1="0" y1="122" x2="640" y2="122" stroke="#f8fafc" stroke-width="3"/>
    <line x1="0" y1="238" x2="640" y2="238" stroke="#f8fafc" stroke-width="3"/>
    <line x1="0" y1="180" x2="640" y2="180" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>`;
  // gap marker between two y values at x
  const gapMark = (x, y1, y2, txt, spec) => `<g${A(spec)}>
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#facc15" stroke-width="3"/>
    <line x1="${x - 7}" y1="${y1}" x2="${x + 7}" y2="${y1}" stroke="#facc15" stroke-width="3"/>
    <line x1="${x - 7}" y1="${y2}" x2="${x + 7}" y2="${y2}" stroke="#facc15" stroke-width="3"/>
    <text x="${x + 12}" y="${(y1 + y2) / 2 + 5}" font-size="15" font-weight="800" fill="#facc15" ${FONT}>${txt}</text></g>`;
  // exhaust puffs behind a vehicle (to its left in local coords)
  const puffs = spec => `<g${A(spec)}><circle cx="-32" cy="4" r="5" fill="#cbd5e1"/><circle cx="-42" cy="1" r="7" fill="#e2e8f0"/><circle cx="-55" cy="-2" r="9" fill="#f1f5f9" opacity=".8"/></g>`;
  // zebra crossing on a horizontal road (stripes across x0..x0+w, road y 120..240) with zig-zags before it
  const zebra = (x0, w = 44) => {
    let g = "";
    for (let y = 124; y < 236; y += 16) g += `<rect x="${x0}" y="${y}" width="${w}" height="9" fill="#f8fafc"/>`;
    const zz = (y) => { let d = `M ${x0 - 200} ${y}`; for (let i = 1; i <= 20; i++) d += ` L ${x0 - 200 + i * 9.5} ${y + (i % 2 ? -6 : 6)}`; return `<path d="${d}" stroke="#f8fafc" stroke-width="2.5" fill="none"/>`; };
    return g + zz(128) + zz(180) + zz(232);
  };

  SGDT.addChapter("rtt", {
    n: 10,
    title: "Defensive riding & other road users",
    pages: "68–77",
    summary: "What defensive riding means, the six conditions to ride defensively in, sharing the road with other vehicles, keeping safe gaps, and protecting pedestrians, cyclists and PAB users.",
    targetMin: 8,
    scenes: [
      { id: "rtt10-title", title: "Defensive riding",
        text: "Riding well means expecting other people's mistakes before they happen, and leaving yourself room to deal with them.",
        visual: () => S.title("Chapter 10 · Defensive riding", "Defensive riding & other road users", "Stay in control, read the road ahead, and look after pedestrians, cyclists and PAB users.") },

      { id: "definition", title: "What is defensive riding?",
        text: "Defensive riding is a set of strategies that keep you in control, so others' wrong moves never catch you out. It's about noticing, anticipating and planning ahead.",
        visual: () => S.points("Defensive riding means…", [
          { icon: "👀", t: "Noticing what's happening around you" },
          { icon: "🔮", t: "Anticipating what others might do" },
          { icon: "🗺️", t: "Planning ahead, so you're never caught unaware" },
        ], { gap: 2.6 }) },

      { id: "six-conditions", title: "Six conditions",
        text: "Ride defensively under six conditions: your own, your motorcycle's, the traffic, the road, the weather, and bright or low light.",
        visual: () => S.points("Ride defensively under 6 conditions", [
          { icon: "🧍", t: "Rider" }, { icon: "🏍️", t: "Motorcycle" }, { icon: "🚗", t: "Traffic" },
          { icon: "🛣️", t: "Road" }, { icon: "🌧️", t: "Weather" }, { icon: "☀️", t: "Bright and low light" },
        ], { gap: 1.3 }) },

      { id: "rider-condition", title: "Are you fit to ride?",
        text: "Only ride when you're mentally and physically fit. Not if you're tired, angry, worried, emotionally unsettled, on alcohol or drugs, or have eyesight or hearing problems.",
        visual: () => S.compare("Not fit to ride if you are…", [
          { h: "😴 Body", tone: "bad", items: ["Tired or sleepy", "Under alcohol or drugs", "Having eyesight problems", "Having hearing problems"] },
          { h: "😠 Mind", tone: "bad", items: ["Angry", "Worried", "Emotionally unstable"] },
        ], { start: 1, gap: 4 }) },

      { id: "bike-condition", title: "Your motorcycle's condition",
        text: "Inspect your motorcycle before every ride, and check every part thoroughly once a week. Fix anything faulty. Never ride a defective bike.",
        visual: () => S.compare("Motorcycle condition", [
          { h: "Every ride", tone: "info", items: ["Pre-ride inspection"] },
          { h: "Every week", tone: "good", items: ["Thorough check of all parts", "Repair or replace faulty parts"] },
          { h: "Never", tone: "bad", items: ["Ride a defective motorcycle"] },
        ], { start: 1, gap: 3 }) },

      { id: "traffic-condition", title: "Traffic conditions",
        text: "Plan your route and check the traffic before you go; avoid jams or leave earlier. On the road, look far ahead, act promptly on signals and signs, anticipate others, and tolerate their mistakes.",
        visual: () => S.points("Traffic conditions", [
          { icon: "🗺️", t: "Plan the route; know the traffic before you go" },
          { icon: "⏰", t: "Avoid jams; start earlier if needed" },
          { icon: "🔭", t: "Look far ahead and scan for hazards" },
          { icon: "🚦", t: "Act promptly on signals and signs" },
          { icon: "🤝", t: "Anticipate others; tolerate their mistakes" },
        ], { gap: 2.4 }) },

      { id: "road-condition", title: "Reading the road surface",
        text: "Watch for surfaces that cause skids: oil, water, mud, loose sand, fallen leaves and sharp curves. A bike relies on you for balance, and only a tiny patch of tyre touches the road, so anything slippery there means a skid.",
        visual: () => S.split(
          `<rect x="60" y="0" width="200" height="360" fill="#475569"/>
           <ellipse cx="120" cy="80" rx="40" ry="18" fill="#0f172a" opacity=".7"${A("fade@1+0.4")}/>${T(120, 50, "Oil", 15, "#fff", "fade@1+0.4")}
           <ellipse cx="210" cy="170" rx="35" ry="14" fill="#60a5fa"${A("fade@1.8+0.4")}/>${T(210, 145, "Water", 15, "#fff", "fade@1.8+0.4")}
           <ellipse cx="110" cy="250" rx="35" ry="16" fill="#92400e"${A("fade@2.6+0.4")}/>${T(110, 225, "Mud", 15, "#fff", "fade@2.6+0.4")}
           <g${A("fade@3.4+0.4")}><circle cx="200" cy="300" r="4" fill="#fde68a"/><circle cx="214" cy="308" r="3" fill="#fde68a"/><circle cx="190" cy="314" r="3" fill="#fde68a"/><circle cx="222" cy="292" r="4" fill="#fde68a"/></g>${T(205, 340, "Sand", 15, "#fff", "fade@3.4+0.4")}
           <path d="M180 60 q 8 -8 16 0 q -8 8 -16 0" fill="#65a30d"${A("fade@4.2+0.4")}/><path d="M215 90 q 8 -8 16 0 q -8 8 -16 0" fill="#ca8a04"${A("fade@4.2+0.4")}/>`,
          "Slippery surfaces", ["A motorcycle needs you to keep it balanced", "Tiny tyre contact patch", "Something slippery under it = a skid"], { start: 5, gap: 2.4 }) },

      { id: "uneven-rain", title: "Uneven roads and the first rain",
        text: "Use a lower gear on uneven roads, and slow down on gravel or sand with no sudden moves. Early in a downpour, rain mixes with grime into a slippery film, so avoid riding in the first 15 minutes. Light rain can be just as slippery.",
        visual: () => S.fact("15 min", "Avoid riding in the first 15 minutes of a downpour", "Rain + dirt and grime = an extremely slippery road. Light rain can do the same.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "adverse-weather", title: "Riding in heavy rain",
        text: "Heavy rain cuts visibility and your judgement of speed and distance. Braking distance doubles, so slow down. Steel plates, manhole covers and painted markings get slippery. If you can't see clearly, stop somewhere safe and wait.",
        visual: () => S.points("Heavy rain", [
          { icon: "🌫️", t: "Poor visibility; speed and distance are harder to judge" },
          { icon: "↔️", t: "Braking distance doubles: slow down" },
          { icon: "⚠️", t: "Slippery: steel plates, manhole covers, painted markings" },
          { icon: "🅿️", t: "Can't see clearly? Stop somewhere safe and wait" },
        ], { gap: 2.8 }) },

      { id: "light-conditions", title: "Bright and low light",
        text: "In strong sun, slow down enough to spot nearby objects and wear tinted goggles or sunglasses. At night, stay within your headlight's stopping range and wear bright clothing. By day, keep your headlight on: bikes are small and easy to miss.",
        visual: () => S.compare("Light conditions", [
          { h: "☀️ Glare", tone: "info", items: ["Slow down to see nearby objects in time", "Tinted goggles or sunglasses"] },
          { h: "🌙 Night", tone: "info", items: ["Stop within your headlight's range", "Wear bright or light-coloured clothing"] },
          { h: "🏍️ Daytime", tone: "good", items: ["Headlight on so others notice you"] },
        ], { start: 1, gap: 4 }) },

      // ---------- other road users ----------
      { id: "highway-code", title: "The Highway Code",
        text: "The Highway Code is a code of conduct that complements traffic laws and stresses our duties to each other. Give other road users plenty of time and space.",
        visual: () => S.fact("Highway Code", "A code of conduct that complements traffic laws", "Know it, follow it, and give others time and space.", { bg: "bg-emerald-50", color: "text-emerald-600" }) },

      { id: "mirrors", title: "Behind and beside you",
        text: "Check your mirrors regularly. Before changing lanes, look over your shoulder to cover the blind spot. Never swing out or stop suddenly, and signal clearly.",
        visual: () => S.grass(oneWay() +
          `<polygon points="60,150 -40,195 -40,240 20,240" fill="#f59e0b" opacity=".35"${A("fade@2+0.5 out@6+0.5")}/>` +
          S.route("mr-car", "M -80 210 L 700 210") +
          S.mover("mr-car", S.car("#2563eb"), "move@1+9") +
          S.at(110, 150, S.bike() + ind("right", 14, 6), "") +
          S.label(140, 80, "Mirror + shoulder check", { a: "fade@2+0.5" }) +
          S.label(140, 300, "Blind spot!", { a: "fade@2.5+0.5 out@6+0.5", bg: "#b91c1c" }) +
          S.label(420, 300, "Lane clear? Then move, with a clear signal", { a: "fade@8+0.5", bg: "#15803d", size: 14 })) },

      { id: "vehicle-front", title: "The vehicle in front",
        text: "Ride in the centre of the left side of your lane, so you see most of what the driver ahead sees. Watch for brake lights and indicators: they give you time to react.",
        visual: () => S.grass(oneWay() +
          `<line x1="0" y1="165" x2="640" y2="165" stroke="#22c55e" stroke-width="16" opacity=".35"${A("fade@1+0.5")}/>` +
          S.at(130, 165, S.bike()) +
          S.at(330, 150, S.car("#64748b", { brake: true }), "") +
          `<g${A("blink@4+6")}><rect x="306" y="139" width="4" height="7" fill="#ef4444"/><rect x="306" y="154" width="4" height="7" fill="#ef4444"/></g>` +
          S.label(140, 80, "Centre of the left side of the lane", { a: "fade@1.5+0.5", size: 14 }) +
          S.label(380, 290, "Brake lights = react early", { a: "fade@4+0.5", bg: "#b91c1c" })) },

      { id: "look-ahead", title: "How far ahead to look",
        text: "A handy rule: look ahead, in metres, at least three times your speed in km/h. At 30 km/h, that's at least 90 metres.",
        visual: () => S.grass(S.roadH(180, 120) +
          S.at(70, 150, S.bike()) +
          `<line x1="90" y1="100" x2="600" y2="100" stroke="#0f172a" stroke-width="3"${A("draw@3+2")}/>` +
          `<polygon points="600,92 616,100 600,108" fill="#0f172a"${A("fade@5+0.3")}/>` +
          S.label(70, 60, "30 km/h", { a: "pop@1+0.4" }) +
          S.label(360, 60, "Look ≥ 90 m ahead", { a: "fade@5+0.5", bg: "#15803d" }) +
          S.label(320, 300, "Look-ahead (m) ≥ 3 × speed (km/h)", { a: "fade@7+0.5", size: 18 })) },

      { id: "lane-merge", title: "A vehicle wants your lane",
        text: "If a vehicle in the next lane signals to move into yours, don't speed up to beat it. Slow down and leave a gap so it can come in safely.",
        visual: () => S.grass(oneWay() +
          S.route("lm-car", "M 140 150 L 300 150 C 360 150 360 210 420 210 L 700 210") +
          S.mover("lm-car", S.car("#ea580c") + ind("right"), "move@1+8") +
          S.route("lm-bike", "M -20 210 L 230 210") +
          S.mover("lm-bike", S.bike(), "move@0.5+8.5") +
          S.label(330, 80, "Signal seen: ease off", { a: "fade@2+0.5", bg: "#15803d" }) +
          S.label(330, 300, "Leave a gap", { a: "fade@6+0.5" })) },

      { id: "stationary", title: "Passing stationary vehicles",
        text: "When several vehicles are stopped in the left lane, don't weave between them. Use the next lane on the right, then return left once past. On a two-way road, let oncoming traffic go first.",
        visual: () => S.grass(oneWay() +
          [210, 290, 370].map(x => S.at(x, 150, S.car("#94a3b8"))).join("") +
          S.route("st-bike", "M -20 150 L 110 150 C 160 150 160 210 210 210 L 410 210 C 460 210 460 150 510 150 L 700 150", "#16a34a") +
          S.mover("st-bike", S.bike(), "move@1+9") +
          S.label(290, 80, "Don't weave between them", { a: "fade@1.5+0.5", bg: "#b91c1c" }) +
          S.label(320, 300, "Pass in the right lane, then back left", { a: "fade@5+0.5", bg: "#15803d" })) },

      { id: "parked", title: "Parked vehicles",
        text: "Riding past parked vehicles, watch for doors opening, and for cyclists or pedestrians stepping out in front of them. Slow down, be ready to stop, and keep about one metre away.",
        visual: () => S.grass(S.roadH(180, 120) +
          S.at(300, 136, S.car("#64748b")) +
          `<rect x="296" y="147" width="18" height="4" fill="#64748b" stroke="#0f172a"${A("pop@4+0.4")}/>` +
          S.at(345, 136, S.walker(), "fade@5+0.5") +
          S.route("pk-bike", "M -20 168 L 700 168") +
          S.mover("pk-bike", S.bike(), "move@0.5+10") +
          gapMark(240, 147, 168, "≈ 1 m", "fade@2+0.5") +
          S.label(320, 300, "Slow down and be ready to stop", { a: "fade@4.5+0.5" })) },

      { id: "pulling-out", title: "Vehicles pulling out",
        text: "Expect vehicles to pull out. A driver inside and smoke from the exhaust mean it may move off. Be ready to slow or stop.",
        visual: () => S.grass(S.roadH(180, 120) +
          S.at(380, 136, S.car("#2563eb") + `<circle cx="6" cy="-3" r="4" fill="#fde68a"${A("pop@1+0.4")}/>` + puffs("fade@2+0.5 pulse@2.5+6")) +
          S.route("po-bike", "M -20 150 L 250 150") +
          S.mover("po-bike", S.bike(), "move@0.5+6") +
          S.label(380, 80, "Driver inside + exhaust smoke", { a: "fade@2.5+0.5", bg: "#b91c1c" }) +
          S.label(220, 300, "Ready to slow or stop", { a: "fade@5+0.5", bg: "#15803d" })) },

      { id: "roadworks", title: "Road works and obstacles",
        text: "At road works, watch for workers and equipment. If the obstruction is on your side, give way to oncoming traffic. Slow enough to stop one vehicle length short of it.",
        visual: () => S.grass(S.roadH(180, 120) +
          `<rect x="400" y="124" width="90" height="48" fill="#fb923c" stroke="#9a3412" stroke-width="2"/>` +
          [410, 440, 470].map(x => `<polygon points="${x},170 ${x + 7},156 ${x + 14},170" fill="#f97316" stroke="#fff"/>`).join("") +
          S.at(445, 140, S.walker("#facc15")) +
          S.route("rw-car", "M 700 210 L -60 210") + S.mover("rw-car", S.car("#2563eb"), "move@1+6") +
          S.route("rw-bike", "M -20 150 L 340 150") + S.mover("rw-bike", S.bike(), "move@0+5") +
          gapMark(360, 132, 168, "", "fade@5+0.3") +
          S.label(370, 80, "Stop one vehicle length short", { a: "fade@5+0.5", size: 15 }) +
          S.label(320, 300, "Obstruction on your side: oncoming traffic goes first", { a: "fade@3+0.5", size: 14 })) },

      { id: "gaps", title: "Safe side gaps",
        text: "Remember three side gaps. Fixed obstacles: at least half a metre. Parked vehicles: about one metre. Moving vehicles: at least one and a half metres.",
        visual: () => S.signGrid("Side clearance", [
          { svg: sign.square("#334155", sign.txt("0.5 m", { size: 28, y: 10, fill: "#fff" })), label: "Fixed obstacles", sub: "at least" },
          { svg: sign.square("#334155", sign.txt("1 m", { size: 34, y: 12, fill: "#fff" })), label: "Parked vehicles", sub: "about" },
          { svg: sign.square("#334155", sign.txt("1.5 m", { size: 28, y: 10, fill: "#fff" })), label: "Moving vehicles", sub: "at least" },
        ], { cols: 3, gap: 1.8 }) },

      // ---------- pedestrians ----------
      { id: "pedestrians", title: "Pedestrians and children",
        text: "Pedestrians, especially the very young and very old, are the most vulnerable road users. Children under fifteen are impulsive and unaware of danger, so take care near schools, playgrounds, homes and roadside vendors.",
        visual: () => S.points("Protect pedestrians", [
          { icon: "🧒", t: "Children under 15: impulsive, playful, curious" },
          { icon: "🏫", t: "Schools, playgrounds, residential areas" },
          { icon: "🍦", t: "Ice-cream sellers and roadside vendors" },
          { icon: "🏃", t: "Expect a child to dash across" },
        ], { gap: 2.5 }) },

      { id: "elderly", title: "Older and disabled people",
        text: "From around fifty, eyesight fades, hearing weakens and reflexes slow. Give older and disabled people plenty of room. If someone with a white stick is crossing, slow down, stop and give way.",
        visual: () => S.fact("50+", "Vision fades, hearing weakens, reflexes slow", "Give older and disabled people plenty of room. White stick crossing? Slow down, stop, give way.", { bg: "bg-violet-50", color: "text-violet-600" }) },

      { id: "jaywalkers", title: "Jaywalkers and joggers",
        text: "Jaywalkers cross wherever they like, ignoring traffic. Joggers may dash across without warning. Keep watching for both, and give way when you need to.",
        visual: () => S.grass(S.roadH(180, 120) +
          S.route("jw-p", "M 420 270 L 420 90") + S.mover("jw-p", S.walker(), "move@1.5+5") +
          S.route("jw-b", "M -20 150 L 330 150") + S.mover("jw-b", S.bike(), "move@0.5+4.5") +
          S.label(420, 320, "Jogger dashes across!", { a: "fade@1.5+0.5", bg: "#b91c1c" }) +
          S.label(200, 80, "Watch and give way", { a: "fade@4+0.5", bg: "#15803d" })) },

      { id: "zebra", title: "Zebra crossings",
        text: "Pedestrians have right of way on a zebra crossing, and zig-zag lines warn you of one ahead. Slow down and look out. Within the zig-zags, don't park, overtake or speed up. A vehicle slowing at the crossing may mean someone is crossing.",
        visual: () => S.grass(S.roadH(180, 120) + zebra(440) +
          S.route("zb-b", "M -20 150 L 400 150") + S.mover("zb-b", S.bike(), "move@0.5+7") +
          S.route("zb-p", "M 462 275 L 462 85") + S.mover("zb-p", S.walker(), "move@4+6") +
          S.label(340, 80, "Zig-zags: no parking, overtaking or speeding up", { a: "fade@1.5+0.5", size: 14 }) +
          S.label(460, 320, "Pedestrians go first", { a: "fade@5+0.5", bg: "#15803d" })) },

      { id: "pcam", title: "Pedestrian Crossing Ahead Markings",
        text: "Where a zebra crossing is hard to see, Pedestrian Crossing Ahead Markings, or PCAMs, are painted on the road to warn you.",
        visual: () => S.fact("PCAMs", "Pedestrian Crossing Ahead Markings", "Painted on the road to warn of a zebra crossing that's out of sight.", { bg: "bg-amber-50", color: "text-amber-600" }) },

      { id: "junction-crossings", title: "Crossings at junctions",
        text: "At a junction with lights, turning left, stop before the crossing. Turning right, wait without blocking oncoming traffic. Go only once the pedestrian is about 5 metres clear of your path, and wait if they're still crossing on a red man.",
        visual: () => S.compare("Pedestrian crossings at junctions", [
          { h: "⬅️ Turning left", tone: "info", items: ["Stop before the crossing", "Let pedestrians cross"] },
          { h: "➡️ Turning right", tone: "info", items: ["Wait without blocking oncoming vehicles"] },
          { h: "Both", tone: "good", items: ["Pedestrian about 5 m clear before you go", "Still crossing on a red man? Wait"] },
        ], { start: 1, gap: 3.5 }) },

      { id: "crossing-donts", title: "Near any crossing",
        text: "Don't park, overtake, speed up or stop near a pedestrian crossing, as you may hide people from other drivers. Don't stop past the crossing line.",
        visual: () => S.compare("At or near a crossing", [
          { h: "Don't", tone: "bad", items: ["Park", "Overtake", "Accelerate", "Stop at or near it", "Stop beyond the crossing line"] },
          { h: "Do", tone: "good", items: ["Stay alert", "Slow down as you approach"] },
        ], { start: 1, gap: 4 }) },

      { id: "refuge-turning", title: "Refuges and side roads",
        text: "If people wait in the centre of the road, ride slowly and give them room. Look for pedestrians when turning into a side road, and from the left when turning left onto a main road.",
        visual: () => S.points("Watch for walkers", [
          { icon: "🏝️", t: "Waiting in the centre: slow down, wide clearance" },
          { icon: "↪️", t: "Turning into a side road: look for pedestrians" },
          { icon: "⬅️", t: "Turning left onto a main road: pedestrians from the left" },
        ], { gap: 3 }) },

      { id: "roadside-walkers", title: "No pavement",
        text: "Where there's no pavement, keep at least one metre from people facing you, and one and a half metres from people with their backs to you. Ride slowly through puddles to avoid splashing.",
        visual: () => S.grass(S.roadH(180, 120) +
          S.at(260, 128, S.walker(), "") + S.at(470, 128, S.walker("#0ea5e9"), "") +
          S.route("rs-b", "M -20 160 L 700 160") + S.mover("rs-b", S.bike(), "move@1+10") +
          gapMark(230, 128, 155, "≥ 1 m", "fade@2+0.5") +
          gapMark(440, 128, 168, "≥ 1.5 m", "fade@4+0.5") +
          S.label(260, 80, "Facing you", { a: "fade@2+0.5", size: 14 }) +
          S.label(470, 80, "Back to traffic", { a: "fade@4+0.5", size: 14 }) +
          S.label(320, 300, "Puddles: ride slowly, no splashing", { a: "fade@8+0.5" })) },

      // ---------- cyclists ----------
      { id: "cyclists", title: "Cyclists and PABs",
        text: "Give cyclists and PAB users plenty of room. One glancing back may change lanes, so slow down and be ready to stop. They may also swerve into your path, ride against traffic, or wobble uphill with a heavy load.",
        visual: () => S.points("Cyclists and PAB users", [
          { icon: "👀", t: "Glancing back? May change lane: slow, be ready to stop" },
          { icon: "⚡", t: "May ride suddenly into your path" },
          { icon: "↩️", t: "May ride against the flow of traffic" },
          { icon: "🎒", t: "Pillion or heavy load: may wobble uphill" },
        ], { gap: 2.7 }) },

      { id: "passing-cyclists", title: "Turning near and passing cyclists",
        text: "Before turning, check for cyclists between you and the kerb, and don't turn sharply. When overtaking, leave at least one and a half metres where practicable, and don't cut in.",
        visual: () => S.grass(S.roadH(180, 120) +
          S.route("pc-cy", "M 160 132 L 420 132") + S.mover("pc-cy", S.bike("#16a34a"), "move@0+11") +
          S.route("pc-b", "M -20 172 L 640 172 L 700 160") + S.mover("pc-b", S.bike(), "move@1+9") +
          gapMark(300, 136, 168, "≥ 1.5 m", "fade@4+0.5 out@8+0.5") +
          S.label(320, 300, "Wide pass; no sharp cut-in", { a: "fade@5+0.5", bg: "#15803d" })) },

      // ---------- scenarios ----------
      { id: "cushion", title: "A safety cushion",
        text: "Keep a safety cushion of space around you. If someone is tailgating, ease off and widen the gap in front. That makes them slow down too.",
        visual: () => S.grass(oneWay() +
          `<ellipse cx="320" cy="150" rx="200" ry="42" fill="#22c55e" opacity=".3"${A("pop@1+0.6")}/>` +
          S.at(320, 150, S.bike()) +
          S.route("cu-front", "M 470 150 L 560 150") + S.mover("cu-front", S.car("#dc2626"), "move@3+3") +
          S.route("cu-back", "M 245 150 L 140 150") + S.mover("cu-back", `<g transform="rotate(180)">${S.car("#facc15")}</g>`, "move@4+3") +
          S.label(320, 80, "Space all round you", { a: "fade@1.5+0.5", bg: "#15803d" }) +
          S.label(320, 300, "Tailgater? Ease off and widen the front gap", { a: "fade@3+0.5", size: 15 })) },

      { id: "hidden-junction", title: "When your view is blocked",
        text: "Here a lorry hides you from an oncoming car that's turning. Even on green, slow at junctions. Edge forward until you can see, make sure the driver has seen you, and if they turn anyway, stop.",
        visual: () => S.grass(
          S.roadV(320, 160) + S.roadH(140, 100) +
          S.at(298, 230, S.lorry(), "", -90) +
          S.route("hj-b", "M 262 380 L 262 250") + S.mover("hj-b", S.bike(), "move@0.5+5") +
          S.route("hj-c", "M 362 -30 L 362 100 Q 362 165 300 165 L -60 165") + S.mover("hj-c", S.car("#2563eb"), "move@6+5") +
          `<line x1="362" y1="95" x2="262" y2="300" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"${A("draw@3+1")}/>` +
          S.cross(312, 200, "pop@4+0.4") +
          S.label(500, 250, "View blocked by the lorry", { a: "fade@3.5+0.5", bg: "#b91c1c", size: 14 }) +
          S.label(150, 320, "Slow, edge forward, let it turn", { a: "fade@6+0.5", bg: "#15803d", size: 14 })) },

      { id: "expect-stops", title: "Expect sudden stops",
        text: "Be ready to stop if the car ahead stops for cyclists or pedestrians at a junction. And if someone is hailing a taxi, expect a taxi to cut into your path.",
        visual: () => S.points("Expect the unexpected", [
          { icon: "🚗", t: "Car ahead may stop for cyclists or pedestrians at a junction" },
          { icon: "🙋", t: "Someone hailing a taxi? A taxi may cut into your path" },
        ], { gap: 3.5 }) },

      { id: "rtt10-recap", title: "Recap",
        text: "To recap: ride defensively under all six conditions, and look ahead three times your speed. Keep half a metre from fixed obstacles, a metre from parked vehicles, and one and a half from moving ones and cyclists. Protect pedestrians above all.",
        visual: () => S.points("Remember", [
          { icon: "🛡️", t: "Six conditions: rider, bike, traffic, road, weather, light" },
          { icon: "🔭", t: "Look-ahead (m) ≥ 3 × speed (km/h)" },
          { icon: "↔️", t: "0.5 m fixed · 1 m parked · 1.5 m moving" },
          { icon: "🚶", t: "Facing you ≥ 1 m · back to traffic ≥ 1.5 m" },
          { icon: "🚲", t: "Cyclists/PAB: at least 1.5 m when passing" },
        ], { gap: 2.5 }) },
    ],

    checkpoints: [
      { after: "gaps",
        q: "You're riding at 40 km/h. Using the handbook's rule, how far ahead should you be looking?",
        o: ["At least 40 metres", "At least 80 metres", "At least 120 metres", "At least 200 metres"], a: 2,
        e: "Look ahead, in metres, at least three times your speed in km/h: 3 × 40 = 120 metres.",
        ref: "RTT p.70" },
      { after: "rtt10-recap",
        q: "You see a person at the roadside waving to hail a taxi. What should you be ready for?",
        o: ["The person stepping onto the road to stop you", "A taxi cutting into your path", "The traffic lights changing", "Buses pulling out behind you"], a: 1,
        e: "Someone hailing a taxi is a clue that a taxi may suddenly cut across to pick them up.",
        ref: "RTT p.77" },
    ],

    cards: [
      { f: "What is defensive riding?", b: "Strategies to stay in control and not be caught out by others' improper actions: noticing, anticipating, planning ahead.", ref: "RTT p.68" },
      { f: "The six conditions for defensive riding", b: "Rider, motorcycle, traffic, road, weather, and bright/low light.", ref: "RTT p.68" },
      { f: "Motorcycle checks", b: "A pre-ride inspection every time, plus a thorough check of all parts every week.", ref: "RTT p.68" },
      { f: "Surfaces likely to make you skid", b: "Oil patches, water, mud, loose sand, fallen leaves, sharp curves.", ref: "RTT p.68" },
      { f: "Heavy downpour: when not to ride?", b: "Avoid riding in the first 15 minutes, when rain and grime make the road very slippery.", ref: "RTT p.69" },
      { f: "Where in the lane should you ride behind a vehicle?", b: "In the centre of the left side of the lane.", ref: "RTT p.70" },
      { f: "How far ahead should you look?", b: "At least 3 × your speed: e.g. 30 km/h → 90 m.", ref: "RTT p.70" },
      { f: "Side gaps: fixed obstacles / parked vehicles / moving vehicles", b: "At least 0.5 m / about 1 m / at least 1.5 m.", ref: "RTT p.71" },
      { f: "Signs a parked vehicle may move off", b: "A driver sitting in it, and smoke from the exhaust.", ref: "RTT p.71" },
      { f: "At what age do vision, hearing and reflexes start to decline?", b: "Around 50.", ref: "RTT p.72" },
      { f: "What are PCAMs?", b: "Pedestrian Crossing Ahead Markings: warn of a zebra crossing that's hidden from view.", ref: "RTT p.73" },
      { f: "Pedestrians on a road with no pavement", b: "Facing traffic: at least 1 m. Back to traffic: at least 1.5 m.", ref: "RTT p.75" },
      { f: "Passing a cyclist or PAB user", b: "At least 1.5 m where practicable; don't cut in sharply after.", ref: "RTT p.76" },
    ],

    questions: [
      { q: "Which of these is one of the six conditions under which you must ride defensively?",
        o: ["Passenger condition", "Motorcycle condition", "Fuel condition", "Licence condition"], a: 1,
        e: "The six are rider, motorcycle, traffic, road, weather, and bright and low light conditions.", ref: "RTT p.68", see: "six-conditions" },
      { q: "According to the handbook, which of these means you are not fit to ride?",
        o: ["Riding with a pillion", "Riding in daylight", "Wearing gloves", "Having a hearing problem"], a: 3,
        e: "Hearing and eyesight problems, tiredness, anger, worry, emotional instability, and alcohol or drugs all make you unfit to ride.", ref: "RTT p.68", see: "rider-condition" },
      { q: "How often should you give your motorcycle a thorough check of all its parts?",
        o: ["Every week, as well as a quick check before each ride", "Once a year at inspection", "Only when something breaks", "Every six months"], a: 0,
        e: "Do a pre-ride inspection every time and a thorough check of all parts weekly.", ref: "RTT p.68", see: "bike-condition" },
      { q: "You are riding at 60 km/h. What is the minimum distance you should be looking ahead?",
        o: ["60 metres", "120 metres", "180 metres", "240 metres"], a: 2,
        e: "Look ahead (in metres) at least three times your speed (in km/h): 3 × 60 = 180 metres.", ref: "RTT p.70", see: "look-ahead" },
      { q: "When a heavy downpour starts, how long should you ideally avoid riding?",
        o: ["The first 5 minutes", "The first 30 minutes", "The first 15 minutes", "The first hour"], a: 2,
        e: "Rain mixed with dirt and grime makes the road extremely slippery at first, so avoid riding in the first 15 minutes.", ref: "RTT p.69", see: "uneven-rain" },
      { q: "A vehicle in the next lane signals to move into your lane. What should you do?",
        o: ["Slow down and leave a gap for it", "Speed up to pass it before it moves", "Sound your horn and hold your position", "Move onto the road shoulder"], a: 0,
        e: "Don't accelerate. Ease off and leave space so it can move into your lane safely.", ref: "RTT p.70", see: "lane-merge" },
      { q: "Several vehicles are stationary in the left lane. How should you pass them?",
        o: ["Weave between them to save time", "Ride along the kerb beside them", "Sound your horn until they move", "Use the next lane on the right, then return left after passing them all"], a: 3,
        e: "Don't weave in and out. Pass them in the next lane and move back to the left lane once past.", ref: "RTT p.70", see: "stationary" },
      { q: "About how much space should you leave when riding past parked vehicles?",
        o: ["0.3 metre", "1 metre", "3 metres", "5 metres"], a: 1,
        e: "Keep about 1 metre from parked vehicles and watch for opening doors and people stepping out.", ref: "RTT p.71", see: "parked" },
      { q: "What is the minimum gap to keep when passing a fixed obstacle?",
        o: ["0.5 metre", "0.2 metre", "2 metres", "3 metres"], a: 0,
        e: "Keep at least 0.5 metres from fixed obstacles.", ref: "RTT p.71", see: "gaps" },
      { q: "What is the minimum gap to keep when passing a moving vehicle?",
        o: ["0.5 metre", "1 metre", "1.5 metres", "3 metres"], a: 2,
        e: "Leave at least 1.5 metres when passing moving vehicles.", ref: "RTT p.72", see: "gaps" },
      { q: "Which clues suggest a vehicle parked at the roadside may be about to move off?",
        o: ["Its hazard lights are off", "A driver is inside and smoke is coming from the exhaust", "Its wheels are pointing straight", "It is parked near a bus stop"], a: 1,
        e: "A driver in the seat and a smoking exhaust are signs it may pull out, so be ready to slow or stop.", ref: "RTT p.71", see: "pulling-out" },
      { q: "At road works, the obstruction is on your side of the road. What should you do?",
        o: ["Speed up to get past before oncoming traffic arrives", "Sound your horn and go through", "Ride on the pavement to get round", "Give way to oncoming vehicles before passing it"], a: 3,
        e: "When the obstruction is on your side, oncoming traffic goes first. Slow so you can stop a vehicle length short of it.", ref: "RTT p.71", see: "roadworks" },
      { q: "Children below what age are described as especially prone to road accidents?",
        o: ["8", "10", "12", "15"], a: 3,
        e: "Children below fifteen are impulsive, playful, curious and unaware of road dangers.", ref: "RTT p.72", see: "pedestrians" },
      { q: "From about what age does a person's vision start to fade and their reflexes slow?",
        o: ["40", "50", "60", "70"], a: 1,
        e: "From around 50, vision fades, hearing weakens and reflexes become slower.", ref: "RTT p.72", see: "elderly" },
      { q: "A person with a white walking stick is crossing the road ahead. What should you do?",
        o: ["Slow down, stop and give way to them", "Sound your horn to warn them", "Ride around them carefully", "Flash your headlight and continue"], a: 0,
        e: "A white stick shows the person may be visually impaired. Slow down, stop and let them cross.", ref: "RTT p.72", see: "elderly" },
      { q: "Within the zig-zag lines before a zebra crossing, which of these must you NOT do?",
        o: ["Slow down", "Look out for pedestrians", "Overtake another vehicle", "Keep to your lane"], a: 2,
        e: "Within the zig-zag area, you must not park, overtake or accelerate.", ref: "RTT p.73", see: "zebra" },
      { q: "What are Pedestrian Crossing Ahead Markings (PCAMs) for?",
        o: ["To mark where cyclists must dismount", "To warn of a zebra crossing that is hidden from view", "To show where pedestrians may cross without looking", "To mark a school zone speed limit"], a: 1,
        e: "PCAMs are painted where a zebra crossing is hard to see, to alert you it's coming.", ref: "RTT p.73", see: "pcam" },
      { q: "Turning at a junction, how far clear of your intended path should a crossing pedestrian be before you proceed?",
        o: ["About 5 metres", "About 1 metre", "About 2 metres", "About 20 metres"], a: 0,
        e: "Wait until the pedestrian is about 5 metres away from your path before you go.", ref: "RTT p.74", see: "junction-crossings" },
      { q: "On a road with no pavement, a pedestrian is walking with their back to the traffic. What gap should you leave?",
        o: ["At least 0.5 metre", "At least 1 metre", "At least 1.2 metres", "At least 1.5 metres"], a: 3,
        e: "People facing away can't see you coming, so leave at least 1.5 metres (at least 1 metre if they face traffic).", ref: "RTT p.75", see: "roadside-walkers" },
      { q: "A cyclist ahead keeps glancing over their shoulder. What does this suggest, and what should you do?",
        o: ["They are lost; overtake quickly", "They want you to pass; sound your horn", "They may change lanes; slow down and be ready to stop", "They are about to stop; move closer behind them"], a: 2,
        e: "Glancing back often means a lane change is coming. Slow down and be ready to stop.", ref: "RTT p.75", see: "cyclists" },
    ],
  });
})();
