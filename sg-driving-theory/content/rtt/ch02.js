(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 16}" font-weight="${o.weight || 700}" fill="${o.fill || "#0f172a"}"
      text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${SGDT.esc(str)}</text>`;
  // Leader line from a part (px,py) to a label at (lx,ly), fading in at time t
  const tag = (px, py, lx, ly, txt, t, size = 13) =>
    `<g${A(`fade@${t}+0.5`)}><line x1="${px}" y1="${py}" x2="${lx}" y2="${ly}" stroke="#0f172a" stroke-width="1.6"/>
      <circle cx="${px}" cy="${py}" r="4" fill="#f59e0b" stroke="#0f172a"/></g>` + S.label(lx, ly, txt, { a: `fade@${t}+0.5`, size });
  const arrowR = (x1, x2, y, col = "#0f172a", a) => `<g${A(a)}><line x1="${x1}" y1="${y}" x2="${x2 - 10}" y2="${y}" stroke="${col}" stroke-width="5"/>
    <polygon points="${x2},${y} ${x2 - 14},${y - 9} ${x2 - 14},${y + 9}" fill="${col}"/></g>`;
  const box = (x, y, w, h, col, title, sub, a) => `<g${A(a)}>
    <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="10" fill="${col}" stroke="#0f172a" stroke-width="1.5"/>
    ${T(x, y + (sub ? -2 : 6), title, { size: 15, weight: 900, fill: "#fff" })}
    ${sub ? T(x, y + 17, sub, { size: 11, fill: "#f1f5f9" }) : ""}</g>`;

  // Wheel with spokes, centred at x,y
  const wheel = (x, y, r = 55) => `<g transform="translate(${x} ${y})">
    <circle r="${r}" fill="#111827"/><circle r="${r - 12}" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
    ${[0, 36, 72, 108, 144].map(d => `<line x1="${-(r - 14)}" y1="0" x2="${r - 14}" y2="0" stroke="#64748b" stroke-width="2" transform="rotate(${d})"/>`).join("")}
    <circle r="9" fill="#475569"/></g>`;

  // Our own side-view manual motorcycle on the 640x360 stage, facing right
  const motoSide = () => `
    <rect x="0" y="325" width="640" height="35" fill="#94a3b8"/>
    ${wheel(190, 270)}${wheel(480, 270)}
    <circle cx="480" cy="270" r="22" fill="none" stroke="#9ca3af" stroke-width="6"/>
    <rect x="490" y="246" width="14" height="22" rx="3" fill="#dc2626" stroke="#0f172a"/>
    <circle cx="190" cy="270" r="20" fill="none" stroke="#9ca3af" stroke-width="5"/>
    <path d="M190 270 L300 248" stroke="#334155" stroke-width="10" stroke-linecap="round"/>
    <path d="M190 252 L298 240 M190 288 L302 256" stroke="#78716c" stroke-width="3" stroke-dasharray="4 2"/>
    <circle cx="300" cy="248" r="9" fill="#78716c"/>
    <path d="M300 210 L320 270 L390 270 L405 205 Z" fill="#6b7280" stroke="#0f172a" stroke-width="1.5"/>
    ${[0, 1, 2, 3].map(i => `<line x1="${330 + i * 12}" y1="${205 + i * 3}" x2="${330 + i * 12}" y2="${250}" stroke="#374151" stroke-width="3"/>`).join("")}
    <path d="M320 268 Q300 300 250 292 L140 280" stroke="#9ca3af" stroke-width="9" fill="none" stroke-linecap="round"/>
    <rect x="120" y="270" width="70" height="20" rx="9" fill="#d1d5db" stroke="#0f172a" stroke-width="1.5"/>
    <path d="M250 200 L300 200 L420 180 L470 270" stroke="#334155" stroke-width="7" fill="none"/>
    <path d="M250 205 L230 248" stroke="#334155" stroke-width="7"/>
    <path d="M320 168 Q340 140 400 140 Q440 142 440 175 L330 190 Z" fill="#7c3aed" stroke="#0f172a" stroke-width="2"/>
    <ellipse cx="388" cy="139" rx="12" ry="4" fill="#cbd5e1" stroke="#0f172a"/>
    <path d="M200 172 L320 168 L330 188 L215 192 Z" fill="#111827"/>
    <path d="M160 168 L205 166 L205 174 L160 176 Z" fill="#9ca3af" stroke="#0f172a"/>
    <path d="M140 200 Q160 165 225 182" stroke="#4b5563" stroke-width="8" fill="none"/>
    <rect x="128" y="178" width="22" height="14" rx="3" fill="#ef4444" stroke="#0f172a"/>
    <line x1="480" y1="270" x2="440" y2="145" stroke="#9ca3af" stroke-width="9"/>
    <path d="M500 230 Q490 200 470 196" stroke="#4b5563" stroke-width="6" fill="none"/>
    <path d="M430 130 L455 125" stroke="#111827" stroke-width="7" stroke-linecap="round"/>
    <line x1="437" y1="128" x2="425" y2="92" stroke="#334155" stroke-width="3"/>
    <ellipse cx="424" cy="86" rx="13" ry="8" fill="#e5e7eb" stroke="#0f172a" stroke-width="2"/>
    <circle cx="462" cy="165" r="17" fill="#fef9c3" stroke="#0f172a" stroke-width="2"/>
    <line x1="350" y1="270" x2="350" y2="300" stroke="#334155" stroke-width="6"/><line x1="340" y1="300" x2="360" y2="300" stroke="#334155" stroke-width="5"/>
    <line x1="296" y1="268" x2="276" y2="300" stroke="#334155" stroke-width="5"/>`;

  // Four-stroke cylinder on the 320x360 split panel.
  // stroke: "in" | "comp" | "power" | "ex"
  const cylinder = (stroke) => {
    const down = stroke === "in" || stroke === "power";
    const yTop = 100, yBot = 200, y1 = down ? yTop : yBot, y2 = down ? yBot : yTop;
    const inOpen = stroke === "in", exOpen = stroke === "ex";
    const piston = `<g transform="rotate(${down ? -90 : 90})">
      <rect x="-56" y="0" width="112" height="44" rx="4" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/>
      <line x1="-56" y1="10" x2="56" y2="10" stroke="#475569" stroke-width="2"/><line x1="-56" y1="18" x2="56" y2="18" stroke="#475569" stroke-width="2"/>
      <line x1="0" y1="30" x2="0" y2="110" stroke="#475569" stroke-width="12"/></g>`;
    const valve = (x, open) => `<g transform="translate(${x} ${open ? 72 : 62})"><line x1="0" y1="-30" x2="0" y2="0" stroke="#334155" stroke-width="5"/><rect x="-16" y="-2" width="32" height="7" rx="2" fill="#334155"/></g>`;
    const gas = { in: "#93c5fd", comp: "#3b82f6", power: "#f97316", ex: "#9ca3af" }[stroke];
    return `
      <rect x="96" y="60" width="128" height="240" fill="#e2e8f0" stroke="#0f172a" stroke-width="4"/>
      <rect x="100" y="64" width="120" height="${down ? 136 : 40}" fill="${gas}" opacity=".55"${A(down ? "fade@1+3" : "")}/>
      ${stroke === "comp" || stroke === "ex" ? `<rect x="100" y="64" width="120" height="136" fill="${gas}" opacity=".55"${A("out@1+3")}/>` : ""}
      <path d="M40 30 L120 30 L120 62 M200 62 L200 30 L280 30" stroke="#0f172a" stroke-width="4" fill="none"/>
      ${valve(130, inOpen)}${valve(190, exOpen)}
      <rect x="154" y="28" width="12" height="36" fill="#cbd5e1" stroke="#0f172a"/>
      ${stroke === "power" ? `<g${A("pop@0.6+0.3 out@1.8+0.5")}><polygon points="160,66 168,76 182,74 172,84 178,98 160,88 142,98 148,84 138,74 152,76" fill="#facc15" stroke="#b45309" stroke-width="2"/></g>` : ""}
      ${inOpen ? arrowR(30, 115, 46, "#2563eb", "fade@0.6+0.5") : ""}
      ${exOpen ? arrowR(205, 300, 46, "#6b7280", "fade@1+0.5") : ""}
      ${S.route(`pp-${stroke}`, `M 160 ${y1} L 160 ${y2}`)}
      ${S.mover(`pp-${stroke}`, piston, "move@0.8+3.5")}
      ${T(60, 22, "INLET", { size: 12, weight: 900, fill: inOpen ? "#2563eb" : "#64748b" })}
      ${T(262, 22, "EXHAUST", { size: 12, weight: 900, fill: exOpen ? "#6b7280" : "#64748b" })}`;
  };

  // Brake fluid reservoir (x,y = centre), level y offset, label
  const reservoir = (x, y, level, a) => `<g transform="translate(${x} ${y})"${A(a)}>
    <rect x="-50" y="-60" width="100" height="120" rx="10" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
    <rect x="-46" y="${level}" width="92" height="${56 - level}" rx="6" fill="#fbbf24" opacity=".8"/>
    <line x1="-58" y1="-30" x2="58" y2="-30" stroke="#16a34a" stroke-width="3"/><line x1="-58" y1="30" x2="58" y2="30" stroke="#dc2626" stroke-width="3"/>
    <text x="64" y="-26" font-size="12" font-weight="800" fill="#16a34a" ${FONT}>UPPER</text>
    <text x="64" y="34" font-size="12" font-weight="800" fill="#dc2626" ${FONT}>LOWER</text></g>`;

  SGDT.addChapter("rtt", {
    n: 2,
    title: "Motorcycle structure, maintenance & illegal modifications",
    pages: "11–18",
    summary: "How a manual motorcycle turns fuel into motion (engine, clutch, gearbox, chain), how disc brakes and tyres work, the principal parts, the weekly checks every rider should do, and the law on modifications.",
    targetMin: 7,
    scenes: [
      { id: "intro", title: "Know your machine",
        text: "Let's look inside a manual motorcycle: how it makes and delivers power, how it stops, what each part is called, and how to check it every week.",
        visual: () => S.title("Chapter 2 · Motorcycle structure", "Structure, maintenance & modifications", "Engine, clutch, gearbox, chain, brakes, tyres, weekly checks and the law on modifications.") },

      { id: "overview", title: "How a motorcycle moves",
        text: "A petrol engine turns the up-and-down motion of its pistons into rotation. The transmission passes this to the back wheel, which pushes the bike forward. You steer with the handlebars and by leaning.",
        visual: () => S.points("The big picture", [
          { icon: "⚙️", t: "Engine turns the pistons' up-and-down motion into rotation" },
          { icon: "🔗", t: "Transmission carries it to the back wheel" },
          { icon: "🏍️", t: "The back wheel pushes the bike forward" },
          { icon: "↪️", t: "Turn using the handlebars and by leaning the bike" },
        ], { gap: 2.2 }) },

      { id: "controls-overview", title: "Two levers, two pedals",
        text: "Your hands work two levers: the clutch on the left and the front brake on the right. Your feet work two pedals: the gear pedal with your left foot and the rear brake with your right.",
        visual: () => S.compare("Main controls", [
          { h: "Left side", tone: "info", items: ["Hand: clutch lever", "Foot: gear-shift pedal"] },
          { h: "Right side", tone: "good", items: ["Hand: front brake lever", "Foot: rear brake pedal"] },
        ]) },

      { id: "power-flow", title: "Following the power",
        text: "Follow the power. The engine makes it. The clutch connects or disconnects it. The gearbox gives different speed ranges. The drive chain carries it to the rear wheel, which moves the bike.",
        dur: 15,
        visual: () => S.svg(
          T(320, 50, "From engine to road", { size: 22, weight: 900 }) +
          box(70, 180, 100, 70, "#dc2626", "Engine", "makes power", "pop@1+0.4") +
          arrowR(122, 146, 180, "#f59e0b", "fade@2.5+0.3") +
          box(195, 180, 90, 70, "#7c3aed", "Clutch", "connects", "pop@3+0.4") +
          arrowR(242, 266, 180, "#f59e0b", "fade@4.5+0.3") +
          box(320, 180, 100, 70, "#2563eb", "Gearbox", "speed ranges", "pop@5+0.4") +
          arrowR(372, 396, 180, "#f59e0b", "fade@6.5+0.3") +
          box(450, 180, 100, 70, "#0f766e", "Chain", "transmits", "pop@7+0.4") +
          arrowR(502, 526, 180, "#f59e0b", "fade@8.5+0.3") +
          box(580, 180, 90, 70, "#334155", "Rear wheel", "moves bike", "pop@9+0.4") +
          S.label(320, 300, "Engine → clutch → gearbox → chain → rear wheel", { a: "fade@11+0.5", size: 16 }), "#f8fafc") },

      { id: "four-stroke", title: "The four-stroke cycle",
        text: "Most motorcycle engines are four-stroke internal combustion engines. The four strokes are induction, compression, power and exhaust. Let's watch each one.",
        visual: () => S.signGrid("Four strokes, in order", [
          { svg: `<circle r="46" fill="#dbeafe"/>${sign.txt("1", { size: 48, y: 16, fill: "#2563eb" })}`, label: "Induction", sub: "draw mixture in" },
          { svg: `<circle r="46" fill="#bfdbfe"/>${sign.txt("2", { size: 48, y: 16, fill: "#1d4ed8" })}`, label: "Compression", sub: "squeeze it" },
          { svg: `<circle r="46" fill="#ffedd5"/>${sign.txt("3", { size: 48, y: 16, fill: "#ea580c" })}`, label: "Power", sub: "spark and burn" },
          { svg: `<circle r="46" fill="#e5e7eb"/>${sign.txt("4", { size: 48, y: 16, fill: "#4b5563" })}`, label: "Exhaust", sub: "push gas out" },
        ], { gap: 1.2 }) },

      { id: "stroke-induction", title: "1. Induction stroke",
        text: "Induction: the piston moves down from the top, creating a partial vacuum. With the inlet valve open, a petrol and air mixture is drawn into the cylinder.",
        visual: () => S.split(cylinder("in"), "Induction", ["Piston moves down", "Inlet valve open", "Petrol-air mixture drawn in"], { start: 1, gap: 1.6 }) },

      { id: "stroke-compression", title: "2. Compression stroke",
        text: "Compression: now at the bottom, the piston rises with both valves closed, squeezing the mixture into a small space.",
        visual: () => S.split(cylinder("comp"), "Compression", ["Both valves closed", "Piston moves up", "Mixture is compressed"], { start: 1, gap: 1.6 }) },

      { id: "stroke-power", title: "3. Power stroke",
        text: "Power: with both valves still closed, the spark plug fires and ignites the compressed mixture. It burns, the pressure soars and forces the piston down. This is the stroke that drives the bike.",
        visual: () => S.split(cylinder("power"), "Power", ["Both valves still closed", "Spark plug ignites the mixture", "Hot gas forces the piston down"], { start: 1, gap: 1.6 }) },

      { id: "stroke-exhaust", title: "4. Exhaust stroke",
        text: "Exhaust: the exhaust valve opens and the rising piston pushes the burnt gas out through the exhaust port. At the top the valve closes and the cycle starts again. Engine oil lubricates all the moving parts.",
        visual: () => S.split(cylinder("ex"), "Exhaust", ["Exhaust valve open", "Piston moves up", "Burnt gas pushed out", "Engine oil lubricates moving parts"], { start: 1, gap: 1.6 }) },

      { id: "clutch", title: "The clutch",
        text: "Pull the clutch lever fully in and the clutch is disengaged: no engine power reaches the gearbox. Release the lever fully and it's engaged: power flows through to the gearbox.",
        dur: 14,
        visual: () => S.svg(
          box(110, 200, 130, 80, "#dc2626", "Engine", "", "") +
          box(530, 200, 130, 80, "#2563eb", "Gearbox", "", "") +
          `<g${A("show@0+6.5")}><rect x="290" y="150" width="14" height="100" fill="#7c3aed"/><rect x="336" y="150" width="14" height="100" fill="#7c3aed"/>
             <line x1="176" y1="200" x2="290" y2="200" stroke="#f59e0b" stroke-width="8"/>
             ${S.cross(320, 115, "pop@1.5+0.4")}</g>` +
          S.label(320, 60, "Lever pulled fully in: DISENGAGED", { a: "show@0.5+6", bg: "#b91c1c" }) +
          T(320, 300, "No power to the gearbox", { size: 18, fill: "#b91c1c", a: "show@2+4.5" }) +
          `<g${A("show@6.5+20")}><rect x="306" y="150" width="14" height="100" fill="#7c3aed"/><rect x="320" y="150" width="14" height="100" fill="#7c3aed"/>
             <line x1="176" y1="200" x2="464" y2="200" stroke="#f59e0b" stroke-width="8"${A("draw@7+1.5")}/>
             ${S.tick(320, 115, "pop@8+0.4")}</g>` +
          S.label(320, 60, "Lever fully released: ENGAGED", { a: "show@7+20", bg: "#15803d" }) +
          T(320, 300, "Power flows to the gearbox", { size: 18, fill: "#15803d", a: "show@8.5+20" }), "#f8fafc") },

      { id: "gearbox", title: "The gearbox",
        text: "The gearbox holds gears with different speed ranges and pulling power, so you can match your speed to the road and traffic. To change gear: clutch in, lift or press the gear pedal with your left foot, then clutch out.",
        visual: () => S.points("Changing gear", [
          { icon: "1️⃣", t: "Pull the clutch in to disconnect the drive" },
          { icon: "2️⃣", t: "Lift or press the gear-shift pedal with your LEFT foot" },
          { icon: "3️⃣", t: "Release the clutch to reconnect" },
        ], { gap: 2.8 }) },

      { id: "chain", title: "Drive chain & rear wheel",
        text: "Most modern bikes use a drive chain. A small front sprocket on the gearbox's output shaft turns a chain, which turns a larger rear sprocket on the back wheel. Chains need replacing periodically, and a badly adjusted chain can cause an accident.",
        dur: 17,
        visual: () => S.svg(
          `<circle cx="160" cy="190" r="80" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>` +
          `<circle cx="470" cy="190" r="30" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>` +
          `<path d="M160 110 L470 160 A30 30 0 0 1 470 220 L160 270 A80 80 0 0 1 160 110" fill="none" stroke="#78716c" stroke-width="7" stroke-dasharray="10 4"${A("draw@1+2")}/>` +
          S.at(160, 190, `<g${A("fade@0+0.1")}>${[0, 45, 90, 135].map(d => `<line x1="-70" y1="0" x2="70" y2="0" stroke="#94a3b8" stroke-width="4" transform="rotate(${d})"/>`).join("")}</g>`, "") +
          S.label(160, 310, "Rear sprocket (larger) on the wheel", { a: "fade@3.5+0.5", size: 14 }) +
          S.label(470, 270, "Front sprocket (smaller)", { a: "fade@2.5+0.5", size: 14 }) +
          S.label(470, 300, "on the gearbox countershaft", { a: "fade@2.5+0.5", size: 12, bg: "#334155" }) +
          S.label(320, 40, "Wrongly adjusted chain = accident risk", { a: "fade@10+0.5", bg: "#b91c1c" }), "#f8fafc") },

      { id: "brakes", title: "Brakes",
        text: "Each wheel has its own brake. The front brake is the hand lever on the right grip, the rear brake is the right foot pedal. Most bikes now use disc brakes rather than drums. Before anything else when you ride, test that your brakes work.",
        visual: () => S.fact("Test your brakes first", "The first check every time you ride", "Front brake: right hand lever. Rear brake: right foot pedal. Most modern bikes use disc brakes.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "disc-brake", title: "How a disc brake works",
        text: "Apply the brake and hydraulic pressure pushes the pads to squeeze the steel disc from both sides. Friction slows the disc and the wheel. Pads wear and need replacing. Discs shed heat faster than drums, so they're less prone to fading.",
        dur: 17,
        visual: () => S.split(
          `<circle cx="140" cy="190" r="110" fill="#cbd5e1" stroke="#0f172a" stroke-width="3"/>
           ${[...Array(10)].map((_, i) => { const a = i * 36 * Math.PI / 180; return `<circle cx="${(140 + 80 * Math.cos(a)).toFixed(1)}" cy="${(190 + 80 * Math.sin(a)).toFixed(1)}" r="6" fill="#94a3b8"/>`; }).join("")}
           <circle cx="140" cy="190" r="34" fill="#64748b"/>
           <rect x="215" y="120" width="70" height="80" rx="12" fill="#16a34a" stroke="#0f172a" stroke-width="2"/>
           <rect x="226" y="132" width="14" height="56" fill="#1e3a8a"${A("pulse@2+3")}/>
           <path d="M285 140 H320" stroke="#3b82f6" stroke-width="10"${A("fade@1.5+0.5")}/>
           ${T(250, 105, "Caliper", { size: 14, weight: 800 })}
           ${T(140, 330, "Disc (rotor)", { size: 14, weight: 800 })}`,
          "Disc brake", ["Hydraulic pressure pushes the pads", "Pads squeeze the disc from both sides", "Friction slows the disc and wheel", "Pads wear out: replace periodically", "Less prone to fading than drum brakes"], { start: 1.5, gap: 2.3 }) },

      { id: "tyres", title: "Tyres",
        text: "Keep tyres at the correct pressure: too much or too little hurts stability and can cause accidents, and under-inflation affects braking. Bike feels heavy and hard to balance? Check the tyres. Front puncture? Stop and push to the roadside. Damaged or worn tyres are illegal.",
        visual: () => S.points("Tyre essentials", [
          { icon: "🎚️", t: "Correct pressure: too high or low hurts stability" },
          { icon: "🛑", t: "Under-inflated tyres affect braking" },
          { icon: "🏋️", t: "Bike feels heavy, hard to balance? Check the tyres" },
          { icon: "🧷", t: "Front tyre punctures: stop, push the bike to the side" },
          { icon: "🚫", t: "Damaged or worn-out tyres: illegal to ride" },
        ], { gap: 2.2 }) },

      { id: "tyre-types", title: "Hard vs soft tyres",
        text: "Tyres are designed for different road conditions. Harder rubber usually grips less but lasts longer. Softer rubber grips better but wears out faster.",
        visual: () => S.compare("Tyre rubber", [
          { h: "Harder", tone: "info", items: ["Less grip", "Lasts longer"] },
          { h: "Softer", tone: "good", items: ["Better grip", "Wears out faster"] },
        ]) },

      { id: "side-view", title: "Principal parts: side view",
        text: "Here are the main parts from the side: mirror, fuel cap and tank, seat, holder, headlight, and the tail and stop light. Down low: the tyres, front brake, engine, main and side stands, chain and rear brake.",
        dur: 20,
        visual: () => S.svg(motoSide() +
          tag(424, 86, 520, 40, "Mirror", 1) +
          tag(388, 139, 330, 40, "Fuel cap", 2) +
          tag(400, 160, 420, 112, "Fuel tank", 3) +
          tag(260, 175, 230, 120, "Seat", 4) +
          tag(170, 170, 120, 80, "Holder", 5) +
          tag(462, 165, 580, 120, "Headlight", 6) +
          tag(139, 185, 70, 150, "Tail & stop light", 7, 12) +
          tag(520, 290, 590, 235, "Tyre", 9) +
          tag(497, 257, 590, 300, "Front brake", 10) +
          tag(360, 230, 430, 330, "Engine", 11.5) +
          tag(350, 300, 330, 345, "Main stand", 12.5, 12) +
          tag(280, 296, 230, 345, "Side stand", 13.5, 12) +
          tag(245, 262, 110, 330, "Chain", 15) +
          tag(190, 270, 60, 290, "Rear brake", 16, 12), "#f1f5f9") },

      { id: "top-view", title: "Principal parts: from the rider's seat",
        text: "From above: on the right are the throttle grip, front brake lever, cut-out switch and headlight switch. On the left, the clutch lever and the horn and indicator switch. In front, the speedometer and tachometer.",
        visual: () => S.compare("Handlebar controls", [
          { h: "Right handlebar", tone: "good", items: ["Throttle grip", "Front brake lever", "Cut-out switch", "Headlight switch"] },
          { h: "Left handlebar", tone: "info", items: ["Clutch lever", "Horn & indicator switch"] },
          { h: "Also", tone: "info", items: ["Speedometer & tachometer", "Foot pegs", "Gear-shift pedal (left)", "Muffler / exhaust"] },
        ], { gap: 1.8 }) },

      { id: "weekly", title: "Weekly checks",
        text: "Check your motorcycle every week for a safe, trouble-free ride. Spotting a defect early can prevent an accident. Here's what to look at.",
        visual: () => S.signGrid("The weekly check", [
          { svg: `<circle r="46" fill="#fef3c7"/>${sign.txt("⛽", { size: 44, y: 15 })}`, label: "Fuel" },
          { svg: `<circle r="46" fill="#fde68a"/>${sign.txt("🛢️", { size: 44, y: 15 })}`, label: "Engine oil" },
          { svg: `<circle r="46" fill="#e5e7eb"/>${sign.txt("🛞", { size: 44, y: 15 })}`, label: "Tyres" },
          { svg: `<circle r="46" fill="#d6d3d1"/>${sign.txt("🔗", { size: 44, y: 15 })}`, label: "Chain" },
          { svg: `<circle r="46" fill="#fee2e2"/>${sign.txt("🛑", { size: 44, y: 15 })}`, label: "Brakes" },
          { svg: `<circle r="46" fill="#ede9fe"/>${sign.txt("✋", { size: 44, y: 15 })}`, label: "Clutch" },
          { svg: `<circle r="46" fill="#fef9c3"/>${sign.txt("💡", { size: 44, y: 15 })}`, label: "Lights" },
        ], { cols: 4, gap: 0.8 }) },

      { id: "fuel-oil", title: "Fuel and engine oil",
        text: "Make sure there's enough petrol, and refill soon after the low-fuel light comes on. Check the engine oil with the engine cold and the bike on flat ground, so the reading is accurate.",
        visual: () => S.compare("Fuel & oil", [
          { h: "Fuel", tone: "info", items: ["Keep enough petrol", "Low-fuel light on: refill as soon as possible"] },
          { h: "Engine oil", tone: "good", items: ["Check with the engine COLD", "Bike parked on a FLAT surface"] },
        ]) },

      { id: "dipstick", title: "Checking the oil level",
        text: "Hold the bike upright. Take out the dipstick and wipe it clean. Put it back in without screwing it in, pull it out and read the level. At or near the lower line? Top up with the recommended oil to the upper line.",
        visual: () => S.split(
          `<rect x="140" y="40" width="40" height="30" rx="6" fill="#334155"/>
           <rect x="152" y="70" width="16" height="250" rx="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
           <rect x="152" y="230" width="16" height="90" rx="4" fill="#ca8a04"${A("fade@6+1")}/>
           <line x1="130" y1="200" x2="190" y2="200" stroke="#16a34a" stroke-width="3"/><line x1="130" y1="260" x2="190" y2="260" stroke="#dc2626" stroke-width="3"/>
           ${T(240, 205, "Upper", { size: 15, fill: "#16a34a" })}${T(240, 265, "Lower", { size: 15, fill: "#dc2626" })}`,
          "Dipstick check", ["Hold the bike upright", "Remove the dipstick, wipe it clean", "Insert without screwing in, then remove", "Near or below lower line: top up to upper line"], { start: 1.2, gap: 2.4 }) },

      { id: "tyre-check", title: "Tyre check",
        text: "Each week, check tyre pressure for under- or over-inflation, look for damage and abnormal wear, and measure tread depth. Replace a tyre with less than 1.6 millimetres of tread.",
        visual: () => S.fact("1.6 mm", "Replace tyres below this tread depth", "Also check pressure (under/over-inflation), damage and abnormal wear.", { bg: "bg-slate-100", color: "text-slate-700" }) },

      { id: "chain-slack", title: "Chain slack: about 20 mm",
        text: "Chain tension shouldn't be too tight or too loose. Halfway between the sprockets, push the bottom run of the chain up and measure how far it moves from fully slack to no slack. About 20 millimetres is right.",
        dur: 15,
        visual: () => S.svg(
          `<circle cx="140" cy="170" r="70" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/><circle cx="500" cy="170" r="28" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>` +
          `<line x1="140" y1="100" x2="500" y2="142" stroke="#78716c" stroke-width="7" stroke-dasharray="10 4"/>` +
          `<path d="M140 240 Q320 228 500 198" stroke="#78716c" stroke-width="7" stroke-dasharray="10 4" fill="none"${A("show@0+4")}/>` +
          `<path d="M140 240 Q320 228 500 198" stroke="#78716c" stroke-width="3" stroke-dasharray="4 6" fill="none" opacity=".5"${A("show@4+20")}/>` +
          `<path d="M140 240 Q320 196 500 198" stroke="#78716c" stroke-width="7" stroke-dasharray="10 4" fill="none"${A("show@4+20")}/>` +
          S.at(320, 260, `<path d="M0 30 V-10 M-10 2 L0 -12 L10 2" stroke="#2563eb" stroke-width="5" fill="none"/>`, "fade@2+0.5") +
          S.label(320, 320, "Push up at the midpoint", { a: "fade@2+0.5", size: 14 }) +
          `<g${A("fade@5+0.5")}><line x1="370" y1="226" x2="370" y2="205" stroke="#dc2626" stroke-width="3"/>
            <line x1="362" y1="226" x2="378" y2="226" stroke="#dc2626" stroke-width="3"/><line x1="362" y1="205" x2="378" y2="205" stroke="#dc2626" stroke-width="3"/></g>` +
          S.label(440, 270, "≈ 20 mm of slack", { a: "fade@5.5+0.5", bg: "#b91c1c", size: 18 }) +
          S.label(320, 40, "Not too tight, not too loose", { a: "fade@9+0.5" }), "#f8fafc") },

      { id: "brake-check", title: "Brake check",
        text: "Try both brakes to make sure they work well, oil all the linkages, and check there's enough brake fluid. Free play on the front brake lever and rear brake pedal should be 15 to 20 millimetres.",
        visual: () => S.fact("15–20 mm", "Free play: front brake lever & rear brake pedal", "Also test both brakes, oil the linkages and check the brake fluid.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "brake-fluid", title: "Brake fluid levels",
        text: "To check brake fluid, hold the bike upright with the reservoir level. The front reservoir must be above the lower mark. The rear reservoir must be between the lower and upper marks.",
        dur: 13,
        visual: () => S.svg(
          reservoir(190, 180, -12, "pop@1+0.5") + reservoir(450, 180, 0, "pop@4+0.5") +
          S.label(190, 290, "FRONT: above LOWER", { a: "fade@2+0.5", size: 15 }) +
          S.label(450, 290, "REAR: between LOWER and UPPER", { a: "fade@5+0.5", size: 15 }) +
          S.label(320, 40, "Bike upright, reservoir horizontal", { a: "fade@0.5+0.5", bg: "#334155", size: 15 }), "#f8fafc") },

      { id: "clutch-check", title: "Clutch check",
        text: "Clutch lever free play should be 10 to 20 millimetres. Pull the lever fully in and check that gears change smoothly. The clutch needs adjusting at regular intervals.",
        visual: () => S.fact("10–20 mm", "Clutch lever free play", "Pull it fully in to check gear changes are smooth. Adjust regularly.", { bg: "bg-violet-50", color: "text-violet-600" }) },

      { id: "lights-check", title: "Lights check",
        text: "Switch on the lights, indicators and hazard lights to check they all work. Replace any blown bulb and clean the lamp covers. Never ride if a headlamp, tail lamp or direction indicator isn't working.",
        visual: () => S.compare("Lights", [
          { h: "Check", tone: "info", items: ["Headlight, tail and brake light", "Indicators and hazard lights", "Replace blown bulbs; clean lamp covers"] },
          { h: "Don't ride if not working", tone: "bad", items: ["Headlamps", "Tail lamps", "Direction indicators"] },
        ]) },

      { id: "modification", title: "What counts as a modification",
        text: "A modification means replacing, adding or removing parts or systems so the bike differs from the manufacturer's specification. Before modifying anything, check it complies with LTA's guidelines.",
        visual: () => S.points("Modification = changing from the manufacturer's spec", [
          { icon: "🔁", t: "Replacing components or systems" },
          { icon: "➕", t: "Adding components" },
          { icon: "➖", t: "Removing components" },
          { icon: "📋", t: "Check LTA's guidelines first" },
        ], { gap: 2 }) },

      { id: "why-rules", title: "Why the rules exist",
        text: "LTA's guidelines protect road safety and keep exhaust and noise emissions within standards, protecting the environment from air pollution. For example, removing or illegally modifying the catalytic converter means exhaust emissions aren't reduced.",
        visual: () => S.compare("LTA's modification guidelines protect…", [
          { h: "Safety", tone: "info", items: ["Road safety standards"] },
          { h: "Environment", tone: "good", items: ["Exhaust gas emission standards", "Noise emission standards"] },
          { h: "Example", tone: "bad", items: ["Removing the catalytic converter: emissions not reduced"] },
        ], { gap: 1.8 }) },

      { id: "mod-penalty", title: "Penalty for illegal modification",
        text: "Unauthorised modifications are an offence. You could be fined up to 2,000 dollars, or jailed for up to 6 months.",
        visual: () => S.fact("$2,000 / 6 months", "Maximum penalty for unauthorised modification", "A fine of up to $2,000 or up to 6 months' imprisonment.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "recap", title: "Recap",
        text: "Recap: induction, compression, power, exhaust. Clutch in means disengaged. Gears with the left foot. Tread at least 1.6 millimetres, chain slack about 20, brake free play 15 to 20, clutch 10 to 20.",
        visual: () => S.points("Recap", [
          { icon: "⚙️", t: "Induction → compression → power → exhaust" },
          { icon: "✋", t: "Clutch lever in = disengaged; released = engaged" },
          { icon: "🦶", t: "Gears: left foot. Rear brake: right foot" },
          { icon: "📏", t: "Tread ≥ 1.6 mm · chain slack ≈ 20 mm" },
          { icon: "🔧", t: "Free play: brakes 15–20 mm, clutch 10–20 mm" },
        ], { gap: 1.8 }) },
    ],
    checkpoints: [
      { after: "tyre-types",
        q: "You pull the clutch lever fully in. What happens to the engine's power?",
        o: ["It is sent straight to the rear brake", "It is doubled", "It is not passed to the gearbox", "It is passed fully to the gearbox"], a: 2,
        e: "With the lever fully in, the clutch is disengaged, so engine power isn't transmitted to the gearbox.",
        ref: "RTT p.12" },
      { after: "recap",
        q: "When checking a rear brake fluid reservoir, where should the fluid level be?",
        o: ["Between the LOWER and UPPER level marks", "Below the LOWER mark", "Above the UPPER mark", "It doesn't matter as long as the brakes work"], a: 0,
        e: "With the bike upright and the reservoir level, the rear fluid should sit between the lower and upper marks. The front just needs to be above the lower mark.",
        ref: "RTT p.17" },
    ],
    cards: [
      { f: "Power path of a motorcycle", b: "Engine → clutch → gearbox → drive chain → rear wheel.", ref: "RTT p.11" },
      { f: "The four strokes, in order", b: "Induction, compression, power, exhaust.", ref: "RTT p.11" },
      { f: "Which stroke has the spark plug firing?", b: "Power stroke: the compressed mixture is ignited and forces the piston down.", ref: "RTT p.11" },
      { f: "Clutch lever fully pulled in", b: "Clutch disengaged: no engine power to the gearbox.", ref: "RTT p.12" },
      { f: "Which foot changes gear?", b: "The left foot, by lifting or pressing the gear-shift pedal.", ref: "RTT p.13" },
      { f: "Front and rear brake controls", b: "Front: hand lever on the right grip. Rear: right foot pedal.", ref: "RTT p.13" },
      { f: "Why are disc brakes less prone to fading?", b: "They dissipate heat more quickly than drum brakes.", ref: "RTT p.14" },
      { f: "Harder vs softer tyre rubber", b: "Harder: less grip, lasts longer. Softer: better grip, wears faster.", ref: "RTT p.14" },
      { f: "Front tyre punctures", b: "Stop and push the motorcycle to the side of the road.", ref: "RTT p.14" },
      { f: "Checking engine oil", b: "Engine cold, bike upright on flat ground; dipstick not screwed in.", ref: "RTT p.16" },
      { f: "Correct chain slack", b: "About 20 mm, measured at the midpoint of the bottom run.", ref: "RTT p.16" },
      { f: "Brake free play (lever and pedal)", b: "15–20 mm.", ref: "RTT p.17" },
      { f: "Clutch lever free play", b: "10–20 mm.", ref: "RTT p.18" },
      { f: "Penalty for unauthorised modification", b: "Fine up to $2,000 or up to 6 months' imprisonment.", ref: "RTT p.18" },
    ],
    questions: [
      { q: "In a manual motorcycle, which part connects and disconnects engine power from the gearbox?",
        o: ["The drive chain", "The clutch", "The rear sprocket", "The throttle"], a: 1,
        e: "The clutch connects or disconnects the engine's power. The gearbox then provides different speed ranges, and the chain carries power to the rear wheel.",
        ref: "RTT p.11", see: "power-flow" },
      { q: "During which stroke is the petrol and air mixture drawn into the cylinder?",
        o: ["Compression", "Power", "Exhaust", "Induction"], a: 3,
        e: "In the induction stroke the piston moves down with the inlet valve open, drawing in the mixture.",
        ref: "RTT p.11", see: "stroke-induction" },
      { q: "What ignites the compressed mixture in the power stroke?",
        o: ["A spark from the spark plug", "Heat from the exhaust valve", "Friction from the piston rings", "The engine oil"], a: 0,
        e: "At the top of the compression stroke the spark plug fires, igniting the mixture and forcing the piston down.",
        ref: "RTT p.11", see: "stroke-power" },
      { q: "In the exhaust stroke, what happens?",
        o: ["Both valves are closed while the piston moves down", "The inlet valve opens and mixture enters", "The exhaust valve is open and the rising piston pushes burnt gas out", "The spark plug fires a second time"], a: 2,
        e: "The exhaust valve opens and the piston's upward movement pushes the burnt gas out through the exhaust port.",
        ref: "RTT p.12", see: "stroke-exhaust" },
      { q: "How do you select a new gear on a manual motorcycle?",
        o: ["Clutch in, move the gear pedal with your left foot, clutch out", "Twist the throttle fully, then press the right pedal", "Press the rear brake and lift the gear pedal", "Use the right hand lever to select gears"], a: 0,
        e: "You disconnect the drive with the clutch, lift or press the gear-shift pedal with your left foot, then use the clutch to reconnect.",
        ref: "RTT p.13", see: "gearbox" },
      { q: "In a chain drive, which sprocket is larger?",
        o: ["The front sprocket on the countershaft", "The rear sprocket on the back wheel", "They are equal in size", "There is only one sprocket"], a: 1,
        e: "The gearbox turns a smaller front sprocket, and the chain drives a larger rear sprocket attached to the rear wheel.",
        ref: "RTT p.13", see: "chain" },
      { q: "On a manual motorcycle, how is the rear brake operated?",
        o: ["Left hand lever", "Right hand lever", "Left foot pedal", "Right foot pedal"], a: 3,
        e: "The rear brake is worked by the right foot pedal; the front brake by the lever on the right grip.",
        ref: "RTT p.13", see: "brakes" },
      { q: "Why are disc brakes less likely to fade than drum brakes?",
        o: ["They use no friction", "They get rid of heat more quickly", "They are only fitted to the rear wheel", "They never need new pads"], a: 1,
        e: "Disc brakes dissipate heat faster than drum brakes, making them less prone to fading.",
        ref: "RTT p.14", see: "disc-brake" },
      { q: "Your motorcycle feels heavy and difficult to balance while riding. What should you check?",
        o: ["The headlight", "The horn", "The tyres", "The mirrors"], a: 2,
        e: "A heavy, hard-to-balance feel is a sign to check the tyres, such as their pressure.",
        ref: "RTT p.14", see: "tyres" },
      { q: "Which statement about tyre rubber is correct?",
        o: ["Softer tyres grip better but wear out faster", "Harder tyres grip better and last longer", "Softer tyres last longer but grip less", "Tyre hardness makes no difference to grip"], a: 0,
        e: "Softer rubber gives better grip but wears faster; harder rubber usually grips less but lasts longer.",
        ref: "RTT p.14", see: "tyre-types" },
      { q: "How should you check the engine oil level?",
        o: ["With the engine hot and running", "With the bike on its side stand on a slope", "By screwing the dipstick fully in before reading", "With the engine cold and the bike upright on a flat surface"], a: 3,
        e: "For an accurate reading, check with a cold engine and the bike upright on level ground, and don't screw the dipstick in when taking the reading.",
        ref: "RTT p.16", see: "dipstick" },
      { q: "What is the proper amount of drive chain slack?",
        o: ["About 5 mm", "About 50 mm", "About 20 mm", "There should be no slack at all"], a: 2,
        e: "Measured at the midpoint of the bottom run, slack should be about 20 mm: not too tight, not too loose.",
        ref: "RTT p.16", see: "chain-slack" },
      { q: "What should the free play be on the front brake lever and rear brake pedal?",
        o: ["15–20 mm", "5–10 mm", "25–30 mm", "40–50 mm"], a: 0,
        e: "Both the front brake lever and the rear brake pedal should have 15–20 mm of free play.",
        ref: "RTT p.17", see: "brake-check" },
      { q: "During your weekly check, how much free play should the clutch lever have?",
        o: ["0–5 mm", "30–40 mm", "25–35 mm", "10–20 mm"], a: 3,
        e: "Clutch lever free play should be between 10 and 20 mm, and gears should change smoothly with the lever pulled fully in.",
        ref: "RTT p.18", see: "clutch-check" },
      { q: "During your check you find a direction indicator is not working. What should you do?",
        o: ["Ride anyway and use hand signals", "Not ride until it is fixed", "Ride only in daylight", "Switch on the hazard lights instead"], a: 1,
        e: "Don't ride if any headlamp, tail lamp or direction indicator isn't working. Replace blown bulbs first.",
        ref: "RTT p.18", see: "lights-check" },
      { q: "What is the maximum penalty for carrying out unauthorised modifications to your motorcycle?",
        o: ["A fine of up to $500", "A warning letter only", "A fine of up to $2,000 or up to 6 months' imprisonment", "Licence suspension for 1 month"], a: 2,
        e: "Unauthorised modification can bring a fine of up to $2,000 or up to 6 months in jail.",
        ref: "RTT p.18", see: "mod-penalty" },
    ],
  });
})();
