(() => {
  const S = SGDT.S, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  // Leader line from a part (px,py) to a label at (lx,ly), fading in at time t
  const tag = (px, py, lx, ly, txt, t, size = 13) =>
    `<g${A(`fade@${t}+0.5`)}><line x1="${px}" y1="${py}" x2="${lx}" y2="${ly}" stroke="#f8fafc" stroke-width="2"/>
      <circle cx="${px}" cy="${py}" r="4" fill="#f59e0b" stroke="#0f172a"/></g>` + S.label(lx, ly, txt, { a: `fade@${t}+0.5`, size, bg: "#b45309" });
  const ring = (x, y, r, spec) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#facc15" stroke-width="4"${A(spec)}/>`;
  const arrowHead = (x, y, deg, col) => `<polygon points="0,-9 16,0 0,9" fill="${col}" transform="translate(${x} ${y}) rotate(${deg})"/>`;

  // Handlebar seen from the rider's seat (forward = up). Rider's LEFT is the screen's left.
  const bars = () => `
    <rect width="640" height="360" fill="#1e293b"/>
    <path d="M232 360 Q244 262 320 252 Q396 262 408 360 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2"/>
    <path d="M150 196 L128 112" stroke="#475569" stroke-width="4"/><ellipse cx="124" cy="100" rx="32" ry="18" fill="#64748b" stroke="#0f172a"/>
    <path d="M490 196 L512 112" stroke="#475569" stroke-width="4"/><ellipse cx="516" cy="100" rx="32" ry="18" fill="#64748b" stroke="#0f172a"/>
    <rect x="248" y="112" width="144" height="74" rx="22" fill="#334155" stroke="#0f172a"/>
    <circle cx="288" cy="148" r="27" fill="#f8fafc" stroke="#0f172a"/><circle cx="352" cy="148" r="27" fill="#f8fafc" stroke="#0f172a"/>
    <line x1="288" y1="148" x2="276" y2="132" stroke="#dc2626" stroke-width="3"/><line x1="352" y1="148" x2="342" y2="130" stroke="#dc2626" stroke-width="3"/>
    <path d="M80 218 Q320 186 560 218" stroke="#0f172a" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="320" cy="214" r="13" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><rect x="317" y="205" width="6" height="18" rx="2" fill="#334155"/>
    <path d="M150 198 Q108 168 62 174" stroke="#cbd5e1" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M490 198 Q532 168 578 174" stroke="#cbd5e1" stroke-width="9" fill="none" stroke-linecap="round"/>
    <rect x="56" y="206" width="82" height="28" rx="11" fill="#374151" stroke="#0f172a" transform="rotate(6 97 220)"/>
    <rect x="502" y="206" width="82" height="28" rx="11" fill="#374151" stroke="#0f172a" transform="rotate(-6 543 220)"/>
    <rect x="140" y="194" width="42" height="42" rx="7" fill="#0f172a"/>
    <rect x="146" y="198" width="14" height="10" rx="2" fill="#e2e8f0"/><rect x="160" y="211" width="16" height="9" rx="2" fill="#f59e0b"/><rect x="146" y="224" width="16" height="9" rx="2" fill="#94a3b8"/>
    <rect x="458" y="194" width="42" height="42" rx="7" fill="#0f172a"/>
    <rect x="478" y="198" width="16" height="11" rx="2" fill="#dc2626"/><rect x="464" y="211" width="14" height="9" rx="2" fill="#f97316"/><rect x="478" y="224" width="16" height="9" rx="2" fill="#94a3b8"/>`;

  // Foot controls seen from the side: left panel (gear pedal), right panel (rear brake pedal)
  const feet = () => `
    <rect width="640" height="360" fill="#f1f5f9"/>
    <line x1="320" y1="20" x2="320" y2="340" stroke="#cbd5e1" stroke-width="3"/>
    <text x="160" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#0f172a" ${FONT}>Left foot</text>
    <text x="480" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#0f172a" ${FONT}>Right foot</text>
    <rect x="90" y="226" width="60" height="14" rx="6" fill="#111"/>
    <circle cx="160" cy="236" r="7" fill="#475569"/>
    <path d="M160 236 L250 214" stroke="#64748b" stroke-width="9" stroke-linecap="round"/><rect x="246" y="202" width="12" height="24" rx="4" fill="#334155"/>
    <rect x="390" y="226" width="60" height="14" rx="6" fill="#111"/>
    <circle cx="452" cy="244" r="7" fill="#475569"/>
    <path d="M452 244 L548 232" stroke="#64748b" stroke-width="9" stroke-linecap="round"/><rect x="540" y="220" width="20" height="10" rx="4" fill="#334155"/>`;

  // Clutch: two plates, "engine" and "wheel", with a gap
  const plates = (x, gap, cap1, cap2, col) => `
    <g transform="translate(${x} 170)">
      <rect x="-80" y="-80" width="160" height="200" rx="14" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
      <line x1="-70" y1="0" x2="${-gap / 2 - 10}" y2="0" stroke="#64748b" stroke-width="8"/>
      <line x1="${gap / 2 + 10}" y1="0" x2="70" y2="0" stroke="#64748b" stroke-width="8"/>
      <rect x="${-gap / 2 - 12}" y="-36" width="12" height="72" rx="3" fill="#334155"/>
      <rect x="${gap / 2}" y="-36" width="12" height="72" rx="3" fill="${col}"/>
      <text x="-50" y="-48" text-anchor="middle" font-size="12" font-weight="700" fill="#475569" ${FONT}>engine</text>
      <text x="50" y="-48" text-anchor="middle" font-size="12" font-weight="700" fill="#475569" ${FONT}>wheel</text>
      <text y="68" text-anchor="middle" font-size="15" font-weight="800" fill="#0f172a" ${FONT}>${cap1}</text>
      <text y="90" text-anchor="middle" font-size="13" font-weight="600" fill="#475569" ${FONT}>${cap2}</text>
    </g>`;

  // Instrument cluster with warning lamps
  const lampTile = (x, y, txt, col, spec) => `<g transform="translate(${x} ${y})"${A(spec)}><circle r="17" fill="${col}" stroke="#0f172a"/>
    <text y="4" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" ${FONT}>${txt}</text></g>`;
  const dial = (x, y, r, label, redZone) => {
    const ticks = [...Array(11)].map((_, i) => {
      const a = (-130 + i * 26) * Math.PI / 180;
      return `<line x1="${(Math.sin(a) * r * 0.78).toFixed(1)}" y1="${(-Math.cos(a) * r * 0.78).toFixed(1)}" x2="${(Math.sin(a) * r * 0.92).toFixed(1)}" y2="${(-Math.cos(a) * r * 0.92).toFixed(1)}" stroke="#0f172a" stroke-width="2"/>`;
    }).join("");
    const red = redZone ? `<path d="M${(Math.sin(1.4) * r * 0.85).toFixed(1)} ${(-Math.cos(1.4) * r * 0.85).toFixed(1)} A ${r * 0.85} ${r * 0.85} 0 0 1 ${(Math.sin(2.27) * r * 0.85).toFixed(1)} ${(-Math.cos(2.27) * r * 0.85).toFixed(1)}" stroke="#dc2626" stroke-width="10" fill="none"/>` : "";
    return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#f8fafc" stroke="#64748b" stroke-width="5"/>${red}${ticks}
      <line x1="0" y1="0" x2="${-r * 0.5}" y2="${-r * 0.4}" stroke="#dc2626" stroke-width="4"/><circle r="6" fill="#0f172a"/>
      <text y="${r * 0.45}" text-anchor="middle" font-size="13" font-weight="700" fill="#334155" ${FONT}>${label}</text></g>`;
  };
  const cluster = () => `
    <rect width="640" height="360" fill="#0f172a"/>
    <rect x="70" y="30" width="500" height="230" rx="40" fill="#334155"/>
    ${dial(200, 140, 95, "km/h")}${dial(440, 140, 95, "x1000 rpm", true)}
    <rect x="160" y="180" width="80" height="20" rx="3" fill="#1e293b"/><text x="200" y="195" text-anchor="middle" font-size="13" fill="#f8fafc" font-family="monospace">012345</text>
    <rect x="172" y="205" width="56" height="18" rx="3" fill="#1e293b"/><text x="200" y="219" text-anchor="middle" font-size="12" fill="#f8fafc" font-family="monospace">034.2</text>
    <rect x="130" y="270" width="380" height="56" rx="16" fill="#1e293b"/>`;

  // Top-down "car park" floor
  const floor = inner => S.svg(`<rect width="640" height="360" fill="#cbd5e1"/>
    ${[...Array(9)].map((_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="360" stroke="#e2e8f0" stroke-width="2"/>`).join("")}${inner}`, "#cbd5e1");
  const bikeBack = `<g transform="rotate(180)">${S.bike()}</g>`;

  SGDT.addChapter("rtt", {
    n: 4,
    title: "Controls & handling the motorcycle",
    pages: "27–33",
    summary: "Throttle, clutch, brakes and gear pedal; switches, instruments and warning lights; lifting a fallen motorcycle; and pushing it forward, backward, round turns and along a figure of eight.",
    targetMin: 5,
    scenes: [
      {
        id: "intro", title: "Getting to know the controls",
        text: "Your hands and feet control the motorcycle. Let's learn each control, then how to lift and push the bike by hand.",
        visual: () => S.title("Chapter 4", "Controls & handling the motorcycle", "Hands, feet, switches, and moving the bike by hand."),
      },
      {
        id: "handlebar", title: "The handlebar layout",
        text: "Here's the view from the seat of a manual motorcycle. Your right hand works the throttle and front brake lever, your left hand the clutch lever. Switches sit beside each grip.",
        visual: () => S.svg(bars() +
          tag(543, 220, 560, 300, "Throttle grip", 1.5) +
          tag(560, 178, 560, 50, "Front brake lever", 3.5) +
          tag(80, 178, 90, 50, "Clutch lever", 6) +
          tag(160, 215, 120, 300, "Left switches", 9) +
          tag(479, 215, 410, 300, "Right switches", 10.5), "#1e293b"),
      },
      {
        id: "throttle", title: "The throttle",
        text: "Hold the middle of the right grip firmly with all your fingers. Twist it towards you, gradually, to raise engine speed; twist it away to slow. Released, it springs back to idle. When changing gear, close it briskly.",
        visual: () => S.compare("Right-hand throttle grip", [
          { h: "Throttle on (twist towards you)", tone: "good", items: ["Engine revs rise: acceleration", "Open it gradually"] },
          { h: "Throttle off (twist away)", tone: "info", items: ["Engine revs fall: deceleration", "Close it briskly when changing gear", "Released, it returns to idle"] },
        ]),
      },
      {
        id: "clutch", title: "The clutch lever",
        text: "The clutch lever, under your left fingers, connects engine power to the rear wheel. Pulled in fully, no power reaches the wheel. Halfway is the friction point. Fully released, all the power goes through. Pull it in fast and fully; release it slowly.",
        visual: () => S.svg(
          `<g${A("fade@3+0.6")}>${plates(110, 40, "Lever pulled in fully", "No power to wheel", "#94a3b8")}</g>` +
          `<g${A("fade@7+0.6")}>${plates(320, 8, "Halfway: friction point", "Power ready to feed", "#f59e0b")}</g>` +
          `<g${A("fade@11+0.6")}>${plates(530, 0, "Lever released", "Full power to wheel", "#16a34a")}</g>` +
          S.label(320, 330, "Pull in fast and fully · release gradually and slowly", { a: "fade@15+0.5", size: 15 }), "#f1f5f9"),
      },
      {
        id: "front-brake", title: "The front brake lever",
        text: "The front brake lever is in front of the right grip. Pull it in slowly and gradually with four fingers. A sudden grab can make the bike wobble and fall.",
        visual: () => S.svg(bars() +
          ring(540, 180, 48, "fade@0.8+0.5 pulse@1.3+6") +
          S.label(470, 60, "Four fingers · pull gently", { a: "fade@2.5+0.5", size: 15 }) +
          S.label(190, 300, "Sudden grab = wobble and fall", { a: "fade@6+0.5", size: 15, bg: "#b91c1c" }), "#1e293b"),
      },
      {
        id: "rear-brake", title: "The rear brake pedal",
        text: "The rear brake pedal is in front of the right footrest. With your foot's arch on the footrest, press the pedal gradually with the ball of your foot. Press hard and the rear wheel can lock and skid.",
        visual: () => S.svg(feet() +
          `<g${A("fade@0.5+0.5")}><rect x="330" y="20" width="300" height="320" rx="10" fill="none" stroke="#f59e0b" stroke-width="4"/></g>` +
          `<g${A("fade@3+0.5")}><line x1="550" y1="180" x2="550" y2="205" stroke="#dc2626" stroke-width="6"/>${arrowHead(550, 210, 90, "#dc2626")}</g>` +
          S.label(420, 290, "Arch on footrest", { a: "fade@2+0.5", size: 14 }) +
          S.label(520, 140, "Ball of foot · press gradually", { a: "fade@4+0.5", size: 14 }) +
          S.label(480, 330, "Hard = rear wheel locks", { a: "fade@8+0.5", size: 14, bg: "#b91c1c" }), "#f1f5f9"),
      },
      {
        id: "auto-note", title: "Automatic and electric bikes",
        text: "Many scooters and automatic or electric bikes have no clutch lever or gear pedal, and some put the rear brake on the left of the handlebar. Read the manual and know the bike before riding.",
        visual: () => S.compare("Not every bike is the same", [
          { h: "Manual motorcycle", tone: "info", items: ["Clutch lever: left hand", "Gear pedal: left foot", "Rear brake: right foot pedal"] },
          { h: "Many scooters, automatic or electric", tone: "good", items: ["No clutch lever or gear pedal", "Rear brake may be on the left of the handlebar", "Read the official manual first"] },
        ]),
      },
      {
        id: "gear-pedal", title: "The gearshift pedal",
        text: "The gearshift pedal is in front of the left footrest. With your toe, lift it firmly to go up a gear and press it down to go down. Each movement shifts one gear, then the pedal returns to centre.",
        visual: () => S.svg(feet() +
          `<g${A("fade@0.5+0.5")}><rect x="10" y="20" width="300" height="320" rx="10" fill="none" stroke="#f59e0b" stroke-width="4"/></g>` +
          `<g${A("fade@4+0.5")}><line x1="252" y1="190" x2="252" y2="140" stroke="#16a34a" stroke-width="6"/>${arrowHead(252, 135, -90, "#16a34a")}</g>` +
          S.label(180, 110, "Lift up = higher gear", { a: "fade@4+0.5", size: 14, bg: "#15803d" }) +
          `<g${A("fade@6.5+0.5")}><line x1="252" y1="238" x2="252" y2="280" stroke="#dc2626" stroke-width="6"/>${arrowHead(252, 285, 90, "#dc2626")}</g>` +
          S.label(170, 310, "Press down = lower gear", { a: "fade@6.5+0.5", size: 14, bg: "#b91c1c" }), "#f1f5f9"),
      },
      {
        id: "gear-pattern", title: "Gear pattern and neutral",
        text: "Neutral sits between first and second: a light half-lift from first or half-press from second. In neutral, no power reaches the wheel. Use first to move off, climb or accelerate, and fourth and fifth at higher speeds.",
        visual: () => {
          const ys = { 5: 60, 4: 110, 3: 160, 2: 210, N: 252, 1: 300 };
          const col = x => Object.entries(ys).map(([g, y]) => `<g transform="translate(${x} ${y})"><circle r="20" fill="${g === "N" ? "#16a34a" : "#fff"}" stroke="#0f172a" stroke-width="2"/>
            <text y="7" text-anchor="middle" font-size="19" font-weight="800" fill="${g === "N" ? "#fff" : "#0f172a"}" ${FONT}>${g}</text></g>`).join("");
          return S.svg(col(220) +
            S.route("gup", "M 220 300 L 220 60") +
            S.mover("gup", `<circle r="26" fill="none" stroke="#f59e0b" stroke-width="5"/>`, "fade@0.8+0.3 move@1+5") +
            S.label(400, 80, "Lift up: 1 → 2 → 3 → 4 → 5", { a: "fade@1+0.5", size: 15 }) +
            S.label(400, 252, "Neutral: half-lift from 1, half-press from 2", { a: "fade@6+0.5", size: 14, bg: "#15803d" }) +
            S.label(400, 300, "1st: moving off, uphill, accelerating", { a: "fade@11+0.5", size: 14 }) +
            S.label(400, 130, "4th and 5th: higher speeds", { a: "fade@14+0.5", size: 14 }), "#f1f5f9");
        },
      },
      {
        id: "ignition", title: "Ignition and right-hand switches",
        text: "The ignition key: ON sends current to the ignition system, OFF switches everything off, LOC locks the handlebar. The right switch box holds the engine cut-off switch, the hazard light switch and the electric starter.",
        visual: () => S.compare("Key and right-hand switches", [
          { h: "Ignition key", tone: "info", items: ["ON: current to the ignition system", "OFF: engine and accessories off", "LOC: handlebar locked"] },
          { h: "Right switch box", tone: "good", items: ["Engine stop (cut-off) switch", "Hazard warning light switch", "Electric starter button"] },
        ]),
      },
      {
        id: "left-switches", title: "Left-hand switches",
        text: "On the left: the headlight dimmer for high and low beam, the turn signal switch, which also alerts other road users, and the horn, to warn others of danger.",
        visual: () => S.svg(bars() +
          ring(161, 215, 34, "fade@0.5+0.5 pulse@1+10") +
          S.label(120, 60, "Headlight dimmer (high / low)", { a: "fade@2+0.5", size: 14 }) +
          S.label(140, 290, "Turn signal switch", { a: "fade@5+0.5", size: 14 }) +
          S.label(150, 330, "Horn: warn others of danger", { a: "fade@9+0.5", size: 14 }), "#1e293b"),
      },
      {
        id: "instruments", title: "Instruments",
        text: "The speedometer shows speed; the tachometer, engine revs per minute. Keep its needle out of the red zone to protect the engine. The odometer records total distance, the tripmeter one trip, and the fuel gauge your fuel.",
        visual: () => S.svg(cluster() +
          lampTile(180, 298, "TURN", "#f97316") + lampTile(240, 298, "N", "#16a34a") + lampTile(300, 298, "OIL", "#dc2626") +
          lampTile(360, 298, "TEMP", "#dc2626") + lampTile(420, 298, "HIGH", "#2563eb") + lampTile(480, 298, "TURN", "#f97316") +
          S.label(200, 20, "Speedometer", { a: "fade@1+0.5", size: 14 }) +
          S.label(440, 20, "Tachometer (rpm)", { a: "fade@3+0.5", size: 14 }) +
          ring(500, 105, 32, "fade@5+0.5 pulse@5.5+4") +
          S.label(560, 60, "Red zone: never!", { a: "fade@5+0.5", size: 13, bg: "#b91c1c" }) +
          S.label(80, 190, "Odometer", { a: "fade@9+0.5", size: 13 }) +
          S.label(80, 216, "Tripmeter", { a: "fade@11+0.5", size: 13 }) +
          S.label(560, 220, "Fuel gauge", { a: "fade@14+0.5", size: 13 }), "#0f172a"),
      },
      {
        id: "warning-lights", title: "Indicator and warning lights",
        text: "Green N means neutral. The oil light means lubricating oil is below the proper level; the temperature light, an overheated engine. There are also high beam, turn signal and side stand reminder lights.",
        visual: () => S.svg(cluster() +
          lampTile(180, 298, "TURN", "#f97316", "blink@0+999") + lampTile(240, 298, "N", "#16a34a", "pop@1.5+0.5") + lampTile(300, 298, "OIL", "#dc2626", "pop@4+0.5") +
          lampTile(360, 298, "TEMP", "#dc2626", "pop@7+0.5") + lampTile(420, 298, "HIGH", "#2563eb", "pop@10+0.5") + lampTile(480, 298, "TURN", "#f97316", "blink@0+999") +
          lampTile(110, 298, "STAND", "#eab308", "pop@12+0.5") +
          S.label(240, 345, "Neutral", { a: "fade@1.5+0.5", size: 12 }) +
          S.label(330, 20, "OIL: oil below level · TEMP: engine overheated", { a: "fade@4+0.5", size: 14, bg: "#b91c1c" }) +
          S.label(440, 345, "High beam", { a: "fade@10+0.5", size: 12 }) +
          S.label(110, 345, "Side stand", { a: "fade@12+0.5", size: 12 }), "#0f172a"),
      },
      {
        id: "lift-sides", title: "Lifting it up",
        text: "Before lifting a fallen bike, switch off the ignition: pressing the starter by accident is dangerous. On its left side, turn the handlebar right; on its right side, extend the side stand fully and turn the handlebar left. Then front brake on, and lift in one movement, using your thigh and waist.",
        visual: () => S.compare("Which side is it lying on?", [
          { h: "On its LEFT side", tone: "info", items: ["Both hands on handlebar", "Turn handlebar to the RIGHT", "Front brake on, lift in one movement", "Support with right thigh and waist"] },
          { h: "On its RIGHT side", tone: "good", items: ["Extend the side stand fully first", "Turn handlebar to the LEFT", "Front brake on, lift in one movement", "Support with left thigh and waist"] },
        ], { gap: 4 }),
      },
      {
        id: "push-forward", title: "Pushing forward",
        text: "To push, hold the front brake and keep the bike upright, leaning slightly towards you. Push with your waist and body weight, look where you're going, not down, and use the front brake to stop.",
        visual: () => floor(
          S.route("pf-b", "M 80 210 L 520 210") + S.route("pf-w", "M 80 186 L 520 186") +
          S.mover("pf-b", S.bike(), "move@1+8") + S.mover("pf-w", S.walker("#1d4ed8"), "move@1+8") +
          S.label(320, 80, "Look where you're going, not down", { a: "fade@2+0.5", size: 15 }) +
          S.label(320, 300, "Front brake to slow and stop", { a: "fade@8+0.5", size: 15 })),
      },
      {
        id: "push-back", title: "Pushing backwards",
        text: "Going backwards, steer with your left hand, right hand on the seat. Look behind, twist your hips and point your legs the way you're moving. Keep the bike upright and close.",
        visual: () => floor(
          S.route("pb-b", "M 520 210 L 120 210") + S.route("pb-w", "M 520 186 L 120 186") +
          S.mover("pb-b", bikeBack, "move@1.5+9") + S.mover("pb-w", S.walker("#1d4ed8"), "move@1.5+9") +
          S.label(320, 80, "Left hand steers · right hand on seat", { a: "fade@1+0.5", size: 15 }) +
          S.label(320, 300, "Look back · legs point the way you move", { a: "fade@5+0.5", size: 15 })),
      },
      {
        id: "push-turns", title: "Pushing round turns",
        text: "Turning left, use your right hand more and rest your waist against the tank or seat. Turning right, use your left hand more and keep the bike upright. It's harder to support, so avoid sudden braking.",
        visual: () => floor(
          `<text x="160" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a" ${FONT}>Left turn</text>
           <text x="480" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a" ${FONT}>Right turn</text>
           <line x1="320" y1="0" x2="320" y2="360" stroke="#94a3b8" stroke-width="3"/>` +
          S.route("lt-b", "M 30 300 L 120 300 C 190 300 220 260 220 190 L 220 70", "#16a34a") +
          S.route("lt-w", "M 30 278 L 120 278 C 175 278 198 248 198 190 L 198 70") +
          S.mover("lt-b", S.bike(), "move@1+5.5") + S.mover("lt-w", S.walker("#1d4ed8"), "move@1+5.5") +
          S.route("rt-b", "M 350 80 L 440 80 C 510 80 540 120 540 190 L 540 320", "#dc2626") +
          S.route("rt-w", "M 350 58 L 440 58 C 525 58 562 105 562 190 L 562 320") +
          S.mover("rt-b", S.bike(), "move@8+5.5") + S.mover("rt-w", S.walker("#1d4ed8"), "move@8+5.5") +
          S.label(120, 340, "Right hand more · waist on tank", { a: "fade@2+0.5", size: 12 }) +
          S.label(440, 340, "Left hand more · keep upright", { a: "fade@8.5+0.5", size: 12 })),
      },
      {
        id: "figure8", title: "The figure of eight",
        text: "Pushing along a figure of eight practises switching posture smoothly between turns. Look where you want to go. It's compulsory only in the Traffic Police Class 2 practical test.",
        visual: () => floor(
          S.route("f8", "M 320 180 C 380 90 540 90 540 180 C 540 270 380 270 320 180 C 260 90 100 90 100 180 C 100 270 260 270 320 180", "#7c3aed") +
          S.mover("f8", S.bike(), "move@0.5+11") +
          S.label(320, 330, "Compulsory: Traffic Police Class 2 practical test", { a: "fade@6+0.5", size: 14 })),
      },
      {
        id: "recap", title: "Recap",
        text: "Recap: throttle towards you to speed up. Clutch in fully means no drive. Brake gradually. Lift the pedal to go up; neutral is between first and second. Stay out of the red zone, and key off before lifting a fallen bike.",
        visual: () => S.points("Recap", [
          { t: "Throttle towards you = faster; away = slower", icon: "🔄" },
          { t: "Clutch in fully = no power to the rear wheel", icon: "✋" },
          { t: "Brakes: gentle and gradual, never sudden", icon: "🛑" },
          { t: "Pedal up = higher gear; neutral between 1st and 2nd", icon: "🦶" },
          { t: "Tachometer out of the red; key off before lifting", icon: "🔑" },
        ], { gap: 2.4 }),
      },
    ],
    checkpoints: [
      { after: "recap",
        q: "Your motorcycle has fallen onto its left side. Which way should you turn the handlebar before lifting it?",
        o: ["To the left", "To the right", "Keep it straight", "It doesn't matter"], a: 1,
        e: "With the bike on its left side, turn the handlebar to the right, apply the front brake and lift in one movement, supported by your right thigh and waist.",
        ref: "RTT p.31" },
    ],
    cards: [
      { f: "Throttle: twist towards you", b: "Engine speed increases (accelerate). Twist away to decelerate; released, it returns to idle.", ref: "RTT p.27" },
      { f: "Which hand works the clutch lever?", b: "The left hand's fingers.", ref: "RTT p.27" },
      { f: "Clutch lever pulled in fully", b: "No engine power reaches the rear wheel.", ref: "RTT p.27" },
      { f: "Friction point", b: "Clutch released halfway: engine power is ready to be fed to the rear wheel.", ref: "RTT p.27" },
      { f: "How to apply the front brake lever", b: "Four fingers; pull in slowly and gradually. Sudden braking can make the bike wobble and fall.", ref: "RTT p.28" },
      { f: "Rear brake applied hard", b: "The rear wheel can lock, skid and make the bike fall.", ref: "RTT p.28" },
      { f: "Gear pedal: lift vs press", b: "Lift up = higher gear; press down = lower gear. One gear per movement.", ref: "RTT p.28" },
      { f: "Where is neutral?", b: "Between 1st and 2nd: a half-lift from 1st or a half-press from 2nd.", ref: "RTT p.28" },
      { f: "Ignition LOC position", b: "The handlebar is locked.", ref: "RTT p.29" },
      { f: "Tachometer red zone", b: "Never let the needle point into it, to protect the engine from damage.", ref: "RTT p.29" },
      { f: "Oil pressure warning light", b: "Lubricating oil is below the prescribed level.", ref: "RTT p.29" },
      { f: "First thing before lifting a fallen bike", b: "Make sure the ignition is turned off.", ref: "RTT p.31" },
      { f: "Bike fallen on its right side", b: "Extend the side stand fully, turn the handlebar left, front brake on, lift in one movement using left thigh and waist.", ref: "RTT p.31" },
      { f: "Figure-of-eight push", b: "Practises changing posture between turns; compulsory only for the Traffic Police Class 2 practical test.", ref: "RTT p.33" },
    ],
    questions: [
      { q: "How do you increase the engine speed with the throttle grip?",
        o: ["Twist it away from you", "Press it inwards", "Twist it towards you", "Pull the lever in front of it"], a: 2,
        e: "Twisting the throttle towards you raises engine speed; twisting it away lowers it. The lever in front of the right grip is the front brake.",
        ref: "RTT p.27", see: "throttle" },
      { q: "Which control connects and disconnects engine power to the rear wheel?",
        o: ["The clutch lever", "The front brake lever", "The engine stop switch", "The rear brake pedal"], a: 0,
        e: "The clutch lever, worked by the left hand, connects engine power to the rear wheel when released and disconnects it when squeezed in.",
        ref: "RTT p.27", see: "clutch" },
      { q: "The clutch lever is released halfway and engine power is just about ready to be fed to the rear wheel. What is this called?",
        o: ["Neutral", "Engine braking", "Free play", "The friction point"], a: 3,
        e: "Halfway out is the friction point. Fully in means no power to the wheel; fully released means full power.",
        ref: "RTT p.27", see: "clutch" },
      { q: "What is likely to happen if you press the rear brake pedal hard?",
        o: ["The front wheel lifts", "The rear wheel locks and the bike may skid and fall", "The engine stalls but the bike stays stable", "The gear changes down automatically"], a: 1,
        e: "Hard pressure on the rear brake tends to lock the rear wheel, causing a skid and possibly a fall. Press it gradually with the ball of your foot.",
        ref: "RTT p.28", see: "rear-brake" },
      { q: "On a manual motorcycle, how do you change up to a higher gear?",
        o: ["Press the gear pedal down with the left foot", "Twist the throttle away from you", "Lift the gear pedal up with the left foot", "Press the rear brake pedal with the right foot"], a: 2,
        e: "Lift the gearshift pedal up firmly to go up a gear and press it down to go down. It moves one gear at a time and springs back to the centre.",
        ref: "RTT p.28", see: "gear-pedal" },
      { q: "How is neutral selected?",
        o: ["Press the pedal all the way down from 5th", "A half-lift from 1st gear or a half-press from 2nd gear", "Pull in the front brake and the clutch together", "Turn the ignition key to LOC"], a: 1,
        e: "Neutral sits between 1st and 2nd gear, so a light half-lift from 1st or half-press from 2nd selects it.",
        ref: "RTT p.28", see: "gear-pattern" },
      { q: "Why must you never let the tachometer needle point into the red zone?",
        o: ["To protect the engine from damage", "Because it means you are speeding", "Because the fuel will run out", "Because the headlight will dim"], a: 0,
        e: "The red zone marks engine revs that are too high. Keeping out of it protects the engine.",
        ref: "RTT p.29", see: "instruments" },
      { q: "What does the temperature warning light tell you?",
        o: ["The oil is below the prescribed level", "The side stand is still down", "The engine is overheated", "The motorcycle is in neutral"], a: 2,
        e: "The temperature warning light means the engine has overheated. A low oil level is shown by the oil pressure light.",
        ref: "RTT p.29", see: "warning-lights" },
      { q: "Before lifting up a motorcycle that has fallen on its side, what should you make sure of?",
        o: ["The gear is in 5th", "The headlight is on", "The side stand is up", "The ignition is turned off"], a: 3,
        e: "Switch the ignition off first. Accidentally pressing the start button while lifting would be dangerous.",
        ref: "RTT p.31", see: "lift-sides" },
      { q: "Your motorcycle is lying on its right side. What should you do before lifting it?",
        o: ["Extend the side stand fully and turn the handlebar to the left", "Turn the handlebar to the right and release the front brake", "Start the engine to help lift it", "Put it into neutral and push from the seat"], a: 0,
        e: "For a bike on its right side, extend the side stand fully, turn the handlebar left, apply the front brake and lift in one movement using your left thigh and waist.",
        ref: "RTT p.31", see: "lift-sides" },
      { q: "When pushing a motorcycle round a right turn, which is correct?",
        o: ["Use your right hand more and rest your waist on the tank", "Use your left hand more and keep the bike upright", "Lean the bike well away from you", "Brake hard as you begin the turn"], a: 1,
        e: "For a right turn, use your left hand more and keep the bike upright so it can't fall to the right. It's hard to support with your waist, and sudden braking can make it fall.",
        ref: "RTT p.33", see: "push-turns" },
      { q: "Pushing a motorcycle along a figure of eight is compulsory for which test?",
        o: ["The Riding Theory Test", "The Basic Theory Test", "Every motorcycle road test", "The Traffic Police Class 2 practical test only"], a: 3,
        e: "The figure-of-eight push is compulsory only in the Traffic Police Class 2 practical test, though it's good practice for changing posture smoothly.",
        ref: "RTT p.33", see: "figure8" },
    ],
  });
})();
