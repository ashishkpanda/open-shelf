(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc";
  const ME = "#2563eb";
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;

  // A vehicle that travels several legs, pausing between them.
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // A curved road drawn as a thick stroke along centre path d, with a dashed centre line.
  const curveRoad = (d, w = 120) => `<path d="${d}" stroke="${ROAD}" stroke-width="${w}" fill="none"/>
    <path d="${d}" stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16" fill="none"/>`;

  // Lettered marker a/b/c on a scene
  const mark = (x, y, ch, a) => S.at(x, y, `<circle r="14" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>
    <text y="6" text-anchor="middle" font-size="17" font-weight="800" fill="#0f172a" ${FONT}>${ch}</text>`, a);

  // H-pattern gear gate; `seq` = list of [gear, time] the knob jumps to.
  const gatePos = { N: [0, 0], 1: [-40, -40], 2: [-40, 40], 3: [0, -40], 4: [0, 40], 5: [40, -40] };
  const gearGate = seq => `<g stroke="#64748b" stroke-width="6" fill="none" stroke-linecap="round">
      <path d="M-40 -40 V40 M0 -40 V40 M40 -40 V0 M-40 0 H40"/></g>
    ${Object.entries(gatePos).map(([k, [px, py]]) => k === "N" ? "" : `<text x="${px}" y="${py < 0 ? py - 10 : py + 24}" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a" ${FONT}>${k}</text>`).join("")}
    ${seq.map(([g, t], i) => { const [x, y] = gatePos[g]; const end = i < seq.length - 1 ? seq[i + 1][1] - t : 999;
      return `<circle cx="${x}" cy="${y}" r="11" fill="#dc2626" stroke="#0f172a" stroke-width="2"${A(`show@${t}+${end}`)}/>`; }).join("")}`;

  // Gear speed-range chart (km/h). Bars: [label, from, to, overlapFrom]
  function gearChart() {
    const X = v => 130 + v * 6.2;     // 0..75 km/h -> x
    const rows = [["1st", 0, 20, 15], ["2nd", 15, 35, 30], ["3rd", 30, 45, 40], ["4th", 40, 65, 50], ["5th", 50, 75, null]];
    let s = `<rect width="640" height="360" fill="#fff"/>
      <text x="320" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#0f172a" ${FONT}>Approximate speed range of each gear</text>`;
    [15, 20, 30, 35, 40, 45, 50, 65].forEach(v => {
      s += `<line x1="${X(v)}" y1="62" x2="${X(v)}" y2="320" stroke="#e2e8f0" stroke-width="1.5"/>`;
    });
    [["15/20", 17.5], ["30/35", 32.5], ["40/45", 42.5], ["50/65", 57.5]].forEach(([t, v]) =>
      s += `<text x="${X(v)}" y="80" text-anchor="middle" font-size="14" font-weight="700" fill="#475569" ${FONT}>${t}</text>`);
    s += `<text x="70" y="80" text-anchor="middle" font-size="14" font-weight="700" fill="#475569" ${FONT}>km/h</text>`;
    rows.forEach(([g, a, b, ov], i) => {
      const y = 100 + i * 44;
      s += `<g${A(`slide@${(0.8 + i * 1.6).toFixed(1)}+0.5`)}>
        <text x="70" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a" ${FONT}>${g} gear</text>
        <rect x="${X(a)}" y="${y}" width="${X(b) - X(a)}" height="28" rx="4" fill="#2563eb"/>
        ${ov !== null ? `<rect x="${X(ov)}" y="${y}" width="${X(b) - X(ov)}" height="28" rx="4" fill="#f59e0b"/>` : `<path d="M${X(b) - 4} ${y + 14} l10 0" stroke="#dc2626" stroke-width="3"/><polygon points="${X(b) + 10},${y + 7} ${X(b) + 22},${y + 14} ${X(b) + 10},${y + 21}" fill="#dc2626"/>`}
      </g>`;
    });
    s += `<g${A("fade@9+0.6")}><rect x="150" y="328" width="16" height="14" fill="#f59e0b"/>
      <text x="174" y="340" font-size="14" fill="#334155" ${FONT}>orange = overlap with the next gear</text></g>`;
    return `<svg viewBox="0 0 640 360" class="block w-full h-full">${s}</svg>`;
  }

  // Analytical-driving chain diagram
  function chain() {
    const box = (x, t, i) => `<g${A(`pop@${(0.6 + i * 1.3).toFixed(1)}+0.5`)}>
      <rect x="${x - 52}" y="110" width="104" height="56" rx="12" fill="${i === 4 ? "#2563eb" : "#0f172a"}"/>
      <text x="${x}" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" ${FONT}>${t}</text></g>`;
    const arrow = (x, i) => `<path d="M${x} 138 h18" stroke="#dc2626" stroke-width="4"${A(`fade@${(1 + i * 1.3).toFixed(1)}+0.4`)}/>
      <polygon points="${x + 18},130 ${x + 30},138 ${x + 18},146" fill="#dc2626"${A(`fade@${(1 + i * 1.3).toFixed(1)}+0.4`)}/>`;
    const xs = [70, 195, 320, 445, 570];
    return S.svg(
      xs.map((x, i) => box(x, ["Perceive", "Judge", "React", "Time", "Speed"][i], i)).join("") +
      [122, 247, 372, 497].map((x, i) => arrow(x, i)).join("") +
      `<path d="M320 166 V230 H70 V170" stroke="#16a34a" stroke-width="4" fill="none"${A("draw@7+1.5")}/>
       <polygon points="62,176 70,162 78,176" fill="#16a34a"${A("fade@8.4+0.3")}/>` +
      S.text(195, 255, "correction", { size: 16, fill: "#15803d", a: "fade@8+0.5" }) +
      S.label(320, 310, "Slower speed = more time to perceive, decide and react", { a: "fade@9+0.5", size: 15 }) +
      S.text(320, 60, "Analytical driving", { size: 24, a: "fade@0.2+0.5" }), "#f8fafc");
  }

  // Braking graph: speed (y) against distance (x)
  function brakeGraph() {
    return S.svg(`
      <line x1="80" y1="60" x2="80" y2="300" stroke="#0f172a" stroke-width="3"/>
      <line x1="80" y1="300" x2="580" y2="300" stroke="#0f172a" stroke-width="3"/>
      <text x="40" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a" transform="rotate(-90 40 180)" ${FONT}>speed</text>
      <text x="330" y="335" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a" ${FONT}>distance to your stopping point →</text>
      <line x1="540" y1="60" x2="540" y2="300" stroke="#facc15" stroke-width="5"/>
      <path d="M80 80 L130 80 C200 210 340 292 540 298" stroke="#16a34a" stroke-width="6" fill="none"${A("draw@1+3")}/>
      <path d="M80 80 L330 80 C430 90 510 200 540 298" stroke="#dc2626" stroke-width="5" stroke-dasharray="10 7" fill="none"${A("draw@6+3")}/>` +
      S.label(250, 250, "Correct: early, firm, then ease off", { a: "fade@3+0.5", bg: "#15803d", size: 15 }) +
      S.label(330, 50, "Incorrect: late, hard, then harder", { a: "fade@8+0.5", bg: "#b91c1c", size: 15 }) +
      S.text(540, 50, "stop", { size: 14, fill: "#a16207" }), "#fff");
  }

  SGDT.addChapter("ftt", {
    n: 4,
    title: "Changing gears & negotiating bends",
    pages: "29–36",
    summary: "The gear-changing drill up and down, each gear's speed range, analytical driving, smooth braking, the engine-brake on hills, and how to take gradual and sharp bends.",
    targetMin: 6,

    scenes: [
      { id: "intro", title: "Chapter 4",
        text: "Now let's get the car through its gears smoothly, slow it down properly, and take bends with control.",
        visual: () => S.title("Chapter 4", "Changing gears & negotiating bends", "Changing up and down · gear speed ranges · analytical driving · braking · engine-brake · bends") },

      { id: "gear-sense", title: "Picking the right gear",
        text: "How do you know which gear suits your speed? Listen to the engine, notice how fast the scenery is going past, and glance at the speedometer now and then.",
        visual: () => S.points("Sensing your speed", [
          { t: "The sound of the engine", icon: "👂" },
          { t: "The scenery moving past outside", icon: "🌳" },
          { t: "An occasional glance at the speedometer", icon: "⏱️" }], { gap: 2.5 }) },

      { id: "first-gear", title: "First gear",
        text: "To move off in first: clutch down, select first. Bring the clutch up halfway while gently pressing the accelerator, then keep letting the clutch up and accelerate. Build up speed evenly to about 15 to 20 kilometres per hour.",
        visual: () => S.split(`<g transform="translate(160 140) scale(1.5)">${gearGate([["N", 0], [1, 1.5]])}</g>` +
          S.text(160, 300, "→ about 15–20 km/h", { size: 20, fill: "#1d4ed8", a: "fade@6+0.5" }),
          "1st gear", ["Clutch down, engage 1st", "Clutch half-way + a little accelerator", "Release clutch further, accelerate", "Accelerate evenly to about 15–20 km/h"], { start: 1, gap: 2.6 }) },

      { id: "second-gear", title: "Second gear",
        text: "For second: press the clutch and lift off the accelerator at the same time. Move the lever from first to second. Bring the clutch up halfway, then slowly the rest of the way while you accelerate. Build up evenly to about 30 to 35.",
        visual: () => S.split(`<g transform="translate(160 140) scale(1.5)">${gearGate([[1, 0], ["N", 2], [2, 2.6]])}</g>` +
          S.text(160, 300, "→ about 30–35 km/h", { size: 20, fill: "#1d4ed8", a: "fade@6+0.5" }),
          "2nd gear", ["Clutch down + accelerator off together", "Shift 1st → 2nd", "Clutch half-way, then slowly up while accelerating", "Accelerate evenly to about 30–35 km/h"], { start: 1, gap: 2.6 }) },

      { id: "third-up", title: "Third, fourth and fifth",
        text: "Third gear is the same, except now the clutch comes up in one continuous movement as you accelerate. Build up to about 40 to 45. Fourth is done just like third. Once in fourth, accelerate gradually and move up to fifth for normal cruising.",
        visual: () => S.split(`<g transform="translate(160 140) scale(1.5)">${gearGate([[2, 0], ["N", 1.5], [3, 2], [4, 8], [5, 11]])}</g>` +
          S.text(160, 300, "3rd → about 40–45 km/h", { size: 18, fill: "#1d4ed8", a: "show@3+5" }) +
          S.text(160, 300, "4th, then 5th to cruise", { size: 18, fill: "#1d4ed8", a: "show@8+99" }),
          "3rd, 4th & 5th", ["Clutch down + accelerator off", "Shift up one gear", "Clutch up in one continuous motion while accelerating", "3rd: about 40–45 km/h", "4th as for 3rd, then 5th for cruising"], { start: 1, gap: 2.4 }) },

      { id: "gear-chart", title: "Speed range of each gear",
        text: "This chart sums it up. First takes you to about 15 to 20, second to 30 to 35, third to 40 to 45, and fourth to around 50 to 65. Fifth is for cruising beyond that. Each range overlaps the next.",
        visual: () => gearChart() },

      { id: "eyes-up", title: "Keep your eyes on the road",
        text: "Gear changes keep your hands and feet busy, and learners are tempted to look down at the lever and pedals. Don't. It's a bad habit that's hard to break, and taking your eyes off the road even briefly is dangerous.",
        visual: () => S.compare("While changing gear", [
          { h: "Don't", tone: "bad", items: ["Look down at the gear lever", "Look at the pedals or your feet"] },
          { h: "Do", tone: "good", items: ["Keep your eyes on the road", "Learn the controls by feel", "Remember: bad habits are hard to fix"] }]) },

      { id: "traffic-limits", title: "When traffic holds you back",
        text: "Sometimes traffic won't let you reach the speed for the next gear. That's fine. Control the accelerator, match your speed to the traffic, and change up later when conditions allow.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.at(330, 150, S.lorry(), "") +
          S.route("tl", "M-40 150 L240 150") + S.mover("tl", S.car(ME), "move@0.5+6") +
          S.label(320, 60, "Can't build speed? Stay in gear, ease the pedal", { a: "fade@1+0.5", size: 15 }) +
          S.label(320, 300, "Change up when conditions permit", { a: "fade@5+0.5", bg: "#15803d" })) },

      { id: "change-down", title: "Changing down",
        text: "When your speed falls below the range of your current gear, change down to the next lower one. Lift off the accelerator and press the clutch together, select the lower gear, then gently let the clutch up while using the accelerator to suit your speed.",
        visual: () => S.split(`<g transform="translate(160 140) scale(1.5)">${gearGate([[4, 0], ["N", 2.5], [3, 3]])}</g>` +
          S.text(160, 300, "4th → 3rd", { size: 22, fill: "#b91c1c", a: "fade@3+0.5" }),
          "Changing down", ["Accelerator off + clutch down together", "Shift to the next lower gear", "Ease the clutch up, accelerator to suit speed", "Almost stopped? Engage 1st"], { start: 1, gap: 2.6 }) },

      { id: "skip-down", title: "Skipping gears on the way down",
        text: "If your speed has dropped a lot, the next lower gear may not pull the car smoothly. Then change straight down to the right gear, for example from fourth to second, or from third to first.",
        visual: () => S.split(`<g transform="translate(160 140) scale(1.5)">${gearGate([[4, 0], ["N", 2], [2, 2.6], [3, 7], ["N", 8.5], [1, 9.1]])}</g>` +
          S.text(160, 300, "4th → 2nd", { size: 22, fill: "#b91c1c", a: "show@2.6+4.4" }) +
          S.text(160, 300, "3rd → 1st", { size: 22, fill: "#b91c1c", a: "show@9.1+99" }),
          "Big drop in speed?", ["The next gear down may lack power", "Go straight to the right gear", "e.g. 4th → 2nd, or 3rd → 1st"], { start: 1, gap: 2.8 }) },

      { id: "analytical", title: "Perceive, decide, react",
        text: "We never react instantly. Your brain first has to make sense of what it sees, then decide what to do. So always set your speed to give yourself enough time to perceive, decide and react as traffic keeps changing.",
        visual: () => chain() },

      { id: "analytical-demo", title: "Analytical driving in action",
        text: "Here's how it plays out. First you notice something ahead and ease off the accelerator. Next, it's a pedestrian, who might cross, so your foot moves over the brake. Then they step out: you give way without startling them, slowing further or stopping.",
        visual: () => S.grass(
          `<rect x="0" y="0" width="640" height="118" fill="#cbd5e1"/>` + S.roadH(180, 120) +
          trip("pd", [
            { d: "M470 100 L471 100", t: [0, 0.1], v: S.walker() },
            { d: "M471 100 L471 250", t: [11, 4], v: S.walker() }]) +
          trip("ad", [
            { d: "M-40 150 L170 150", t: [0.3, 4.5], v: S.car(ME) },
            { d: "M170 150 L300 150", t: [5.5, 5], v: S.car(ME, { brake: true }) },
            { d: "M300 150 L380 150", t: [11, 4], v: S.car(ME, { brake: true }) }]) +
          S.label(320, 300, "1st: What's that? → ease off the accelerator", { a: "show@1+4.5", size: 15 }) +
          S.label(320, 300, "2nd: A pedestrian. Will they cross? → foot over the brake", { a: "show@5.5+5.5", size: 15 }) +
          S.label(320, 300, "3rd: Crossing! → give way, slow further or stop", { a: "show@11+99", size: 15, bg: "#b91c1c" })) },

      { id: "stop-from-top", title: "Stopping from top gear",
        text: "To stop smoothly from fourth or fifth gear: look ahead for a safe spot, check the rear-view mirror, signal, and check your blind spot. When it's safe, pull over to the edge. Brake harder at first, then lighter as you near your stopping point.",
        visual: () => S.points("Stopping from 4th or 5th", [
          { t: "Look ahead for a safe place to stop", icon: "👀" },
          { t: "Check the rear-view mirror", icon: "🪞" },
          { t: "Signal your intention", icon: "💡" },
          { t: "Check your blind spot", icon: "↩️" },
          { t: "Pull over to the edge when safe", icon: "⬅️" },
          { t: "Brake firmer at first, lighter near the end", icon: "🛑" }], { gap: 2.2 }) },

      { id: "braking-curve", title: "Correct and incorrect braking",
        text: "Good braking means pressing early, pressing firmly, then easing off gradually, shown in green. Poor braking, in red, is pressing late and hard, then having to press harder and harder still as the stopping point rushes up.",
        visual: () => brakeGraph() },

      { id: "engine-brake", title: "The engine-brake",
        text: "When you're moving and suddenly take your foot off the accelerator, the engine slows and drags on the wheels. That's called engine-braking. It stops working the moment you press the clutch down, because the engine is no longer connected.",
        visual: () => S.compare("Engine-brake", [
          { h: "Happens when…", tone: "good", items: ["The car is moving", "You suddenly lift off the accelerator", "Falling engine revs slow the wheels"] },
          { h: "Lost when…", tone: "bad", items: ["The clutch pedal is pressed down"] }]) },

      { id: "hills", title: "Engine-braking down hills",
        text: "The lower the gear, the stronger the engine-brake. That's really useful downhill. Use third on a gentle slope and second on a steep one. On a short, steep slope, use first gear together with the footbrake.",
        visual: () => S.svg(
          [[0, "3rd gear", "Gradual slope", 40], [1, "2nd gear", "Steep slope", 75], [2, "1st + footbrake", "Short & steep", 110]].map(([i, g, t, drop]) => {
            const x = 30 + i * 205;
            return `<g${A(`slide@${(0.8 + i * 2.5).toFixed(1)}+0.5`)}>
              <polygon points="${x},${150} ${x + 180},${150 + drop} ${x + 180},300 ${x},300" fill="#94a3b8"/>
              <line x1="${x}" y1="150" x2="${x + 180}" y2="${150 + drop}" stroke="#334155" stroke-width="4"/>
              <g transform="translate(${x + 70} ${150 + drop * 70 / 180 - 14}) rotate(${(Math.atan2(drop, 180) * 180 / Math.PI).toFixed(1)})">${S.car(ME)}</g>
              <text x="${x + 90}" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#1d4ed8" ${FONT}>${g}</text>
              <text x="${x + 90}" y="330" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a" ${FONT}>${t}</text></g>`;
          }).join("") + S.text(320, 40, "Lower gear = stronger engine-brake", { size: 22, a: "fade@0.2+0.5" }), "#f8fafc") },

      { id: "engine-brake-why", title: "Why use the engine-brake",
        text: "Engine-braking has three benefits. Combined with the footbrake, it stops you more effectively. The car is less likely to skid. And on a long steep descent, your brake linings won't fade.",
        visual: () => S.points("Benefits of engine-braking", [
          { t: "More effective braking together with the footbrake", icon: "💪" },
          { t: "The car is unlikely to skid", icon: "🛞" },
          { t: "Brake linings won't 'fade' on long steep slopes", icon: "⛰️" }], { gap: 2.6 }) },

      { id: "bends-think", title: "Reading a bend",
        text: "Before a bend, observe three things: your speed and distance from it, how sharply it curves, and the traffic ahead. Then decide on a suitable speed and gear, the line you'll take, and what you'll do after the bend.",
        visual: () => S.compare("Approaching a bend", [
          { h: "Observe", tone: "info", items: ["Your speed and distance before the bend", "How sharp the curve is", "The traffic ahead"] },
          { h: "Decide", tone: "good", items: ["A suitable speed and gear", "Your path through the bend", "What to do after the bend"] }]) },

      { id: "gradual-bend", title: "A gradual bend: a, b, c",
        text: "For a gradual bend: at a, think about speed and distance, ease off the accelerator, and change down, usually to third. At b, keep a light, steady accelerator, stay in the centre of your lane, and keep your body still. At c, look far ahead, accelerate as the wheel straightens if traffic allows, and change up.",
        visual: () => S.grass(
          curveRoad("M-40 140 L200 140 C400 140 470 220 470 400") +
          S.route("gb", "M-40 110 L200 110 C420 110 500 220 500 400") +
          S.mover("gb", S.car(ME), "move@0.5+21") +
          mark(150, 60, "a", "pop@1+0.4") + mark(410, 130, "b", "pop@9+0.4") + mark(570, 300, "c", "pop@16.5+0.4") +
          S.label(180, 230, "a: off the gas, change down (usually 3rd)", { a: "show@1+8", size: 14 }) +
          S.label(180, 230, "b: light steady gas, centre of lane, body still", { a: "show@9+7.5", size: 14 }) +
          S.label(180, 230, "c: look far ahead, accelerate, change up", { a: "show@16.5+99", size: 14 })) },

      { id: "sharp-bend", title: "A sharp bend: a, b, c",
        text: "A sharp bend needs more care. At a, ease off and brake if you're still too fast, then change down to third or second. At b, keep a light steady accelerator and do not brake. At c, look far ahead, accelerate once the front wheels are straight, and change up.",
        visual: () => S.points("Sharp bend", [
          { t: "a: Off the accelerator; brake if still too fast", icon: "🅰️" },
          { t: "a: Change down to 3rd or 2nd", icon: "⚙️" },
          { t: "b: Light, steady accelerator. Don't brake here!", icon: "🅱️" },
          { t: "b: Adjust your line; keep your body steady", icon: "🎯" },
          { t: "c: Look far ahead; accelerate once the wheels are straight; change up", icon: "©️" }], { gap: 2.6 }) },

      { id: "sharp-right", title: "Sharp right-hand bend: keep left",
        text: "Your line matters in a sharp bend. On a right-hand bend, keep close to the left edge. It gives you a better view around the corner.",
        visual: () => S.grass(
          curveRoad("M200 400 L200 230 C200 120 260 90 380 90 L680 90") +
          `<g fill="#15803d"><circle cx="300" cy="200" r="34"/><circle cx="350" cy="175" r="26"/><circle cx="270" cy="240" r="22"/></g>` +
          S.route("sr", "M155 400 L155 230 C155 85 240 46 380 46 L680 46") +
          S.mover("sr", S.car(ME), "move@0.5+7") +
          S.label(470, 220, "Right-hand bend: keep close to the left", { a: "fade@1+0.5", size: 15 }) +
          S.label(470, 260, "→ wider field of vision", { a: "fade@3+0.5", size: 15, bg: "#15803d" })) },

      { id: "sharp-left", title: "Sharp left-hand bend: near the centre line",
        text: "On a left-hand bend, it's the other way round: keep near the centre line, which again opens up your view of what's coming.",
        visual: () => S.grass(
          curveRoad("M440 400 L440 230 C440 120 380 90 260 90 L-40 90") +
          `<g fill="#15803d"><circle cx="340" cy="200" r="34"/><circle cx="290" cy="175" r="26"/><circle cx="370" cy="240" r="22"/></g>` +
          S.route("sl", "M428 400 L428 230 C428 135 370 102 260 102 L-40 102") +
          S.mover("sl", S.car(ME), "move@0.5+7") +
          S.label(170, 220, "Left-hand bend: keep near the centre line", { a: "fade@1+0.5", size: 15 })) },

      { id: "recap", title: "Recap",
        text: "Recap: change up at about 20, 35 and 45. Change down when you fall below a gear's range. Brake early, then ease off. Use low gears downhill. In a sharp bend, slow down before it and never brake in the middle.",
        visual: () => S.points("Remember", [
          { t: "Up through the gears: about 15–20, 30–35, 40–45 km/h", icon: "⚙️" },
          { t: "Speed falls below a gear's range: change down", icon: "⬇️" },
          { t: "Brake early and firmly, then ease off gradually", icon: "🛑" },
          { t: "Engine-brake downhill; clutch down cancels it", icon: "⛰️" },
          { t: "Bends: slow before, steady through, accelerate out", icon: "↪️" }], { gap: 2.2 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "When bringing your car to a stop from top gear, how should the brake pressure change?",
        o: ["Light at first, then harder as you near the stopping point", "Firmer at first, then lighter as you near the stopping point", "The same steady pressure all the way", "Pump the brake on and off rapidly"], a: 1,
        e: "Brake early and firmly, then reduce pressure gradually as you approach the stop. Late braking that gets harder and harder is the wrong way.",
        ref: "FTT p.31" },
    ],

    cards: [
      { f: "Three ways to judge your speed for gear selection?", b: "Engine sound, the moving scenery, and an occasional glance at the speedometer.", ref: "FTT p.29" },
      { f: "1st gear: accelerate to about…?", b: "15–20 km/h.", ref: "FTT p.29" },
      { f: "2nd gear: accelerate to about…?", b: "30–35 km/h.", ref: "FTT p.29" },
      { f: "3rd gear: accelerate to about…?", b: "40–45 km/h. The clutch comes up in one continuous motion.", ref: "FTT p.29" },
      { f: "Speed has dropped drastically in 4th. Which gear?", b: "Change down to the appropriate gear, e.g. 4th → 2nd (or 3rd → 1st).", ref: "FTT p.30" },
      { f: "Why adjust your speed to traffic?", b: "To give yourself time to perceive, decide and react. We never react instantly.", ref: "FTT p.30" },
      { f: "Correct braking?", b: "Press early, press firmly, then reduce pressure gradually.", ref: "FTT p.32" },
      { f: "What is engine-braking?", b: "The braking effect when you suddenly lift off the accelerator while moving. It stops when the clutch is pressed.", ref: "FTT p.32" },
      { f: "Gears for going downhill?", b: "Gradual: 3rd. Steep: 2nd. Short and steep: 1st plus the footbrake.", ref: "FTT p.33" },
      { f: "Three benefits of engine-braking?", b: "Better braking with the footbrake, less chance of skidding, brake linings don't fade on long slopes.", ref: "FTT p.33" },
      { f: "Gradual bend at 'a': which gear?", b: "Ease off the accelerator and change down, usually to 3rd.", ref: "FTT p.35" },
      { f: "Sharp bend at 'b' (in the bend)?", b: "Light steady accelerator. Don't brake.", ref: "FTT p.36" },
      { f: "Your line in a sharp bend?", b: "Right-hand bend: keep close to the left. Left-hand bend: keep near the centre line.", ref: "FTT p.36" },
    ],

    questions: [
      { q: "Which of these helps you judge the speed of your car when choosing a gear?", o: ["The temperature gauge", "The fuel gauge", "The sound of the engine", "The colour of the traffic lights"], a: 2,
        e: "Use the engine sound, the scenery moving past and an occasional glance at the speedometer.", ref: "FTT p.29", see: "gear-sense" },
      { q: "In first gear, you should accelerate evenly until you reach about…", o: ["15–20 km/h", "5–10 km/h", "30–35 km/h", "40–45 km/h"], a: 0,
        e: "First gear takes you up to roughly 15–20 km/h before you change up to second.", ref: "FTT p.29", see: "first-gear" },
      { q: "Roughly what speed should you build up to in second gear before changing to third?", o: ["15–20 km/h", "40–45 km/h", "50–65 km/h", "30–35 km/h"], a: 3,
        e: "Second gear is used up to about 30–35 km/h.", ref: "FTT p.29", see: "second-gear" },
      { q: "Traffic conditions don't let you reach the speed needed to change up a gear. What should you do?", o: ["Change up anyway to save fuel", "Control the accelerator, match the traffic, and change up when conditions permit", "Overtake so you can reach the right speed", "Change down to first gear"], a: 1,
        e: "Don't force it. Adjust your speed to the traffic and change up once conditions allow.", ref: "FTT p.30", see: "traffic-limits" },
      { q: "You're in 4th gear and your speed drops drastically. What is the right action?", o: ["Change down one gear at a time to 3rd only", "Stay in 4th and press harder on the accelerator", "Change down directly to a suitable gear, such as 2nd", "Shift into neutral and coast"], a: 2,
        e: "After a big drop in speed the next gear down may not have enough power, so go straight to the appropriate gear, e.g. 4th to 2nd.", ref: "FTT p.30", see: "skip-down" },
      { q: "Why should you adjust your speed to changing traffic situations?", o: ["To give yourself enough time to perceive, decide and react", "Because drivers react instantly to what they see", "So you can change gear less often", "To use less brake fluid"], a: 0,
        e: "We need time to understand what we see and decide what to do before we act, so speed must leave room for that.", ref: "FTT p.30", see: "analytical" },
      { q: "When is the engine-brake produced?", o: ["When you press the clutch while moving", "When you suddenly take your foot off the accelerator while moving", "When the handbrake is pulled up", "When you switch the engine off"], a: 1,
        e: "Lifting off the accelerator while moving drops the engine revs, which slows the wheels. That's engine-braking.", ref: "FTT p.32", see: "engine-brake" },
      { q: "What makes the engine-brake stop working?", o: ["Driving downhill", "Being in a low gear", "Pressing the clutch pedal down", "Using the footbrake at the same time"], a: 2,
        e: "With the clutch down the engine is disconnected from the wheels, so there's no engine-braking.", ref: "FTT p.33", see: "engine-brake" },
      { q: "You're going down a short, steep slope. How should you control your speed?", o: ["3rd gear only", "Neutral and the footbrake", "2nd gear only", "1st gear together with the footbrake"], a: 3,
        e: "The lower the gear, the stronger the engine-brake. On a short steep slope, combine 1st gear with the footbrake.", ref: "FTT p.33", see: "hills" },
      { q: "Which is an advantage of using the engine-brake on a long, steep downhill?", o: ["The brake linings won't fade", "You can drive in a higher gear", "It saves wear on the clutch", "It lets you go faster safely"], a: 0,
        e: "Engine-braking takes load off the footbrake, so the brake linings don't fade on a long steep descent.", ref: "FTT p.33", see: "engine-brake-why" },
      { q: "You're in the middle of a sharp bend (point 'b'). What should you do?", o: ["Brake firmly to reduce speed", "Change down a gear", "Keep a light, steady accelerator and don't brake", "Accelerate hard to get through quickly"], a: 2,
        e: "Do your slowing and gear change before the bend. Inside it, keep a light steady accelerator and don't apply the brakes.", ref: "FTT p.36", see: "sharp-bend" },
      { q: "When taking a sharp left-hand bend, where should you position your car?", o: ["Close to the left edge", "Near the centre line", "Straddling the centre line", "In the middle of the left lane, never moving"], a: 1,
        e: "On a left-hand bend keep near the centre line; on a right-hand bend keep close to the left. Both give you a better view.", ref: "FTT p.36", see: "sharp-left" },
    ],
  });
})();
