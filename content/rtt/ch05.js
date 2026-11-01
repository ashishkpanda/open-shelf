(() => {
  const S = SGDT.S, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const txt = (x, y, str, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || "middle"}" font-size="${o.size || 15}" font-weight="${o.weight || 800}"
    fill="${o.fill || "#0f172a"}" ${FONT}${A(o.a)}>${str}</text>`;

  // Handbook speed-range chart (RTT p.34): [gear, from, to]; 5th has no upper limit
  const RANGES = [["1st", 0, 20], ["2nd", 15, 35], ["3rd", 25, 45], ["4th", 35, 50], ["5th", 50, null]];
  const speedChart = () => {
    const x0 = 120, k = 6.4, xMax = x0 + 72 * k;
    let g = `<rect width="640" height="360" fill="#fff"/>` + txt(320, 34, "Suitable speed range for each gear (km/h)", { size: 17 });
    [0, 10, 20, 30, 40, 50, 60, 70].forEach(v => {
      g += `<line x1="${x0 + v * k}" y1="58" x2="${x0 + v * k}" y2="320" stroke="#e2e8f0" stroke-width="2"/>` + txt(x0 + v * k, 342, v, { size: 13, fill: "#475569" });
    });
    RANGES.forEach(([gear, a, b], i) => {
      const y = 290 - i * 52, t = 0.8 + i * 1.6, xa = x0 + a * k, xb = b === null ? xMax : x0 + b * k;
      g += txt(70, y + 6, gear, { size: 17 }) +
        `<line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" stroke="#0ea5e9" stroke-width="30"${A(`draw@${t.toFixed(1)}+0.8`)}/>` +
        (b === null ? `<polygon points="${xMax},${y - 20} ${xMax + 22},${y} ${xMax},${y + 20}" fill="#0ea5e9"${A(`fade@${(t + 0.8).toFixed(1)}+0.3`)}/>` : "") +
        txt((xa + xb) / 2, y + 6, b === null ? `${a}+` : `${a}–${b}`, { size: 14, fill: "#fff", a: `fade@${(t + 0.7).toFixed(1)}+0.4` });
    });
    return S.svg(g, "#fff");
  };

  // Tachometer whose needle sweeps (via an arc motion path) up to about 3,500 rpm
  const tacho = () => {
    const cx = 160, cy = 190, r = 120, R = 92;
    const pt = (deg, rad) => [(cx + rad * Math.sin(deg * Math.PI / 180)).toFixed(1), (cy - rad * Math.cos(deg * Math.PI / 180)).toFixed(1)];
    const ang = rpm => -130 + rpm / 15000 * 260;
    let g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#64748b" stroke-width="6"/>`;
    for (let i = 0; i <= 15; i++) {
      const [x1, y1] = pt(ang(i * 1000), r * 0.86), [x2, y2] = pt(ang(i * 1000), r * 0.97), [tx, ty] = pt(ang(i * 1000), r * 0.72);
      g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e2e8f0" stroke-width="2"/>`;
      if (i % 2 === 1 || i === 0) g += `<text x="${tx}" y="${(+ty + 5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#e2e8f0" ${FONT}>${i}</text>`;
    }
    const [a1, b1] = pt(ang(3000), r * 0.92), [a2, b2] = pt(ang(4000), r * 0.92);
    g += `<path d="M${a1} ${b1} A ${r * 0.92} ${r * 0.92} 0 0 1 ${a2} ${b2}" stroke="#22c55e" stroke-width="10" fill="none"${A("fade@4+0.6")}/>`;
    const [r1, s1] = pt(ang(12000), r * 0.92), [r2, s2] = pt(ang(15000), r * 0.92);
    g += `<path d="M${r1} ${s1} A ${r * 0.92} ${r * 0.92} 0 0 1 ${r2} ${s2}" stroke="#dc2626" stroke-width="10" fill="none"/>`;
    const [p0x, p0y] = pt(ang(0), R), [p1x, p1y] = pt(ang(3500), R);
    g += S.route("needle", `M ${p0x} ${p0y} A ${R} ${R} 0 0 1 ${p1x} ${p1y}`) +
      S.mover("needle", `<line x1="0" y1="0" x2="0" y2="${R}" stroke="#f97316" stroke-width="5" stroke-linecap="round"/>`, "move@1+3.5") +
      `<circle cx="${cx}" cy="${cy}" r="10" fill="#facc15"/>` + txt(cx, cy + 55, "x1000 rpm", { size: 13, fill: "#cbd5e1" });
    return g;
  };

  // Compact side-view motorcycle (facing right, wheels on y=0) for the slope diagrams
  const miniBike = c => `<g>
    <circle cx="-30" cy="-13" r="13" fill="#111"/><circle cx="30" cy="-13" r="13" fill="#111"/>
    <path d="M-30 -13 L-4 -20 M30 -13 L21 -45" stroke="#475569" stroke-width="4"/>
    <rect x="-12" y="-30" width="22" height="16" rx="3" fill="#475569"/>
    <path d="M-40 -32 L-4 -35 Q8 -46 24 -40 L24 -33 L-40 -28 Z" fill="${c}" stroke="#0f172a"/></g>`;
  const slope = (x, w, h, gear, note, t) => {
    const deg = -Math.atan2(h, w) * 180 / Math.PI;
    return `<g${A(`fade@${t}+0.6`)}>
      <polygon points="${x},300 ${x + w},300 ${x + w},${300 - h}" fill="#86efac" stroke="#15803d" stroke-width="2"/>
      <g transform="translate(${x + w * 0.45} ${300 - h * 0.45}) rotate(${deg.toFixed(1)}) scale(-1 1)">${miniBike("#dc2626")}</g>
      ${txt(x + w / 2, 330, gear, { size: 17 })}${txt(x + w / 2, 350, note, { size: 12, weight: 600, fill: "#475569" })}</g>`;
  };

  // Top-down road with a left-hand bend (eastbound keeps to the upper half, then heads north on the left half)
  const bendRoad = () => `
    <path d="M -20 250 L 330 250 C 450 250 500 190 500 100 L 500 -20" stroke="#475569" stroke-width="110" fill="none"/>
    <path d="M -20 250 L 330 250 C 450 250 500 190 500 100 L 500 -20" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16" fill="none"/>`;

  // Top-down straight road with a side road joining from the north (for the emergency stop)
  const junction = () => S.roadH(170, 120, {}) + S.roadV(470, 90, { y0: 0, y1: 110, centre: false });

  SGDT.addChapter("rtt", {
    n: 5,
    title: "Gears & braking technique",
    pages: "34–38",
    summary: "Which gear suits which speed, when and how to change up or down, engine braking, the correct way to stop, braking on wet roads and emergency braking.",
    targetMin: 6,
    scenes: [
      {
        id: "intro", title: "Gears and brakes",
        text: "Choosing the right gear and braking well are two of the most important riding skills. Let's see which gear fits which speed, how to shift, and how to stop safely.",
        visual: () => S.title("Chapter 5", "Gears & braking technique", "Right gear, smooth shifts, controlled stops."),
      },
      {
        id: "speed-range", title: "Speed range of each gear",
        text: "Each gear suits a speed range. First, 0 to 20 kilometres per hour. Second, 15 to 35. Third, 25 to 45. Fourth, 35 to 50. Fifth, 50 and above. The ranges overlap, so you have room to choose when to shift.",
        say: "Each gear suits a speed range. First, zero to twenty kilometres per hour. Second, fifteen to thirty-five. Third, twenty-five to forty-five. Fourth, thirty-five to fifty. Fifth, fifty and above. The ranges overlap, so you have room to choose when to shift.",
        visual: speedChart,
      },
      {
        id: "first-second", title: "1st and 2nd gear",
        text: "First gear is for moving off. It gives the lowest speed but the most power. Second builds speed, gives quick acceleration when merging with traffic on major roads, and provides engine braking for tight corners, turns at junctions and steep descents.",
        visual: () => S.compare("Low gears", [
          { h: "1st: 0–20 km/h", tone: "info", items: ["Moving off from a stop", "Lowest speed, most powerful gear"] },
          { h: "2nd: 15–35 km/h", tone: "good", items: ["Building speed", "Quick acceleration when merging onto major roads", "Engine braking: tight corners, junction turns, steep downhill"] },
        ]),
      },
      {
        id: "third-fourth", title: "3rd and 4th gear",
        text: "Third gear takes you faster still. It's for moderate bends, engine braking on a moderate slope, and accelerating to overtake. Fourth is for a long straight road, at a speed that lets you join the flow of traffic.",
        visual: () => S.compare("Middle gears", [
          { h: "3rd: 25–45 km/h", tone: "info", items: ["Moderate corners and bends", "Engine braking down a moderate slope", "Accelerating to overtake"] },
          { h: "4th: 35–50 km/h", tone: "good", items: ["Long straight roads", "Getting into the flow of traffic"] },
        ]),
      },
      {
        id: "fifth", title: "5th gear",
        text: "Fifth is for the highest speeds, such as on expressways, from 50 kilometres per hour up. Some bigger motorcycles also have a sixth. Whatever the gear, if your speed doesn't match it, the engine knocks, which is bad for it.",
        visual: () => S.fact("50+ km/h", "5th gear", "Highest speeds, e.g. expressways. Wrong speed for the gear makes the engine knock and can harm it."),
      },
      {
        id: "traffic-permits", title: "Shift when conditions allow",
        text: "Sometimes traffic won't let you reach the speed for the next gear. That's fine: stay in your gear, control the throttle and match your speed to the traffic. Only change up when conditions allow.",
        visual: () => S.points("Traffic comes first", [
          { t: "Can't reach the next gear's speed? Don't force it", icon: "🚗" },
          { t: "Control the throttle and match the traffic", icon: "🔄" },
          { t: "Change gear only when conditions permit", icon: "✅" },
        ], { gap: 2.2 }),
      },
      {
        id: "change-up", title: "When to change up",
        text: "Stay in a low gear above its speed range and the engine runs harshly: time to change up. Accelerate rapidly when the situation lets you pick up speed, and gradually when it doesn't.",
        visual: () => S.compare("Engine running harshly? Change up", [
          { h: "Rapid acceleration", tone: "good", items: ["When the situation allows you to pick up speed"] },
          { h: "Gradual acceleration", tone: "info", items: ["When the situation doesn't allow it"] },
        ]),
      },
      {
        id: "change-down", title: "When to change down",
        text: "When your speed falls below a gear's range, the bike vibrates: change down to the next lower gear. You must change down in three common situations: before stopping, before a corner, and on hills.",
        visual: () => S.points("Vibrating? Change down", [
          { t: "Before coming to a stop", icon: "🛑" },
          { t: "Before entering a corner", icon: "↩️" },
          { t: "Going uphill or downhill", icon: "⛰️" },
        ], { gap: 2.2 }),
      },
      {
        id: "before-stop", title: "Before stopping",
        text: "Before stopping, brake gradually and change down to slow the bike. Lower gears give stronger engine braking, which helps you stop effectively.",
        visual: () => S.fact("Brake + change down", "Before you stop", "Gradual braking with lower gears makes the most of engine braking."),
      },
      {
        id: "before-corner", title: "Before a corner",
        text: "Approaching a bend, release the throttle to slow down. Shift down to a suitable gear, such as third or second, and combine engine braking with the front and rear brakes. Shift down too early and the bike can jerk, so use the brakes first.",
        visual: () => S.grass(bendRoad() +
          S.route("bend", "M -20 222 L 330 222 C 430 222 472 175 472 100 L 472 -30") +
          S.mover("bend", S.bike(), "move@0.5+11") +
          S.label(120, 170, "1. Release throttle", { a: "fade@1+0.5", size: 14 }) +
          S.label(250, 310, "2. Brakes first, then shift down", { a: "fade@3.5+0.5", size: 14 }) +
          S.label(340, 120, "3rd or 2nd + engine braking", { a: "fade@6+0.5", size: 14 }) +
          S.label(150, 50, "Too early a downshift = jerk", { a: "fade@9+0.5", size: 14, bg: "#b91c1c" })),
      },
      {
        id: "hills", title: "Uphill and downhill",
        text: "Going uphill you lose speed, so change down or the engine may stall; open the throttle a little just before the slope. Going downhill, a lower gear makes engine braking work well. If you stall moving off on a slope, step on the foot brake immediately.",
        visual: () => S.compare("Hills", [
          { h: "Uphill", tone: "info", items: ["Speed drops: change to a lower gear", "Otherwise the engine may stall", "Accelerate a little just before the slope"] },
          { h: "Downhill", tone: "good", items: ["Lower gear for good engine braking"] },
          { h: "Stalled on a slope?", tone: "bad", items: ["Step on the foot brake immediately"] },
        ]),
      },
      {
        id: "rpm", title: "Shifting by the revs",
        text: "As you accelerate, the revs climb. The usual practice is to change up at around 3,000 to 4,000 rpm. With experience you'll judge it by the engine's sound instead of watching the dial.",
        say: "As you accelerate, the revs climb. The usual practice is to change up at around three to four thousand r p m. With experience you'll judge it by the engine's sound instead of watching the dial.",
        visual: () => S.split(tacho(), "When to change up", ["Around 3,000–4,000 rpm", "Later: judge by the engine sound"], { bg: "#1e293b", start: 4 }),
      },
      {
        id: "up-steps", title: "Changing up, step by step",
        text: "To change up: pull in the clutch fully, close the throttle, and lift the gear pedal once. Open the throttle gradually to pick up speed, and release the clutch gradually and fully.",
        visual: () => S.points("Changing to a higher gear", [
          { t: "1. Pull in the clutch fully", icon: "✋" },
          { t: "2. Close the throttle", icon: "🔄" },
          { t: "3. Lift the gear pedal once", icon: "⬆️" },
          { t: "4. Open the throttle gradually, pick up speed", icon: "📈" },
          { t: "5. Release the clutch gradually and fully", icon: "🤚" },
        ], { gap: 2 }),
      },
      {
        id: "down-steps", title: "Changing down, step by step",
        text: "To change down: clutch in fully, close the throttle, and press the gear pedal down once. Keep the throttle closed so engine braking helps you slow, using the front and rear brakes too. Then release the clutch gradually and fully.",
        visual: () => S.points("Changing to a lower gear", [
          { t: "1. Pull in the clutch fully", icon: "✋" },
          { t: "2. Close the throttle", icon: "🔄" },
          { t: "3. Press the gear pedal down once", icon: "⬇️" },
          { t: "4. Throttle stays closed: engine braking, plus both brakes", icon: "🛑" },
          { t: "5. Release the clutch gradually and fully", icon: "🤚" },
        ], { gap: 2.2 }),
      },
      {
        id: "engine-braking", title: "What is engine braking?",
        text: "Good braking is one of the most important skills. Start with engine braking: when you're moving with the throttle closed, a gear engaged and the clutch not pulled in, the engine revs fall and that slows the wheels.",
        visual: () => S.points("Engine braking happens when…", [
          { t: "The bike is moving", icon: "🏍️" },
          { t: "The throttle is closed", icon: "🔄" },
          { t: "A gear is engaged", icon: "⚙️" },
          { t: "The clutch lever is NOT pulled in", icon: "✋" },
        ], { gap: 1.8 }),
      },
      {
        id: "engine-brake-uses", title: "When engine braking matters",
        text: "Engine braking is especially valuable in three situations: slowing on wet or slippery roads, riding down a long, steep slope, and shedding speed when you're riding fast.",
        visual: () => S.points("Engine braking really helps…", [
          { t: "On wet or slippery roads", icon: "🌧️" },
          { t: "Down a long, steep slope", icon: "⛰️" },
          { t: "Slowing down from high speed", icon: "💨" },
        ], { gap: 2 }),
      },
      {
        id: "freewheel", title: "Clutch in too early",
        text: "Pull in the clutch and engine braking stops working. Do it too early and the bike freewheels: the wheels keep their speed, your stopping distance gets longer, and at high speed that's dangerous.",
        visual: () => S.compare("The clutch decides", [
          { h: "Clutch engaged", tone: "good", items: ["Engine revs fall", "Wheels slow down with them", "Engine braking works"] },
          { h: "Clutch pulled in", tone: "bad", items: ["Engine is disconnected", "Wheels keep their speed: freewheeling", "Longer, riskier stopping distance"] },
        ]),
      },
      {
        id: "slope-gears", title: "The right gear for the slope",
        text: "The lower the gear, the stronger the engine braking, which helps control your speed downhill. Use third on a gradual slope, second on a steep one, and first together with the foot brake on a short, steep slope.",
        visual: () => S.svg(
          txt(320, 40, "Going downhill: lower gear = stronger engine braking", { size: 17 }) +
          slope(30, 170, 50, "3rd gear", "gradual slope", 1.5) +
          slope(230, 170, 110, "2nd gear", "steep slope", 4.5) +
          slope(450, 110, 150, "1st + foot brake", "short and steep", 8), "#f1f5f9"),
      },
      {
        id: "brake-fade", title: "Why use engine braking downhill",
        text: "Downhill, engine braking makes your brakes more effective, makes a skid less likely, and helps prevent brake fade. Brake fade is mainly caused by overheated brakes on a long, steep descent.",
        visual: () => S.compare("Engine braking downhill", [
          { h: "Benefits", tone: "good", items: ["More effective with the front and rear brakes", "The bike is unlikely to skid"] },
          { h: "Brake fade", tone: "bad", items: ["Main cause: brakes overheating", "Engine braking helps you avoid it on long, steep slopes"] },
        ]),
      },
      {
        id: "correct-braking", title: "Stopping correctly",
        text: "To stop, judge your speed and the space ahead. Use engine braking and both brakes early, building pressure gradually if you're fast. Don't brake and pull the clutch together right after closing the throttle. Clutch in fully before the engine knocks, change down to first, then put your left foot down, front wheel before the line.",
        visual: () => S.points("A controlled stop", [
          { t: "Engine braking, then both brakes early", icon: "🛑" },
          { t: "Fast? Increase pressure gradually", icon: "📈" },
          { t: "Don't brake and pull the clutch together the moment you close the throttle", icon: "⚠️" },
          { t: "Clutch in fully before the engine knocks; change down to 1st", icon: "✋" },
          { t: "Stopped: release pressure, left foot down, front wheel before the line", icon: "🦶" },
        ], { gap: 3 }),
      },
      {
        id: "wet-road", title: "Braking on wet roads",
        text: "On a wet road a motorcycle needs about twice the stopping distance it needs on a dry one, because there's less friction. Avoid sudden, hard braking: a skidding wheel can bring you down. Ride slower in the wet.",
        visual: () => S.fact("× 2", "Stopping distance on a wet road", "About double the dry distance. Less friction, so no sudden hard braking.", { bg: "bg-sky-50", color: "text-sky-600" }),
      },
      {
        id: "skid", title: "If the wheels skid",
        text: "If a wheel does skid, release the brakes quickly, then brake on and off repeatedly, intermittent braking, until you stop. Better still, ride at a lower speed in slippery conditions so it doesn't happen.",
        visual: () => S.points("Skidding?", [
          { t: "Release the brakes quickly", icon: "🤚" },
          { t: "Brake intermittently until you stop", icon: "🔁" },
          { t: "Prevention: ride slower in bad conditions", icon: "🐢" },
        ], { gap: 2 }),
      },
      {
        id: "emergency", title: "Emergency braking",
        text: "Picture it: a car pulls out of a side road ahead. Emergency braking means stopping in the shortest time possible. Close the throttle for engine braking, then brake hard with both brakes, but without locking the wheels. As you're about to stop, pull the clutch in fully.",
        visual: () => S.grass(junction() +
          S.route("em-car", "M 470 -30 L 470 130") +
          S.mover("em-car", S.car("#2563eb"), "move@1+2.5") +
          S.route("em-bike", "M -20 140 L 360 140") +
          S.mover("em-bike", S.bike(), "move@0.5+7") +
          S.label(180, 60, "Close throttle", { a: "fade@3+0.5", size: 14 }) +
          S.label(180, 250, "Brake hard: no locked wheels", { a: "fade@5+0.5", size: 14 }) +
          S.label(330, 300, "About to stop: clutch in fully", { a: "fade@8+0.5", size: 14 })),
      },
      {
        id: "emergency-technique", title: "Body position and locked wheels",
        text: "In an emergency stop keep your body straight, eyes ahead, arms straight, knees gripping the tank and both hands firm. Don't stamp on both brakes instantly: locked wheels skid. If they lock and you slide, release and re-apply the brakes repeatedly.",
        visual: () => S.compare("Emergency stop", [
          { h: "Your body", tone: "info", items: ["Body straight, look ahead", "Elbows straight, firm grip", "Knees grip the tank tightly"] },
          { h: "Wheels lock and slide?", tone: "bad", items: ["Release the brakes", "Re-apply, repeatedly, until stopped"] },
        ]),
      },
      {
        id: "recap", title: "Recap",
        text: "Recap: first 0 to 20, second 15 to 35, third 25 to 45, fourth 35 to 50, fifth above 50. Change up around 3,000 to 4,000 rpm. Lower gear, stronger engine braking. Clutch in early means freewheeling. Wet roads double the stopping distance.",
        say: "Recap: first zero to twenty, second fifteen to thirty-five, third twenty-five to forty-five, fourth thirty-five to fifty, fifth above fifty. Change up around three to four thousand r p m. Lower gear, stronger engine braking. Clutch in early means freewheeling. Wet roads double the stopping distance.",
        visual: () => S.points("Recap", [
          { t: "1st 0–20 · 2nd 15–35 · 3rd 25–45 · 4th 35–50 · 5th 50+", icon: "⚙️" },
          { t: "Change up around 3,000–4,000 rpm", icon: "⏱️" },
          { t: "Lower gear = stronger engine braking", icon: "⛰️" },
          { t: "Clutch in too early = freewheeling, longer stop", icon: "⚠️" },
          { t: "Wet road: about twice the stopping distance", icon: "🌧️" },
        ], { gap: 2.4 }),
      },
    ],
    checkpoints: [
      { after: "recap",
        q: "You are riding down a steep slope. Which gear does the handbook suggest for engine braking?",
        o: ["5th gear", "2nd gear", "4th gear", "Neutral"], a: 1,
        e: "The lower the gear, the stronger the engine braking: 3rd for a gradual slope, 2nd for a steep one, and 1st with the foot brake for a short, steep slope.",
        ref: "RTT p.37" },
    ],
    cards: [
      { f: "1st gear speed range", b: "0–20 km/h. Used to move off; lowest speed, most powerful gear.", ref: "RTT p.34" },
      { f: "2nd gear speed range", b: "15–35 km/h.", ref: "RTT p.34" },
      { f: "3rd gear speed range", b: "25–45 km/h.", ref: "RTT p.34" },
      { f: "4th gear speed range", b: "35–50 km/h.", ref: "RTT p.34" },
      { f: "5th gear speed range", b: "50 km/h or more (e.g. expressways).", ref: "RTT p.34" },
      { f: "Speed too low for the gear", b: "The bike vibrates: change down to the next lower gear.", ref: "RTT p.35" },
      { f: "Engine stalls moving off on a slope", b: "Immediately step on the foot brake pedal.", ref: "RTT p.35" },
      { f: "Usual rpm to change up", b: "Around 3,000–4,000 rpm.", ref: "RTT p.35" },
      { f: "First step of any gear change", b: "Pull in the clutch fully, then close the throttle.", ref: "RTT p.36" },
      { f: "Engine braking", b: "Moving, throttle closed, gear engaged, clutch NOT pulled in: falling engine revs slow the wheels.", ref: "RTT p.37" },
      { f: "Freewheeling", b: "Clutch pulled in too early: no engine braking, longer stopping distance.", ref: "RTT p.37" },
      { f: "Main cause of brake fade", b: "Overheated brakes (use engine braking on long steep slopes).", ref: "RTT p.38" },
      { f: "Wet-road stopping distance", b: "About twice that on a dry road.", ref: "RTT p.38" },
      { f: "Emergency braking: wheels lock and slide", b: "Release and re-apply the brakes repeatedly.", ref: "RTT p.38" },
    ],
    questions: [
      { q: "What is the suitable speed range for 1st gear?",
        o: ["15–35 km/h", "0–20 km/h", "25–45 km/h", "0–40 km/h"], a: 1,
        e: "1st gear covers 0–20 km/h. It's used to move off and is the most powerful gear.",
        ref: "RTT p.34", see: "speed-range" },
      { q: "You need quick acceleration to merge with cars travelling along a major road. Which gear does the handbook suggest?",
        o: ["5th gear", "4th gear", "Neutral", "2nd gear"], a: 3,
        e: "2nd gear can be used for quick acceleration when merging with traffic on major roads.",
        ref: "RTT p.34", see: "first-second" },
      { q: "Which speed range suits 4th gear?",
        o: ["35–50 km/h", "15–35 km/h", "0–20 km/h", "Above 70 km/h"], a: 0,
        e: "4th gear suits 35–50 km/h, for example on a long straight road where you join the flow of traffic.",
        ref: "RTT p.34", see: "third-fourth" },
      { q: "What happens if the motorcycle isn't moving at a speed that suits the gear selected?",
        o: ["The fuel gauge reads wrongly", "The headlamp dims", "The engine knocks, which can harm it", "The brakes overheat"], a: 2,
        e: "When speed and gear ratio don't match, the engine knocks, which has an adverse effect on it.",
        ref: "RTT p.34", see: "fifth" },
      { q: "Approaching a corner, why should you avoid shifting down too early?",
        o: ["The engine braking can leave you at the wrong speed and make the bike jerk", "It switches off the engine", "It locks the front wheel", "It is illegal to change gear before a bend"], a: 0,
        e: "Shifting down too early brings strong engine braking at the wrong moment, so use the front and rear brakes first, then shift down.",
        ref: "RTT p.35", see: "before-corner" },
      { q: "Your engine stalls while you are moving off on a slope. What should you do immediately?",
        o: ["Pull in the clutch and roll back", "Restart the engine in 3rd gear", "Lift the gear pedal to neutral", "Step on the foot brake pedal"], a: 3,
        e: "Step on the foot brake straight away so the motorcycle doesn't roll back.",
        ref: "RTT p.35", see: "hills" },
      { q: "At roughly what engine speed is it standard practice to change to a higher gear?",
        o: ["1,000–1,500 rpm", "3,000–4,000 rpm", "6,000–7,000 rpm", "Only when the needle reaches the red zone"], a: 1,
        e: "The usual practice is to change up at around 3,000–4,000 rpm. With experience you'll judge it by the engine's sound.",
        ref: "RTT p.35", see: "rpm" },
      { q: "When changing to a higher gear, what is the first step?",
        o: ["Lift the gear pedal", "Open the throttle fully", "Pull in the clutch fully", "Apply the rear brake"], a: 2,
        e: "Start by pulling in the clutch fully, then close the throttle, then lift the gear pedal once.",
        ref: "RTT p.36", see: "up-steps" },
      { q: "Which set of conditions produces engine braking?",
        o: ["Throttle open, clutch pulled in", "Bike moving, throttle closed, gear engaged, clutch not pulled in", "Bike in neutral with the engine idling", "Clutch pulled in and the front brake applied"], a: 1,
        e: "Engine braking happens when the bike is moving with the throttle closed, a gear engaged and the clutch NOT pulled in.",
        ref: "RTT p.37", see: "engine-braking" },
      { q: "Compared with a dry road, the stopping distance of a motorcycle on a wet road is about…",
        o: ["The same", "Half as long", "Ten times as long", "Twice as long"], a: 3,
        e: "Less friction on a wet surface roughly doubles the stopping distance.",
        ref: "RTT p.38", see: "wet-road" },
      { q: "What is the main cause of 'brake fade'?",
        o: ["Low tyre pressure", "Using engine braking too much", "The brakes overheating", "A loose drive chain"], a: 2,
        e: "Brake fade is mainly caused by overheated brakes. Using engine braking on a long, steep slope helps prevent it.",
        ref: "RTT p.38", see: "brake-fade" },
      { q: "During emergency braking your wheels lock and the motorcycle slides forward. What should you do?",
        o: ["Release and re-apply the brakes repeatedly", "Keep both brakes fully on", "Open the throttle to regain grip", "Pull in the clutch and steer sharply"], a: 0,
        e: "If the wheels lock and the bike slides, release and re-apply the brakes repeatedly to bring it to a stop.",
        ref: "RTT p.38", see: "emergency-technique" },
    ],
  });
})();
