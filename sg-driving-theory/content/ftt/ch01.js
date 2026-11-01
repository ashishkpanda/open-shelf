// FTT Chapter 1: Names and functions of controls (FTT printed pp. 5–12)
(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers (our own simple artwork) ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const ME = "#2563eb";
  const ROAD = "#475569", LINE = "#f8fafc";
  const sc = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;

  // Steering wheel centred on 0,0 (radius r), three spokes
  const wheel = (r = 70) => `
    <circle r="${r}" fill="none" stroke="#1f2937" stroke-width="${r * 0.16}"/>
    <circle r="${r * 0.28}" fill="#334155" stroke="#1f2937" stroke-width="3"/>
    <path d="M${-r} 0 H${-r * 0.28} M${r * 0.28} 0 H${r} M0 ${r * 0.28} V${r}" stroke="#1f2937" stroke-width="${r * 0.12}"/>`;
  // A hand on the rim at clock angle (deg from 12 o'clock, clockwise)
  const hand = (r, deg, color = "#f59e0b") => {
    const a = (deg - 90) * Math.PI / 180;
    return `<ellipse cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" rx="13" ry="17"
      transform="rotate(${deg} ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)})" fill="${color}" stroke="#7c2d12" stroke-width="2"/>`;
  };
  // Numbered badge
  const badge = (x, y, n, spec) => S.at(x, y, `<circle r="15" fill="#dc2626" stroke="#fff" stroke-width="3"/>
    <text y="6" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" ${FONT}>${n}</text>`, spec);
  // Pedal (front view) centred on 0,0
  const pedal = (w, h, fill = "#334155") => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="#0f172a" stroke-width="2"/>
    ${[...Array(Math.floor(h / 12))].map((_, i) => `<line x1="${-w / 2 + 6}" y1="${-h / 2 + 8 + i * 12}" x2="${w / 2 - 6}" y2="${-h / 2 + 8 + i * 12}" stroke="#64748b" stroke-width="2"/>`).join("")}`;

  // Whole driver's-side view (right-hand drive, as in Singapore)
  const cockpit = () => `
    <rect width="640" height="360" fill="#cbd5e1"/>
    <path d="M0 0 H640 V70 Q320 40 0 70 Z" fill="#bae6fd"/>
    <path d="M0 70 Q320 40 640 70 V170 H0 Z" fill="#1e293b"/>
    <rect x="250" y="95" width="110" height="50" rx="8" fill="#0f172a"/>
    <path d="M300 170 L270 360 H350 L330 170 Z" fill="#334155"/>
    <rect x="0" y="170" width="640" height="190" fill="#475569" opacity=".55"/>
    <g transform="translate(450 150)">${wheel(78)}</g>
    <rect x="302" y="215" width="16" height="50" rx="4" fill="#94a3b8"/><circle cx="310" cy="210" r="17" fill="#0f172a"/>
    <path d="M226 330 L240 255" stroke="#0f172a" stroke-width="14" stroke-linecap="round"/><circle cx="240" cy="253" r="6" fill="#94a3b8"/>
    <g transform="translate(400 312)">${pedal(42, 34)}</g>
    <g transform="translate(456 312)">${pedal(48, 34)}</g>
    <g transform="translate(512 306)">${pedal(26, 50)}</g>`;

  // Gear gate: columns x 220/320/420, rows 1-3-5 at y 90, 2-4-R at y 270, neutral at y 180
  const GX = [220, 320, 420], GT = 90, GB = 270, GN = 180;
  const gate = () => `
    <rect x="160" y="50" width="320" height="260" rx="22" fill="#1f2937"/>
    <path d="M${GX[0]} ${GT} V${GB} M${GX[1]} ${GT} V${GB} M${GX[2]} ${GT} V${GB} M${GX[0]} ${GN} H${GX[2]}" stroke="#64748b" stroke-width="22" stroke-linecap="round"/>
    ${[["1", GX[0], GT], ["3", GX[1], GT], ["5", GX[2], GT], ["2", GX[0], GB], ["4", GX[1], GB], ["R", GX[2], GB]].map(([t, x, y]) =>
      `<text x="${x + (y === GT ? -24 : -24)}" y="${y + (y === GT ? -14 : 30)}" font-size="22" font-weight="800" fill="#e2e8f0" ${FONT}>${t}</text>`).join("")}
    <text x="${GX[1] + 18}" y="${GN - 14}" font-size="18" font-weight="800" fill="#fbbf24" ${FONT}>N</text>`;
  const knob = `<circle r="16" fill="#f59e0b" stroke="#fff" stroke-width="3"/>`;

  // A vehicle that travels several legs, pausing between them. legs: [{ d, t:[start,dur], v }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // Simple block diagram: engine → clutch → gearbox
  const block = (x, y, w, txt, fill) => `<rect x="${x - w / 2}" y="${y - 32}" width="${w}" height="64" rx="10" fill="${fill}" stroke="#0f172a" stroke-width="2"/>
    <text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" ${FONT}>${txt}</text>`;

  SGDT.addChapter("ftt", {
    n: 1,
    title: "Names and functions of controls",
    pages: "5–12",
    summary: "The six main controls of a manual car: steering wheel, gear lever, handbrake, accelerator, brake and clutch, and how to use each one correctly.",
    targetMin: 6,

    scenes: [
      { id: "intro", title: "Chapter 1",
        text: "In this chapter we sit in the driver's seat and meet the six main controls of a manual car: what each one is called, what it does, and the right way to use it.",
        visual: () => S.title("Chapter 1 · Operation of vehicle controls", "Names and functions of controls", "Steering wheel · gear lever · handbrake · accelerator · brake · clutch") },

      { id: "cockpit", title: "The six main controls", dur: 16,
        text: "Here's the driver's area. One, the steering wheel. Two, the gear lever. Three, the handbrake. Then the three pedals: four, the accelerator on the right, five, the brake in the middle, and six, the clutch on the left.",
        visual: () => S.svg(cockpit() +
          badge(450, 60, 1, "pop@1+0.4") + S.label(560, 60, "Steering wheel", { size: 14, a: "fade@1.2+0.4" }) +
          badge(310, 180, 2, "pop@3+0.4") + S.label(210, 190, "Gear lever", { size: 14, a: "fade@3.2+0.4" }) +
          badge(218, 260, 3, "pop@5+0.4") + S.label(120, 260, "Handbrake", { size: 14, a: "fade@5.2+0.4" }) +
          badge(512, 262, 4, "pop@7.5+0.4") + S.label(585, 300, "Accelerator", { size: 14, a: "fade@7.7+0.4" }) +
          badge(456, 270, 5, "pop@9.5+0.4") + S.label(456, 350, "Brake", { size: 14, a: "fade@9.7+0.4" }) +
          badge(400, 270, 6, "pop@11.5+0.4") + S.label(340, 350, "Clutch", { size: 14, a: "fade@11.7+0.4" }), "#cbd5e1") },

      { id: "functions", title: "What each control does",
        text: "Each control has one job. The steering wheel sets your direction, working on the two front wheels. The gear lever regulates power and speed. The handbrake holds the car still. The accelerator controls speed, the brake slows or stops you, and the clutch connects or disconnects engine power.",
        visual: () => S.points("What each control does", [
          { t: "Steering wheel: direction (works on the 2 front wheels)", icon: "1️⃣" },
          { t: "Gear lever: changes gears to regulate power and speed", icon: "2️⃣" },
          { t: "Handbrake: keeps the vehicle stationary", icon: "3️⃣" },
          { t: "Accelerator: regulates speed", icon: "4️⃣" },
          { t: "Brake: reduces speed or stops", icon: "5️⃣" },
          { t: "Clutch: transmits or disconnects engine power", icon: "6️⃣" }], { gap: 2.4, start: 1 }) },

      { id: "steering-grip", title: "Holding the steering wheel",
        text: "Good steering control keeps the car balanced and stable, so keep both hands on the wheel whenever the car is moving. The steering centres itself, so a light grip is enough on a straight road. Grip more firmly when cornering, braking, or on rough surfaces like gravel, mud and road humps.",
        visual: () => S.split(
          `<g transform="translate(160 170)">${wheel(95)}${hand(95, 300)}${hand(95, 60)}</g>` +
          S.text(160, 320, "Both hands, light grip", { size: 18, weight: 800, a: "fade@1+0.5" }),
          "Steering wheel", ["Both hands on the wheel while moving", "Self-centring: a light grip keeps you straight", "Grip firmer when cornering or braking", "…and on gravel, mud and road humps"], { start: 1.5, gap: 3.5 }) },

      { id: "hand-positions", title: "Ten-to-two or quarter-to-three", dur: 11,
        text: "There are two recommended hand positions. Pick whichever feels more comfortable: ten-to-two, or quarter-to-three, like the hands of a clock.",
        visual: () => S.svg(
          `<g transform="translate(180 175)"${A("pop@0.8+0.6")}>${wheel(95)}${hand(95, 300)}${hand(95, 60)}</g>` +
          `<g transform="translate(460 175)"${A("pop@3+0.6")}>${wheel(95)}${hand(95, 270)}${hand(95, 90)}</g>` +
          S.text(180, 320, "Ten-to-two", { size: 22, weight: 800, a: "fade@1.4+0.5" }) +
          S.text(460, 320, "Quarter-to-three", { size: 22, weight: 800, a: "fade@3.6+0.5" }), "#f1f5f9") },

      { id: "steering-rules", title: "Steering do's and don'ts",
        text: "After a turn, don't just let go and let the wheel spin back by itself. Keep your body still while you steer. And look far ahead, so you can adjust your grip and speed before the bend, turning the wheel to match the curve of the road. Getting it just right comes with practice.",
        visual: () => S.compare("Steering", [
          { h: "Do", tone: "good", items: ["Look far ahead and adjust grip and speed before turning", "Turn the wheel to suit the road's curve", "Practise until it's natural"] },
          { h: "Don't", tone: "bad", items: ["Let the wheel spring back on its own after a turn", "Move your body when turning the wheel", "Cross your hands"] }], { gap: 4 }) },

      { id: "bends", title: "Gradual and sharp bends", dur: 18,
        text: "On a gradual bend, turn the wheel gently without moving your hands from their position, then straighten up after the bend. A sharp bend may need several turns of the wheel, but never cross your hands. After the bend, quickly return the wheel to straight.",
        visual: () => S.grass(
          `<path d="M-20 120 H180 Q280 120 330 200 Q380 290 480 290 H660" stroke="${ROAD}" stroke-width="110" fill="none"/>
           <path d="M-20 120 H180 Q280 120 330 200 Q380 290 480 290 H660" stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16" fill="none"/>` +
          S.route("bd", "M-40 95 H180 Q265 95 312 180 Q360 265 480 265 H700") +
          S.mover("bd", S.car(ME), "move@1+10") +
          S.label(130, 40, "Gradual bend: hands stay put", { size: 14, a: "fade@1.5+0.5" }) +
          S.label(470, 200, "Sharp bend: several turns, never cross hands", { size: 14, a: "fade@6+0.5", bg: "#b91c1c" }) +
          S.label(520, 340, "After: straighten up quickly", { size: 14, a: "fade@10+0.5", bg: "#15803d" })) },

      { id: "reversing", title: "Steering in reverse", dur: 15,
        text: "When you reverse, the car responds less sharply to the wheel, so learners tend to oversteer. Steering in reverse works just like going forward: turn the wheel the way you want to go. Wheel to the left, and the car reverses to the left.",
        visual: () => S.grass(
          `<rect x="0" y="0" width="640" height="360" fill="#94a3b8"/>
           <g stroke="#f8fafc" stroke-width="3">${[0, 1, 2, 3].map(i => `<line x1="${40 + i * 70}" y1="230" x2="${40 + i * 70}" y2="360"/>`).join("")}</g>` +
          S.route("rv", "M400 70 L400 150 Q400 260 145 290") +
          S.mover("rv", `<g transform="rotate(180)">${S.car(ME)}</g>`, "move@2+8") +
          `<g transform="translate(540 90)"${A("fade@1+0.5")}><g transform="rotate(-60)">${sc(0.45, wheel(70))}</g></g>` +
          S.text(540, 150, "Wheel turned left", { size: 15, a: "fade@1+0.5" }) +
          `<path d="M600 60 A 45 45 0 0 0 505 50" stroke="#f59e0b" stroke-width="4" fill="none"${A("draw@1+1")}/>` +
          S.label(240, 60, "Steer the way you want to go", { size: 15, a: "fade@3+0.5" }) +
          S.label(240, 200, "Careful: easy to oversteer", { size: 15, a: "fade@7+0.5", bg: "#b91c1c" })) },

      { id: "gearbox", title: "The gear lever",
        text: "The gear lever lets you select gears to drive forwards or backwards. A gearbox usually has five forward gears and one reverse. Generally, the gears control your car's speed and power. The markings on the knob show you where to move the lever for each gear.",
        visual: () => S.split(
          `<g transform="translate(160 180) scale(0.62) translate(-320 -180)">${gate()}</g>`,
          "Gear lever (manual)", ["Usually 5 forward gears + Reverse", "Gears control speed and power", "The knob's markings show each gear's position"], { start: 1.5, gap: 3.5 }) },

      { id: "neutral", title: "Neutral", dur: 11,
        text: "In Neutral, the car isn't in gear. Pressing the accelerator won't move it, because no engine power reaches the wheels. To check you're in Neutral, hold the knob and rock it from side to side. It should move freely.",
        visual: () => S.svg(gate() +
          S.route("nn", `M${GX[1]} ${GN} L${GX[1] - 60} ${GN} L${GX[1] + 60} ${GN} L${GX[1] - 60} ${GN} L${GX[1]} ${GN}`) +
          S.mover("nn", knob, "move@3+5") +
          S.label(560, 170, "Moves freely", { size: 15, a: "fade@4+0.5", bg: "#15803d" }) +
          S.label(560, 210, "= Neutral", { size: 15, a: "fade@4.5+0.5", bg: "#15803d" }), "#e2e8f0") },

      { id: "shifting", title: "Moving through the gears", dur: 22,
        text: "Watch the knob. For first, move left and push forward. First to second, pull straight back in two movements, pausing briefly at Neutral. Second to third, return to Neutral, move right and push forward. Third to fourth, pull back with a pause at Neutral. For Reverse, push to the far right with extra pressure, then pull back.",
        visual: () => S.svg(gate() +
          trip("gk", [
            { d: `M${GX[1]} ${GN} L${GX[0]} ${GN} L${GX[0]} ${GT}`, t: [1, 2], v: knob },
            { d: `M${GX[0]} ${GT} L${GX[0]} ${GN} L${GX[0]} ${GN + 1} L${GX[0]} ${GB}`, t: [5, 2.5], v: knob },
            { d: `M${GX[0]} ${GB} L${GX[0]} ${GN} L${GX[1]} ${GN} L${GX[1]} ${GT}`, t: [8.5, 3], v: knob },
            { d: `M${GX[1]} ${GT} L${GX[1]} ${GB}`, t: [12.5, 2.5], v: knob },
            { d: `M${GX[1]} ${GB} L${GX[1]} ${GN} L${GX[2]} ${GN} L${GX[2]} ${GB}`, t: [16, 3.5], v: knob }]) +
          S.label(560, 60, "N → 1st", { size: 15, a: "show@1+4" }) +
          S.label(560, 60, "1st → 2nd", { size: 15, a: "show@5+3.5" }) +
          S.label(560, 60, "2nd → 3rd", { size: 15, a: "show@8.5+4" }) +
          S.label(560, 60, "3rd → 4th", { size: 15, a: "show@12.5+3.5" }) +
          S.label(560, 60, "Reverse", { size: 15, a: "show@16+99", bg: "#b91c1c" }) +
          S.label(560, 300, "Extra pressure for R", { size: 13, a: "fade@16.5+0.5" }), "#e2e8f0") },

      { id: "gear-ranges", title: "What each gear is for", dur: 26,
        text: "First gear has the lowest range, about 10 to 20 km/h: for moving off, steep slopes and crawling. Second, about 15 to 35, for low speeds, sharp corners and steep slopes. Third, about 30 to 45, for bends and gentle slopes. Fourth, from 40 upwards, for cruising. Some cars have a fifth gear, called overdrive, for cruising above 70 km/h.",
        say: "First gear has the lowest range, about ten to twenty kilometres per hour: for moving off, steep slopes and crawling. Second, about fifteen to thirty-five, for low speeds, sharp corners and steep slopes. Third, about thirty to forty-five, for bends and gentle slopes. Fourth, from forty upwards, for cruising. Some cars have a fifth gear, called overdrive, for cruising above seventy kilometres per hour.",
        visual: () => {
          const k = 4.2, x0 = 120;
          const G = [["1st", 10, 20, "Moving off · steep slopes · very slow", "#2563eb"], ["2nd", 15, 35, "Low speed · sharp corners · steep slopes", "#7c3aed"],
            ["3rd", 30, 45, "Bends · gentle slopes", "#0d9488"], ["4th", 40, 85, "Cruising (40 and up)", "#15803d"], ["5th", 70, 110, "Overdrive: above 70", "#ea580c"]];
          let g = S.text(320, 34, "Speed range of each gear (km/h)", { size: 20, weight: 800 });
          [0, 20, 40, 60, 80, 100].forEach(v => { g += `<line x1="${x0 + v * k}" y1="50" x2="${x0 + v * k}" y2="330" stroke="#e2e8f0" stroke-width="2"/>
            <text x="${x0 + v * k}" y="350" text-anchor="middle" font-size="13" fill="#64748b" ${FONT}>${v}</text>`; });
          G.forEach(([n, a, b, use, c], i) => {
            const y = 78 + i * 56, t = 0.8 + i * 4.6;
            g += `<text x="${x0 - 16}" y="${y + 6}" text-anchor="end" font-size="18" font-weight="800" fill="#0f172a" ${FONT}>${n}</text>
              <rect x="${x0 + a * k}" y="${y - 15}" width="${(b - a) * k}" height="30" rx="6" fill="${c}"${A(`pop@${t.toFixed(1)}+0.5`)}/>
              <text x="${x0 + a * k + 8}" y="${y + 6}" font-size="13" font-weight="800" fill="#fff" ${FONT}${A(`fade@${(t + 0.3).toFixed(1)}+0.4`)}>${i === 3 ? "40+" : i === 4 ? "70+" : `${a}–${b}`}</text>
              <text x="${x0 + b * k + 8}" y="${y + 6}" font-size="13" font-weight="600" fill="#334155" ${FONT}${A(`fade@${(t + 0.6).toFixed(1)}+0.4`)}>${i >= 3 ? "" : use}</text>
              ${i >= 3 ? `<text x="${x0 + 4}" y="${y + 6}" font-size="13" font-weight="600" fill="#334155" ${FONT}${A(`fade@${(t + 0.6).toFixed(1)}+0.4`)}>${use}</text>` : ""}`;
          });
          return S.svg(g, "#ffffff");
        } },

      { id: "change-technique", title: "Changing up and down",
        text: "Moving from first to second, second to third and so on is called changing up. It lets the car gather speed smoothly from rest. As you slow down, change down to match. To shift, cup your left palm over the knob, facing the way you'll push it, and always press the clutch fully down.",
        visual: () => S.compare("Gear changing", [
          { h: "Changing up / down", tone: "info", items: ["1st → 2nd → 3rd… is 'changing up'", "Lets the car pick up speed smoothly", "Slowing down? Change down to suit"] },
          { h: "How to hold it", tone: "good", items: ["Cup your LEFT palm over the knob", "Palm faces the direction you'll shift", "Clutch pedal fully pressed while changing"] }], { gap: 4.5 }) },

      { id: "handbrake", title: "The handbrake",
        text: "The handbrake, or parking brake, works only on the two rear wheels. Use it to stop the car rolling when parked or stationary, including when you halt at traffic lights. Don't use it to stop a moving car, except in an emergency, such as when the footbrake fails.",
        visual: () => S.split(
          `<rect x="110" y="40" width="100" height="280" rx="40" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
           <rect x="95" y="60" width="130" height="50" rx="10" fill="#334155"/><rect x="95" y="250" width="130" height="50" rx="10" fill="#334155"/>
           <rect x="${125}" y="75" width="10" height="20" fill="#94a3b8"/><rect x="185" y="75" width="10" height="20" fill="#94a3b8"/>
           <rect x="125" y="265" width="10" height="20" fill="#dc2626"${A("pulse@2+4")}/><rect x="185" y="265" width="10" height="20" fill="#dc2626"${A("pulse@2+4")}/>
           <text x="160" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a" ${FONT}>front</text>
           <text x="160" y="345" text-anchor="middle" font-size="14" font-weight="700" fill="#b91c1c" ${FONT}${A("fade@2+0.5")}>rear wheels only</text>`,
          "Handbrake (parking brake)", ["Works only on the 2 rear wheels", "Holds the car when parked or stationary", "Use it when halted at traffic lights", "Not for stopping while moving, except in an emergency (e.g. footbrake failure)"], { start: 1.5, gap: 3 }) },

      { id: "handbrake-use", title: "Applying and releasing",
        text: "To apply the handbrake: press the footbrake, press the button with your thumb, pull the lever fully up, let go of the button, then release the footbrake. To release it: press the footbrake, lift the lever slightly, press the button, and lower the lever fully, holding the button until it's off.",
        visual: () => S.compare("Using the handbrake", [
          { h: "Apply", tone: "info", items: ["1 Press the footbrake", "2 Thumb presses the button", "3 Pull the lever fully up", "4 Release the button", "5 Release the footbrake"] },
          { h: "Release", tone: "good", items: ["1 Press the footbrake", "2 Pull the lever up slightly", "3 Press the button", "4 Lower the lever fully", "Keep the button pressed until it's OFF"] }], { gap: 5 }) },

      { id: "accelerator", title: "The accelerator",
        text: "The accelerator is the most sensitive pedal. It controls how much fuel-air mixture reaches the engine, so a tiny change in pressure makes a big change in engine revs. Press it steadily and progressively for a smooth start and a comfortable ride.",
        visual: () => S.split(
          `<g transform="translate(160 170)"${A("pop@0.5+0.5")}>${sc(2.4, pedal(26, 50))}</g>` +
          `<path d="M60 330 Q160 260 260 120" stroke="#f59e0b" stroke-width="8" fill="none"${A("draw@2+2")}/>` +
          S.text(250, 330, "small press = big rev change", { size: 13, a: "fade@3+0.5" }),
          "Accelerator: most sensitive pedal", ["Controls the fuel-air mixture to the engine", "Slight pressure change = big change in revs", "Press steadily and progressively"], { start: 1.5, gap: 3.5 }) },

      { id: "accel-foot", title: "Using the accelerator",
        text: "Work the accelerator with the outer edge of the ball of your right foot, the part nearer the toes, with your heel resting on the floor. Lift off it briefly whenever you press the clutch to change gear.",
        visual: () => S.points("Accelerator technique", [
          { t: "Right foot: outer edge of the ball, near the toes", icon: "🦶" },
          { t: "Heel rests on the floorboard", icon: "⬇️" },
          { t: "Ease off whenever the clutch goes down to change gear", icon: "↩️" }], { gap: 3 }) },

      { id: "brake", title: "The brake pedal",
        text: "The brake slows the car and brings it to a stop. Press firmly at first, then ease the pressure gradually as you reach the place you want to stop. Use the ball of your right foot, and keep your heel off the floor while braking.",
        visual: () => S.compare("Brake pedal", [
          { h: "Pressure", tone: "info", items: ["Firm at the start", "Ease off gradually as you near your stopping point"] },
          { h: "Foot", tone: "good", items: ["Ball of the RIGHT foot", "Heel OFF the floorboard while braking"] }], { gap: 3.5 }) },

      { id: "intermittent", title: "Intermittent braking", dur: 16,
        text: "The safest way to brake is intermittent braking: press and release the brake two or three times before stopping completely. Watch the brake lights flash, warning the car behind. But don't use this technique in an emergency stop.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          `<line x1="520" y1="122" x2="520" y2="178" stroke="${LINE}" stroke-width="6"/>` +
          trip("ib", [
            { d: "M-40 150 L220 150", t: [0.5, 3], v: S.car(ME) },
            { d: "M220 150 L300 150", t: [3.5, 1], v: S.car(ME, { brake: true }) },
            { d: "M300 150 L360 150", t: [4.5, 1], v: S.car(ME) },
            { d: "M360 150 L420 150", t: [5.5, 1], v: S.car(ME, { brake: true }) },
            { d: "M420 150 L450 150", t: [6.5, 1], v: S.car(ME) },
            { d: "M450 150 L492 150", t: [7.5, 1.8], v: S.car(ME, { brake: true }) }]) +
          trip("fb", [
            { d: "M-140 150 L120 150", t: [1.5, 4], v: S.car("#f59e0b") },
            { d: "M120 150 L380 150", t: [5.5, 4], v: S.car("#f59e0b", { brake: true }) }]) +
          S.label(320, 60, "Press… release… press… stop", { a: "fade@3.5+0.5" }) +
          S.label(320, 290, "Not in an emergency stop", { a: "fade@10+0.5", bg: "#b91c1c" })) },

      { id: "intermittent-why", title: "Why brake that way?",
        text: "Intermittent braking has three advantages. It gives drivers behind plenty of warning. It stops the wheels locking, which can make you skid. And after driving through a flood, pumping the brake repeatedly dries it until braking returns.",
        visual: () => S.points("Advantages of intermittent braking", [
          { t: "Gives clear warning to drivers behind", icon: "🚨" },
          { t: "Stops the wheels locking and skidding", icon: "🛞" },
          { t: "Dries wet brakes after a flood: pump until braking returns", icon: "💧" }], { gap: 3 }) },

      { id: "clutch", title: "The clutch", dur: 16,
        text: "The clutch pedal engages and disengages the clutch. Pedal fully pressed: the clutch is disengaged, and engine power does not reach the gearbox. Pedal fully released: the clutch is engaged, and power flows through to the gearbox.",
        visual: () => S.svg(
          block(120, 120, 150, "Engine", "#475569") + block(520, 120, 150, "Gearbox", "#475569") +
          `<g${A("show@0+6.5")}>${block(320, 120, 120, "Clutch", "#dc2626")}
            <path d="M195 120 H250" stroke="#f59e0b" stroke-width="10"/><path d="M390 120 H445" stroke="#94a3b8" stroke-width="10" stroke-dasharray="8 8"/>
            ${S.text(320, 210, "Pedal fully DOWN: disengaged", { size: 20, weight: 800, fill: "#b91c1c" })}
            ${S.text(320, 240, "no power to the gearbox", { size: 16, fill: "#334155" })}</g>` +
          `<g${A("show@6.5+99")}>${block(320, 120, 120, "Clutch", "#15803d")}
            <path d="M195 120 H250 M390 120 H445" stroke="#f59e0b" stroke-width="10"/>
            ${S.text(320, 210, "Pedal fully UP: engaged", { size: 20, weight: 800, fill: "#15803d" })}
            ${S.text(320, 240, "power flows to the gearbox", { size: 16, fill: "#334155" })}</g>` +
          `<g transform="translate(320 300)"><g${A("show@0+6.5")}>${sc(0.9, pedal(42, 34, "#64748b"))}</g><g transform="translate(0 -18)"${A("show@6.5+99")}>${sc(0.9, pedal(42, 34))}</g></g>`, "#f8fafc") },

      { id: "clutch-use", title: "When and how to use the clutch",
        text: "Press the clutch to select first or reverse when moving off, to change gear while moving, and when coming to a stop. Use the ball of your left foot, keep your heel off the floor, and move from the knee. Rest your foot on the floor straight after.",
        visual: () => S.compare("Clutch pedal", [
          { h: "Press it to…", tone: "info", items: ["Engage 1st or Reverse when starting from rest", "Change gear while moving", "Come to a stop"] },
          { h: "Technique", tone: "good", items: ["Ball of the LEFT foot", "Heel off the floorboard", "Use knee movement", "Foot back on the floor straight after"] }], { gap: 4.5 }) },

      { id: "recap", title: "Recap",
        text: "Recap: two hands on the wheel, never cross them. Five forward gears and reverse, clutch fully down to change. The handbrake works on the rear wheels. The accelerator is the most sensitive pedal. Brake intermittently, except in emergencies.",
        visual: () => S.points("Chapter 1 recap", [
          { t: "Steering: both hands, light grip, never cross hands", icon: "🎯" },
          { t: "Gears: clutch fully down; 1st ≈ 10–20 km/h, 5th = overdrive above 70", icon: "⚙️" },
          { t: "Handbrake: rear wheels only; not for stopping except emergencies", icon: "🅿️" },
          { t: "Accelerator: most sensitive; heel on the floor", icon: "🦶" },
          { t: "Brake: intermittent (2–3 times), not in emergency stops", icon: "🛑" },
          { t: "Clutch down = disengaged; up = engaged", icon: "🔗" }], { gap: 1.9 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "You fully press the clutch pedal. What happens to the engine's power?",
        o: ["It goes straight to the rear wheels", "It is not transmitted to the gearbox", "It increases the engine revs", "It is transmitted to the gearbox"], a: 1,
        e: "With the pedal fully down the clutch is disengaged, so engine power doesn't reach the gearbox. Releasing the pedal fully engages it again.",
        ref: "FTT p.11" },
    ],

    cards: [
      { f: "The steering wheel works on which wheels?", b: "The two front wheels.", ref: "FTT p.5" },
      { f: "The handbrake works on which wheels?", b: "The two rear wheels only.", ref: "FTT p.9" },
      { f: "Two recommended steering hand positions?", b: "'Ten-to-two' or 'quarter-to-three'.", ref: "FTT p.6" },
      { f: "Sharp bend: what must you never do with your hands?", b: "Cross them. Use several turns of the wheel instead.", ref: "FTT p.6" },
      { f: "Why do learners oversteer when reversing?", b: "The car responds less sensitively to the wheel in reverse.", ref: "FTT p.6" },
      { f: "1st gear speed range?", b: "About 10–20 km/h: moving off, steep slopes, very slow travel.", ref: "FTT p.8" },
      { f: "3rd gear speed range?", b: "About 30–45 km/h: bends and gentle slopes.", ref: "FTT p.8" },
      { f: "What is 5th gear ('overdrive') for?", b: "Cruising at above 70 km/h.", ref: "FTT p.8" },
      { f: "How do you check you're in Neutral?", b: "Move the gear lever from side to side; it should move freely.", ref: "FTT p.9" },
      { f: "Most sensitive pedal?", b: "The accelerator: it controls the fuel-air mixture to the engine.", ref: "FTT p.10" },
      { f: "Intermittent braking?", b: "Press and release the brake 2 or 3 times before stopping. Not for emergency stops.", ref: "FTT p.11" },
      { f: "3 advantages of intermittent braking?", b: "Warns drivers behind; prevents wheel lock and skids; dries brakes after a flood.", ref: "FTT p.11" },
      { f: "Clutch fully pressed means…", b: "Clutch disengaged: no engine power to the gearbox.", ref: "FTT p.11" },
      { f: "Which foot and part for the clutch?", b: "Ball of the left foot, heel off the floor, using knee movement.", ref: "FTT p.12" },
    ],

    questions: [
      { q: "Which wheels does the steering wheel act on?",
        o: ["All four wheels", "The two rear wheels", "The two front wheels", "Only the front left wheel"], a: 2,
        e: "The steering controls your direction by working on the two front wheels.", ref: "FTT p.5", see: "functions" },
      { q: "When you turn a steering wheel in a sharp bend, what should you avoid doing?",
        o: ["Turning the wheel more than once", "Crossing your hands", "Keeping both hands on the wheel", "Looking far ahead"], a: 1,
        e: "A sharp bend may need several turns of the wheel, but you should never cross your hands while doing it.", ref: "FTT p.6", see: "bends" },
      { q: "You want to reverse towards the left. Which way should you turn the steering wheel?",
        o: ["To the left", "To the right", "Keep it straight and use the handbrake", "Right first, then left"], a: 0,
        e: "Steering in reverse works like driving forward: turn the wheel in the direction you want the car to go.", ref: "FTT p.7", see: "reversing" },
      { q: "What is the approximate speed range of 2nd gear?",
        o: ["10–20 km/h", "40 km/h and above", "30–45 km/h", "15–35 km/h"], a: 3,
        e: "Second gear covers roughly 15 to 35 km/h and suits low speeds, sharp corners and steep slopes.", ref: "FTT p.8", see: "gear-ranges" },
      { q: "When is the 5th gear, known as 'overdrive', used?",
        o: ["When moving off on a steep slope", "When cruising at above 70 km/h", "When negotiating sharp corners", "When reversing at speed"], a: 1,
        e: "Some cars have a fifth 'overdrive' gear meant for cruising at speeds above 70 km/h.", ref: "FTT p.8", see: "gear-ranges" },
      { q: "How do you engage Reverse gear in a typical five-speed manual car?",
        o: ["Shift left and push forward", "Pull straight back from 3rd", "Shift to the extreme right with more pressure than for 4th, then pull back", "Push the lever forward from Neutral"], a: 2,
        e: "Reverse sits at the extreme right of the gate and needs extra pressure before you pull the lever back.", ref: "FTT p.9", see: "shifting" },
      { q: "When may you use the handbrake to stop a moving car?",
        o: ["Only in an emergency, such as when the footbrake fails", "Whenever you approach traffic lights", "When parking on a slope at speed", "Whenever the road is wet"], a: 0,
        e: "The handbrake holds a stationary car. It shouldn't be used to stop a moving car except in an emergency like footbrake failure.", ref: "FTT p.9", see: "handbrake" },
      { q: "What is the first step when applying the handbrake?",
        o: ["Pull the lever up hard", "Press the footbrake pedal", "Shift into Neutral", "Release the clutch"], a: 1,
        e: "Press the footbrake first, then press the button and pull the lever fully up, release the button and finally the footbrake.", ref: "FTT p.10", see: "handbrake-use" },
      { q: "Why is the accelerator called the most 'sensitive' pedal?",
        o: ["It is the smallest pedal", "It is operated by the left foot", "It controls the brakes on all four wheels", "A slight change in pressure causes a big change in engine revolution"], a: 3,
        e: "It controls the fuel-air mixture to the engine, so a small change in pressure makes a big change in revs.", ref: "FTT p.10", see: "accelerator" },
      { q: "When you use the brake pedal, where should your right heel be?",
        o: ["Resting firmly on the floorboard", "On the accelerator pedal", "Off the floorboard", "On the clutch pedal"], a: 2,
        e: "Brake with the ball of your right foot, with your heel not touching the floorboard.", ref: "FTT p.10", see: "brake" },
      { q: "In which situation should you NOT use intermittent (on/off) braking?",
        o: ["Stopping at a traffic light", "Stopping in an emergency", "After driving through a flood", "Slowing down with a car close behind"], a: 1,
        e: "Intermittent braking is the safest everyday method, but the handbook says not to use it in an emergency stop.", ref: "FTT p.11", see: "intermittent" },
      { q: "When should you press the clutch pedal?",
        o: ["When changing to another gear while moving", "Only when parking", "Whenever you turn the steering wheel", "While cruising in top gear"], a: 0,
        e: "Press the clutch to engage 1st or Reverse from rest, to change gear while moving, and when coming to a stop.", ref: "FTT p.12", see: "clutch-use" },
    ],
  });
})();
