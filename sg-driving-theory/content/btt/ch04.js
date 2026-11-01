(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A, C = sign.C, esc = SGDT.esc;

  // ---------------- local helpers (original simple drawings) ----------------
  const T = (str, y, size, fill = "#fff", o = {}) => {
    const est = str.length * size * 0.58;
    const fit = o.max && est > o.max ? ` textLength="${o.max}" lengthAdjust="spacingAndGlyphs"` : "";
    return `<text x="${o.x || 0}" y="${y}" text-anchor="${o.anchor || "middle"}" font-size="${size}" font-weight="${o.w || 800}" fill="${fill}" stroke="none" font-family="${o.mono ? "ui-monospace,Menlo,monospace" : "Arial,Helvetica,sans-serif"}"${fit}>${esc(str)}</text>`;
  };
  const at = (x, y, inner, s = 1) => `<g transform="translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ""}">${inner}</g>`;
  const YEL = "#facc15", RED = "#ef4444", GRN = "#22c55e";

  // EMAS symbol board: black square, optional red triangle
  const board = (inner, tri = true) => `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="#0b0b0b" stroke="#334155" stroke-width="2"/>` +
    (tri ? `<polygon points="0,-40 44,38 -44,38" fill="none" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/>` : "") + inner;
  const carFront = (col = "#fff") => `<rect x="-13" y="-8" width="26" height="16" rx="4" fill="none" stroke="${col}" stroke-width="3"/>
      <rect x="-9" y="-14" width="18" height="7" rx="2" fill="none" stroke="${col}" stroke-width="2.5"/>
      <circle cx="-7" cy="0" r="2.5" fill="${col}"/><circle cx="7" cy="0" r="2.5" fill="${col}"/>`;
  const carSide = (col = "#fff") => `<path d="M-16 4 V-2 L-10 -10 H6 L12 -2 H16 V4 Z" fill="none" stroke="${col}" stroke-width="2.5"/>
      <circle cx="-9" cy="6" r="3" fill="${col}"/><circle cx="9" cy="6" r="3" fill="${col}"/>`;
  const caution = () => board(T("!", 26, 48));
  const congestion = () => board(at(-8, -6, carFront(), 0.55) + at(2, 6, carFront(), 0.55) + at(12, 18, carFront(), 0.55));
  const accident = () => board(at(0, 12, carFront(), 1.1));
  const breakdown = () => board(at(-6, 20, carSide(), 1) +
      `<g stroke="${YEL}" stroke-width="3" fill="none" stroke-linecap="round"><circle cx="16" cy="2" r="3" fill="${YEL}"/><path d="M15 6 L13 16 M13 16 L9 24 M13 16 L18 24 M14 9 L8 12"/></g>`);
  const roadworks = () => board(`<path d="M-24 30 Q-10 14 4 30 Z" fill="${GRN}"/><rect x="2" y="16" width="22" height="12" fill="${YEL}"/>
      <circle cx="13" cy="-2" r="4" fill="${YEL}"/><path d="M13 2 V14 M13 6 L4 12" stroke="${YEL}" stroke-width="3"/>`);
  const recSpeed = (n = "60") => board(`<circle r="40" fill="none" stroke="#dc2626" stroke-width="7"/>` + T(n, 12, 34), false);
  const mustExit = () => board(`<g stroke="${YEL}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M18 40 V-20"/><path d="M18 14 L-22 -26"/></g>
      <polygon points="-30,-34 -14,-30 -26,-18" fill="${YEL}"/><rect x="4" y="-30" width="28" height="7" fill="${RED}"/>`, false);
  const exitClosed = () => board(`<g stroke="${YEL}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M18 40 V-24"/><path d="M18 14 L-14 -18"/></g>
      <polygon points="18,-38 28,-22 8,-22" fill="${YEL}"/><rect x="-28" y="-24" width="22" height="7" fill="${RED}" transform="rotate(-45 -17 -20)"/>`, false);
  const laneReduction = (n) => {
    const w = 22, x0 = -((n - 1) * w) / 2;
    return board([...Array(n)].map((_, i) => {
      const x = x0 + i * w;
      return i === 0 ? `<path d="M${x} 40 V8 L${x + w - 6} -14 V-36" fill="none" stroke="${RED}" stroke-width="5"/>`
        : `<g stroke="${GRN}" stroke-width="5"><line x1="${x}" y1="40" x2="${x}" y2="-26"/></g><polygon points="${x - 8},-24 ${x + 8},-24 ${x},-38" fill="${GRN}"/>`;
    }).join(""), false);
  };
  const ambulance = () => board(`<rect x="-36" y="-14" width="52" height="30" fill="none" stroke="#fff" stroke-width="3"/><path d="M16 -6 H28 L36 6 V16 H16" fill="none" stroke="#fff" stroke-width="3"/>
      <rect x="-15" y="-8" width="8" height="20" fill="${RED}"/><rect x="-21" y="-2" width="20" height="8" fill="${RED}"/>
      <circle cx="-22" cy="20" r="5" fill="#fff"/><circle cx="24" cy="20" r="5" fill="#fff"/><circle cx="22" cy="-18" r="4" fill="${RED}"/>`, false);
  const fireEngine = () => board(`<rect x="-38" y="-6" width="56" height="22" fill="${RED}"/><path d="M18 -6 H28 L38 4 V16 H18 Z" fill="${RED}"/>
      <path d="M-34 -12 L20 -24" stroke="${YEL}" stroke-width="4"/><circle cx="-24" cy="20" r="5" fill="#fff"/><circle cx="26" cy="20" r="5" fill="#fff"/>
      <circle cx="24" cy="-14" r="4" fill="${YEL}"/>`, false);
  const eventFrame = inner => board(`<rect x="-44" y="-38" width="88" height="80" rx="4" fill="none" stroke="${GRN}" stroke-width="3"/>
      <rect x="-30" y="-46" width="6" height="12" fill="${YEL}"/><rect x="24" y="-46" width="6" height="12" fill="${YEL}"/>` + inner, false);
  const eventSign = () => eventFrame(T("Event", 12, 26, YEL));
  const runningEvent = () => eventFrame(`<g stroke="${YEL}" stroke-width="5" fill="none" stroke-linecap="round"><circle cx="6" cy="-24" r="5" fill="${YEL}"/>
      <path d="M4 -16 L-4 4 L8 18 M-4 4 L-18 14 M2 -12 L16 -4 M2 -12 L-12 -6"/></g><path d="M-36 30 H-20 M-10 30 H6 M16 30 H32" stroke="${YEL}" stroke-width="3"/>`);
  const cyclingEvent = () => eventFrame(`<g stroke="${YEL}" stroke-width="4" fill="none" stroke-linecap="round"><circle cx="-16" cy="20" r="11"/><circle cx="18" cy="20" r="11"/>
      <path d="M-16 20 L-4 4 H12 L18 20 M-4 4 L2 20"/><circle cx="0" cy="-22" r="5" fill="${YEL}"/><path d="M0 -16 L-4 0 L4 8 M-2 -10 L12 -2"/></g>`);
  const turnsOnly = () => board(`<g stroke="${YEL}" stroke-width="7" fill="none"><path d="M0 40 V0 M-30 0 H30"/></g>
      <polygon points="-40,0 -26,-10 -26,10" fill="${YEL}"/><polygon points="40,0 26,-10 26,10" fill="${YEL}"/><rect x="-12" y="-24" width="24" height="7" fill="${RED}"/>`, false);
  const noLeftTurn = () => board(`<g stroke="${YEL}" stroke-width="7" fill="none"><path d="M12 40 V-22 M12 4 H-22"/></g>
      <polygon points="12,-38 24,-20 0,-20" fill="${YEL}"/><rect x="-30" y="-8" width="7" height="24" fill="${RED}"/>`, false);

  // ---- facility signs and vehicle markings ----
  const facility = () => `<polygon points="-58,-26 42,-26 58,0 42,26 -58,26" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/>
      <rect x="-50" y="-17" width="30" height="34" rx="3" fill="#1d4ed8"/>${T("P", 11, 28, "#fff", { x: -35 })}${T("Bishan Mall", 6, 13, "#111", { x: 10, max: 54 })}`;
  const tourist = () => `<polygon points="-42,-28 58,-28 58,28 -42,28 -58,0" fill="#7c4a1e" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
      ${T("Bird Park", -10, 13, "#fff", { x: -30, anchor: "start" })}${T("飞禽公园", 6, 10, "#fff", { x: -30, anchor: "start" })}${T("Taman Burung", 20, 9, "#fff", { x: -30, anchor: "start", w: 600 })}
      <rect x="28" y="-20" width="24" height="40" fill="#fff" opacity=".9"/><path d="M33 8 Q40 -14 48 -4 Q42 0 40 12 Z" fill="#7c4a1e"/>`;
  const hazardPlate = () => `<rect x="-58" y="-26" width="116" height="52" fill="#fff" stroke="#dc2626" stroke-width="3"/>${T("DANGER", -4, 15, "#dc2626")}${T("HIGHLY FLAMMABLE", 15, 12, "#dc2626", { max: 104 })}`;
  const speedPlate = (n) => `<circle r="48" fill="#111" stroke="#fff" stroke-width="4"/><circle r="50" fill="none" stroke="#111" stroke-width="1"/>${T(n, 10, 40)}${T("km/h", 32, 14)}`;

  // ---- display drawings for split scenes (320 x 360) ----
  const ttd = () => `<rect x="20" y="70" width="280" height="200" rx="10" fill="#0b0b0b" stroke="#334155" stroke-width="3"/>
      ${T("ACCIDENT ON PIE (CTE)", 100, 15, "#fff", { mono: true, max: 250, w: 700 })}
      <g${A("blink@6+30")}><rect x="34" y="84" width="252" height="24" fill="none" stroke="${YEL}" stroke-width="1.5"/></g>
      ${T("Est time to:", 138, 18, "#38bdf8", { x: 40, anchor: "start", mono: true })}${T("Mins", 138, 18, "#38bdf8", { x: 282, anchor: "end", mono: true })}
      ${[["Toa Payoh", "6", GRN], ["CTE", "11", YEL], ["Changi", "25", RED]].map(([n, m, c], i) =>
        `<g${A(`fade@${(1 + i * 0.8).toFixed(1)}+0.4`)}>${T(n, 172 + i * 32, 18, "#fff", { x: 62, anchor: "start", mono: true })}${T(m, 172 + i * 32, 20, c, { x: 282, anchor: "end", mono: true })}
         <rect x="38" y="${158 + i * 32}" width="16" height="16" rx="2" fill="#0ea5e9"/></g>`).join("")}`;
  const tid = (mode) => `<rect x="20" y="80" width="280" height="190" rx="10" fill="#0b0b0b" stroke="#334155" stroke-width="3"/>
      <path d="M240 260 V110" stroke="${YEL}" stroke-width="7"/><path d="M240 200 L270 170 V110" stroke="${YEL}" stroke-width="5" fill="none"/>
      ${T("Tampines", 112, 16, "#fff", { x: 225, anchor: "end", mono: true })}${T("Bayshore", 236, 16, "#fff", { x: 225, anchor: "end", mono: true })}
      <polygon points="240,268 232,280 248,280" fill="#fff"/>
      ${mode === "closure" ? `<rect x="226" y="100" width="28" height="9" fill="${RED}"${A("blink@1+30")}/>`
        : `<g${A("pop@1.2+0.4")}><path d="M232 158 L248 174 M248 158 L232 174" stroke="${RED}" stroke-width="5"/></g>`}
      <g transform="translate(120 175) scale(0.7)"${A("fade@2+0.5")}>${`<polygon points="0,-40 44,38 -44,38" fill="none" stroke="#dc2626" stroke-width="6"/>` + at(0, 12, carFront(), 1.1)}</g>
      ${mode === "closure" ? T("Must exit", 150, 15, YEL, { x: 40, anchor: "start", mono: true }) : ""}`;

  const laneScene = () => `<rect x="0" y="70" width="640" height="34" fill="#64748b"/><rect x="0" y="104" width="640" height="180" fill="#475569"/>
      <rect x="0" y="284" width="640" height="26" fill="#16a34a"/>
      <line x1="0" y1="104" x2="640" y2="104" stroke="#f8fafc" stroke-width="3"/>
      <line x1="0" y1="164" x2="640" y2="164" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>
      <line x1="0" y1="224" x2="640" y2="224" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>
      ${S.route("l1", "M-40 254 L700 254")}${S.mover("l1", S.car("#2563eb"), "move@0.5+5")}
      ${S.route("l3", "M-40 134 L700 134")}${S.mover("l3", S.lorry(), "move@0.5+9")}
      ${S.label(520, 88, "Shoulder: not numbered", { size: 14, a: "fade@5.5+0.5" })}
      ${S.label(120, 134, "Lane 3 (slow)", { size: 15, a: "fade@4+0.5" })}${S.label(120, 194, "Lane 2", { size: 15, a: "fade@3+0.5" })}
      ${S.label(120, 254, "Lane 1 (fast)", { size: 15, a: "fade@2+0.5" })}
      ${S.label(520, 334, "Centre divider", { size: 13, bg: "#166534" })}${S.label(320, 30, "Traffic flowing this way  →", { size: 15 })}`;

  const longVehicle = () => `<g transform="translate(10 90)">
        <rect x="0" y="0" width="210" height="70" fill="#e5e7eb" stroke="#0f172a" stroke-width="2"/>
        <rect x="210" y="16" width="60" height="54" rx="6" fill="#ea580c" stroke="#0f172a" stroke-width="2"/><rect x="236" y="24" width="26" height="20" fill="#bfdbfe"/>
        <circle cx="40" cy="78" r="12" fill="#1f2937"/><circle cx="70" cy="78" r="12" fill="#1f2937"/><circle cx="240" cy="78" r="12" fill="#1f2937"/>
        ${[20, 95, 170].map((x, i) => `<rect x="${x}" y="56" width="26" height="8" fill="${YEL}" stroke="#0f172a"${A(`pop@${(1 + i * 0.7).toFixed(1)}+0.4`)}/>`).join("")}
      </g>${S.label(150, 70, "Side: 3+ yellow", { size: 14, a: "fade@3+0.5" })}
      <g transform="translate(110 230)"><rect x="0" y="0" width="100" height="80" fill="#e5e7eb" stroke="#0f172a" stroke-width="2"/>
        <rect x="10" y="62" width="80" height="8" fill="${RED}" stroke="#0f172a"${A("pop@4+0.4")}/><rect x="6" y="80" width="18" height="16" fill="#1f2937"/><rect x="76" y="80" width="18" height="16" fill="#1f2937"/></g>
      ${S.label(160, 336, "Rear: 1+ red", { size: 14, a: "fade@4.5+0.5" })}`;

  SGDT.addChapter("btt", {
    n: 4,
    title: "EMAS, facility signs & vehicle markings",
    pages: "29–34",
    summary: "The electronic expressway signboards (TTD, TID, TSD) and their symbols, facility and tourist signs, and markings on dangerous-goods, long and speed-limited vehicles.",
    targetMin: 6,
    scenes: [
      { id: "intro", title: "Electronic signs and vehicle markings",
        text: "Singapore's expressways have electronic signboards that warn you about traffic ahead. In this lesson you'll learn to read them, then look at facility signs and the markings on certain vehicles.",
        visual: () => S.title("Chapter 4", "EMAS, facility signs & vehicle markings", "Expressway signboards and their symbols, facility and tourist signs, and markings on long and heavy vehicles.") },

      { id: "emas-types", title: "What EMAS is",
        text: "EMAS stands for the Expressway Monitoring and Advisory System. It keeps watch on traffic and warns drivers through three kinds of electronic signboard, found on and leading to expressways and some major arterial roads.",
        visual: () => S.points("Three EMAS signboards", [
          { icon: "⏱️", t: "Travel Time Display (TTD): at expressway entrances" },
          { icon: "🗺️", t: "Traffic Information Display (TID): large boards along the road" },
          { icon: "⚠️", t: "Traffic Sign Display (TSD): small boards on the centre divider" }], { gap: 2.2 }) },

      { id: "ttd", title: "Travel Time Display",
        text: "Travel Time Displays stand at entrances leading onto expressways. They estimate how long it will take to reach selected exits, counted from the point where you join the expressway. They can also carry messages about incidents.",
        visual: () => S.split(ttd(), "Travel Time Display", ["At entrances to expressways", "Estimated minutes to selected exits", "Timed from where you join", "Also shows incident messages"], { bg: "#1e293b", start: 2.5, gap: 2 }) },

      { id: "ttd-colours", title: "TTD colours",
        text: "The travel times are colour coded. Green means the time is up to 50 percent longer than normal. Yellow means 50 to 125 percent longer. Red means more than 125 percent longer, so expect heavy traffic.",
        visual: () => S.compare("What the colours mean", [
          { h: "Green", tone: "good", items: ["Up to 50% longer than normal"] },
          { h: "Yellow", tone: "info", items: ["50% to 125% longer than normal"] },
          { h: "Red", tone: "bad", items: ["More than 125% longer than normal"] }], { gap: 1.4 }) },

      { id: "ttd-message", title: "Reading a TTD incident message",
        text: "A message like 'Accident on CTE, bracket, SLE' means there's an accident on the CTE in the direction heading towards the SLE. The bracket tells you the direction. Older single-colour boards that flash the message in two parts are being phased out.",
        visual: () => S.fact("ACCIDENT ON CTE (SLE)", "Accident on the CTE, heading towards the SLE", "The expressway in brackets gives the direction of travel affected.", { bg: "bg-slate-900", color: "text-amber-300" }) },

      { id: "tid", title: "Traffic Information Display",
        text: "Traffic Information Displays are large boards along expressways and selected major arterial roads. Using text and simple graphics in up to seven colours, they show conditions ahead: the type of incident, lanes affected, congestion and travel times.",
        visual: () => S.split(tid("incident"), "Traffic Information Display", ["Large boards along the road", "Text and graphics, up to seven colours", "Incident type, lanes affected, congestion"], { bg: "#1e293b", start: 2.5, gap: 2.2 }) },

      { id: "tid-symbols", title: "Red cross and red bar",
        text: "On a TID map, a red cross marks where the incident is, shown against the expressway exits or road names. A flashing red bar means the road ahead is closed, and you may be told you must exit.",
        visual: () => S.split(tid("closure"), "Reading the map", ["Red cross: location of the incident", "Flashing red bar: road closed ahead", "Exit names show where it is"], { bg: "#1e293b", start: 2, gap: 2.2 }) },

      { id: "tid-arterial", title: "TIDs on arterial roads",
        text: "On major arterial roads, TIDs also show incidents on a flyover or underpass, or on the road beside it. The board names the flyover or road, and shows which lane is affected.",
        visual: () => S.points("Arterial road TIDs show", [
          { icon: "🌉", t: "Incidents on a flyover or underpass, named on the board" },
          { icon: "🛣️", t: "Incidents on the road next to the flyover" },
          { icon: "↕️", t: "Which lanes are affected" }], { gap: 2.2 }) },

      { id: "tsd", title: "Traffic Sign Display",
        text: "Traffic Sign Displays are smaller boards, usually on the centre divider of an expressway. They show traffic symbols to warn of bad conditions ahead or to tell you to change lanes.",
        visual: () => S.signCard(congestion(), "Traffic Sign Display", "Small boards on the centre divider showing a symbol, such as congestion, or telling you to change lanes.", "Glance, understand, and react early.", { kicker: "EMAS", bg: "#1e293b" }) },

      { id: "lane-numbers", title: "How lanes are numbered",
        text: "EMAS boards refer to lanes by number. Lanes are numbered upwards from the fast lane to the slow lane. So lane 1 is the fast lane, on the right next to the divider. The road shoulder is not counted.",
        dur: 14,
        visual: () => S.grass(laneScene()) },

      { id: "symbols-1", title: "Warning symbols",
        text: "Learn the common EMAS symbols. A red triangle with an exclamation mark means caution. Others show congestion, an accident, a vehicle breakdown and roadworks. For all of them, slow down and drive carefully. A number in a red ring is the recommended speed.",
        visual: () => S.signGrid("Common EMAS symbols", [
          { svg: caution(), label: "Caution" }, { svg: congestion(), label: "Congestion" }, { svg: accident(), label: "Accident" },
          { svg: breakdown(), label: "Vehicle breakdown" }, { svg: roadworks(), label: "Roadworks" }, { svg: recSpeed(), label: "Recommended speed" }], { cols: 6, gap: 1.2 }) },

      { id: "caution", title: "The caution symbol",
        text: "The caution symbol warns of hazards on the road such as road sweeping, tree pruning, plant watering, spillage, debris, or a stretch with no lane markings. Slow down and drive carefully.",
        visual: () => S.signCard(caution(), "Caution", "Something on the road needs care: road sweeping, tree pruning, plant watering, spillage, debris, or missing lane markings.", "Slow down and drive carefully.", { kicker: "EMAS symbol", bg: "#1e293b" }) },

      { id: "exits", title: "Must exit and exit closed",
        text: "Yellow route lines with a red bar show closures. 'Must Exit' means the expressway is closed ahead, so you must leave it. 'Exit Closed Ahead' means the exit is shut, so use another exit.",
        visual: () => S.signGrid("Closures", [
          { svg: mustExit(), label: "Must exit", sub: "Expressway closed ahead" },
          { svg: exitClosed(), label: "Exit closed ahead", sub: "Use another exit" }], { cols: 2, gap: 2.2 }) },

      { id: "lane-reduction", title: "Lane reduction",
        text: "Lane reduction symbols show green arrows for open lanes and a red line for the blocked one. Remember lanes count up from the fast lane, so on a three-lane road the left lane is lane 3. Slow down and be ready to change lanes.",
        visual: () => S.signGrid("Lane reduction", [
          { svg: laneReduction(3), label: "Obstruction at lane 3", sub: "Three-lane road" },
          { svg: laneReduction(4), label: "Obstruction at lane 4", sub: "Four-lane road" }], { cols: 2, gap: 2.2 }) },

      { id: "emergency", title: "Ambulance and fire engine",
        text: "An ambulance or fire engine symbol means an emergency vehicle is coming. Look out for it and give way.",
        visual: () => S.signGrid("Emergency vehicles", [
          { svg: ambulance(), label: "Ambulance", sub: "Look out and give way" },
          { svg: fireEngine(), label: "Fire engine", sub: "Look out and give way" }], { cols: 2, gap: 1.8 }) },

      { id: "events", title: "Events on the road",
        text: "Event symbols warn that an event, a running race or a cycling event is taking place on the road. Drive with care, watch for participants, and expect delays.",
        visual: () => S.signGrid("Events", [
          { svg: eventSign(), label: "Event" }, { svg: runningEvent(), label: "Running event" }, { svg: cyclingEvent(), label: "Cycling event" }], { cols: 3, gap: 1.6 }) },

      { id: "arterial-turns", title: "Turn symbols on arterial roads",
        text: "On arterial roads, a T-shaped symbol with a red bar on top means 'right and left turns only', because the through lanes are closed ahead. A red bar across the left branch means no left turn, as the left-turn lanes are closed.",
        visual: () => S.signGrid("Arterial road symbols", [
          { svg: turnsOnly(), label: "Right & left turns only", sub: "Through lanes closed ahead" },
          { svg: noLeftTurn(), label: "No left turn", sub: "Left-turn lanes closed ahead" }], { cols: 2, gap: 2.2 }) },

      { id: "acronyms", title: "EMAS short forms",
        text: "Boards have little space, so they use short forms. AFT means after, BEF means before, LN means lane, SH means shoulder, and VEH means vehicle.",
        visual: () => S.points("Common EMAS acronyms", [
          { icon: "▸", t: "AFT = After" }, { icon: "▸", t: "BEF = Before" }, { icon: "▸", t: "LN = Lane" },
          { icon: "▸", t: "SH = Shoulder" }, { icon: "▸", t: "VEH = Vehicle" }], { gap: 1.3 }) },

      { id: "facility", title: "Facility and tourist signs",
        text: "Facility signs show the way to facilities such as car parks. They have black letters on a white background with a black border. Signs to tourist attractions are brown, with white text in several languages, white borders, arrows and pictures.",
        visual: () => S.signGrid("Facility and tourist signs", [
          { svg: facility(), label: "Facility sign", sub: "Black on white, black border" },
          { svg: tourist(), label: "Tourist attraction", sub: "White on brown, several languages" }], { cols: 2, gap: 2.2 }) },

      { id: "dangerous-goods", title: "Dangerous goods vehicles",
        text: "Vehicles carrying dangerous goods must display hazard information signs, such as 'Danger, Highly Flammable'. Keep a safe distance from them.",
        visual: () => S.signCard(hazardPlate(), "Hazard information sign", "Vehicles carrying dangerous goods must display a sign describing the hazard.", "Give these vehicles extra room.", { kicker: "Vehicle marking" }) },

      { id: "long-vehicles", title: "Long vehicle markings",
        text: "Long vehicles must carry at least three yellow reflective markings on each side and at least one red reflective marking at the back. This makes them easier to see, especially at night.",
        visual: () => S.split(longVehicle(), "Reflective markings", ["At least 3 yellow markings on each side", "At least 1 red marking at the rear", "Easier to see, especially at night"], { bg: "#e2e8f0", start: 1.5, gap: 2 }) },

      { id: "long-which", title: "Which vehicles count as long",
        text: "Long vehicles are goods vehicles over 10 metres, trailers over 5 metres, and mobile cranes over 10 metres. Mobile cranes only need the rear markings.",
        say: "Long vehicles are goods vehicles over ten metres, trailers over five metres, and mobile cranes over ten metres. Mobile cranes only need the rear markings.",
        visual: () => S.points("Long vehicles are", [
          { icon: "🚚", t: "Goods vehicles longer than 10 m" },
          { icon: "🚛", t: "Trailers longer than 5 m" },
          { icon: "🏗️", t: "Mobile cranes longer than 10 m (rear markings only)" }], { gap: 2 }) },

      { id: "speed-plate", title: "Vehicle speed limit plate",
        text: "Buses, goods vehicles and trailers must show a plate with their maximum speed in kilometres per hour. They must not go faster than that limit or the road's posted limit, whichever is lower.",
        visual: () => S.signGrid("Vehicle speed limit plates", [
          { svg: speedPlate("70"), label: "Vehicle limit 70 km/h" },
          { svg: speedPlate("50"), label: "Vehicle limit 50 km/h", sub: "Obey the lower of plate or road limit" }], { cols: 2, gap: 1.8 }) },

      { id: "recap", title: "Recap",
        text: "To recap: TTDs give travel times at expressway entrances, TIDs map incidents ahead, and TSDs on the divider show symbols. Lane 1 is the fast lane. Facility signs are black on white, tourist signs are brown, and long or heavy vehicles carry special markings.",
        visual: () => S.points("Remember", [
          { icon: "⏱️", t: "TTD colours: green, yellow, then red as delays grow" },
          { icon: "🗺️", t: "TID: red cross = incident, flashing red bar = closure" },
          { icon: "🔢", t: "Lane 1 = fast lane; shoulder not counted" },
          { icon: "🪧", t: "Facility: black on white. Tourist: white on brown" },
          { icon: "🚛", t: "Long vehicles: 3+ yellow per side, 1+ red at rear" }], { gap: 2.2 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "An EMAS board shows a lane reduction symbol for 'lane 1'. Which lane is that?",
        o: ["The leftmost lane", "The road shoulder", "The middle lane", "The fast lane, next to the centre divider"], a: 3,
        e: "Lanes are numbered upwards from the fast lane to the slow lane, ignoring the shoulder, so lane 1 is the fast lane.",
        ref: "BTT p.32" },
    ],

    cards: [
      { f: "What does EMAS stand for?", b: "Expressway Monitoring and Advisory System.", ref: "BTT p.29" },
      { f: "Where are Travel Time Displays (TTD)?", b: "At entrances leading to expressways. They estimate travel time to selected exits from where you join.", ref: "BTT p.29" },
      { f: "TTD travel time shown in red?", b: "More than 125% longer than the normal travel time.", ref: "BTT p.29" },
      { f: "On a TID, what does a flashing red bar mean?", b: "The road ahead is closed.", ref: "BTT p.30" },
      { f: "Where are Traffic Sign Displays (TSD)?", b: "Generally on the centre divider of expressways.", ref: "BTT p.31" },
      { f: "How are lanes numbered on EMAS boards?", b: "From the fast lane (lane 1) upwards to the slow lane. The shoulder isn't counted.", ref: "BTT p.32" },
      { f: S.cardSign(mustExit()), b: "Must exit: the expressway is closed ahead. Leave the expressway.", ref: "BTT p.32" },
      { f: S.cardSign(exitClosed()), b: "Exit closed ahead: use another exit.", ref: "BTT p.32" },
      { f: S.cardSign(recSpeed()), b: "EMAS recommended speed: drive at this speed.", ref: "BTT p.32" },
      { f: S.cardSign(turnsOnly()), b: "Right and left turns only (arterial road): through lanes closed ahead.", ref: "BTT p.33" },
      { f: "EMAS short form 'SH'?", b: "Shoulder.", ref: "BTT p.33" },
      { f: "Colours of a facility sign?", b: "Black letters on white with a black border.", ref: "BTT p.34" },
      { f: "Which vehicles count as long vehicles?", b: "Goods vehicles over 10 m, trailers over 5 m, mobile cranes over 10 m.", ref: "BTT p.34" },
    ],

    questions: [
      { q: "What do Travel Time Displays at expressway entrances show?",
        o: ["The speed limit of each lane", "Estimated travel times to selected exits from where you enter", "The time of the next ERP charge", "Distance to the nearest petrol station"], a: 1,
        e: "TTDs estimate how long it takes to reach selected expressway exits, counted from the point you join the expressway.", ref: "BTT p.29", see: "ttd" },
      { q: "A travel time on a TTD is shown in yellow. What does that tell you?",
        o: ["The journey is quicker than normal", "The exit is closed", "The time is 50% to 125% longer than normal", "The time is more than 125% longer than normal"], a: 2,
        e: "Green is up to 50% longer than normal, yellow is 50% to 125% longer, and red is more than 125% longer.", ref: "BTT p.29", see: "ttd-colours" },
      { q: "A TTD shows 'ACCIDENT on CTE (SLE)'. What does this mean?",
        o: ["There is an accident on the CTE in the direction of the SLE", "There is an accident on the SLE", "The CTE is closed between the SLE and the PIE", "Use the SLE instead of the CTE"], a: 0,
        e: "The road named first is where the accident is; the expressway in brackets is the direction of travel affected.", ref: "BTT p.29", see: "ttd-message" },
      { q: "On a Traffic Information Display, what does a flashing red bar indicate?",
        o: ["Heavy congestion", "A speed camera ahead", "An ambulance approaching", "A road closure ahead"], a: 3,
        e: "A red cross marks an incident's location, while a flashing red bar warns that the road ahead is closed.", ref: "BTT p.30", see: "tid-symbols" },
      { q: "Where are EMAS Traffic Sign Displays (TSD) usually found?",
        o: ["At the entrances to car parks", "On the centre divider of expressways", "Inside road tunnels only", "On overhead gantries at every exit"], a: 1,
        e: "TSDs are the smaller boards, generally on the centre divider, showing symbols for bad conditions or lane changes.", ref: "BTT p.31", see: "tsd" },
      { q: "On a three-lane expressway, which lane does EMAS call lane 3?",
        o: ["The fast lane on the right", "The road shoulder", "The slow lane on the left", "The middle lane"], a: 2,
        e: "Lanes count up from the fast lane, ignoring the shoulder. On three lanes, lane 1 is the fast lane and lane 3 is the leftmost, slow lane.", ref: "BTT p.32", see: "lane-numbers" },
      { q: "An EMAS board shows this symbol. What should you do?", img: mustExit(),
        o: ["Leave the expressway, as it is closed ahead", "Use another exit, as this one is closed", "Move to the shoulder and stop", "Keep going; it marks the next exit"], a: 0,
        e: "'Must Exit' means the expressway is closed ahead, so you must leave it. 'Exit Closed Ahead' is the one telling you to use a different exit.", ref: "BTT p.32", see: "exits" },
      { q: "An EMAS board shows a red triangle with an exclamation mark. What could it be warning about?",
        o: ["A police roadblock", "A road toll", "Debris or a spillage on the road", "A fuel station ahead"], a: 2,
        e: "The caution symbol covers conditions such as road sweeping, tree pruning, plant watering, spillage, debris or missing lane markings.", ref: "BTT p.32", see: "caution" },
      { q: "On an EMAS board, what does 'BEF' stand for?",
        o: ["Before", "Bend", "Bus exit", "Beware"], a: 0,
        e: "Common EMAS short forms are AFT (after), BEF (before), LN (lane), SH (shoulder) and VEH (vehicle).", ref: "BTT p.33", see: "acronyms" },
      { q: "Which sign colours lead you to a tourist attraction?",
        o: ["Black letters on white with a black border", "White letters on green with a white border", "Yellow letters on blue", "White multi-lingual text on brown with white borders and pictures"], a: 3,
        e: "Tourist signs are brown with white text in several languages, white borders, arrows and pictures. Black on white is for facility signs.", ref: "BTT p.34", see: "facility" },
      { q: "What reflective markings must a long vehicle display?",
        o: ["At least 1 yellow on each side and 3 red at the rear", "At least 3 yellow on each side and at least 1 red at the rear", "White markings at the front only", "Red markings on each side only"], a: 1,
        e: "Long vehicles need at least three yellow reflective markings on each side and at least one red one at the back.", ref: "BTT p.34", see: "long-vehicles" },
      { q: "A lorry has a 60 km/h speed limit plate and is on a road with a 70 km/h limit. What is its maximum speed?",
        o: ["70 km/h", "65 km/h", "60 km/h", "80 km/h"], a: 2,
        e: "Vehicles with a speed limit plate must keep to the lower of their own limit and the road's posted limit.", ref: "BTT p.34", see: "speed-plate" },
    ],
  });
})();
