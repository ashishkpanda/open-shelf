(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc", KERB = "#cbd5e1", PAVE = "#e2e8f0";
  const ME = "#2563eb";
  // A reversing car: drawn back-to-front so that, on a motion path, its REAR leads.
  const rev = (c = ME, o = {}) => `<g transform="rotate(180)">${S.car(c, o)}</g>`;

  // A vehicle that drives several legs one after another, pausing between them.
  // legs: [{ d: pathData, t: [start, duration], v: vehicleSvg }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // Small steering wheel, turned by deg (negative = to the left), shown during `spec`.
  const wheel = (x, y, deg, spec, tag) => `<g transform="translate(${x} ${y})"${A(spec)}>
      <circle r="30" fill="#fff" stroke="#0f172a" stroke-width="2" opacity=".92"/>
      <g transform="rotate(${deg})"><circle r="20" fill="none" stroke="#0f172a" stroke-width="5"/>
        <line x1="-20" y1="0" x2="20" y2="0" stroke="#0f172a" stroke-width="4"/><line x1="0" y1="0" x2="0" y2="20" stroke="#0f172a" stroke-width="4"/>
        <circle cy="-20" r="4" fill="#dc2626"/></g>
      ${tag ? `<text y="46" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">${tag}</text>` : ""}</g>`;

  // Car seen from the side (pointing right), for slope scenes
  const sideCar = (c = ME) => `
    <path d="M-46 4 L-44 -10 Q-40 -14 -30 -15 L-18 -15 L-8 -27 Q-4 -30 4 -30 L22 -30 Q28 -30 32 -24 L38 -15 Q46 -14 48 -8 L48 4 Z" fill="${c}" stroke="#0f172a" stroke-width="1.5"/>
    <path d="M-12 -16 L-4 -26 L10 -26 L10 -16 Z M14 -16 L14 -26 L22 -26 Q26 -26 28 -22 L32 -16 Z" fill="#bfdbfe"/>
    <circle cx="-28" cy="5" r="9" fill="#111"/><circle cx="-28" cy="5" r="4" fill="#9ca3af"/>
    <circle cx="30" cy="5" r="9" fill="#111"/><circle cx="30" cy="5" r="4" fill="#9ca3af"/>`;
  // A slope rising to the right in the 320x360 split panel; angle ≈ 22°
  const hill = `<path d="M0 330 L320 200 L320 360 L0 360 Z" fill="#64748b"/><path d="M0 330 L320 200" stroke="#0f172a" stroke-width="3"/>`;

  // ---- Vertical (perpendicular) parking: road y 170–330, kerb y=170, target lot x 303–337 (centre 320), rear kerb y=118
  function vertLots() {
    let s = `<rect width="640" height="360" fill="#bbf7d0"/>
      <rect x="0" y="100" width="640" height="70" fill="${PAVE}"/>
      <rect x="0" y="170" width="640" height="160" fill="${ROAD}"/>
      <line x1="0" y1="250" x2="640" y2="250" stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16"/>
      <line x1="0" y1="118" x2="640" y2="118" stroke="#94a3b8" stroke-width="5"/>`;
    for (let x = 167; x <= 507; x += 34) s += `<line x1="${x}" y1="118" x2="${x}" y2="170" stroke="#fff" stroke-width="2.5"/>`;
    return s + `<rect x="303" y="118" width="34" height="52" fill="#fde68a" opacity=".55"/>`;
  }
  const parked = (x, c = "#94a3b8") => S.at(x, 144, S.car(c), "", 90);

  // ---- Directional change lot: lane x 150–260 (centre 205), opening on the right y 210–280, rear kerb x=400
  function dcLot() {
    return `<rect width="640" height="360" fill="#bbf7d0"/>
      <rect x="150" y="0" width="110" height="360" fill="${ROAD}"/>
      <rect x="258" y="210" width="142" height="70" fill="${ROAD}"/>
      <path d="M150 0 V360 M260 0 V210 H400 V280 H260 V360" stroke="${KERB}" stroke-width="5" fill="none"/>
      <path d="M150 0 V360 M260 0 V210 H400 V280 H260 V360" stroke="#0f172a" stroke-width="1" fill="none"/>`;
  }

  // ---- Parallel parking: road y 150–330, kerb y=150, lot recess x 255–355, y 108–150
  function ppLot(o = {}) {
    return `<rect width="640" height="360" fill="#bbf7d0"/>
      <rect x="0" y="90" width="640" height="60" fill="${PAVE}"/>
      <rect x="255" y="108" width="100" height="44" fill="${ROAD}"/>
      <rect x="0" y="150" width="640" height="180" fill="${ROAD}"/>
      <line x1="0" y1="250" x2="640" y2="250" stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16"/>
      <path d="M0 150 H255 V108 H355 V150 H640" stroke="${KERB}" stroke-width="5" fill="none"/>
      <path d="M0 150 H255 V108 H355 V150 H640" stroke="#0f172a" stroke-width="1" fill="none"/>
      ${o.cars ? S.at(200, 130, S.car("#94a3b8"), "") + S.at(410, 130, S.car("#a855f7"), "") +
        S.text(200, 100, "Y", { size: 16 }) + S.text(410, 100, "X", { size: 16 }) : ""}`;
  }

  SGDT.addChapter("ftt", {
    n: 7,
    title: "Slopes, reversing, parking & directional change",
    pages: "60–69",
    summary: "Stopping and moving off on a slope, what to do if you stall on a hill, reversing technique, vertical parking, the directional change and parallel parking.",
    targetMin: 7,

    scenes: [
      { id: "intro", title: "Chapter 7", dur: 7,
        text: "This chapter covers the slow-speed skills you'll be tested on in the circuit: hill starts, reversing, vertical parking, the directional change and parallel parking.",
        visual: () => S.title("Chapter 7", "Slopes, reversing, parking & directional change", "Hill starts · stalling · reversing · vertical parking · directional change · parallel parking") },

      // ---------------- Slopes ----------------
      { id: "slope-stop", title: "Stopping on a slope", dur: 15,
        text: "Stopping on a slope works almost exactly like stopping on the flat. The difference is that you need to press the brake pedal harder to hold the car on a hill. And before you let go of the brake pedal, pull up the handbrake.",
        visual: () => S.split(
          hill +
          S.at(150, 255, sideCar(), "", -22) +
          `<g${A("fade@2+0.6")}><rect x="20" y="40" width="130" height="80" rx="8" fill="#fff" stroke="#0f172a"/>
            <text x="85" y="66" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">Flat road</text>
            <rect x="40" y="80" width="60" height="12" rx="4" fill="#cbd5e1"/><rect x="40" y="80" width="30" height="12" rx="4" fill="#f59e0b"/>
            <text x="85" y="110" text-anchor="middle" font-size="12" fill="#334155">lighter brake</text></g>` +
          `<g${A("fade@4+0.6")}><rect x="170" y="40" width="130" height="80" rx="8" fill="#fff" stroke="#0f172a"/>
            <text x="235" y="66" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">Slope</text>
            <rect x="190" y="80" width="60" height="12" rx="4" fill="#cbd5e1"/><rect x="190" y="80" width="54" height="12" rx="4" fill="#dc2626"/>
            <text x="235" y="110" text-anchor="middle" font-size="12" fill="#334155">firmer brake</text></g>`,
          "Stopping on a hill", ["Same technique as on a level road", "Press the brake pedal harder", "Apply the handbrake BEFORE releasing the brake pedal"], { start: 2, gap: 3.5 }) },

      { id: "half-clutch", title: "The half-clutch", dur: 15,
        text: "Moving off uphill means working the clutch, accelerator and handbrake together, so you need to master the half-clutch. But don't hold it there for long. A slipping clutch gets hot, and the heat wears the clutch lining out quickly.",
        visual: () => S.compare("Half-clutch on a hill", [
          { h: "Master it", tone: "good", items: ["Coordinate clutch, accelerator and handbrake", "Half-clutch holds the car at the point of moving"] },
          { h: "But don't overdo it", tone: "bad", items: ["Holding half-clutch too long makes the clutch slip", "Slipping creates heat", "Heat wears the clutch lining rapidly"] }], { gap: 4 }) },

      { id: "slope-steps", title: "Moving off uphill: the sequence", dur: 22,
        text: "Here's the sequence. Select first gear. Put your hand on the handbrake. Press the accelerator. Bring the clutch up to half-clutch. Check your rear and side mirrors. Release the handbrake while holding half-clutch. Then press the accelerator a bit more and let the clutch up gradually. Off you go.",
        visual: () => S.points("Hill start, in order", [
          { t: "1  Engage 1st gear", icon: "⚙️" },
          { t: "2  Hand on the handbrake", icon: "✋" },
          { t: "3  Press the accelerator", icon: "🦶" },
          { t: "4  Clutch to half-clutch (biting point)", icon: "🎚️" },
          { t: "5  Check rear and side mirrors", icon: "🪞" },
          { t: "6  Release handbrake, still holding half-clutch", icon: "🔓" },
          { t: "7  More accelerator, clutch up gradually", icon: "🚗" }], { gap: 2.4 }) },

      { id: "biting-point", title: "Finding the biting point", dur: 14,
        text: "How do you know you're at half-clutch? Listen and feel. The engine note drops slightly as the clutch starts to engage, and you can feel the car straining to move forward. That's the biting point.",
        visual: () => S.split(
          hill +
          S.at(150, 255, sideCar(), "pulse@3+4", -22) +
          `<g${A("fade@1.5+0.6")}><path d="M40 70 q10 -15 20 0 t20 0 t20 0 t20 0" stroke="#0f172a" stroke-width="3" fill="none"/>
             <path d="M140 70 q10 -7 20 0 t20 0 t20 0" stroke="#0f172a" stroke-width="3" fill="none"/>
             <text x="160" y="105" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">engine note drops slightly</text></g>` +
          `<path d="M210 190 l40 -16" stroke="#16a34a" stroke-width="5" marker-end="url(#fw7)"${A("fade@4+0.5")}/>
           <defs><marker id="fw7" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#16a34a"/></marker></defs>`,
          "The biting point", ["Hear it: a slight dip in engine noise", "Feel it: the car wants to move forward", "Now you can release the handbrake"], { start: 1.5, gap: 3 }) },

      { id: "stall", title: "If you stall on a hill", dur: 18,
        text: "If the engine stalls while you're moving off uphill, act in this order. First, step on the brake straight away so the car doesn't roll back. Pull up the handbrake. Shift into neutral. Then press the accelerator slightly and restart the engine.",
        visual: () => S.split(
          hill +
          trip("st", [
            { d: "M120 268 L150 255", t: [0.5, 1], v: sideCar() },
            { d: "M150 255 L140 259", t: [2, 0.6], v: `<g transform="rotate(180)">${sideCar()}</g>` }]) +
          S.text(160, 60, "Stalled!", { size: 26, weight: 800, fill: "#dc2626", a: "pop@1.6+0.4" }) +
          S.text(160, 95, "Don't let it roll back", { size: 16, a: "fade@2.4+0.5" }),
          "Stalled uphill?", ["1  Brake pedal, immediately", "2  Pull up the handbrake", "3  Gear to neutral", "4  A little accelerator, restart the engine"], { start: 3, gap: 3 }) },

      // ---------------- Reversing ----------------
      { id: "rev-learn", title: "Learning to reverse", dur: 17,
        text: "Reversing is harder than driving forwards and takes plenty of practice. Start by reversing in a straight line, so you can spot the car drifting off course early and correct it. Once that's easy, practise round courses set out with poles until you understand how the steering affects the car's path.",
        visual: () => S.svg(
          `<rect x="0" y="120" width="640" height="120" fill="${ROAD}"/>` +
          [100, 200, 300, 400, 500].map(x => `<circle cx="${x}" cy="128" r="5" fill="#f97316"/><circle cx="${x}" cy="232" r="5" fill="#f97316"/>`).join("") +
          S.route("rl", "M560 180 L80 180") + S.mover("rl", rev(), "move@1+8") +
          S.label(320, 60, "Step 1: reverse in a straight line", { a: "fade@0.5+0.5" }) +
          S.label(320, 300, "Spot drifting early and correct it", { a: "fade@4+0.5", bg: "#15803d" }), "#bbf7d0") },

      { id: "rev-slant", title: "The slanted-start drill", dur: 13,
        text: "A great drill for steering while reversing: start with the car at a slant, then reverse and get it straight again in as short a distance as you can.",
        visual: () => S.svg(
          `<rect x="0" y="120" width="640" height="120" fill="${ROAD}"/>
           <line x1="0" y1="232" x2="640" y2="232" stroke="${LINE}" stroke-width="3"/>` +
          S.route("sl", "M520 160 C470 185 430 200 380 205 L120 205") + S.mover("sl", `<g transform="rotate(180)">${S.car(ME)}</g>`, "move@1+7") +
          S.label(500, 70, "Start at a slant", { a: "fade@0.5+0.5" }) +
          S.label(220, 300, "Straight again, quickly", { a: "fade@5+0.5", bg: "#15803d" }), "#bbf7d0") },

      { id: "rev-corner", title: "Reversing round a corner", dur: 18,
        text: "When reversing round a corner, the gaps swap over. If you start with a wide gap from the kerb, you'll finish with a narrow one. Start with a narrow gap, and you'll finish with a wide one. Plan your starting position with that in mind.",
        visual: () => S.svg(
          `<rect width="640" height="360" fill="${ROAD}"/>
           <rect x="0" y="0" width="200" height="210" fill="#bbf7d0"/>
           <path d="M440 0 V170 Q440 210 480 210 H640 V0 Z" fill="#bbf7d0"/>
           <path d="M0 210 H200 V0 M440 0 V170 Q440 210 480 210 H640" stroke="${KERB}" stroke-width="6" fill="none"/>` +
          `<path d="M640 290 L485 290 Q425 290 425 230 L425 -40" stroke="#2563eb" stroke-width="4" stroke-dasharray="8 6" fill="none"${A("draw@0.5+2")}/>` +
          S.route("w1", "M640 290 L485 290 Q425 290 425 230 L425 60") + S.mover("w1", rev("#2563eb"), "move@0.8+5 out@6.2+0.5") +
          `<path d="M640 232 L420 232 Q360 232 360 172 L360 -40" stroke="#f59e0b" stroke-width="4" stroke-dasharray="8 6" fill="none"${A("draw@7+2")}/>` +
          S.route("w2", "M640 232 L420 232 Q360 232 360 172 L360 60") + S.mover("w2", rev("#f59e0b"), "move@7.3+5") +
          S.label(210, 290, "Wide start gap → narrow finish", { a: "fade@1+0.5", bg: "#1d4ed8", size: 15 }) +
          S.label(210, 330, "Narrow start gap → wide finish", { a: "fade@7.5+0.5", bg: "#b45309", size: 15 })) },

      { id: "rev-slow", title: "Keep it very slow", dur: 16,
        text: "Because it's hard to see and steer while reversing, always go very slowly. Keep the accelerator slightly pressed, and work the clutch by letting it up and pushing it down again and again, so the engine's power isn't sent to the wheels all the time.",
        visual: () => S.compare("Reversing speed control", [
          { h: "Why so slow?", tone: "info", items: ["Your view behind is limited", "Steering backwards is harder to control"] },
          { h: "How", tone: "good", items: ["Accelerator slightly pressed", "Release and depress the clutch repeatedly", "Power reaches the wheels only in short bursts"] }], { gap: 4 }) },

      { id: "rev-posture", title: "How to sit when reversing", dur: 16,
        text: "Don't just sit facing forward and rely on the rear-view mirror. Turn your body to the left and turn your head so you're looking out through the rear windscreen. And try to picture where all four wheels are from the driver's seat.",
        visual: () => S.split(
          `<rect x="60" y="60" width="200" height="260" rx="30" fill="${ME}" stroke="#0f172a" stroke-width="2"/>
           <rect x="80" y="80" width="160" height="40" rx="8" fill="#bfdbfe"/>
           <rect x="80" y="260" width="160" height="40" rx="8" fill="#bfdbfe"/>
           <text x="160" y="310" text-anchor="middle" font-size="12" fill="#0f172a">rear windscreen</text>
           <rect x="190" y="150" width="50" height="60" rx="8" fill="#1e3a8a"/>
           <circle cx="215" cy="160" r="14" fill="#fde68a" stroke="#0f172a"/>` +
          `<path d="M215 175 L175 290" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 5"${A("draw@1.5+1")}/>` +
          [[50, 95], [270, 95], [50, 285], [270, 285]].map(([x, y], i) => `<rect x="${x - 8}" y="${y - 18}" width="16" height="36" rx="4" fill="#111"${A(`pop@${4 + i * 0.4}+0.4`)}/>`).join(""),
          "Look back properly", ["Turn your body to the left", "Turn your head: look through the rear windscreen", "Don't rely on the mirror alone", "Picture where all four wheels are"], { start: 1, gap: 2.8 }) },

      // ---------------- Vertical parking ----------------
      { id: "vp-setup", title: "Vertical parking: getting set", dur: 20,
        text: "To reverse into a vertical parking lot, first check your rear-view mirror, signal, and check your left blind spot. Stop about half a car length past the lot, roughly one and a half metres from the kerb. When the rear is clear, reverse slowly, looking through the rear windscreen and side mirrors.",
        visual: () => S.svg(
          vertLots() + parked(286) + parked(354, "#a855f7") +
          S.route("vs", "M-40 196 L405 196") + S.mover("vs", S.car(ME, { indicate: "left" }), "move@0.5+5") +
          `<g${A("fade@6+0.5")}><line x1="392" y1="171" x2="392" y2="184" stroke="#facc15" stroke-width="3"/>
             <text x="420" y="182" font-size="13" font-weight="700" fill="#facc15">≈1.5 m</text>
             <line x1="337" y1="225" x2="383" y2="225" stroke="#facc15" stroke-width="3"/>
             <text x="360" y="245" text-anchor="middle" font-size="13" font-weight="700" fill="#facc15">½ car</text></g>` +
          S.label(320, 40, "Mirror · signal · left blind spot", { a: "fade@0.5+0.5", size: 15 }) +
          S.label(320, 300, "Half a car length past, about 1.5 m out", { a: "fade@6+0.5", size: 15, bg: "#15803d" })) },

      { id: "vp-demo", title: "Vertical parking: reversing in", dur: 22,
        text: "Reverse slowly. When the corner of the lot lines up with your rear left tyre in the left side mirror, check the right for passing traffic and turn the wheel full lock to the left. Keep checking both mirrors for clearance. When the car is about straight, straighten the wheel and reverse in a straight line. Stop before you touch the kerb behind.",
        visual: () => S.svg(
          vertLots() + parked(286) + parked(354, "#a855f7") +
          trip("vp", [
            { d: "M405 196 L370 196", t: [0.5, 3], v: rev(ME) },
            { d: "M370 196 A50 50 0 0 1 320 146", t: [5, 6], v: rev(ME) },
            { d: "M320 146 L320 143", t: [12.5, 2], v: rev(ME, { brake: true }) }]) +
          wheel(560, 70, 0, "show@0+5", "straight") +
          wheel(560, 70, -540, "show@5+7", "full lock left") +
          wheel(560, 70, 0, "fade@12+0.4", "straight") +
          S.label(220, 40, "Lot corner in line with rear left tyre", { a: "show@3.4+4", size: 14 }) +
          S.label(220, 40, "Check mirrors for clearance", { a: "show@7.4+4.6", size: 14 }) +
          S.label(220, 40, "Parallel: straighten, reverse straight", { a: "show@12+3", size: 14 }) +
          S.label(220, 40, "Stop before the kerb", { a: "fade@15+0.5", size: 14, bg: "#15803d" })) },

      { id: "vp-between", title: "Between two parked cars", dur: 14,
        text: "When the lot is between other parked cars, the technique is the same, but use the nearer car, car A, as your guide. When its right corner appears in your left quarter-glass, the small rear side window, turn full lock to the left.",
        visual: () => S.svg(
          vertLots() + parked(354, "#a855f7") + parked(286) +
          S.text(354, 110, "A", { size: 18, weight: 800 }) +
          `<circle cx="343" cy="168" r="9" fill="none" stroke="#facc15" stroke-width="3"${A("pulse@2+4")}/>` +
          trip("vb", [
            { d: "M405 196 L372 196", t: [0.5, 2.5], v: rev(ME) },
            { d: "M372 196 A52 52 0 0 1 320 144", t: [4.5, 5], v: rev(ME) }]) +
          wheel(560, 70, -540, "fade@4+0.4", "full lock left") +
          S.label(200, 300, "Car A's right corner in your left quarter-glass", { a: "fade@1.5+0.5", size: 14 })) },

      { id: "vp-out", title: "Driving out of the lot", dur: 15,
        text: "To leave, check for traffic both ways. When it's safe, creep forward until your body is level with the front bumper of the car on your left. Then turn full lock to the left and drive out carefully. Don't swing out wide.",
        visual: () => S.svg(
          vertLots() + parked(286) + parked(354, "#a855f7") +
          trip("vo", [
            { d: "M320 142 L320 160", t: [2, 2], v: S.car(ME, { indicate: "left" }) },
            { d: "M320 160 A36 36 0 0 0 356 196 L700 196", t: [5, 5], v: S.car(ME, { indicate: "left" }) }]) +
          `<line x1="300" y1="160" x2="380" y2="160" stroke="#facc15" stroke-width="2" stroke-dasharray="5 4"${A("show@2+3")}/>` +
          S.label(220, 40, "Look both ways", { a: "show@0+2", size: 15 }) +
          S.label(220, 40, "Body level with the car on your left", { a: "show@2+3", size: 15 }) +
          S.label(220, 40, "Full lock left, no wide swing", { a: "fade@5+0.5", size: 15, bg: "#15803d" }) +
          wheel(560, 70, -540, "fade@5+0.4", "full lock left")) },

      // ---------------- Directional change ----------------
      { id: "dc-setup", title: "Directional change: setting up", dur: 14,
        text: "The directional change turns your car round to face the other way, using an opening at the side. First, look around and pick where to stop. Put the car roughly in the centre of the lane, and pull up as far forward as you can.",
        visual: () => S.svg(
          dcLot() +
          S.route("ds", "M205 420 L205 140") + S.mover("ds", S.car(ME, { brake: true }), "move@0.5+5") +
          S.label(470, 80, "Centre of the lane", { a: "fade@2+0.5", size: 15 }) +
          S.label(470, 120, "As far forward as possible", { a: "fade@4+0.5", size: 15 }) +
          S.text(330, 250, "opening", { size: 14, fill: "#fff" })) },

      { id: "dc-demo", title: "Directional change: the manoeuvre", dur: 26,
        text: "When it's safe, reverse slowly with the connecting-and-disconnecting clutch. Look over your right shoulder. When the kerb corner shows in the right rear window, turn full lock right, checking the front left has room. Nearly parallel to the kerb? Straighten up and reverse straight, stopping just before the rear kerb. Then drive forward, and when the steering wheel lines up with the kerb, turn full lock left and ease out.",
        visual: () => S.svg(
          dcLot() +
          trip("dc", [
            { d: "M205 140 L205 175", t: [0.5, 2.5], v: rev(ME) },
            { d: "M205 175 A70 70 0 0 0 275 245", t: [4, 5], v: rev(ME) },
            { d: "M275 245 L372 245", t: [10, 3.5], v: rev(ME, { brake: true }) },
            { d: "M372 245 L262 245", t: [15, 3], v: S.car(ME, { indicate: "left" }) },
            { d: "M262 245 A57 57 0 0 0 205 302 L205 420", t: [18.5, 4.5], v: S.car(ME, { indicate: "left" }) }]) +
          `<circle cx="260" cy="210" r="10" fill="none" stroke="#facc15" stroke-width="3"${A("show@2.5+2")}/>` +
          wheel(560, 70, 0, "show@0+4", "straight") +
          wheel(560, 70, 540, "show@4+6", "full lock right") +
          wheel(560, 70, 0, "show@10+8.5", "straight") +
          wheel(560, 70, -540, "show@18.5+4", "full lock left") +
          wheel(560, 70, 0, "fade@22.5+0.4", "straight") +
          S.label(440, 330, "Kerb corner in right rear window", { a: "show@2.5+2", size: 14 }) +
          S.label(440, 330, "Full lock right, watch front left", { a: "show@4.5+5", size: 14 }) +
          S.label(440, 330, "Straighten, reverse, stop before kerb", { a: "show@9.5+5.5", size: 14 }) +
          S.label(440, 330, "Wheel in line with kerb: full lock left", { a: "show@15+7.5", size: 14 }) +
          S.label(440, 330, "Now facing the other way", { a: "fade@22.5+0.5", size: 14, bg: "#15803d" })) },

      { id: "dc-finish", title: "Finishing the turn", dur: 10,
        text: "As you come out, and the car is almost parallel with the kerb again, return the steering wheel to straight ahead and carry on in a straight line.",
        visual: () => S.fact("↩️", "Nearly parallel? Straighten up", "Return the wheel to straight-ahead and drive on in a straight line") },

      // ---------------- Parallel parking ----------------
      { id: "pp-setup", title: "Parallel parking: setting up", dur: 15,
        text: "For parallel parking, do your safety checks first. Stop a short distance ahead of the lot, parallel to the kerb, leaving a gap of half a metre to one metre. When the rear is clear, look out through the rear windscreen and reverse slowly.",
        visual: () => S.svg(
          ppLot() +
          S.route("ps", "M-40 169 L400 169") + S.mover("ps", S.car(ME, { indicate: "left" }), "move@0.5+5") +
          `<g${A("fade@6+0.5")}><line x1="400" y1="151" x2="400" y2="157" stroke="#facc15" stroke-width="3"/>
            <text x="430" y="160" font-size="13" font-weight="700" fill="#facc15">0.5–1 m</text></g>` +
          S.label(320, 40, "Safety checks, then stop just past the lot", { a: "fade@0.5+0.5", size: 15 }) +
          S.label(320, 300, "Parallel to the kerb, 0.5 to 1 m away", { a: "fade@6+0.5", size: 15, bg: "#15803d" })) },

      { id: "pp-demo", title: "Parallel parking: reversing in", dur: 30,
        text: "Reverse slowly. When your back bumper is about half a metre past the lot's corner, turn full lock left, checking the right for traffic, cyclists and pedestrians. At about 45 degrees, or when your left mirror points at the middle of the lot's kerb, straighten up and reverse straight. When you're halfway in and your front bumper lines up with the corner, turn full lock right. Almost parallel? Quickly turn left, and stop before the rear kerb. Straighten the wheel as you drive forward, and stop in the centre of the lot.",
        visual: () => S.svg(
          ppLot() +
          trip("pp", [
            { d: "M400 169 L372 169", t: [0.5, 2.5], v: rev(ME) },
            { d: "M372 169 C352 169 344 163 336 155", t: [4.5, 3], v: rev(ME) },
            { d: "M336 155 L318 137", t: [9, 3], v: rev(ME) },
            { d: "M318 137 C308 127 300 130 285 130", t: [14, 4], v: rev(ME) },
            { d: "M285 130 L305 130", t: [21, 2.5], v: S.car(ME) }]) +
          `<g${A("show@3+1.5")}><line x1="355" y1="150" x2="355" y2="200" stroke="#facc15" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="355" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#facc15">0.5 m past</text></g>` +
          `<g${A("show@7.5+1.5")}><path d="M300 170 L340 170 A40 40 0 0 0 328 142" stroke="#facc15" stroke-width="2" fill="none"/>
            <text x="300" y="190" font-size="13" font-weight="700" fill="#facc15">45°</text></g>` +
          wheel(560, 70, 0, "show@0+4.5", "straight") +
          wheel(560, 70, -540, "show@4.5+3", "full lock left") +
          wheel(560, 70, 0, "show@7.5+6.5", "straight") +
          wheel(560, 70, 540, "show@14+3", "full lock right") +
          wheel(560, 70, -180, "show@17+4", "quickly left") +
          wheel(560, 70, 0, "fade@21+0.4", "straight") +
          S.label(240, 40, "Bumper 0.5 m past corner: full lock left", { a: "show@3+4.5", size: 14 }) +
          S.label(240, 40, "45°: straighten, reverse straight", { a: "show@7.5+6.5", size: 14 }) +
          S.label(240, 40, "Halfway in: full lock right", { a: "show@14+3", size: 14 }) +
          S.label(240, 40, "Nearly parallel: quickly left, stop", { a: "show@17+4", size: 14 }) +
          S.label(240, 40, "Forward, straighten, stop centred", { a: "fade@21+0.5", size: 14, bg: "#15803d" })) },

      { id: "pp-out", title: "Leaving a parallel lot", dur: 26,
        text: "To leave, first check it's safe. Drive forward slowly, steering right, and just before the front kerb quickly turn left. Reverse slowly, turning further left to full lock, and just before the rear kerb quickly turn right. Check again, then drive forward steering further right. As the front bumper clears the kerb, straighten up, keeping a one metre gap from the kerb. Don't swing out too wide.",
        visual: () => S.svg(
          ppLot() +
          trip("po", [
            { d: "M305 130 L306 130", t: [0, 2], v: S.car(ME) },
            { d: "M305 130 C318 130 328 133 336 138", t: [2, 3], v: S.car(ME, { indicate: "right" }) },
            { d: "M336 138 C330 134 324 130 320 126", t: [7, 3], v: rev(ME, { indicate: "left" }) },
            { d: "M320 126 C334 140 352 170 385 171 L700 171", t: [12.5, 7], v: S.car(ME, { indicate: "right" }) }]) +
          wheel(560, 70, 270, "show@2+3", "right") +
          wheel(560, 70, -540, "show@5+5", "full lock left") +
          wheel(560, 70, 540, "show@10+5", "further right") +
          wheel(560, 70, 0, "fade@15+0.4", "straight") +
          S.label(240, 40, "Forward, steer right; quickly left before kerb", { a: "show@2+5", size: 14 }) +
          S.label(240, 40, "Reverse, full lock left; quickly right", { a: "show@7+5.5", size: 14 }) +
          S.label(240, 40, "Forward, more right; straighten 1 m out", { a: "fade@12.5+0.5", size: 14, bg: "#15803d" })) },

      { id: "pp-between", title: "Between parked cars", dur: 15,
        text: "Parallel parking between two cars on the road side works just the same. Treat the back bumper of the car in front, X, as the front corner of the kerb, and use the front bumper of the car behind, Y, as your guide.",
        visual: () => S.svg(
          `<rect width="640" height="360" fill="#bbf7d0"/><rect x="0" y="90" width="640" height="18" fill="${PAVE}"/>
           <rect x="0" y="108" width="640" height="222" fill="${ROAD}"/>
           <line x1="0" y1="108" x2="640" y2="108" stroke="${KERB}" stroke-width="5"/>
           <line x1="0" y1="250" x2="640" y2="250" stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16"/>` +
          S.at(200, 130, S.car("#94a3b8"), "") + S.at(410, 130, S.car("#a855f7"), "") +
          S.text(200, 100, "Y", { size: 16 }) + S.text(410, 100, "X", { size: 16 }) +
          `<circle cx="388" cy="141" r="10" fill="none" stroke="#facc15" stroke-width="3"${A("pulse@2+4")}/>` +
          `<circle cx="222" cy="130" r="10" fill="none" stroke="#facc15" stroke-width="3"${A("pulse@5+4")}/>` +
          trip("pb", [
            { d: "M-40 169 L455 169", t: [0, 3], v: S.car(ME, { indicate: "left" }) },
            { d: "M455 169 L427 169 C407 169 399 163 391 155 L373 137 C363 127 355 130 340 130", t: [6, 6], v: rev(ME) },
            { d: "M340 130 L305 130", t: [12.5, 0.5], v: rev(ME) }]) +
          S.label(320, 300, "X's back bumper = kerb corner", { a: "fade@2+0.5", size: 14 }) +
          S.label(320, 330, "Y's front bumper = your guide", { a: "fade@5+0.5", size: 14 })) },

      { id: "recap", title: "Recap",
        text: "To recap. On hills, brake firmly, handbrake on before releasing the brake, and use the half-clutch without overdoing it. If you stall, brake, handbrake, neutral, restart. Reverse slowly, looking back through the rear windscreen. Learn the steering cues for vertical parking, the directional change and parallel parking.",
        visual: () => S.points("Remember", [
          { t: "Hill: firmer brake; handbrake on before releasing it", icon: "⛰️" },
          { t: "Stalled: brake → handbrake → neutral → restart", icon: "🔁" },
          { t: "Reverse very slowly, body turned left, eyes on the rear windscreen", icon: "↩️" },
          { t: "Vertical lot: ½ car past, 1.5 m out, full lock left at the corner", icon: "🅿️" },
          { t: "Parallel lot: 0.5–1 m out, lock left, 45°, lock right; leave 1 m gap", icon: "🚗" }], { gap: 2.8 }) },
    ],

    checkpoints: [
      { after: "rev-posture",
        q: "Moving off on a slope: you've found the biting point and checked your mirrors. What comes next?",
        o: ["Press the clutch fully down", "Release the handbrake while holding the half-clutch", "Shift into 2nd gear", "Take your foot off the accelerator"], a: 1,
        e: "Holding half-clutch while you let the handbrake go stops the car rolling back. Then add accelerator and let the clutch up gradually.",
        ref: "FTT p.61" },
      { after: "recap",
        q: "As you drive out of a parallel parking lot, how much gap should you keep from the kerb?",
        o: ["About 0.3 m", "About 1 m", "About 2 m", "About 1.5 m"], a: 1,
        e: "Keep about 1 metre from the kerb as the front bumper clears it, without swinging out too wide.",
        ref: "FTT p.69" },
    ],

    cards: [
      { f: "Stopping on a slope vs on the flat", b: "Same technique, but press the brake harder on a slope, and apply the handbrake before releasing the brake pedal.", ref: "FTT p.60" },
      { f: "Why not hold the half-clutch for long?", b: "The slipping clutch heats up and the clutch lining wears out quickly.", ref: "FTT p.60" },
      { f: "How do you recognise the biting point?", b: "A slight drop in engine noise, and you can feel the car wanting to move forward.", ref: "FTT p.60" },
      { f: "Hill start sequence", b: "1st gear → hand on handbrake → accelerator → half-clutch → mirrors → release handbrake (hold half-clutch) → more gas, clutch up gradually.", ref: "FTT p.60–61" },
      { f: "Stalled moving off uphill: 4 steps", b: "Brake pedal at once → handbrake → neutral → slight accelerator and restart.", ref: "FTT p.61" },
      { f: "First step when learning to reverse", b: "Reverse in a straight line, to spot mistracking early.", ref: "FTT p.62" },
      { f: "Reversing round a corner: wide starting gap from the kerb gives…", b: "A narrow finishing gap (and a narrow start gives a wide finish).", ref: "FTT p.62" },
      { f: "Controlling reversing speed", b: "Accelerator slightly pressed; release and depress the clutch repeatedly.", ref: "FTT p.63" },
      { f: "Reversing posture", b: "Turn your body left and look through the rear windscreen; don't rely on the mirror.", ref: "FTT p.63" },
      { f: "Vertical parking start position", b: "About half a vehicle length past the lot, about 1.5 m from the kerb.", ref: "FTT p.64" },
      { f: "Vertical parking: full lock left when…", b: "The kerb/lot corner is in line with the rear left tyre, seen in the left side mirror.", ref: "FTT p.64" },
      { f: "Directional change: full lock right when…", b: "You see the kerb corner through the right rear window (looking over your right shoulder).", ref: "FTT p.66" },
      { f: "Parallel parking: gap from kerb at the start", b: "0.5 to 1 metre, parallel to the kerb.", ref: "FTT p.67" },
      { f: "Parallel parking: when to straighten the wheel", b: "At about 45° to the kerb (or when the left mirror aims at the halfway point of the lot's kerb).", ref: "FTT p.67" },
    ],

    questions: [
      { q: "How does stopping on a slope differ from stopping on a level road?",
        o: ["You need more pressure on the brake pedal on a slope", "You must use the handbrake only", "You press the clutch before braking", "There is no difference at all"], a: 0,
        e: "The technique is almost the same; a slope just needs firmer brake pressure, and the handbrake goes on before you release the pedal.", ref: "FTT p.60", see: "slope-stop" },
      { q: "Why shouldn't you hold the half-clutch position for too long?",
        o: ["It drains the battery", "It makes the engine overheat", "Heat from the slipping clutch wears the clutch lining quickly", "It damages the handbrake"], a: 2,
        e: "A slipping clutch generates heat, and that heat wears the lining fast.", ref: "FTT p.60", see: "half-clutch" },
      { q: "Which sign tells you that you have reached the biting point?",
        o: ["The engine revs rise sharply", "The handbrake warning light goes off", "The car rolls backwards", "A slight drop in engine noise and the car wanting to move forward"], a: 3,
        e: "As the clutch begins to engage, the engine note dips a little and you can feel the car straining forward.", ref: "FTT p.60", see: "biting-point" },
      { q: "Your engine stalls as you move off on an incline. What should you do FIRST?",
        o: ["Restart the engine", "Shift to neutral", "Step on the brake pedal immediately", "Press the clutch and accelerator together"], a: 2,
        e: "Braking straight away stops the car rolling back. Then handbrake, neutral and restart.", ref: "FTT p.61", see: "stall" },
      { q: "After stalling on a slope and securing the car, which gear should you select before restarting?",
        o: ["Neutral", "1st gear", "Reverse", "2nd gear"], a: 0,
        e: "With brake and handbrake on, shift to neutral, press the accelerator slightly and restart.", ref: "FTT p.61", see: "stall" },
      { q: "When you first start practising reversing, what should you do?",
        o: ["Reverse into a parking lot", "Reverse round a sharp corner", "Reverse in a straight line", "Reverse using only the mirrors"], a: 2,
        e: "Straight-line reversing helps you spot mistracking early and learn to correct it.", ref: "FTT p.62", see: "rev-learn" },
      { q: "You reverse round a corner starting with a wide gap between your car and the kerb. What will the gap be at the end?",
        o: ["Wide", "Narrow", "The same as at the start", "Exactly 1 metre"], a: 1,
        e: "When reversing round a corner, a wide starting gap leads to a narrow finishing gap, and vice versa.", ref: "FTT p.62", see: "rev-corner" },
      { q: "How should you keep your speed very low while reversing?",
        o: ["Use the handbrake to slow down", "Stay in neutral and let the car roll", "Hold the clutch at half-clutch without moving it", "Release and depress the clutch repeatedly, with the accelerator slightly pressed"], a: 3,
        e: "Working the clutch on and off means engine power reaches the wheels only in short bursts.", ref: "FTT p.63", see: "rev-slow" },
      { q: "What is the correct way to look while reversing?",
        o: ["Face forward and use the rear-view mirror", "Turn your body to the left and look through the rear windscreen", "Look only at the right side mirror", "Lean out of the window"], a: 1,
        e: "Turning your body and head gives you a direct view through the rear windscreen.", ref: "FTT p.63", see: "rev-posture" },
      { q: "Before reversing into a vertical parking lot, where should you position your car?",
        o: ["About half a vehicle length ahead of the lot, about 1.5 m from the kerb", "Directly beside the lot, touching the kerb", "Two vehicle lengths behind the lot", "In the centre of the road"], a: 0,
        e: "Half a car length past the lot and about 1.5 m out gives you the right starting point for the turn.", ref: "FTT p.64", see: "vp-setup" },
      { q: "When reversing into a vertical lot, when should you turn the steering wheel full lock to the left?",
        o: ["As soon as you start reversing", "When the rear of the car reaches the rear kerb", "When the lot corner is in line with your rear left tyre in the left side mirror", "When the front of your car passes the lot"], a: 2,
        e: "That alignment is the cue. Check the right side for traffic at the same time.", ref: "FTT p.64", see: "vp-demo" },
      { q: "When reversing into a lot between parked cars, what is your cue to turn full lock to the left?",
        o: ["Car A's right corner appears in your left quarter-glass", "Car A's front bumper is level with your steering wheel", "You can see car A in the rear-view mirror", "Your rear wheels touch the lot line"], a: 0,
        e: "Use the right corner of car A as your guide; when it shows in the left quarter-glass, turn full lock left.", ref: "FTT p.65", see: "vp-between" },
      { q: "During a directional change, when should you turn the steering wheel full lock to the right while reversing?",
        o: ["When you see the kerb corner through the right rear window", "As soon as the car starts moving", "When the rear wheels reach the opening", "When the car is parallel to the kerb"], a: 0,
        e: "Looking over your right shoulder, the kerb corner appearing in the right rear window is your cue.", ref: "FTT p.66", see: "dc-demo" },
      { q: "When you set up for parallel parking, how far from the kerb should your car be?",
        o: ["0.1 to 0.3 m", "1.5 to 2 m", "2 to 3 m", "0.5 to 1 m"], a: 3,
        e: "Stop parallel to the kerb, a short way ahead of the lot, with a 0.5 to 1 metre gap.", ref: "FTT p.67", see: "pp-setup" },
      { q: "In parallel parking, when should you first turn the steering wheel full lock to the left?",
        o: ["When your front bumper passes the lot", "When the back bumper is about 0.5 m past the corner of the lot", "When the car is at 45 degrees", "When the rear wheels touch the kerb"], a: 1,
        e: "Once the back bumper is about half a metre past the corner, turn full lock left while checking the right side.", ref: "FTT p.67", see: "pp-demo" },
      { q: "While parallel parking, at about what angle to the kerb should you straighten the steering wheel and reverse straight?",
        o: ["15 degrees", "90 degrees", "45 degrees", "60 degrees"], a: 2,
        e: "At about 45 degrees (or when the left mirror aims at the middle of the lot's kerb), straighten up and reverse in a straight line.", ref: "FTT p.67", see: "pp-demo" },
    ],
  });
})();
