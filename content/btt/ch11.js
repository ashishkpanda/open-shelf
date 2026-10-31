(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---- local drawing helpers ----
  // Leader line from a part (px,py) to a label at (lx,ly), fading in at time t
  const tag = (px, py, lx, ly, txt, t, size = 14) =>
    `<g${A(`fade@${t}+0.5`)}><line x1="${px}" y1="${py}" x2="${lx}" y2="${ly}" stroke="#0f172a" stroke-width="2"/>
      <circle cx="${px}" cy="${py}" r="4" fill="#f59e0b" stroke="#0f172a"/></g>` + S.label(lx, ly, txt, { a: `fade@${t}+0.5`, size });

  // A round dial with tick marks and a needle at angle `deg` (-120..120)
  const dial = (x, y, r, deg, txt) => {
    const ticks = [...Array(9)].map((_, i) => {
      const a = (-120 + i * 30) * Math.PI / 180;
      return `<line x1="${(Math.sin(a) * r * 0.78).toFixed(1)}" y1="${(-Math.cos(a) * r * 0.78).toFixed(1)}" x2="${(Math.sin(a) * r * 0.92).toFixed(1)}" y2="${(-Math.cos(a) * r * 0.92).toFixed(1)}" stroke="#e2e8f0" stroke-width="2"/>`;
    }).join("");
    return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>${ticks}
      <line x1="0" y1="0" x2="0" y2="${-r * 0.75}" stroke="#f97316" stroke-width="3" transform="rotate(${deg})"/>
      <circle r="${r * 0.12}" fill="#facc15"/>
      ${txt ? `<text y="${r * 0.5}" text-anchor="middle" font-size="${Math.round(r * 0.2)}" fill="#cbd5e1" font-family="Arial">${txt}</text>` : ""}</g>`;
  };
  // Small square warning-lamp tile with a simple glyph
  const lamp = (x, y, glyph, col = "#f59e0b") => `<g transform="translate(${x} ${y})"><rect x="-15" y="-15" width="30" height="30" rx="5" fill="#1e293b"/>
    <g fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round">${glyph}</g></g>`;
  const G = {
    door: `<path d="M-8 9 V-9 H6 L9 -4 V9 Z"/><line x1="2" y1="1" x2="5" y2="1"/>`,
    battery: `<rect x="-10" y="-6" width="20" height="14"/><line x1="-6" y1="-9" x2="-6" y2="-6"/><line x1="6" y1="-9" x2="6" y2="-6"/><line x1="-7" y1="1" x2="-3" y2="1"/><line x1="3" y1="1" x2="7" y2="1"/><line x1="5" y1="-1" x2="5" y2="3"/>`,
    handbrake: `<circle r="8"/><text y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#ef4444" stroke="none" font-family="Arial">P</text>`,
    oil: `<path d="M-10 4 H6 L11 -2 M-10 4 V-2 H4 L6 -4"/><path d="M11 3 q0 3 1 4" />`,
    highbeam: `<path d="M-3 -8 q-6 8 0 16 q8 0 8 -8 q0 -8 -8 -8"/><line x1="-6" y1="-5" x2="-11" y2="-5"/><line x1="-6" y1="0" x2="-11" y2="0"/><line x1="-6" y1="5" x2="-11" y2="5"/>`,
    engine: `<path d="M-10 -3 h4 v-3 h8 l3 3 h5 v9 h-5 l-3 3 h-8 v-3 h-4 Z"/>`,
    fuel: `<rect x="-8" y="-9" width="11" height="18"/><path d="M3 -4 h4 v9 q0 3 3 0 v-11"/>`,
  };

  // Full dashboard on the 640x360 stage
  const dash = () => `
    <rect x="20" y="40" width="600" height="250" rx="30" fill="#334155" stroke="#0f172a" stroke-width="2"/>
    ${dial(90, 140, 48, 40, "TEMP")}
    ${dial(235, 150, 88, -30, "km/h")}
    <rect x="200" y="160" width="70" height="18" rx="3" fill="#1e3a8a"/><text x="235" y="174" text-anchor="middle" font-size="13" fill="#fff" font-family="monospace">012345</text>
    <rect x="212" y="186" width="46" height="16" rx="3" fill="#0e7490"/><text x="235" y="199" text-anchor="middle" font-size="12" fill="#fff" font-family="monospace">123.4</text>
    ${dial(415, 150, 80, -60, "x1000 rpm")}
    ${dial(550, 140, 48, -70, "FUEL")}
    <g data-a="blink@0+999"><polygon points="300,72 312,64 312,80" fill="#22c55e"/></g>
    <g data-a="blink@0+999"><polygon points="352,72 340,64 340,80" fill="#22c55e"/></g>
    <rect x="150" y="248" width="340" height="40" rx="10" fill="#0f172a"/>
    ${lamp(180, 268, G.door, "#ef4444")}${lamp(225, 268, G.battery, "#ef4444")}${lamp(270, 268, G.handbrake, "#ef4444")}
    ${lamp(315, 268, G.oil, "#ef4444")}${lamp(360, 268, G.highbeam, "#3b82f6")}${lamp(405, 268, G.engine)}${lamp(450, 268, G.fuel)}`;

  // Front view of a car (640x360)
  const carFront = () => `
    <ellipse cx="320" cy="300" rx="230" ry="18" fill="#94a3b8" opacity=".5"/>
    <rect x="135" y="255" width="60" height="50" rx="10" fill="#111"/><rect x="445" y="255" width="60" height="50" rx="10" fill="#111"/>
    <path d="M130 270 V200 Q130 170 160 160 L210 100 Q220 85 245 85 H395 Q420 85 430 100 L480 160 Q510 170 510 200 V270 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2"/>
    <path d="M215 150 L245 100 H395 L425 150 Z" fill="#bfdbfe" stroke="#0f172a" stroke-width="1.5"/>
    <path d="M175 160 H465 L480 180 H160 Z" fill="#b91c1c"/>
    <ellipse cx="180" cy="200" rx="28" ry="14" fill="#fef9c3" stroke="#0f172a"/><ellipse cx="460" cy="200" rx="28" ry="14" fill="#fef9c3" stroke="#0f172a"/>
    <rect x="140" y="194" width="10" height="10" rx="2" fill="#f59e0b"/><rect x="490" y="194" width="10" height="10" rx="2" fill="#f59e0b"/>
    <rect x="250" y="190" width="140" height="28" rx="6" fill="#1f2937"/>
    <rect x="132" y="232" width="376" height="30" rx="10" fill="#991b1b" stroke="#0f172a"/>
    <rect x="280" y="238" width="80" height="18" rx="2" fill="#111"/>
    <path d="M200 140 l-38 -8 v20 z" fill="#dc2626" stroke="#0f172a"/><path d="M440 140 l38 -8 v20 z" fill="#dc2626" stroke="#0f172a"/>`;

  // Rear view of a car (640x360)
  const carRear = () => `
    <ellipse cx="320" cy="300" rx="230" ry="18" fill="#94a3b8" opacity=".5"/>
    <rect x="135" y="255" width="60" height="50" rx="10" fill="#111"/><rect x="445" y="255" width="60" height="50" rx="10" fill="#111"/>
    <path d="M130 270 V180 Q130 165 150 160 L210 100 Q220 85 245 85 H395 Q420 85 430 100 L490 160 Q510 165 510 180 V270 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2"/>
    <path d="M220 150 L250 105 H390 L420 150 Z" fill="#bfdbfe" stroke="#0f172a" stroke-width="1.5"/>
    <path d="M200 160 H440 V225 H200 Z" fill="#c81e1e" stroke="#0f172a" stroke-width="1"/>
    <rect x="140" y="172" width="50" height="26" rx="5" fill="#ef4444" stroke="#0f172a"/><rect x="450" y="172" width="50" height="26" rx="5" fill="#ef4444" stroke="#0f172a"/>
    <rect x="140" y="198" width="50" height="10" rx="2" fill="#f8fafc" stroke="#0f172a"/><rect x="450" y="198" width="50" height="10" rx="2" fill="#f8fafc" stroke="#0f172a"/>
    <rect x="140" y="164" width="14" height="8" rx="2" fill="#f59e0b"/><rect x="486" y="164" width="14" height="8" rx="2" fill="#f59e0b"/>
    <rect x="280" y="195" width="80" height="22" rx="2" fill="#111"/>
    <rect x="132" y="232" width="376" height="30" rx="10" fill="#991b1b" stroke="#0f172a"/>
    <rect x="170" y="262" width="26" height="10" rx="5" fill="#64748b" stroke="#0f172a"/>
    <circle cx="507" cy="140" r="9" fill="#b91c1c" stroke="#0f172a"/>`;

  // Driver's-eye view of the controls (right-hand drive), 640x360
  const controls = () => `
    <rect x="0" y="0" width="640" height="150" fill="#78350f" opacity=".85"/>
    <rect x="0" y="150" width="640" height="210" fill="#1f2937"/>
    <g transform="translate(430 135)"><circle r="95" fill="none" stroke="#111" stroke-width="16"/><circle r="30" fill="#334155" stroke="#111" stroke-width="3"/>
      <line x1="-90" y1="0" x2="-30" y2="0" stroke="#111" stroke-width="14"/><line x1="90" y1="0" x2="30" y2="0" stroke="#111" stroke-width="14"/><line x1="0" y1="30" x2="0" y2="90" stroke="#111" stroke-width="14"/></g>
    <rect x="300" y="110" width="40" height="10" rx="5" fill="#475569"/><rect x="520" y="110" width="40" height="10" rx="5" fill="#475569"/>
    <rect x="385" y="290" width="22" height="40" rx="3" fill="#94a3b8"/><rect x="425" y="290" width="30" height="34" rx="3" fill="#94a3b8"/><rect x="475" y="280" width="18" height="52" rx="3" fill="#94a3b8"/>
    <line x1="200" y1="330" x2="200" y2="250" stroke="#111" stroke-width="8"/><circle cx="200" cy="245" r="14" fill="#111"/>
    <rect x="235" y="270" width="18" height="70" rx="8" fill="#111"/>`;

  SGDT.addChapter("btt", {
    n: 11,
    title: "Parts & controls of a car",
    pages: "71–72",
    summary: "Naming the outside of a car, the dashboard gauges and warning lights, the driving controls, and caring for the battery and exhaust.",
    targetMin: 3,
    scenes: [
      {
        id: "intro", title: "Know your car",
        text: "Let's put names to the parts of a car: the outside, the instrument panel, and the controls you use to drive. Then two quick care tips.",
        visual: () => S.title("Chapter 11", "Parts & controls of a car", "Outside, dashboard and driving controls."),
      },
      {
        id: "front-view", title: "Front view",
        text: "From the front you can see the windscreen, the bonnet over the engine, two headlights, the bumper, the wing mirrors, the direction indicators at the corners, and of course the wheels.",
        visual: () => S.svg(carFront() +
          tag(320, 125, 320, 40, "Windscreen", 1) +
          tag(380, 170, 560, 70, "Bonnet", 2) +
          tag(460, 200, 575, 150, "Headlight", 3) +
          tag(400, 248, 575, 215, "Bumper", 4.5) +
          tag(165, 140, 70, 70, "Wing mirror", 6) +
          tag(145, 199, 65, 150, "Indicator", 7.5) +
          tag(165, 290, 70, 230, "Wheel", 9), "#f1f5f9"),
      },
      {
        id: "rear-view", title: "Rear view",
        text: "At the back are the boot, the bumper, the tail lamps that double as brake lights, white reversing lights, the direction indicators, the muffler at the end of the exhaust, and the petrol tank inlet.",
        visual: () => S.svg(carRear() +
          tag(320, 175, 320, 40, "Boot", 1) +
          tag(400, 248, 575, 230, "Bumper", 2) +
          tag(165, 185, 70, 120, "Tail & brake light", 3, 13) +
          tag(475, 203, 570, 150, "Reversing light", 4.5, 13) +
          tag(493, 168, 575, 90, "Indicator", 6) +
          tag(183, 267, 80, 320, "Muffler", 7.5) +
          tag(507, 140, 570, 40, "Petrol tank inlet", 9, 13), "#f1f5f9"),
      },
      {
        id: "gauges", title: "Dashboard gauges",
        text: "On the instrument panel, the speedometer shows your speed and the tachometer shows engine revolutions. The odometer counts total distance, the tripmeter a single journey. Small gauges show engine temperature and fuel.",
        visual: () => S.svg(dash() +
          S.label(235, 30, "Speedometer", { a: "fade@1+0.5", size: 14 }) +
          S.label(415, 30, "Tachometer (engine rpm)", { a: "fade@3+0.5", size: 14 }) +
          S.label(110, 225, "Odometer: total km", { a: "fade@5.5+0.5", size: 13 }) +
          S.label(330, 225, "Tripmeter: this trip", { a: "fade@7.5+0.5", size: 13 }) +
          S.label(90, 330, "Temperature gauge", { a: "fade@10+0.5", size: 13 }) +
          S.label(550, 330, "Fuel gauge", { a: "fade@11.5+0.5", size: 13 }), "#0b1220"),
      },
      {
        id: "warning-lights", title: "Warning lights",
        text: "The flashing green arrows are your signal and hazard light indicators. Along the bottom, warning lights tell you a door is open, the battery or oil pressure has a problem, the handbrake is on, high beam is on, the engine needs checking, or fuel is nearly empty.",
        visual: () => S.svg(dash() +
          S.label(326, 30, "Signal / hazard indicators", { a: "fade@1+0.5", size: 13 }) +
          S.label(205, 320, "Door ajar · Battery · Handbrake", { a: "fade@4+0.5", size: 13 }) +
          S.label(445, 320, "Oil · High beam · Engine · Fuel", { a: "fade@7+0.5", size: 13 }) +
          `<rect x="150" y="248" width="340" height="40" rx="10" fill="none" stroke="#facc15" stroke-width="3"${A("fade@3.5+0.5 pulse@4+6")}/>`, "#0b1220"),
      },
      {
        id: "controls", title: "Driving controls",
        text: "In the driver's seat: the steering wheel with the horn in the middle, the wiper switch and the direction indicator switch on stalks beside it, and at your feet the clutch, brake and accelerator. The gear lever and handbrake sit beside you.",
        visual: () => S.svg(controls() +
          S.label(430, 135, "Horn", { a: "fade@1+0.5", size: 13 }) +
          S.label(430, 20, "Steering wheel", { a: "fade@1.5+0.5", size: 14 }) +
          S.label(300, 85, "Wiper switch", { a: "fade@3+0.5", size: 13 }) +
          S.label(570, 85, "Indicator switch", { a: "fade@4.5+0.5", size: 13 }) +
          S.label(396, 350, "Clutch", { a: "fade@6.5+0.5", size: 12 }) +
          S.label(440, 270, "Brake", { a: "fade@7.5+0.5", size: 12 }) +
          S.label(530, 350, "Accelerator", { a: "fade@8.5+0.5", size: 12 }) +
          S.label(140, 220, "Gear lever", { a: "fade@10+0.5", size: 13 }) +
          S.label(244, 260, "Handbrake", { a: "fade@11.5+0.5", size: 13 }), "#1f2937"),
      },
      {
        id: "hands-feet", title: "Hands and feet",
        text: "A simple way to remember the controls: your hands look after the steering wheel, horn, wiper and indicator switches, gear lever and handbrake. Your feet work the accelerator and brake, plus the clutch in a manual car.",
        visual: () => S.compare("Who does what?", [
          { h: "Hands", tone: "info", items: ["Steering wheel and horn", "Wiper switch", "Direction indicator switch", "Gear lever", "Handbrake"] },
          { h: "Feet", tone: "good", items: ["Accelerator pedal", "Brake pedal", "Clutch pedal (manual cars)"] },
        ]),
      },
      {
        id: "battery", title: "Battery care",
        text: "Keep the battery and its terminals clean, with the connections tight. If it isn't maintenance-free and the water is below the low mark, top it up with distilled or battery water. Tap water will shorten its life a lot.",
        visual: () => S.compare("Looking after the battery", [
          { h: "Do", tone: "good", items: ["Keep battery and terminals clean", "Make sure terminal connections are tight", "Top up with distilled or battery water if below 'low'"] },
          { h: "Don't", tone: "bad", items: ["Refill with tap water: it shortens battery life considerably"] },
        ]),
      },
      {
        id: "exhaust", title: "Exhaust",
        text: "Keep the exhaust in good shape so the car doesn't give off excessive smoke or noise. Check it regularly. If fumes leak into the cabin, especially while idling with the air-con on, there's a real risk of carbon monoxide poisoning.",
        visual: () => S.fact("CO", "Carbon monoxide danger", "Exhaust fumes leaking into the cabin, especially when idling with the air-con on, can poison you. Check the exhaust regularly.", { bg: "bg-rose-50", color: "text-rose-600" }),
      },
      {
        id: "recap", title: "Recap",
        text: "Quick recap: speedometer for speed, tachometer for engine revs, odometer for total distance and tripmeter for one journey. Use distilled water for the battery, and watch out for leaking exhaust fumes.",
        visual: () => S.points("Recap", [
          { t: "Speedometer = speed; tachometer = engine revs", icon: "⏱️" },
          { t: "Odometer = total distance; tripmeter = one journey", icon: "🛣️" },
          { t: "Battery: distilled water, never tap water", icon: "🔋" },
          { t: "Exhaust leak into cabin = carbon monoxide risk", icon: "☠️" },
        ], { gap: 1.8 }),
      },
    ],
    checkpoints: [
      { after: "recap",
        q: "Which gauge on the dashboard shows how fast the engine is turning?",
        o: ["Speedometer", "Odometer", "Tachometer", "Tripmeter"], a: 2,
        e: "The tachometer shows engine revolutions per minute. The speedometer shows road speed; the odometer and tripmeter measure distance.",
        ref: "BTT p.72" },
    ],
    cards: [
      { f: "Speedometer", b: "Shows how fast the car is travelling.", ref: "BTT p.72" },
      { f: "Tachometer", b: "Shows engine speed (revolutions per minute).", ref: "BTT p.72" },
      { f: "Odometer vs tripmeter", b: "Odometer: total distance the car has covered. Tripmeter: distance for one trip (can be reset).", ref: "BTT p.72" },
      { f: "Two small gauges beside the main dials", b: "Temperature gauge and fuel gauge.", ref: "BTT p.72" },
      { f: "Warning lights on the panel", b: "Door ajar, battery, handbrake, oil pressure, high beam, engine check, empty fuel tank.", ref: "BTT p.72" },
      { f: "Three pedals in a manual car", b: "Clutch, brake and accelerator.", ref: "BTT p.72" },
      { f: "What to top up a battery with?", b: "Distilled or commercially sold battery water, never tap water.", ref: "BTT p.71" },
      { f: "Battery terminals should be…", b: "Clean, with the connections securely tightened.", ref: "BTT p.71" },
      { f: "Danger of an exhaust leak into the cabin", b: "Carbon monoxide poisoning, especially when idling with the air-con on.", ref: "BTT p.71" },
      { f: "Parts at the back of a car", b: "Boot, bumper, tail/brake lights, reversing lights, indicators, muffler, petrol tank inlet.", ref: "BTT p.71" },
    ],
    questions: [
      { q: "What does the odometer record?",
        o: ["The distance covered on the current trip only", "The engine's revolutions per minute", "The total distance the car has travelled", "The amount of fuel left"], a: 2,
        e: "The odometer keeps a running total of all the distance the car has covered. A single journey is shown on the tripmeter.",
        ref: "BTT p.72", see: "gauges" },
      { q: "You want to measure the distance of one journey and then reset it. Which instrument do you use?",
        o: ["Tripmeter", "Odometer", "Tachometer", "Speedometer"], a: 0,
        e: "The tripmeter measures a single trip and can be reset; the odometer keeps the car's lifetime total.",
        ref: "BTT p.72", see: "gauges" },
      { q: "A warning light showing a battery symbol comes on. What part of the car is it about?",
        o: ["The fuel tank", "The handbrake", "The battery", "The doors"], a: 2,
        e: "The battery warning light relates to the battery. Other lamps cover the handbrake, doors, oil pressure, high beam, engine and fuel.",
        ref: "BTT p.72", see: "warning-lights" },
      { q: "Your battery is not maintenance-free and its water level is below the 'low' mark. What should you add?",
        o: ["Tap water", "Engine coolant", "Distilled or battery water", "Engine oil"], a: 2,
        e: "Top it up with distilled or commercially available battery water. Ordinary tap water greatly shortens the battery's life.",
        ref: "BTT p.71", see: "battery" },
      { q: "Why is it dangerous if exhaust fumes leak into the passenger compartment?",
        o: ["The air-con will stop working", "Occupants risk carbon monoxide poisoning", "The fuel gauge will read wrongly", "The windows will fog up"], a: 1,
        e: "Exhaust fumes contain carbon monoxide. A leak into the cabin, especially while idling with the air-con on, can poison the people inside.",
        ref: "BTT p.71", see: "exhaust" },
      { q: "Which of these is found at the rear of a car?",
        o: ["Bonnet", "Muffler", "Windscreen wiper switch", "Tachometer"], a: 1,
        e: "The muffler sits at the end of the exhaust at the back. The bonnet is at the front, and the wiper switch and tachometer are inside.",
        ref: "BTT p.71", see: "rear-view" },
      { q: "Which control is NOT operated with your feet?",
        o: ["Accelerator", "Clutch", "Brake pedal", "Gear lever"], a: 3,
        e: "The gear lever is moved by hand. The accelerator, brake and clutch are pedals.",
        ref: "BTT p.72", see: "controls" },
      { q: "What should you do to keep a car battery in good condition?",
        o: ["Keep the battery and terminals clean with the connections tight", "Loosen the terminals when parking", "Top it up with tap water every week", "Cover the terminals with grease and dirt to seal them"], a: 0,
        e: "A clean battery with securely tightened terminal connections works best and lasts longer.",
        ref: "BTT p.71", see: "battery" },
    ],
  });
})();
