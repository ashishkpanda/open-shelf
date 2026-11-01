// FTT Chapter 2: Automatic transmission, switches, meters & warning lights (FTT printed pp. 13–20)
(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers (our own simple artwork) ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const ME = "#2563eb";
  const ROAD = "#475569", LINE = "#f8fafc";
  const sc = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;
  const rad = d => (d - 90) * Math.PI / 180; // clock-style angle: 0 = up, clockwise positive
  const px = (r, d) => (r * Math.cos(rad(d))).toFixed(1), py = (r, d) => (r * Math.sin(rad(d))).toFixed(1);

  // A vehicle that travels several legs, pausing between them. legs: [{ d, t:[start,dur], v }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }
  // Show a sequence of frames one after another: frames [[svg, start]], last one stays
  const frames = list => list.map(([svg, t], i) => {
    const end = i < list.length - 1 ? list[i + 1][1] : 999;
    return `<g${A(`show@${t}+${+(end - t).toFixed(2)}`)}>${svg}</g>`;
  }).join("");

  // Pedal (front view)
  const pedal = (w, h, fill = "#334155") => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="#0f172a" stroke-width="2"/>
    ${[...Array(Math.floor(h / 12))].map((_, i) => `<line x1="${-w / 2 + 6}" y1="${-h / 2 + 8 + i * 12}" x2="${w / 2 - 6}" y2="${-h / 2 + 8 + i * 12}" stroke="#64748b" stroke-width="2"/>`).join("")}`;

  // Automatic selector: slot from P (top) to L (bottom), x = 320
  const SEL = ["P", "R", "N", "D", "L"], SY = i => 70 + i * 55;
  const selector = (hi = []) => `
    <rect x="230" y="30" width="180" height="300" rx="24" fill="#1f2937"/>
    <line x1="320" y1="${SY(0)}" x2="320" y2="${SY(4)}" stroke="#64748b" stroke-width="20" stroke-linecap="round"/>
    ${SEL.map((l, i) => `<text x="372" y="${SY(i) + 9}" font-size="26" font-weight="800" fill="${hi.includes(l) ? "#fbbf24" : "#e2e8f0"}" text-anchor="middle" ${FONT}>${l}</text>`).join("")}`;
  const knob = `<circle r="17" fill="#f59e0b" stroke="#fff" stroke-width="3"/>`;

  // Gear indicator readout (a little dashboard box)
  const gearBox = (x, y, g) => `<g transform="translate(${x} ${y})"><rect x="-38" y="-30" width="76" height="60" rx="10" fill="#0f172a" stroke="#fbbf24" stroke-width="3"/>
    <text y="12" text-anchor="middle" font-size="32" font-weight="800" fill="#fbbf24" ${FONT}>${g}</text></g>`;

  // Round gauge with an arc from -120° to +120°; needle at angle a (clock degrees)
  const dial = (r, ticks, label) => `
    <circle r="${r}" fill="#0f172a" stroke="#94a3b8" stroke-width="4"/>
    <path d="M${px(r - 10, -120)} ${py(r - 10, -120)} A${r - 10} ${r - 10} 0 1 1 ${px(r - 10, 120)} ${py(r - 10, 120)}" stroke="#334155" stroke-width="6" fill="none"/>
    ${ticks.map(([d, t]) => `<line x1="${px(r - 8, d)}" y1="${py(r - 8, d)}" x2="${px(r - 18, d)}" y2="${py(r - 18, d)}" stroke="#e2e8f0" stroke-width="3"/>
      ${t ? `<text x="${px(r - 32, d)}" y="${+py(r - 32, d) + 5}" text-anchor="middle" font-size="${Math.max(10, r / 6)}" font-weight="700" fill="#e2e8f0" ${FONT}>${t}</text>` : ""}`).join("")}
    <text y="${r * 0.55}" text-anchor="middle" font-size="${Math.max(10, r / 7)}" font-weight="700" fill="#94a3b8" ${FONT}>${label}</text>`;
  const needle = (r, a, color = "#ef4444") => `<line x1="0" y1="0" x2="${px(r * 0.78, a)}" y2="${py(r * 0.78, a)}" stroke="${color}" stroke-width="4" stroke-linecap="round"/><circle r="6" fill="${color}"/>`;
  // Animated needle: list of [angle, time]
  const sweep = (r, steps, color) => frames(steps.map(([a, t]) => [needle(r, a, color), t]));

  // ----- warning-light icons, drawn about 0,0 in a ~100-unit tile -----
  const tile = (g) => `<rect x="-48" y="-48" width="96" height="96" rx="16" fill="#0f172a"/>${g}`;
  const RED = "#ef4444", BLUE = "#3b82f6", GREEN = "#22c55e";
  const ICON = {
    highBeam: () => tile(`<path d="M-4 -20 Q24 -20 24 0 Q24 20 -4 20 Z" fill="none" stroke="${BLUE}" stroke-width="5"/>
      <path d="M-12 -14 H-34 M-12 -5 H-34 M-12 4 H-34 M-12 13 H-34" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>`),
    door: () => tile(`<rect x="-14" y="-32" width="28" height="64" rx="9" fill="none" stroke="${RED}" stroke-width="5"/>
      <path d="M-14 -4 L-32 8" stroke="${RED}" stroke-width="5" stroke-linecap="round"/><path d="M14 -4 L32 8" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`),
    brake: () => tile(`<circle r="20" fill="none" stroke="${RED}" stroke-width="5"/>
      <path d="M-28 -18 A32 32 0 0 0 -28 18 M28 -18 A32 32 0 0 1 28 18" fill="none" stroke="${RED}" stroke-width="5"/>
      <path d="M0 -11 V3" stroke="${RED}" stroke-width="6" stroke-linecap="round"/><circle cy="11" r="3.5" fill="${RED}"/>`),
    oil: () => tile(`<path d="M-30 -2 H6 L22 -12 L34 -8 L12 14 H-30 Z" fill="none" stroke="${RED}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M-20 -2 V-10 H-8 V-2" fill="none" stroke="${RED}" stroke-width="5"/><path d="M36 4 q-4 8 0 10 q4 -2 0 -10" fill="${RED}"/>`),
    battery: () => tile(`<rect x="-32" y="-16" width="64" height="38" rx="4" fill="none" stroke="${RED}" stroke-width="5"/>
      <rect x="-24" y="-24" width="12" height="8" fill="${RED}"/><rect x="12" y="-24" width="12" height="8" fill="${RED}"/>
      <path d="M-24 3 H-10 M17 3 H31 M24 -4 V10" stroke="${RED}" stroke-width="5"/>`),
    signal: () => tile(`<polygon points="-40,0 -20,-16 -20,-6 -8,-6 -8,6 -20,6 -20,16" fill="${GREEN}"/>
      <polygon points="40,0 20,-16 20,-6 8,-6 8,6 20,6 20,16" fill="${GREEN}"/>`),
    hazard: () => `<rect x="-48" y="-48" width="96" height="96" rx="16" fill="#dc2626"/>
      <polygon points="0,-30 30,24 -30,24" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>
      <polygon points="0,-12 13,13 -13,13" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`,
    demister: () => tile(`<rect x="-30" y="-24" width="60" height="38" rx="6" fill="none" stroke="#f59e0b" stroke-width="5"/>
      <path d="M-14 26 q-5 -6 0 -12 q5 -6 0 -12 M0 26 q-5 -6 0 -12 q5 -6 0 -12 M14 26 q-5 -6 0 -12 q5 -6 0 -12" fill="none" stroke="#f59e0b" stroke-width="4"/>
      <text y="-1" text-anchor="middle" font-size="14" font-weight="800" fill="#f59e0b" ${FONT}>REAR</text>`),
  };

  // Ignition dial with the key at one of five positions
  const IGN = [["LOCK", -70], ["OFF", -35], ["ACC", 0], ["ON", 35], ["START", 70]];
  const ignDial = () => `<circle r="95" fill="#1f2937" stroke="#94a3b8" stroke-width="4"/>
    ${IGN.map(([l, d]) => `<text x="${px(118, d)}" y="${+py(118, d) + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#0f172a" ${FONT}>${l}</text>
      <line x1="${px(80, d)}" y1="${py(80, d)}" x2="${px(94, d)}" y2="${py(94, d)}" stroke="#e2e8f0" stroke-width="4"/>`).join("")}
    <circle r="40" fill="#475569"/>`;
  const key = d => `<g transform="rotate(${d})"><rect x="-8" y="-70" width="16" height="70" rx="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
    <rect x="-24" y="-96" width="48" height="34" rx="10" fill="#334155" stroke="#0f172a" stroke-width="2"/></g>`;

  // Headlight beam from a car pointing right at x,y
  const beam = (x, y, len, spread, op = 0.35) => `<polygon points="${x},${y - 8} ${x + len},${y - spread} ${x + len},${y + spread} ${x},${y + 8}" fill="#fde047" opacity="${op}"/>`;

  SGDT.addChapter("ftt", {
    n: 2,
    title: "Automatic transmission, switches, meters & warning lights",
    pages: "13–20",
    summary: "How an automatic gearbox works (P, R, N, D, L and kick-down), the switches you'll use every drive, and what the meters and warning lights on the instrument panel are telling you.",
    targetMin: 7,

    scenes: [
      { id: "intro", title: "Chapter 2",
        text: "This chapter covers automatic cars, the switches you'll use on every drive, and the meters and warning lights on your instrument panel, including what it means when a light refuses to go off.",
        visual: () => S.title("Chapter 2 · Operation of vehicle controls", "Automatics, switches & warning lights", "P R N D L · kick-down · ignition · lights · indicators · gauges · warning lights") },

      { id: "auto-intro", title: "No clutch pedal",
        text: "An automatic car has no clutch pedal. Instead, it senses when a higher or lower gear is needed and changes by itself, based on road speed and the load on the engine. That makes driving physically easier and leaves you more attention for the road.",
        visual: () => S.split(
          `<rect x="0" y="0" width="320" height="360" fill="#cbd5e1"/>` +
          S.at(115, 200, sc(2, pedal(46, 34)), "pop@0.8+0.5") + S.at(215, 190, sc(2, pedal(26, 50)), "pop@1.4+0.5") +
          S.text(115, 290, "Brake", { size: 18, a: "fade@1+0.4" }) + S.text(215, 290, "Accelerator", { size: 18, a: "fade@1.6+0.4" }) +
          S.text(160, 60, "Only 2 pedals", { size: 22, weight: 800, a: "fade@2+0.5" }),
          "Automatic transmission", ["No clutch pedal", "Picks the gear from road speed and engine load", "Easier driving: more time to watch the road"], { start: 2, gap: 4 }) },

      { id: "auto-logic", title: "How it chooses gears",
        text: "Generally, an automatic changes up as your speed rises and down as it falls. It also reads the engine load, so it may change down for a climb. But on a long, steep downhill, speed is steady and load is light, so it may not pick the low gear you need. That's when you must use the controls yourself.",
        visual: () => S.compare("The automatic decides…", [
          { h: "Usually right", tone: "good", items: ["Speed rising → changes up", "Speed falling → changes down", "Heavy load, like going uphill → changes down"] },
          { h: "Can get it wrong", tone: "bad", items: ["Long, steep downhill", "Speed constant, load light", "It may not choose the low gear you need"] }], { gap: 5 }) },

      { id: "selector", title: "P, R, N, D", dur: 15,
        text: "Most automatics have a small selector lever. The four basic positions, in this order, are P for Park, R for Reverse, N for Neutral and D for Drive. With the engine running, you move the selector between the driving and reversing positions.",
        visual: () => S.svg(selector(["P", "R", "N", "D"]) +
          trip("sl", [
            { d: `M320 ${SY(0)} L320 ${SY(0) + 1}`, t: [0.5, 0.2], v: knob },
            { d: `M320 ${SY(0)} L320 ${SY(1)}`, t: [3.5, 1], v: knob },
            { d: `M320 ${SY(1)} L320 ${SY(2)}`, t: [5.5, 1], v: knob },
            { d: `M320 ${SY(2)} L320 ${SY(3)}`, t: [7.5, 1], v: knob }]) +
          S.label(130, SY(0), "Park", { a: "fade@1+0.5" }) + S.label(130, SY(1), "Reverse", { a: "fade@4+0.5" }) +
          S.label(130, SY(2), "Neutral", { a: "fade@6+0.5" }) + S.label(130, SY(3), "Drive", { a: "fade@8+0.5", bg: "#15803d" }), "#e2e8f0") },

      { id: "drive", title: "Driving in D", dur: 18,
        text: "Start the engine with the selector at P. Move it to D, release the brakes and press the accelerator, and off you go. The car keeps going, changing gears as needed, as long as you keep enough pressure on the pedal. Ease off and it slows, changes down and eventually stops, except downhill.",
        visual: () => S.grass(
          S.roadH(220, 120) +
          S.route("dv", "M60 190 L560 190") + S.mover("dv", S.car(ME), "move@3+11") +
          frames([[gearBox(560, 70, "P"), 0], [gearBox(560, 70, "D1"), 2.5], [gearBox(560, 70, "D2"), 6], [gearBox(560, 70, "D3"), 9], [gearBox(560, 70, "D2"), 12.5], [gearBox(560, 70, "D1"), 14]]) +
          S.label(220, 60, "Start in P → select D", { size: 15, a: "show@0.5+5" }) +
          S.label(220, 60, "Accelerate: it changes up", { size: 15, a: "show@5.5+6.5" }) +
          S.label(220, 60, "Ease off: slows, changes down", { size: 15, a: "show@12+99" })) },

      { id: "load", title: "Hard acceleration delays upshifts",
        text: "Because it senses engine load as well as speed, heavy acceleration holds off the next upward change until you've built up more speed. Hard acceleration on the flat loads the engine as much as climbing a steep hill. With most automatics, the lower the speed, the smoother the changes.",
        visual: () => S.compare("Speed and load", [
          { h: "Gentle acceleration", tone: "good", items: ["Changes up early", "Lower speed = smoother gear changes"] },
          { h: "Heavy acceleration", tone: "info", items: ["Upshift is delayed until more speed", "Engine load is like climbing a steep hill"] }], { gap: 4.5 }) },

      { id: "l-hold", title: "L: Lock-up or Hold", dur: 17,
        text: "The L position, meaning Lock-up or Hold, keeps you in a low gear or selects a lower one. In heavy, slow traffic, D can keep shifting up and down needlessly. L overrides that and holds the lower gear. Use L, too, to change down for a long, steep downhill.",
        visual: () => S.split(
          `<path d="M-10 70 L330 300" stroke="${ROAD}" stroke-width="80"/><path d="M-10 70 L330 300" stroke="${LINE}" stroke-width="3" stroke-dasharray="18 12"/>
           <path d="M-10 120 L330 350 V360 H-10 Z" fill="#a3e635" opacity=".5"/>` +
          S.route("dh", "M10 72 L300 268") + S.mover("dh", S.car(ME, { brake: false }), "move@2+9") +
          S.at(250, 70, gearBox(0, 0, "L"), "pop@1+0.5") +
          S.text(240, 130, "long steep hill", { size: 15, a: "fade@3+0.5" }),
          "L = Lock-up / Hold", ["Keeps you in a low gear, or selects a lower one", "Heavy slow traffic: stops needless up-and-down changes", "Long steep downhill: use L to change down"], { start: 1.5, gap: 4 }) },

      { id: "l-detail", title: "How L holds gears",
        text: "Many automatics have three forward gears, and L usually holds the middle or lowest one. Select L in second, and most cars hold second above about 10 km/h. If speed drops enough for first gear to come in, L holds first, with no change back to second unless you select D again.",
        visual: () => S.points("L in detail", [
          { t: "Many automatics have 3 forward gears; L holds the middle or the lowest", icon: "⚙️" },
          { t: "L selected in 2nd: holds 2nd above about 10 km/h", icon: "🔢" },
          { t: "Speed drops and 1st comes in: L then holds 1st", icon: "⬇️" },
          { t: "No change back to 2nd until you select D again", icon: "🔁" },
          { t: "Some lock-ups hold any gear; others any except top", icon: "ℹ️" }], { gap: 2.6 }) },

      { id: "kickdown", title: "Kick-down", dur: 17,
        text: "Many automatics have kick-down. Give the accelerator a short, sharp press right down, past the fully open position, and the gearbox drops quickly to the next lower gear. That's handy for quick acceleration, such as overtaking. Ease off the pedal to go back up.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("lk", "M120 150 L380 150") + S.mover("lk", S.lorry(), "move@0+12") +
          trip("kd", [
            { d: "M-40 150 L60 150", t: [0.3, 2.5], v: S.car(ME) },
            { d: "M60 150 C110 150 120 210 170 210 L440 210 C490 210 500 150 550 150 L700 150", t: [3.5, 7], v: S.car(ME, { indicate: "right" }) }]) +
          frames([[gearBox(560, 300, "D3"), 0], [gearBox(560, 300, "D2"), 3.5], [gearBox(560, 300, "D3"), 9.5]]) +
          S.label(240, 50, "Short sharp press, right down", { size: 15, a: "show@3+5" }) +
          S.label(240, 50, "Quick change down → extra power", { size: 15, a: "show@5.5+4" }) +
          S.label(240, 50, "Ease off: back to the higher gear", { size: 15, a: "show@9.5+99", bg: "#15803d" })) },

      { id: "switches", title: "Switches you'll use",
        text: "Now the switches. You'll use seven every day: the ignition, or starter, switch; the direction indicator lever; the windscreen wiper and washer; the horn; the light switch; the hazard warning switch; and the demister.",
        visual: () => S.signGrid("Switches and their usage", [
          { svg: sc(0.9, `<circle r="44" fill="#1f2937"/>` + sc(0.4, key(0))), label: "Ignition" },
          { svg: sc(0.9, ICON.signal()), label: "Indicator lever" },
          { svg: sc(0.9, tile(`<path d="M-34 20 A40 40 0 0 1 34 20" fill="none" stroke="#38bdf8" stroke-width="5"/><path d="M0 22 L-24 -14" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>`)), label: "Wiper & washer" },
          { svg: sc(0.9, tile(`<path d="M-26 -8 H-6 L18 -22 V22 L-6 8 H-26 Z" fill="#f59e0b"/>`)), label: "Horn" },
          { svg: sc(0.9, ICON.highBeam()), label: "Light switch" },
          { svg: sc(0.9, ICON.hazard()), label: "Hazard warning" },
          { svg: sc(0.9, ICON.demister()), label: "Demister" }], { cols: 4, start: 1.5, gap: 1.5 }) },

      { id: "ignition", title: "Starting and stopping the engine",
        text: "Before starting, make sure the handbrake is on, and in an automatic, the selector is at P. Turn the key clockwise to START to start the engine, and anticlockwise to OFF to stop it. Turn it further, to LOCK, to take the key out. It only comes out with the engine off.",
        visual: () => S.compare("Ignition switch", [
          { h: "Before starting", tone: "info", items: ["Handbrake applied", "Automatic: selector at P"] },
          { h: "Using the key", tone: "good", items: ["Start: turn clockwise to START", "Stop: turn anticlockwise to OFF", "Remove: turn further to LOCK", "Key only comes out with the engine off"] }], { gap: 4 }) },

      { id: "ignition-positions", title: "The five key positions", dur: 22,
        text: "With no key in, the steering is locked. Insert the key and turn clockwise. OFF: engine and accessories off, steering free. ACC: power to accessories. ON: power to the ignition system. START: the starter motor turns. Once the engine fires, let go quickly, and the key springs back to ON.",
        visual: () => S.svg(
          `<g transform="translate(200 210)">${ignDial()}${frames([[key(-70), 0], [key(-35), 5], [key(0), 9], [key(35), 12.5], [key(70), 16], [key(35), 19]])}</g>` +
          S.label(490, 180, "LOCK: steering locked", { size: 15, a: "show@0.5+4.5" }) +
          S.label(490, 180, "OFF: all off, steering free", { size: 15, a: "show@5+4" }) +
          S.label(490, 180, "ACC: accessories powered", { size: 15, a: "show@9+3.5" }) +
          S.label(490, 180, "ON: ignition system powered", { size: 15, a: "show@12.5+3.5" }) +
          S.label(490, 180, "START: starter motor turns", { size: 15, a: "show@16+3", bg: "#b91c1c" }) +
          S.label(490, 180, "Release: springs back to ON", { size: 15, a: "show@19+99", bg: "#15803d" }), "#e2e8f0") },

      { id: "indicators", title: "Direction indicators", dur: 13,
        text: "The indicator lever tells other drivers which way you plan to go. Move it in the direction of your turn, and yellow lights at both ends of the car, front and rear, flash. Once the turn is done, the lever returns to its original position by itself.",
        visual: () => S.grass(
          S.roadH(150, 120) + S.roadV(470, 110, { y0: 210 }) +
          trip("ti", [
            { d: "M-40 120 L380 120", t: [0.5, 4], v: S.car(ME, { indicate: "right" }) },
            { d: "M380 120 Q500 120 497 210 L497 400", t: [6, 3], v: S.car(ME, { indicate: "right" }) },
            { d: "M497 400 L497 401", t: [9.2, 0.1], v: S.car(ME) }]) +
          S.label(200, 50, "Yellow lights flash front and rear", { size: 15, a: "fade@1+0.5" }) +
          S.label(200, 300, "Lever self-cancels after the turn", { size: 15, a: "fade@8.5+0.5", bg: "#15803d" })) },

      { id: "wiper-horn", title: "Wipers, washer and horn",
        text: "For the wipers, move the lever down to the speed you want. For the washer, pull the lever towards you or press the button at its end. The horn is usually on the steering wheel's cross bar, and it's there to warn others of danger.",
        visual: () => S.compare("", [
          { h: "Wiper & washer", tone: "info", items: ["Wipers: lever down to choose a speed", "Washer: pull the lever towards you", "…or press the button at its end"] },
          { h: "Horn", tone: "good", items: ["Usually on the steering wheel cross bar", "Used to warn others of impending danger"] }], { gap: 4.5 }) },

      { id: "headlight-hours", title: "When to use headlights",
        text: "All drivers must switch on headlights from 7 pm to 7 am. During the day, if the light is poor, switch them on too. It makes you easier for other drivers to see.",
        say: "All drivers must switch on headlights from seven p m to seven a m. During the day, if the light is poor, switch them on too. It makes you easier for other drivers to see.",
        visual: () => S.fact("7 pm – 7 am", "Headlights on", "And during the day whenever daylight is poor, so others can see you", { bg: "bg-indigo-50", color: "text-indigo-600" }) },

      { id: "light-switch", title: "The light switch",
        text: "The light switch is usually on the end of the indicator lever. Turn it clockwise. The first position lights the parking, tail, number plate and instrument panel lights. The next adds the headlights to all of those.",
        visual: () => S.split(
          `<rect x="20" y="160" width="230" height="40" rx="20" fill="#334155"/>
           <g transform="translate(250 180)"><circle r="44" fill="#1f2937" stroke="#94a3b8" stroke-width="3"/>
             <text x="-6" y="-52" font-size="15" font-weight="800" fill="#0f172a" ${FONT}>OFF</text></g>` +
          frames([[`<line x1="250" y1="180" x2="250" y2="140" stroke="#f8fafc" stroke-width="6"/>`, 0],
            [`<line x1="250" y1="180" x2="285" y2="160" stroke="#fbbf24" stroke-width="6"/>`, 3],
            [`<line x1="250" y1="180" x2="290" y2="195" stroke="#fbbf24" stroke-width="6"/>`, 7]]) +
          S.text(160, 80, "Turn clockwise", { size: 20, weight: 800, a: "fade@1+0.5" }) +
          `<path d="M220 120 A70 70 0 0 1 315 165" stroke="#f59e0b" stroke-width="4" fill="none"${A("draw@1.5+1")}/>` +
          S.text(160, 270, "1: parking, tail, plate, panel", { size: 14, a: "fade@3+0.5" }) +
          S.text(160, 300, "2: + headlights", { size: 14, a: "fade@7+0.5" }),
          "Light switch", ["On the end of the indicator lever", "Position 1: parking, tail, number plate, instrument panel lights", "Position 2: headlights plus all of those"], { start: 1.5, gap: 3 }) },

      { id: "high-low", title: "High beam and low beam", dur: 15,
        text: "Headlights have two settings. At night when visibility is poor, push the lever forward for high beam. In built-up areas, or when you meet oncoming traffic, pull it back for low beam.",
        visual: () => S.svg(
          S.roadH(180, 120) +
          `<g${A("show@0+6")}>${beam(272, 150, 300, 70)}</g><g${A("show@6+99")}>${beam(272, 150, 160, 30, 0.45)}</g>` +
          S.at(250, 150, S.car(ME), "") +
          S.route("oc", "M720 210 L-60 210") + S.mover("oc", S.car("#f59e0b"), "move@4+7") +
          S.label(320, 50, "Dark road: push forward = HIGH", { size: 15, a: "show@0.5+5.5" }) +
          S.label(320, 50, "Oncoming car: pull back = LOW", { size: 15, a: "show@6+99", bg: "#15803d" }), "#0f172a") },

      { id: "hazard-demister", title: "Hazard lights and demister",
        text: "The hazard switch flashes all four indicator lights together, warning others that you've broken down. You can also use it when stopping briefly at the roadside. The demister heats the rear windscreen to clear condensation and stop it misting up.",
        visual: () => S.signGrid("", [
          { svg: ICON.hazard(), label: "Hazard warning switch", sub: "All 4 indicators flash: breakdown or brief roadside stop" },
          { svg: ICON.demister(), label: "Demister", sub: "Heats the rear windscreen to clear and prevent misting" }], { cols: 2, start: 1, gap: 6 }) },

      { id: "cluster", title: "The instrument panel", dur: 20,
        text: "Now the instrument panel. The speedometer shows your speed. The tachometer, or rev counter, shows engine revolutions per minute. The odometer records total distance, and the trip odometer can be reset to measure each trip. Small gauges show fuel and engine temperature.",
        visual: () => S.svg(
          `<rect x="20" y="40" width="600" height="280" rx="60" fill="#1e293b"/>` +
          `<g transform="translate(200 175)"${A("fade@0.5+0.5")}>${dial(105, [[-120, "0"], [-60, "40"], [0, "80"], [60, "120"], [120, "160"]], "km/h")}
            ${sweep(105, [[-120, 0], [-80, 1.5], [-40, 2.5], [-10, 3.5], [10, 4.5]])}
            <rect x="-48" y="50" width="96" height="20" rx="3" fill="#000"/><text y="65" text-anchor="middle" font-size="14" font-weight="700" fill="#22c55e" font-family="monospace">012345</text>
            <rect x="-48" y="74" width="96" height="18" rx="3" fill="#000"${A("pulse@12+3")}/><text y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#fbbf24" font-family="monospace"${A("pulse@12+3")}>TRIP 0042</text></g>` +
          `<g transform="translate(440 175)"${A("fade@5+0.5")}>${dial(95, [[-120, "0"], [-60, "2"], [0, "4"], [60, "6"], [120, "8"]], "x1000 rpm")}
            ${sweep(95, [[-120, 0], [-70, 6], [-40, 7], [-60, 8]], "#f97316")}</g>` +
          `<g transform="translate(570 115)"${A("fade@15+0.5")}>${dial(38, [[-120, "E"], [120, "F"]], "fuel")}${needle(38, 60, "#fbbf24")}</g>` +
          `<g transform="translate(570 245)"${A("fade@16.5+0.5")}>${dial(38, [[-120, "C"], [120, "H"]], "temp")}${needle(38, -10, "#fbbf24")}</g>` +
          S.label(200, 30, "Speedometer", { size: 14, a: "fade@1+0.5" }) +
          S.label(430, 30, "Tachometer (rev counter)", { size: 14, a: "fade@5.5+0.5" }) +
          S.label(200, 345, "Odometer · Trip odometer (resettable)", { size: 14, a: "fade@10+0.5" })) },

      { id: "temp-gauge", title: "The temperature gauge",
        text: "As the engine warms up, the temperature needle moves from C towards H. If it swings past the normal range, the engine is overheating.",
        visual: () => S.split(
          `<g transform="translate(160 190)">${dial(120, [[-120, "C"], [-40, ""], [40, ""], [120, "H"]], "engine temp")}
            <path d="M${px(100, -40)} ${py(100, -40)} A100 100 0 0 1 ${px(100, 40)} ${py(100, 40)}" stroke="#22c55e" stroke-width="10" fill="none"/>
            <path d="M${px(100, 60)} ${py(100, 60)} A100 100 0 0 1 ${px(100, 118)} ${py(100, 118)}" stroke="#ef4444" stroke-width="10" fill="none"/>
            ${sweep(120, [[-120, 0], [-70, 1.5], [-20, 2.5], [0, 3.5], [75, 6], [100, 6.6]], "#fbbf24")}</g>` +
          S.text(160, 50, "Overheating!", { size: 22, weight: 800, fill: "#b91c1c", a: "pop@6.5+0.5" }),
          "Temperature gauge", ["Needle moves from C to H as the engine warms", "Beyond the normal range = engine overheating"], { start: 1.5, gap: 3 }) },

      { id: "warning-lights", title: "Indicator and warning lights", dur: 18,
        text: "These are the panel lights. The signal indicators flicker for your chosen direction, and both flash together with the hazards on. The high beam light shows your headlights are on high. The door light means a door isn't properly shut. Then come the brake, oil pressure and battery warnings.",
        visual: () => S.signGrid("Indicator and warning lights", [
          { svg: ICON.signal(), label: "Signal indicators", sub: "Both flash with hazards on" },
          { svg: ICON.highBeam(), label: "High beam", sub: "Headlights on high" },
          { svg: ICON.door(), label: "Door", sub: "A door isn't properly shut" },
          { svg: ICON.brake(), label: "Brake" },
          { svg: ICON.oil(), label: "Oil pressure" },
          { svg: ICON.battery(), label: "Battery" }], { cols: 3, start: 1, gap: 2.4 }) },

      { id: "warning-stay-on", title: "When a light stays on", dur: 24,
        text: "Brake, oil and battery lights all come on when you turn the key to ON. The brake light goes off once the handbrake is released. If it stays on, brake fluid is below the proper level. If the oil light stays on after the engine starts, engine oil is low. If the battery light stays on, the charging system is faulty.",
        visual: () => S.svg(
          [["brake", "Brake", "Off once handbrake is released", "Stays on: brake fluid below level", 3],
            ["oil", "Oil pressure", "Off after the engine starts", "Stays on: engine oil below level", 9],
            ["battery", "Battery", "Off once the engine starts", "Stays on: charging system faulty", 15]].map(([k, n, ok, bad, t], i) => {
            const y = 70 + i * 105;
            return `<g${A(`slide@${t}+0.5`)}><g transform="translate(70 ${y}) scale(0.75)">${ICON[k]()}</g>
              <text x="130" y="${y - 12}" font-size="20" font-weight="800" fill="#0f172a" ${FONT}>${n}</text>
              <text x="130" y="${y + 14}" font-size="15" font-weight="600" fill="#15803d" ${FONT}>Normal: on at ON, ${ok.toLowerCase()}</text>
              <text x="130" y="${y + 38}" font-size="16" font-weight="800" fill="#b91c1c" ${FONT}${A(`fade@${t + 2.5}+0.5`)}>${bad}</text></g>`;
          }).join(""), "#ffffff") },

      { id: "recap", title: "Recap",
        text: "Recap. Automatics have no clutch: P, R, N, D, with L to hold a low gear and kick-down for quick acceleration. Start with the handbrake on and the selector at P. Headlights on from 7 pm to 7 am. And a brake, oil or battery light that stays on means trouble.",
        say: "Recap. Automatics have no clutch: P, R, N, D, with L to hold a low gear and kick-down for quick acceleration. Start with the handbrake on and the selector at P. Headlights on from seven p m to seven a m. And a brake, oil or battery light that stays on means trouble.",
        visual: () => S.points("Chapter 2 recap", [
          { t: "Automatic: no clutch; P-R-N-D in that order", icon: "🅿️" },
          { t: "L holds a low gear: slow traffic, long steep downhill", icon: "⛰️" },
          { t: "Kick-down: sharp press past full → next lower gear", icon: "⚡" },
          { t: "Start: handbrake on, selector at P; key only out with engine off", icon: "🔑" },
          { t: "Headlights 7 pm–7 am; push forward high, pull back low", icon: "💡" },
          { t: "Brake / oil / battery light stays on = fault", icon: "⚠️" }], { gap: 2 }) },
    ],

    checkpoints: [
      { after: "kickdown",
        q: "You're driving an automatic in D and need a burst of acceleration to overtake. What does kick-down do?",
        o: ["Locks the car in top gear", "Changes quickly to the next lower gear", "Switches the car into Neutral", "Engages the handbrake"], a: 1,
        e: "A short, sharp press right down past the fully open position makes the gearbox drop quickly to the next lower gear for extra acceleration.",
        ref: "FTT p.14" },
      { after: "recap",
        q: "After you start the engine, the oil pressure warning light stays on. What does this indicate?",
        o: ["The handbrake is still applied", "A door isn't properly shut", "The engine's lubricating oil is below the prescribed level", "The headlights are on high beam"], a: 2,
        e: "The oil light comes on with the ignition at ON. If it doesn't go off once the engine is running, the engine oil is below the proper level.",
        ref: "FTT p.20" },
    ],

    cards: [
      { f: "Which pedal does an automatic car NOT have?", b: "The clutch pedal.", ref: "FTT p.13" },
      { f: "What does an automatic base its gear changes on?", b: "Road speed and the load on the engine.", ref: "FTT p.13" },
      { f: "The four basic selector positions, in order?", b: "P (Park), R (Reverse), N (Neutral), D (Drive).", ref: "FTT p.13" },
      { f: "When should you use L (Lock-up / Hold)?", b: "To hold a low gear in heavy slow traffic, or to change down for a long steep downhill.", ref: "FTT p.14" },
      { f: "Kick-down?", b: "Short sharp press right down past full throttle: quick change to the next lower gear (e.g. for overtaking). Ease off to change back up.", ref: "FTT p.14" },
      { f: "Before starting the engine…", b: "Handbrake on; in an automatic, selector at P.", ref: "FTT p.15" },
      { f: "When can you remove the ignition key?", b: "Only with the engine off, by turning it to LOCK.", ref: "FTT p.15" },
      { f: "Ignition: ACC position?", b: "Power flows to the accessories.", ref: "FTT p.15" },
      { f: "Compulsory headlight hours?", b: "7.00 pm to 7.00 am (and in poor daylight).", ref: "FTT p.17" },
      { f: "High beam vs low beam on the lever?", b: "Push forward = high beam. Pull back = low beam (built-up areas, oncoming traffic).", ref: "FTT p.17" },
      { f: "What does the hazard warning switch do?", b: "Flashes all four indicators together: for breakdowns or brief roadside stops.", ref: "FTT p.17" },
      { f: "Tachometer?", b: "Rev counter: shows engine revolutions per minute.", ref: "FTT p.19" },
      { f: "Brake warning light stays on after releasing the handbrake?", b: "Brake fluid is below the prescribed level.", ref: "FTT p.20" },
      { f: "Battery warning light stays on after starting?", b: "The battery charging system is faulty.", ref: "FTT p.20" },
    ],

    questions: [
      { q: "What is a key difference between an automatic car and a manual car?",
        o: ["The automatic has no handbrake", "The automatic has no clutch pedal", "The automatic has no brake pedal", "The automatic has no reverse gear"], a: 1,
        e: "An automatic has no clutch pedal; it senses when to change gear and does it for you.", ref: "FTT p.13", see: "auto-intro" },
      { q: "In which situation might an automatic gearbox NOT choose the right gear by itself?",
        o: ["Accelerating gently from rest", "Cruising on a level road", "Going down a long, steep hill", "Slowing down for traffic lights"], a: 2,
        e: "On a long, steep downhill the speed is constant and the load light, so the automatic may not select the low gear you need.", ref: "FTT p.13", see: "auto-logic" },
      { q: "In what order are the four basic positions on most automatic selectors arranged?",
        o: ["P, R, N, D", "P, N, R, D", "D, N, R, P", "R, P, N, D"], a: 0,
        e: "The basic positions are Park, Reverse, Neutral and Drive, arranged in that order.", ref: "FTT p.13", see: "selector" },
      { q: "Why does heavy acceleration in an automatic delay the change to a higher gear?",
        o: ["The gearbox overheats", "The brakes are applied automatically", "The selector moves to L", "Hard acceleration puts a high load on the engine, like climbing a steep hill"], a: 3,
        e: "The automatic senses engine load as well as speed. Hard acceleration loads the engine heavily, so it holds the gear until more speed builds up.", ref: "FTT p.13", see: "load" },
      { q: "You're crawling in heavy, slow traffic and the automatic keeps changing up and down. Which selector position helps?",
        o: ["P", "N", "L", "R"], a: 2,
        e: "L (Lock-up or Hold) overrides the automatic changes and keeps the car in the lower gear.", ref: "FTT p.14", see: "l-hold" },
      { q: "With most automatics, if you select L while in second gear, above roughly what speed will second gear be held?",
        o: ["About 10 km/h", "About 30 km/h", "About 50 km/h", "About 70 km/h"], a: 0,
        e: "Most automatics hold second in L only above about 10 km/h; below that, first gear comes in and is held.", ref: "FTT p.14", see: "l-detail" },
      { q: "After using kick-down to overtake, how do you return to the higher gear?",
        o: ["Move the selector to N", "Ease the pressure on the accelerator", "Press the brake hard", "Select L"], a: 1,
        e: "Simply ease off the accelerator and the gearbox changes back up.", ref: "FTT p.14", see: "kickdown" },
      { q: "In an automatic car, where should the selector be before you start the engine?",
        o: ["D", "N", "L", "P"], a: 3,
        e: "Make sure the handbrake is applied and the selector is at P (Park) before starting.", ref: "FTT p.15", see: "ignition" },
      { q: "Which ignition key position sends electric current to the accessories only?",
        o: ["ACC", "LOCK", "START", "OFF"], a: 0,
        e: "ACC powers the accessory fittings; ON powers the ignition system; START turns the starter motor.", ref: "FTT p.15", see: "ignition-positions" },
      { q: "Once the engine has started, what should you do with the ignition key?",
        o: ["Hold it at START for a few seconds", "Turn it to LOCK", "Release it quickly; it returns to ON by itself", "Turn it back to ACC"], a: 2,
        e: "Let go of the key as soon as the engine fires. It springs back to the ON position automatically.", ref: "FTT p.15", see: "ignition-positions" },
      { q: "How do you operate the windscreen washer?",
        o: ["Push the lever away from you", "Turn the light switch clockwise", "Press the horn", "Pull the lever towards you or press the button at its end"], a: 3,
        e: "The washer works by pulling the wiper lever towards you or pressing the button on its end. Moving the lever down selects wiper speeds.", ref: "FTT p.16", see: "wiper-horn" },
      { q: "During which hours must all drivers switch on their headlights?",
        o: ["6.00 pm to 6.00 am", "7.00 pm to 7.00 am", "8.00 pm to 6.00 am", "Only after midnight"], a: 1,
        e: "Headlights must be on from 7.00 pm to 7.00 am, and also in reduced daylight.", ref: "FTT p.17", see: "headlight-hours" },
      { q: "You're driving at night and a vehicle approaches from the opposite direction. What should you do with the light lever?",
        o: ["Pull it back to switch to low beam", "Push it forward to switch to high beam", "Turn it anticlockwise to switch all lights off", "Switch on the hazard lights"], a: 0,
        e: "When facing oncoming vehicles or in built-up areas, pull the lever back for low beam.", ref: "FTT p.17", see: "high-low" },
      { q: "When may you switch on the hazard warning lights?",
        o: ["When overtaking", "When driving in heavy rain", "When your vehicle breaks down or you stop briefly at the roadside", "When parking in a car park"], a: 2,
        e: "Hazard lights flash all four indicators to warn others of a breakdown; they may also be used when stopping momentarily at the side of the road.", ref: "FTT p.17", see: "hazard-demister" },
      { q: "What does the tachometer show?",
        o: ["The speed of the vehicle", "Engine revolutions per minute", "The distance travelled on a trip", "The engine temperature"], a: 1,
        e: "The tachometer, or rev counter, shows the number of engine revolutions per minute.", ref: "FTT p.19", see: "cluster" },
      { q: "You've released the handbrake, but the brake warning light stays on. What does this mean?",
        o: ["A door is open", "The engine is overheating", "The battery charging system is faulty", "The brake fluid is below the prescribed level"], a: 3,
        e: "The brake light should go off once the handbrake is released. If it stays on, the brake fluid in the reservoir is low.", ref: "FTT p.20", see: "warning-stay-on" },
    ],
  });
})();
