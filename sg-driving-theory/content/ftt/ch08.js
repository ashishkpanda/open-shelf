(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc", KERB = "#cbd5e1";
  const ME = "#2563eb";
  const REACT = "#f59e0b", BRAKE = "#0284c7";

  // Approximate stopping distances from the handbook chart: [km/h, reaction m, braking m, total m]
  const STOP = [[20, 6, 3, 9], [30, 9, 6, 15], [40, 11, 11, 22], [50, 14, 18, 32], [60, 17, 27, 44],
    [70, 19, 39, 58], [80, 22, 54, 76], [90, 25, 68, 93], [100, 28, 84, 112]];

  // Horizontal stacked-bar chart of STOP, rows appearing one by one.
  function stopChart(start = 1, gap = 1.3) {
    const x0 = 110, k = 4.1, top = 62, rh = 31;
    let s = `<rect width="640" height="360" fill="#fff"/>
      <g font-family="ui-sans-serif,system-ui,sans-serif" font-weight="700" font-size="13">
        <rect x="110" y="16" width="14" height="14" fill="${REACT}"/><text x="130" y="28" fill="#0f172a">Reaction distance</text>
        <text x="268" y="28" fill="#0f172a">+</text>
        <rect x="285" y="16" width="14" height="14" fill="${BRAKE}"/><text x="305" y="28" fill="#0f172a">Braking distance</text>
        <text x="438" y="28" fill="#0f172a">= Stopping distance</text>
        <text x="60" y="52" text-anchor="middle" fill="#64748b">km/h</text>
      </g>`;
    for (const m of [20, 40, 60, 80, 100, 120])
      s += `<line x1="${x0 + m * k}" y1="44" x2="${x0 + m * k}" y2="${top + 9 * rh}" stroke="#e2e8f0" stroke-width="1.5"/>
        <text x="${x0 + m * k}" y="${top + 9 * rh + 14}" text-anchor="middle" font-size="11" fill="#64748b" font-family="ui-sans-serif,system-ui,sans-serif">${m} m</text>`;
    STOP.forEach(([v, r, b, t], i) => {
      const y = top + i * rh, at = (start + i * gap).toFixed(2);
      s += `<g${A(`fade@${at}+0.5`)} font-family="ui-sans-serif,system-ui,sans-serif" font-weight="700">
        <text x="60" y="${y + 17}" text-anchor="middle" font-size="15" fill="#0f172a">${v}</text>
        <rect x="${x0}" y="${y + 3}" width="${r * k}" height="20" fill="${REACT}"/>
        <rect x="${x0 + r * k}" y="${y + 3}" width="${b * k}" height="20" fill="${BRAKE}"/>
        ${r * k > 22 ? `<text x="${x0 + r * k / 2}" y="${y + 18}" text-anchor="middle" font-size="11" fill="#fff">${r}</text>` : ""}
        ${b * k > 22 ? `<text x="${x0 + r * k + b * k / 2}" y="${y + 18}" text-anchor="middle" font-size="11" fill="#fff">${b}</text>` : ""}
        <text x="${x0 + t * k + 8}" y="${y + 18}" font-size="14" fill="#0f172a">${t} m</text></g>`;
    });
    return s;
  }

  // Simple outline icons for the circuit layout (drawn in a -60..60 box)
  const icon = {
    crank: `<rect x="-58" y="-58" width="116" height="116" rx="12" fill="#f1f5f9"/>
      <path d="M-45 30 H-5 V-30 H45" stroke="${ROAD}" stroke-width="22" fill="none" stroke-linejoin="miter"/>
      <path d="M-45 30 H-5 V-30 H45" stroke="${LINE}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`,
    s: `<rect x="-58" y="-58" width="116" height="116" rx="12" fill="#f1f5f9"/>
      <path d="M-45 35 C-10 35 -40 -5 0 -5 C40 -5 10 -35 45 -35" stroke="${ROAD}" stroke-width="22" fill="none"/>
      <path d="M-45 35 C-10 35 -40 -5 0 -5 C40 -5 10 -35 45 -35" stroke="${LINE}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`,
    parallel: `<rect x="-58" y="-58" width="116" height="116" rx="12" fill="#f1f5f9"/>
      <rect x="-50" y="5" width="100" height="35" fill="${ROAD}"/><rect x="-25" y="-25" width="50" height="32" fill="${ROAD}"/>
      <path d="M-50 5 H-25 V-25 H25 V5 H50" stroke="#0f172a" stroke-width="3" fill="none"/>`,
    perp: `<rect x="-58" y="-58" width="116" height="116" rx="12" fill="#f1f5f9"/>
      <rect x="-50" y="15" width="100" height="30" fill="${ROAD}"/><rect x="-14" y="-40" width="28" height="57" fill="${ROAD}"/>
      <path d="M-50 15 H-14 V-40 H14 V15 H50" stroke="#0f172a" stroke-width="3" fill="none"/>`,
    dc: `<rect x="-58" y="-58" width="116" height="116" rx="12" fill="#f1f5f9"/>
      <rect x="-40" y="-50" width="34" height="100" fill="${ROAD}"/><rect x="-8" y="-12" width="44" height="26" fill="${ROAD}"/>
      <path d="M-40 -50 V50 M-6 -50 V-12 H36 V14 H-6 V50" stroke="#0f172a" stroke-width="3" fill="none"/>`,
  };

  // One narrow L-shaped course turning left, drawn inside a 300-wide panel offset by ox.
  const lCourse = ox => `<g transform="translate(${ox} 0)">
      <rect x="0" y="0" width="300" height="360" fill="#bbf7d0"/>
      <path d="M0 300 H190 V60 H130 V240 H0 Z" fill="${ROAD}"/>
      <path d="M0 300 H190 V60 M0 240 H130 V60" stroke="${KERB}" stroke-width="5" fill="none"/></g>`;

  SGDT.addChapter("ftt", {
    n: 8,
    title: "Emergency stop, narrow courses & the driving circuit",
    pages: "70–74, 116",
    summary: "How far a car travels before it stops, how to brake in an emergency, why the rear wheels cut corners in narrow courses, and what's laid out in a driving circuit.",
    targetMin: 4,

    scenes: [
      { id: "intro", title: "Chapter 8", dur: 7,
        text: "This chapter covers the emergency stop, how to steer through narrow courses like the S-course and crank course, and the layout of a driving circuit.",
        visual: () => S.title("Chapter 8", "Emergency stop, narrow courses & the circuit", "Stopping distance · emergency braking · rear wheels cut in · S-course & crank · circuit layout") },

      { id: "es-intro", title: "No car stops instantly", dur: 15,
        text: "In an emergency you need to react fast and stop in the shortest possible distance, without losing control. But remember, the car won't stop the moment you hit the brakes. It keeps travelling a surprisingly long way.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.at(560, 150, S.walker(), "pop@1.5+0.4") +
          S.route("es", "M-40 150 L480 150") +
          S.mover("es", S.car(ME, { brake: true }), "move@0.5+6") +
          `<line x1="150" y1="104" x2="300" y2="104" stroke="${REACT}" stroke-width="8"${A("fade@2+0.4")}/>
           <line x1="300" y1="104" x2="480" y2="104" stroke="${BRAKE}" stroke-width="8"${A("fade@4+0.4")}/>` +
          S.text(225, 92, "still reacting…", { size: 14, a: "fade@2+0.4" }) +
          S.text(390, 92, "braking…", { size: 14, a: "fade@4+0.4" }) +
          S.label(320, 290, "React fast, stop short, stay in control", { a: "fade@7+0.5", size: 15 })) },

      { id: "es-formula", title: "Reaction + braking = stopping", dur: 16,
        text: "From the moment you spot a hazard to the moment your foot hits the brake, the car covers the reaction distance. Then, while the brakes work, it covers the braking distance. Add them together and you get the stopping distance.",
        visual: () => S.svg(
          `<rect x="40" y="150" width="200" height="56" rx="8" fill="${REACT}"${A("pop@1+0.5")}/>
           <rect x="290" y="150" width="200" height="56" rx="8" fill="${BRAKE}"${A("pop@4.5+0.5")}/>` +
          S.text(140, 185, "Reaction distance", { size: 18, fill: "#fff", a: "pop@1+0.5" }) +
          S.text(390, 185, "Braking distance", { size: 18, fill: "#fff", a: "pop@4.5+0.5" }) +
          S.text(265, 188, "+", { size: 32, a: "fade@4+0.4" }) +
          S.text(520, 188, "=", { size: 32, a: "fade@8+0.4" }) +
          S.text(585, 184, "Stopping", { size: 18, weight: 800, a: "pop@8.4+0.5" }) +
          S.text(585, 206, "distance", { size: 18, weight: 800, a: "pop@8.4+0.5" }) +
          S.text(140, 240, "hazard seen → brake applied", { size: 14, fill: "#475569", a: "fade@2+0.5" }) +
          S.text(390, 240, "brake applied → car stopped", { size: 14, fill: "#475569", a: "fade@5.5+0.5" }), "#fff") },

      { id: "es-chart", title: "Stopping distances by speed", dur: 22,
        text: "Here are the handbook's approximate figures. At 20 kilometres an hour you need about 9 metres to stop. At 50, about 32 metres. At 60, 44 metres. At 80, 76 metres. And at 100 kilometres an hour, about 112 metres. Notice how the braking part grows much faster than the reaction part.",
        visual: () => S.svg(stopChart(1, 1.6), "#fff") },

      { id: "es-double", title: "Speed and braking distance", dur: 13,
        text: "Compare 50 and 100 kilometres an hour. The reaction distance only doubles, from 14 to 28 metres. But the braking distance grows from 18 to 84 metres. Speed costs you dearly when you need to stop.",
        visual: () => S.compare("Twice the speed…", [
          { h: "50 km/h", tone: "info", items: ["Reaction ≈ 14 m", "Braking ≈ 18 m", "Stopping ≈ 32 m"] },
          { h: "100 km/h", tone: "bad", items: ["Reaction ≈ 28 m", "Braking ≈ 84 m", "Stopping ≈ 112 m"] }], { gap: 3 }) },

      { id: "es-technique", title: "How to brake in an emergency", dur: 19,
        text: "When you brake hard in an emergency, keep both hands firmly on the wheel and hold a straight course: you need maximum control of the steering. Don't brake so hard that the wheels lock, because locked wheels can make the car skid. And press the brake pedal first, then the clutch just before the car stops.",
        visual: () => S.points("Emergency braking", [
          { t: "Both hands firmly on the wheel, steer straight", icon: "🙌" },
          { t: "Don't brake so hard the wheels lock: locked wheels can skid", icon: "⚠️" },
          { t: "Brake pedal first…", icon: "1️⃣" },
          { t: "…clutch only when the car is nearly stopped", icon: "2️⃣" }], { gap: 3.2 }) },

      // ---------------- Narrow courses ----------------
      { id: "nc-offtrack", title: "Rear wheels cut the corner", dur: 17,
        text: "When a car turns left, the rear left wheel follows a tighter line than the front left wheel, so it passes closer to the kerb. Turning right, the rear right wheel cuts in the same way. In a narrow course, watch the back of your car.",
        visual: () => S.grass(
          `<rect x="0" y="170" width="640" height="120" fill="${ROAD}"/><rect x="380" y="0" width="120" height="290" fill="${ROAD}"/>
           <path d="M0 170 H380 V0" stroke="${KERB}" stroke-width="5" fill="none"/>` +
          `<path d="M0 189 L320 189 Q391 189 391 120 L391 0" stroke="#1d4ed8" stroke-width="4" fill="none"${A("draw@1+3")}/>` +
          `<path d="M0 189 L300 189 Q385 192 386 110 L390 0" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 5" fill="none"${A("draw@4.5+3")}/>` +
          S.route("ot", "M-40 200 L330 200 Q402 200 402 130 L402 -40") +
          S.mover("ot", S.car(ME, { indicate: "left" }), "move@1+7") +
          `<circle cx="380" cy="170" r="14" fill="none" stroke="#facc15" stroke-width="3"${A("pulse@7+3")}/>` +
          S.label(180, 120, "Front left wheel", { a: "fade@1.5+0.5", bg: "#1d4ed8", size: 14 }) +
          S.label(180, 330, "Rear left wheel: closer to the kerb", { a: "fade@5+0.5", bg: "#b91c1c", size: 14 })) },

      { id: "nc-position", title: "Position before the bend", dur: 14,
        text: "Because the rear wheels cut in, set the car up before the bend so you don't clip or climb the kerb. For a left bend, keep more to the right. For a right bend, keep more to the left.",
        visual: () => S.compare("Set up before you turn", [
          { h: "Left bend", tone: "info", items: ["Position the car more to the RIGHT", "Gives the rear left wheel room"] },
          { h: "Right bend", tone: "info", items: ["Position the car more to the LEFT", "Gives the rear right wheel room"] }], { gap: 2.5 }) },

      { id: "nc-protrude", title: "It looks like you'll go off", dur: 13,
        text: "On a sharp bend, from the driver's seat the car's body always seems to stick out well beyond the course. Don't panic. If you know where your front wheels are and can picture the path, the car will stay on course.",
        visual: () => S.split(
          `<path d="M60 380 V200 Q60 120 140 120 H340" stroke="${ROAD}" stroke-width="80" fill="none"/>
           <path d="M20 380 V200 Q20 80 140 80 H340 M100 380 V200 Q100 160 140 160 H340" stroke="${KERB}" stroke-width="4" fill="none"/>` +
          S.at(78, 160, S.car(ME), "", -55) +
          `<rect x="40" y="120" width="60" height="40" fill="#dc2626" opacity=".25"${A("fade@1.5+0.5")}/>` +
          `<circle cx="90" cy="140" r="5" fill="#facc15"${A("pulse@4+3")}/><circle cx="97" cy="152" r="5" fill="#facc15"${A("pulse@4+3")}/>`,
          "Trust the front wheels", ["The body seems to overhang the course", "Know where your front wheels are", "Picture the path, and you'll stay on course"], { start: 1.5, gap: 3 }) },

      { id: "nc-timing", title: "Turning too early or too late", dur: 15,
        text: "Timing matters. Turn too early and the rear wheel gets caught on the inside corner. Turn too late and the front wheel runs into the outside edge. Either way, the turn won't go smoothly.",
        visual: () => S.svg(
          lCourse(10) + lCourse(330) +
          S.at(100, 262, S.car(ME), "", -45) +
          `<circle cx="140" cy="244" r="13" fill="none" stroke="#dc2626" stroke-width="4"${A("pulse@1.5+3")}/>` +
          S.at(500, 272, S.car(ME), "", -15) +
          `<circle cx="522" cy="290" r="13" fill="none" stroke="#dc2626" stroke-width="4"${A("pulse@5+3")}/>` +
          S.label(160, 30, "Too early: rear wheel hits", { a: "fade@1+0.5", bg: "#b91c1c", size: 14 }) +
          S.label(480, 30, "Too late: front wheel hits", { a: "fade@4.5+0.5", bg: "#b91c1c", size: 14 })) },

      { id: "nc-correct", title: "Fixing a bad turn", dur: 16,
        text: "Got it wrong? Reverse back to where you started and do the turn again. While reversing, look through the rear windscreen for a full view and keep the shape of the road in your mind. Every so often, glance forward to check you'll have room to move ahead.",
        visual: () => S.points("Correcting the turn", [
          { t: "Reverse to the original position and repeat the turn", icon: "↩️" },
          { t: "Look through the rear windscreen for a complete view", icon: "👀" },
          { t: "Keep the outline of the road in your mind", icon: "🧠" },
          { t: "Glance to the front now and then to check your space", icon: "↗️" }], { gap: 2.8 }) },

      { id: "nc-speed", title: "Slow and planned", dur: 15,
        text: "Keep your speed down in a narrow course. Change down to second or first gear, and use the connecting-and-disconnecting clutch technique. Before you set off, take a good look at the whole course and picture the path your car will take.",
        visual: () => S.compare("Through a narrow course", [
          { h: "Speed", tone: "good", items: ["Shift down to 2nd or 1st gear", "Connect and disconnect the clutch to stay slow"] },
          { h: "Plan", tone: "info", items: ["Look over the entire course first", "Visualise your car's path through it"] }], { gap: 3 }) },

      { id: "circuit", title: "Layout of a driving circuit", dur: 18,
        text: "A driving circuit brings all these skills together. Around its roads you'll find a crank-shaped course, an S-shaped course, a parallel parking lot, a perpendicular parking lot, and a directional change lot.",
        visual: () => S.signGrid("In a driving circuit", [
          { svg: icon.crank, label: "Crank-shaped course" },
          { svg: icon.s, label: "S-shaped course" },
          { svg: icon.parallel, label: "Parallel parking lot" },
          { svg: icon.perp, label: "Perpendicular parking lot" },
          { svg: icon.dc, label: "Directional change lot" }], { cols: 5, gap: 2.2 }) },

      { id: "recap", title: "Recap",
        text: "To sum up. Stopping distance is reaction plus braking distance, about 112 metres at 100 kilometres an hour. Brake firmly but don't lock the wheels, then clutch near the stop. In narrow courses, the rear wheels cut in, so position early, go slowly, and if needed reverse and try again.",
        say: "To sum up. Stopping distance is reaction plus braking distance, about 112 metres at a hundred kilometres an hour. Brake firmly but don't lock the wheels, then clutch near the stop. In narrow courses, the rear wheels cut in, so position early, go slowly, and if needed reverse and try again.",
        visual: () => S.points("Remember", [
          { t: "Stopping = reaction + braking distance", icon: "📏" },
          { t: "Both hands on the wheel; don't lock the wheels; brake, then clutch", icon: "🛑" },
          { t: "Rear wheels cut closer to the kerb than the front", icon: "↪️" },
          { t: "Left bend: keep right. Right bend: keep left", icon: "↔️" },
          { t: "1st/2nd gear, plan the path, reverse and retry if needed", icon: "🐢" }], { gap: 2.6 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "According to the handbook's chart, roughly how far does a car travel before stopping from 100 km/h?",
        o: ["About 84 m", "About 58 m", "About 112 m", "About 150 m"], a: 2,
        e: "About 28 m of reaction distance plus 84 m of braking distance gives roughly 112 m.",
        ref: "FTT p.70" },
    ],

    cards: [
      { f: "Stopping distance =", b: "Reaction distance + braking distance.", ref: "FTT p.70" },
      { f: "Reaction distance", b: "The distance travelled from spotting a hazard to applying the brake.", ref: "FTT p.70" },
      { f: "Approx. stopping distance at 50 km/h", b: "About 32 m (14 m reaction + 18 m braking).", ref: "FTT p.70" },
      { f: "Approx. stopping distance at 60 km/h", b: "About 44 m (17 m + 27 m).", ref: "FTT p.70" },
      { f: "Approx. stopping distance at 100 km/h", b: "About 112 m (28 m + 84 m).", ref: "FTT p.70" },
      { f: "Emergency brake: hands?", b: "Both hands firmly on the wheel, straight course, for maximum steering control.", ref: "FTT p.71" },
      { f: "Why not brake too hard?", b: "The wheels may lock, and locked wheels can make the car skid.", ref: "FTT p.71" },
      { f: "Emergency stop: brake or clutch first?", b: "Brake first; clutch when the car is close to a complete stop.", ref: "FTT p.71" },
      { f: "Turning left: which wheel goes closest to the kerb?", b: "The rear left wheel.", ref: "FTT p.71" },
      { f: "Narrow course, left bend: position…", b: "More to the right (right bend: more to the left).", ref: "FTT p.71–72" },
      { f: "Turn too early / too late in a narrow course", b: "Too early: rear wheel obstructed. Too late: front wheel obstructed.", ref: "FTT p.73" },
      { f: "Speed control in a narrow course", b: "2nd or 1st gear, with the connecting-and-disconnecting clutch technique.", ref: "FTT p.74" },
      { f: "5 features of a driving circuit", b: "Crank-shaped course, S-shaped course, parallel parking lot, perpendicular parking lot, directional change lot.", ref: "FTT p.116" },
    ],

    questions: [
      { q: "What is meant by 'reaction distance'?",
        o: ["The distance from applying the brake to stopping", "The distance from identifying a hazard to applying the brake", "The gap you should leave to the car in front", "The distance needed to change lanes"], a: 1,
        e: "Reaction distance is covered before the brakes even come on, while you notice the hazard and move your foot.", ref: "FTT p.70", see: "es-formula" },
      { q: "According to the handbook's chart, what is the approximate stopping distance at 60 km/h?",
        o: ["27 m", "32 m", "44 m", "58 m"], a: 2,
        e: "At 60 km/h it's about 17 m reaction plus 27 m braking, roughly 44 m.", ref: "FTT p.70", see: "es-chart" },
      { q: "Why should you avoid braking too hard in an emergency stop?",
        o: ["The wheels may lock and the car may skid", "It wears out the clutch", "The engine will stall", "The handbrake will engage"], a: 0,
        e: "Locked wheels lose grip, which can send the car into a skid.", ref: "FTT p.71", see: "es-technique" },
      { q: "In an emergency stop, how should you use the brake and clutch?",
        o: ["Clutch first, then brake", "Brake and clutch together at once", "Clutch only, no brake", "Brake first, then the clutch when the car is nearly stopped"], a: 3,
        e: "The handbook says to press the brake pedal first, and only press the clutch when the car is close to a complete stop.", ref: "FTT p.71", see: "es-technique" },
      { q: "When a car turns left, which wheel passes closest to the kerb?",
        o: ["Front left wheel", "Front right wheel", "Rear left wheel", "Rear right wheel"], a: 2,
        e: "The rear wheels follow a tighter path than the front ones, so the rear left wheel cuts closest on a left turn.", ref: "FTT p.71", see: "nc-offtrack" },
      { q: "In a narrow course, how should you position your car before a LEFT bend?",
        o: ["Keep close to the left kerb", "More to the right", "Exactly in the centre, always", "It doesn't matter if you go slowly"], a: 1,
        e: "Keeping more to the right gives the rear left wheel room so it doesn't hit or mount the kerb.", ref: "FTT p.71", see: "nc-position" },
      { q: "You turn into a bend in a narrow course too early. What is likely to happen?",
        o: ["The front wheel hits the outer kerb", "The engine stalls", "The car stops automatically", "The rear wheel is obstructed"], a: 3,
        e: "Turning early makes the rear wheel catch on the inside; turning late makes the front wheel hit the outside.", ref: "FTT p.73", see: "nc-timing" },
      { q: "How should you keep your speed low in a narrow course?",
        o: ["Shift down to 2nd or 1st gear and use the connecting-and-disconnecting clutch", "Stay in 3rd gear and ride the brake", "Switch off the engine and coast", "Use the handbrake to control speed"], a: 0,
        e: "A low gear plus careful clutch control keeps the car moving slowly and smoothly.", ref: "FTT p.74", see: "nc-speed" },
    ],
  });
})();
