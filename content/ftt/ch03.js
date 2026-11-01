(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc";
  const ME = "#2563eb";

  // A vehicle that travels several legs, pausing between them.
  // legs: [{ d: pathData, t: [start, duration], v: vehicleSvg }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // Multi-lane one-way road (eastbound), top y0, n lanes of width w.
  function lanesH(y0, n, w) {
    let s = `<rect x="0" y="${y0}" width="640" height="${n * w}" fill="${ROAD}"/>
      <line x1="0" y1="${y0 + 3}" x2="640" y2="${y0 + 3}" stroke="${LINE}" stroke-width="2"/>
      <line x1="0" y1="${y0 + n * w - 3}" x2="640" y2="${y0 + n * w - 3}" stroke="${LINE}" stroke-width="2"/>`;
    for (let i = 1; i < n; i++)
      s += `<line x1="0" y1="${y0 + i * w}" x2="640" y2="${y0 + i * w}" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="20 14"/>`;
    return s;
  }

  // Two-way road with a kerb/footpath strip on the top (left-hand) side.
  const kerbRoad = () => `<rect x="0" y="0" width="640" height="118" fill="#cbd5e1"/>
    <line x1="0" y1="118" x2="640" y2="118" stroke="#94a3b8" stroke-width="4"/>` +
    S.roadH(190, 140);

  // Side view of a driver in the seat (for the 320x360 split panel).
  const driverSide = (o = {}) => `
    <rect x="0" y="300" width="320" height="60" fill="#cbd5e1"/>
    <!-- seat -->
    <path d="M70 270 L190 270 L190 290 L70 290 Z" fill="#334155"/>
    <path d="M70 290 L60 120 Q60 105 75 105 L95 105 L105 270 Z" fill="#334155"/>
    <rect x="58" y="70" width="36" height="34" rx="8" fill="#475569"${A(o.headA || "")}/>
    <!-- body -->
    <circle cx="96" cy="88" r="20" fill="#fcd34d" stroke="#0f172a" stroke-width="1.5"/>
    <circle cx="106" cy="84" r="2.5" fill="#0f172a"/>
    <path d="M86 112 L100 250" stroke="#1e40af" stroke-width="30" stroke-linecap="round"/>
    <!-- arm, slightly bent -->
    <path d="M100 130 L160 170 L205 150" stroke="#fcd34d" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- wheel -->
    <line x1="215" y1="115" x2="235" y2="200" stroke="#0f172a" stroke-width="7"/>
    <ellipse cx="212" cy="150" rx="10" ry="40" fill="none" stroke="#0f172a" stroke-width="7" transform="rotate(-15 212 150)"/>
    <!-- leg to pedal -->
    <path d="M110 255 L215 262 L262 292" stroke="#1e3a8a" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="258" y="270" width="10" height="34" rx="3" fill="#0f172a" transform="rotate(-25 263 287)"/>`;

  // Simple gear-gate drawing
  const gearGate = (sel, a) => {
    const pos = { N: [0, 0], 1: [-40, -40], 2: [-40, 40], 3: [0, -40], 4: [0, 40], 5: [40, -40] };
    const [x, y] = pos[sel] || [0, 0];
    return `<g stroke="#64748b" stroke-width="6" fill="none" stroke-linecap="round">
        <path d="M-40 -40 V40 M0 -40 V40 M40 -40 V0 M-40 0 H40"/></g>
      ${Object.entries(pos).map(([k, [px, py]]) => k === "N" ? "" : `<text x="${px}" y="${py < 0 ? py - 10 : py + 22}" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui">${k}</text>`).join("")}
      <circle cx="${x}" cy="${y}" r="11" fill="#dc2626" stroke="#0f172a" stroke-width="2"${A(a)}/>`;
  };

  SGDT.addChapter("ftt", {
    n: 3,
    title: "Seat, seat belts, mirrors, before driving, moving off & stopping",
    pages: "21–28",
    summary: "Setting up your driving position, seat belt and mirrors, checks before you set off, and the step-by-step drills for moving off, stopping and leaving the car.",
    targetMin: 6,

    scenes: [
      { id: "intro", title: "Chapter 3",
        text: "Before a car moves an inch, a good driver sets up the seat, belt and mirrors. Then we'll learn the exact drills for moving off, stopping and getting out safely.",
        visual: () => S.title("Chapter 3", "Getting set up, moving off & stopping", "Seat · seat belt · mirrors · blind spots · pre-drive checks · moving off · stopping · leaving the car") },

      { id: "seat-posture", title: "Your driving position",
        text: "Sit upright with your back against the backrest and both hands holding the wheel comfortably, arms slightly bent. Move the seat so your left leg is almost straight when the clutch pedal is pushed right down. A cushion can help if you need it.",
        visual: () => S.split(driverSide(),
          "Sitting correctly", ["Upright, back against the backrest", "Both hands on the wheel, arms slightly bent", "Left leg almost straight with the clutch fully down", "Use a cushion if you need one"], { start: 1, gap: 3 }) },

      { id: "headrest", title: "Setting the headrest",
        text: "Adjust the headrest so it lines up with your eye and your ear. If someone hits you from behind, a well-placed headrest stops your head snapping back and protects your neck.",
        visual: () => S.split(driverSide({ headA: "pulse@1+3" }) +
          `<line x1="30" y1="86" x2="140" y2="86" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 4"${A("draw@1.5+1.5")}/>` +
          S.text(160, 40, "eye · ear · headrest in line", { size: 15, fill: "#b91c1c", a: "fade@2.5+0.5" }),
          "Headrest", ["In a straight line with your eye and ear", "Protects your neck in a rear-end collision"], { start: 2, gap: 3 }) },

      { id: "seat-belt", title: "Seat belt",
        text: "Only fasten your seat belt after the seat is adjusted and you're sitting in the right posture. With the older non-retractable type of belt, leave no more slack than a clenched fist between the shoulder strap and your chest.",
        visual: () => S.split(driverSide() +
          `<path d="M80 105 L118 250" stroke="#0f172a" stroke-width="7"${A("draw@1+1.5")}/>` +
          S.at(118, 165, `<circle r="13" fill="#fcd34d" stroke="#0f172a" stroke-width="1.5"/><path d="M-6 -4 h12 M-6 1 h12 M-6 6 h12" stroke="#0f172a" stroke-width="1.5"/>`, "pop@4+0.5") +
          S.text(170, 340, "slack: one clenched fist max", { size: 14, fill: "#0f172a", a: "fade@4.5+0.5" }),
          "Seat belt", ["Adjust the seat and posture first", "Then fasten the belt", "Non-retractable belt: slack no more than a clenched fist"], { start: 1.5, gap: 3 }) },

      { id: "mirrors", title: "Adjusting the mirrors",
        text: "Set the mirrors once you're seated with the belt on. Hold the rear-view mirror by its edge and aim it for a good view out of the rear windscreen. Set each side mirror so the horizon sits slightly above the middle, with a little of your own car's body showing.",
        visual: () => S.split(`
          <rect x="40" y="60" width="240" height="70" rx="14" fill="#0f172a"${A("fade@0.5+0.5")}/>
          <rect x="50" y="70" width="220" height="50" rx="9" fill="#93c5fd"${A("fade@0.5+0.5")}/>
          <rect x="120" y="92" width="80" height="26" fill="#64748b"${A("fade@0.5+0.5")}/>
          ${S.text(160, 155, "rear-view: hold by the edge", { size: 14, a: "fade@1+0.5" })}
          <g${A("fade@4+0.5")}>
            <rect x="70" y="190" width="180" height="130" rx="20" fill="#0f172a"/>
            <rect x="80" y="200" width="160" height="110" rx="14" fill="#7dd3fc"/>
            <rect x="80" y="246" width="160" height="64" fill="#94a3b8"/>
            <path d="M80 200 L80 310 L120 310 Q110 250 125 200 Z" fill="#2563eb"/>
            <line x1="80" y1="255" x2="240" y2="255" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/>
          </g>
          ${S.text(160, 345, "horizon just above the middle", { size: 14, a: "fade@5+0.5" })}`,
          "Mirrors", ["Seated, belt on, then adjust", "Rear-view: clear view through the rear windscreen", "Side mirror: horizon slightly above the centre line", "A bit of your car's body visible"], { start: 1, gap: 3 }) },

      { id: "blind-spots", title: "Blind spots",
        text: "Mirrors can't show everything. There's an area on your left and one on your right that no mirror covers: the blind spots. Before changing lane, overtaking or turning, turn your head and look over your shoulder.",
        visual: () => S.grass(
          lanesH(90, 3, 60) +
          `<path d="M290 160 L40 120 L40 260 L290 200 Z" fill="#38bdf8" opacity=".25"${A("fade@0.8+0.6")}/>
           <path d="M285 150 L230 95 L270 95 Z" fill="#ef4444" opacity=".45"${A("fade@2.5+0.6 pulse@3+2")}/>
           <path d="M285 210 L230 265 L270 265 Z" fill="#ef4444" opacity=".45"${A("fade@2.5+0.6 pulse@3+2")}/>` +
          S.at(310, 180, S.car(ME), "") +
          S.route("bs", "M-40 240 L250 240") + S.mover("bs", S.bike(), "move@4+3.5") +
          S.label(140, 315, "Mirror view", { a: "fade@1+0.5", bg: "#0369a1" }) +
          S.label(470, 60, "Blind spots: look over your shoulder", { a: "fade@3+0.5", bg: "#b91c1c" }) +
          S.label(470, 315, "Hidden from the mirrors!", { a: "fade@7.5+0.5", bg: "#b91c1c" })) },

      { id: "walk-round", title: "Before driving: walk round the car",
        text: "A quick routine check saves a lot of trouble. Walk round your car and look for any damage to the body, the number plates and all the lights. Make sure the tyres are properly inflated and none is punctured.",
        visual: () => S.svg(
          `<rect x="0" y="0" width="640" height="360" fill="#e2e8f0"/>` +
          S.at(320, 180, `<g transform="scale(4)">${S.car("#60a5fa")}</g>`, "") +
          `<rect x="190" y="125" width="260" height="110" rx="34" fill="none" stroke="#16a34a" stroke-width="4" stroke-dasharray="10 8"${A("draw@0.5+3")}/>` +
          S.route("wr", "M180 180 L180 110 L460 110 L460 250 L180 250 L180 180") +
          S.mover("wr", S.walker(), "move@0.5+9") +
          S.label(320, 40, "Body, number plates, all lights", { a: "fade@2+0.5" }) +
          S.label(320, 320, "Tyres inflated, no punctures", { a: "fade@6+0.5" })) },

      { id: "plan-dress", title: "Plan your trip and dress right",
        text: "Plan your route beforehand using a street directory, and check traffic news on the internet or radio. And wear proper, suitable clothing when you drive.",
        visual: () => S.points("Before you set off", [
          { t: "Plan your route with a street directory", icon: "🗺️" },
          { t: "Check traffic information online or on the radio", icon: "📻" },
          { t: "Wear proper attire for driving", icon: "👟" }], { gap: 2.5 }) },

      { id: "door-open", title: "Opening the car door",
        text: "When you open your door, watch for vehicles coming from behind and don't swing it wide open. If traffic is heavy, get in from the kerb side instead. Once you're inside, lock the doors.",
        visual: () => S.grass(
          kerbRoad() +
          S.at(300, 140, `<g transform="scale(1.5)">${S.car("#94a3b8")}</g>`, "") +
          `<g transform="translate(300 157)"><rect x="-4" y="0" width="30" height="5" fill="#0f172a" transform="rotate(25)"${A("fade@1+0.5 out@4+0.5")}/></g>
           <g transform="translate(300 157)"><rect x="-4" y="0" width="34" height="5" fill="#dc2626" transform="rotate(70)"${A("fade@7+0.4")}/></g>` +
          S.route("dm", "M-40 172 L700 172") + S.mover("dm", S.bike(), "move@2+4") +
          S.cross(345, 200, "pop@7.5+0.4") +
          S.label(320, 40, "Check behind · open only a little", { a: "fade@1+0.5" }) +
          S.label(320, 320, "Heavy traffic? Use the kerb-side door", { a: "fade@9+0.5" })) },

      { id: "settle-in", title: "Settling in",
        text: "Set the seat so you can reach every control without stretching. Then fasten your belt, adjust the rear and side mirrors, and make sure the handbrake is fully on. Put your cash card in early for ERP and parking charges.",
        visual: () => S.points("Inside the car", [
          { t: "Seat: all controls reachable without stretching", icon: "💺" },
          { t: "Fasten seat belt", icon: "🔒" },
          { t: "Adjust rear-view and side mirrors", icon: "🪞" },
          { t: "Handbrake fully on", icon: "🅿️" },
          { t: "Cash card inserted for ERP and parking", icon: "💳" }], { gap: 2.2 }) },

      { id: "car-feel", title: "Getting a feel for the car's size",
        text: "Beginners should practise on a driving circuit, or else in a quiet place where it's allowed. Sit in the driver's seat and look around, then step out and see the car's real length and width. You need less road than you think. On the move, judge the gap using the lane markings.",
        visual: () => S.compare("Learning the car's size", [
          { h: "Where to practise", tone: "info", items: ["A driving circuit is safest", "Otherwise a quiet, non-prohibited area"] },
          { h: "Sizing it up", tone: "good", items: ["Look around from the driver's seat", "Get out and look at its length and width", "It needs less width than you'd guess", "Use lane markings to judge gaps"] }]) },

      { id: "moveoff-1", title: "Moving off: starting up",
        text: "Moving off follows a fixed drill. First check the gear lever is in neutral, or P in an automatic. Press the accelerator slightly and turn the key to START. Let go of the accelerator so the engine idles. Look in front and behind, then signal.",
        visual: () => S.split(`<g transform="translate(160 150) scale(1.6)">${gearGate("N", "pulse@1+2")}</g>` +
          S.text(160, 300, "Neutral (manual) · P (auto)", { size: 16, a: "fade@1+0.5" }),
          "Moving off: steps 1–5", ["Gear lever in Neutral (or P)", "Light accelerator, key to START", "Release accelerator: engine idles", "Look ahead and behind for hazards", "Signal your intention"], { start: 1, gap: 2.4 }) },

      { id: "moveoff-2", title: "Moving off: the biting point",
        text: "Push the clutch down and select first gear. Press the accelerator a little while slowly letting the clutch up. About halfway, the engine note drops slightly. That's the biting point. Hold the clutch there: this is half-clutch. Glance over your shoulder at the blind spot, then release the handbrake.",
        visual: () => S.split(`<g transform="translate(160 120) scale(1.4)">${gearGate("1", "pop@1+0.5")}</g>
          <rect x="60" y="250" width="200" height="16" rx="8" fill="#cbd5e1"/>
          <rect x="60" y="250" width="100" height="16" rx="8" fill="#f59e0b"${A("fade@4+0.5")}/>
          <line x1="160" y1="240" x2="160" y2="276" stroke="#dc2626" stroke-width="4"${A("pop@5+0.4")}/>` +
          S.text(160, 300, "biting point ≈ half-way", { size: 16, a: "fade@5+0.5" }),
          "Moving off: steps 6–10", ["Clutch down, select 1st gear", "A little gas, clutch up slowly", "Revs dip slightly: biting point, hold it", "Look over your shoulder at the blind spot", "Release the handbrake"], { start: 1, gap: 2.6 }) },

      { id: "moveoff-3", title: "Moving off: getting going",
        text: "Press the accelerator a bit more as you keep easing the clutch up, and the car moves. Let it reach walking pace, then let the clutch up fully and accelerate. Keep your course straight with small steering corrections, and slow down if a bumpy surface pushes you off line.",
        visual: () => S.points("Moving off: steps 11–17", [
          { t: "More gas, keep releasing the clutch slowly: the car moves", icon: "🚗" },
          { t: "Reach walking speed, then release the clutch fully", icon: "🚶" },
          { t: "Press the accelerator to gain speed", icon: "⏩" },
          { t: "Look well ahead (next scene)", icon: "👀" },
          { t: "Drifting? Correct with small steering movements", icon: "🎯" },
          { t: "Uneven surface? Reduce speed", icon: "〰️" }], { gap: 2.2 }) },

      { id: "look-ahead", title: "How far ahead to look",
        text: "Here's a useful rule. The distance you look ahead, in metres, should be at least three times your speed in kilometres per hour. At 50 kilometres per hour, that's at least 150 metres.",
        visual: () => S.fact("3 ×", "Look ahead at least 3 × your speed", "Speed in km/h × 3 = metres ahead. At 50 km/h, look at least 150 m ahead.") },

      { id: "moveoff-demo", title: "Moving off from the kerb",
        text: "Watch it all together. The car is parked at the left kerb. The driver looks ahead and behind, signals right, checks the blind spot over the right shoulder, and only then pulls away smoothly into the lane.",
        visual: () => S.grass(
          kerbRoad() +
          trip("mo", [
            { d: "M150 140 L151 140", t: [0, 0.1], v: S.car(ME) },
            { d: "M151 140 L152 140", t: [2.5, 0.1], v: S.car(ME, { indicate: "right" }) },
            { d: "M152 140 C210 140 230 160 290 160 L700 160", t: [7.5, 5], v: S.car(ME, { indicate: "right" }) }]) +
          S.route("pass", "M-60 160 L700 160") + S.mover("pass", S.car("#f59e0b"), "move@3+3.5") +
          S.label(330, 40, "1  Look ahead and behind", { a: "show@0.5+2" }) +
          S.label(330, 40, "2  Signal right", { a: "show@2.5+2" }) +
          S.label(330, 40, "3  Blind spot: wait for the car to pass", { a: "show@4.5+3" }) +
          S.label(330, 40, "4  Safe: move off smoothly", { a: "show@7.5+99" }) +
          S.tick(560, 290, "pop@9+0.4")) },

      { id: "moveoff-problems", title: "Common moving-off problems",
        text: "Learners often struggle with the clutch and accelerator at first. If the engine shakes violently, you've given too little gas or let the clutch up too far. If the car jumps and surges, too much gas or the clutch came up suddenly. If the engine dies, too little gas or a clutch released too suddenly.",
        visual: () => S.compare("Problem → cause", [
          { h: "Engine vibrates violently", tone: "bad", items: ["Too little accelerator", "and/or clutch let up too far (wrong half-clutch)"] },
          { h: "Car jumps, jerks or surges", tone: "bad", items: ["Too much accelerator", "and/or clutch released suddenly"] },
          { h: "Engine stops", tone: "bad", items: ["Too little accelerator", "and/or clutch released too suddenly"] }], { gap: 2.5 }) },

      { id: "stop-plan", title: "Stopping where you mean to",
        text: "To stop well, think about your speed and the distance left. Brake early and aim to stop just short of your target spot. Keep practising until you can stop exactly where you want.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          `<line x1="520" y1="122" x2="520" y2="178" stroke="#facc15" stroke-width="5"/>` +
          S.route("sp", "M-40 150 L490 150") + S.mover("sp", S.car(ME, { brake: true }), "move@0.5+6") +
          S.label(520, 90, "Target", { a: "fade@0.5+0.5", bg: "#a16207" }) +
          S.label(260, 300, "Brake early · stop just short", { a: "fade@2+0.5" })) },

      { id: "stop-steps", title: "The stopping drill",
        text: "Here's the full drill. Look ahead, check the rear-view mirror, and signal left. Check your left blind spot. Ease off the accelerator, move to the left edge and brake gently. Push the clutch fully down just before stopping, keep both pedals down, then pull up the handbrake and select neutral.",
        visual: () => S.grass(
          kerbRoad() +
          trip("st", [
            { d: "M-40 160 L120 160", t: [0.3, 3.5], v: S.car(ME) },
            { d: "M120 160 L240 160", t: [4, 4.5], v: S.car(ME, { indicate: "left" }) },
            { d: "M240 160 C300 160 320 140 380 140 L470 140", t: [10, 8], v: S.car(ME, { indicate: "left", brake: true }) }]) +
          S.label(330, 40, "Look ahead · mirror", { a: "show@0.3+3.7" }) +
          S.label(330, 40, "Signal left · left blind spot", { a: "show@4+6" }) +
          S.label(330, 40, "Off the gas · move left · brake gently", { a: "show@10+5.5" }) +
          S.label(330, 40, "Clutch down just before stopping", { a: "show@15.5+3" }) +
          S.label(330, 40, "Handbrake up · Neutral", { a: "show@18.5+99" }) +
          S.tick(470, 290, "pop@19+0.4")) },

      { id: "clutch-timing", title: "When to press the clutch",
        text: "Press the clutch too late and the engine stalls. So learners often press it too early, which leaves the car free-wheeling with no engine control. That's dangerous, especially when stopping or cornering at high speed. Press it just before the engine starts to shudder.",
        visual: () => S.compare("Clutch timing when stopping", [
          { h: "Too late", tone: "bad", items: ["Engine stalls"] },
          { h: "Too early", tone: "bad", items: ["Car free-wheels", "Dangerous when stopping from high speed", "Dangerous when cornering fast"] },
          { h: "Just right", tone: "good", items: ["Just before the engine begins to vibrate", "Experience teaches the moment"] }], { gap: 2.5 }) },

      { id: "leaving", title: "Leaving the car",
        text: "When you get out: switch off the engine and take out the key, then undo your belt. Unlock the door and open it just a little to check it's safe. Open it slowly and step out, close it firmly, and lock all the doors.",
        visual: () => S.points("Getting out safely", [
          { t: "Engine off, key out", icon: "🔑" },
          { t: "Unfasten the seat belt", icon: "🔓" },
          { t: "Unlock and hold the door slightly open to check", icon: "👀" },
          { t: "Open slowly and get out", icon: "🚪" },
          { t: "Close the door firmly and lock all doors", icon: "🔒" }], { gap: 2.4 }) },

      { id: "recap", title: "Recap",
        text: "Recap: seat, then belt, then mirrors. Check blind spots over your shoulder. Find the biting point to move off, look ahead three times your speed, brake early, and press the clutch just before the engine shudders.",
        visual: () => S.points("Remember", [
          { t: "Seat first, then belt (max a fist of slack), then mirrors", icon: "💺" },
          { t: "Blind spots: look over your shoulder", icon: "👀" },
          { t: "Half-clutch at the biting point to move off", icon: "⚙️" },
          { t: "Look ahead ≥ 3 × your speed (in metres)", icon: "📏" },
          { t: "Brake early; clutch down just before the engine shudders", icon: "🛑" }], { gap: 2.2 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "When moving off, how do you know the clutch has reached the biting point?",
        o: ["The engine speed rises sharply", "The engine revs drop slightly", "The handbrake releases by itself", "The gear lever starts to vibrate"], a: 1,
        e: "As you lift the clutch to about halfway, the engine note dips slightly. That's the biting point, and holding it there is called half-clutch.",
        ref: "FTT p.25" },
    ],

    cards: [
      { f: "Correct seat distance for the clutch?", b: "Left leg almost straight when the clutch pedal is fully pressed.", ref: "FTT p.21" },
      { f: "How should the headrest be set?", b: "In a straight line with your eye and ear, to protect your neck in a rear collision.", ref: "FTT p.21" },
      { f: "When do you fasten the seat belt?", b: "Only after adjusting the seat and getting into the correct posture.", ref: "FTT p.21" },
      { f: "Maximum slack in a non-retractable belt?", b: "No more than a clenched fist between the shoulder belt and your chest.", ref: "FTT p.21" },
      { f: "How to set the side mirror?", b: "Horizon slightly above the centre line, with part of your car's body visible.", ref: "FTT p.22" },
      { f: "What are blind spots?", b: "Areas on your left and right that mirrors can't show. Look over your shoulder before changing lane, overtaking or turning.", ref: "FTT p.22" },
      { f: "Walk-round check before driving?", b: "Body damage (including plates and all lights), tyres properly inflated, no punctures.", ref: "FTT p.23" },
      { f: "Getting into the car in heavy traffic?", b: "Use the kerb-side door. Watch traffic behind and don't open the door too widely.", ref: "FTT p.23" },
      { f: "Gear position before starting the engine?", b: "Neutral in a manual car; P (Park) in an automatic.", ref: "FTT p.25" },
      { f: "What is half-clutch?", b: "Holding the clutch at the biting point, where the engine revs drop slightly as it's released about halfway.", ref: "FTT p.25" },
      { f: "How far ahead should you look?", b: "In metres, at least 3 × your speed in km/h.", ref: "FTT p.25" },
      { f: "Car jumps or surges when moving off: cause?", b: "Too much accelerator and/or clutch released suddenly.", ref: "FTT p.27" },
      { f: "Danger of pressing the clutch too early when stopping?", b: "The car free-wheels, which is especially dangerous at high speed or when cornering fast.", ref: "FTT p.27" },
    ],

    questions: [
      { q: "How should your arms be when holding the steering wheel?", o: ["Slightly bent", "Fully locked straight", "Bent at a right angle with elbows on the door", "Crossed over at the wrists"], a: 0,
        e: "Sit upright against the backrest with both hands holding the wheel comfortably and your arms slightly bent.", ref: "FTT p.21", see: "seat-posture" },
      { q: "What is the main purpose of setting the headrest correctly?", o: ["To keep you awake", "To improve your view of the side mirrors", "To prevent neck injury if you're hit from behind", "To stop you sliding forward when braking"], a: 2,
        e: "A headrest in line with your eye and ear supports your head and helps prevent neck injuries in a rear-end collision.", ref: "FTT p.21", see: "headrest" },
      { q: "Which is the correct order when you get into the driver's seat?", o: ["Fasten belt, adjust mirrors, adjust seat", "Adjust mirrors, adjust seat, fasten belt", "Fasten belt, adjust seat, adjust mirrors", "Adjust seat, fasten belt, adjust mirrors"], a: 3,
        e: "The belt goes on only after the seat and posture are right, and the mirrors are adjusted once you're seated with the belt secured.", ref: "FTT p.22", see: "mirrors" },
      { q: "When you adjust a side mirror correctly, what should you see?", o: ["Only the road, with none of your car visible", "The horizon slightly above the centre, with part of your car's body showing", "Mostly the sky above the horizon", "The rear seat passengers"], a: 1,
        e: "Set the side mirror so the horizon is a little above the middle and a part of your car's body is visible in it.", ref: "FTT p.22", see: "mirrors" },
      { q: "How should you check your blind spots?", o: ["Use the rear-view mirror only", "Adjust the side mirrors further outward while driving", "Turn your head and look over your shoulder", "Sound the horn and listen"], a: 2,
        e: "Blind spots can't be seen in any mirror, so you must turn your head and look over your shoulder before changing lane, overtaking or turning.", ref: "FTT p.22", see: "blind-spots" },
      { q: "When walking round your car before driving, which of these should you check?", o: ["The engine oil temperature", "Damage to the body, number plates and light fittings, and the tyres", "The radio settings", "The fuel price"], a: 1,
        e: "The walk-round is to spot body damage (including plates and lights) and make sure the tyres are properly inflated and not punctured.", ref: "FTT p.23", see: "walk-round" },
      { q: "Traffic is heavy and you need to get into your car. What should you do?", o: ["Open the driver's door wide and get in quickly", "Open the door and wave traffic to stop", "Wait for the traffic to clear completely", "Get in using the kerb-side door"], a: 3,
        e: "In heavy traffic, using the kerb-side door keeps you and the door out of the path of passing vehicles.", ref: "FTT p.23", see: "door-open" },
      { q: "What should you do with your cash card before you start a journey?", o: ["Keep it in your wallet until you reach a gantry", "Leave it at home; it isn't needed", "Insert it only after parking", "Insert it in advance for ERP and parking payments"], a: 3,
        e: "Insert your cash card before setting off so ERP and parking charges can be paid without fumbling while driving.", ref: "FTT p.23", see: "settle-in" },
      { q: "When moving off, when should you fully release the clutch pedal?", o: ["Before releasing the handbrake", "As soon as the engine starts", "Once the car is moving at about walking speed", "Only after changing into second gear"], a: 2,
        e: "Let the car reach the speed of a walking person, then let the clutch up fully and press the accelerator to gain speed.", ref: "FTT p.25", see: "moveoff-3" },
      { q: "You're travelling at 40 km/h. At least how far ahead should you be looking?", o: ["40 m", "120 m", "80 m", "400 m"], a: 1,
        e: "Look ahead at least three times your speed: 3 × 40 = 120 metres.", ref: "FTT p.25", see: "look-ahead" },
      { q: "When moving off, the engine stops suddenly. What is the likely cause?", o: ["Too little accelerator and/or the clutch released too suddenly", "Too much accelerator", "The handbrake was released too early", "The steering wheel was turned too far"], a: 0,
        e: "A stalled engine when moving off usually means not enough accelerator, or the clutch was let up too suddenly.", ref: "FTT p.27", see: "moveoff-problems" },
      { q: "Which is a step in the correct stopping procedure?", o: ["Check your right blind spot and move to the centre line", "Fully press the clutch as soon as you start braking", "Check your left blind spot and move to the left edge of the road", "Switch off the engine before the car stops"], a: 2,
        e: "When stopping you check the mirror, signal, check the left blind spot and move to the left edge before braking gently.", ref: "FTT p.27", see: "stop-steps" },
    ],
  });
})();
