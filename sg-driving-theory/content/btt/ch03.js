(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A, C = sign.C, esc = SGDT.esc;

  // ---------------- local glyph + sign helpers (original simple drawings) ----------------
  const ORANGE = "#f59e0b", DBLUE = "#1d4ed8";
  // One line of text; squeezed with textLength if it would be wider than o.max
  const T = (str, y, size, fill = "#fff", o = {}) => {
    const est = str.length * size * 0.58;
    const fit = o.max && est > o.max ? ` textLength="${o.max}" lengthAdjust="spacingAndGlyphs"` : "";
    return `<text x="${o.x || 0}" y="${y}" text-anchor="${o.anchor || "middle"}" font-size="${size}" font-weight="${o.w || 800}" fill="${fill}" stroke="none" font-family="Arial,Helvetica,sans-serif"${fit}>${esc(str)}</text>`;
  };
  // Several centred lines around o.y
  const stack = (arr, size, fill, o = {}) => {
    const lh = size * 1.18, y0 = (o.y || 0) - (arr.length - 1) * lh / 2 + size * 0.36;
    return arr.map((s, i) => T(s, (y0 + i * lh).toFixed(1), size, fill, { max: o.max, x: o.x, anchor: o.anchor })).join("");
  };
  const textSign = (w, h, bg, arr, size, fill = "#fff", border = "#fff") =>
    sign.panel(w, h, bg, stack(arr, size, fill, { max: w - 12 }), border);
  const at = (x, y, inner, s = 1) => `<g transform="translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ""}">${inner}</g>`;

  // Pictograms (drawn about 0,0)
  const bicycle = (col = "#111") => `<g fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="-15" cy="8" r="10"/><circle cx="15" cy="8" r="10"/>
      <path d="M-15 8 L-5 -8 H9 L15 8 M-5 -8 L1 8 L9 -8 M-8 -13 H-1 M9 -8 L7 -15 H13"/></g>`;
  const walker = (col = "#111") => `<g fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="1" cy="-24" r="5" fill="${col}" stroke="none"/>
      <path d="M0 -16 L-2 4 L-10 24 M-2 4 L7 24 M-1 -12 L-10 -1 M-1 -12 L8 -3"/></g>`;
  const rider = (col = "#111") => `${at(0, 10, bicycle(col))}<g fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round">
      <circle cx="-2" cy="-22" r="4.5" fill="${col}" stroke="none"/><path d="M-3 -16 L-6 -2 L2 6 M-4 -12 L8 -6"/></g>`;
  const busIcon = (col = "#fff", win = C.blue) => `<rect x="-28" y="-11" width="56" height="20" rx="3" fill="${col}"/>
      ${[-22, -12, -2, 8, 18].map(x => `<rect x="${x}" y="-7" width="7" height="7" fill="${win}"/>`).join("")}
      <circle cx="-16" cy="10" r="4" fill="${col}" stroke="${win}" stroke-width="1.5"/><circle cx="16" cy="10" r="4" fill="${col}" stroke="${win}" stroke-width="1.5"/>`;
  const expresswayGlyph = (col = "#fff", bg = C.blue) => `<path d="M-32 38 L-9 -14 H9 L32 38 Z" fill="${col}"/>
      <path d="M0 -10 V36" stroke="${bg}" stroke-width="3" stroke-dasharray="7 6"/>
      <rect x="-40" y="-30" width="80" height="9" fill="${col}"/><rect x="-36" y="-21" width="6" height="16" fill="${col}"/><rect x="30" y="-21" width="6" height="16" fill="${col}"/>`;
  const uTurnGlyph = (col = "#fff") => `<path d="M-16 34 V-6 A16 16 0 0 1 16 -6 V16" fill="none" stroke="${col}" stroke-width="11"/>
      <polygon points="1,14 31,14 16,36" fill="${col}"/>`;
  const smallArrow = (x, deg = 0, s = 0.32) => at(x, 0, sign.arrow(deg, { fill: "#fff", scale: s }));
  const smallBend = (x, dir, s = 0.42) => at(x, 4, sign.bendArrow(dir, { stroke: "#fff" }), s);

  // ---- regulatory ----
  const reduceSpeed = () => textSign(110, 78, C.red, ["REDUCE", "SPEED", "NOW"], 19);
  const speedCheck = () => textSign(116, 60, C.blue, ["Speed Check", "Area"], 18);
  const keepLeft = () => textSign(82, 104, C.blue, ["Keep Left", "Unless", "Overtaking"], 16);
  const cautionWorks = () => textSign(112, 82, ORANGE, ["CAUTION", "ROAD WORKS", "AHEAD", "60M"], 14, "#111", "#111");
  const singleLane = () => textSign(116, 66, ORANGE, ["SINGLE LANE", "TRAFFIC"], 16, "#111", "#111");
  const detourAhead = () => textSign(116, 66, C.yellow, ["DETOUR AHEAD", "50M"], 16, "#111", "#111");
  const detourArrow = () => sign.panel(116, 44, C.yellow, T("DETOUR", 6, 16, "#111", { x: -18 }) +
      `<path d="M18 -4 H38 V-12 L52 0 L38 12 V4 H18 Z" fill="#111"/>`, "#111");
  const oneWayTraffic = () => sign.panel(64, 104, C.blue, sign.arrow(0, { fill: "#fff", scale: 1.25 }));
  const oneWayStreet = () => sign.panel(108, 78, C.blue, at(0, -10, sign.arrow(-90, { fill: "#fff", scale: 0.9 })) + T("ONE WAY", 32, 16), "#fff");
  const sharpDeviation = () => sign.panel(116, 44, "#111", [-40, -16, 8, 32].map(x =>
      `<path d="M${x} -13 L${x + 12} 0 L${x} 13" fill="none" stroke="#fff" stroke-width="7"/>`).join(""), "#111");
  const barrier = () => {
    const cl = v => Math.max(-57, Math.min(57, v));
    const stripes = [0, 1, 2, 3, 4, 5].map(k => { const x = -66 + k * 24;
      return `<polygon points="${cl(x)},-19 ${cl(x + 12)},-19 ${cl(x + 32)},19 ${cl(x + 20)},19" fill="#111"/>`; }).join("");
    return sign.panel(116, 40, C.yellow, stripes, "#111");
  };
  const curveMarker = () => sign.panel(32, 44, C.yellow, `<polygon points="8,-15 -8,0 8,15 13,15 1,0 13,-15" fill="#111" transform="translate(-3 0)"/>`, "#111");
  const curveMarkers = () => [-38, 0, 38].map(x => at(x, 0, curveMarker())).join("");

  // ---- information ----
  const noThroughRight = () => sign.square(C.blue, `<rect x="-26" y="-36" width="13" height="72" fill="#fff"/>
      <rect x="-14" y="-7" width="32" height="13" fill="#fff"/><rect x="18" y="-15" width="11" height="29" fill="${C.red}"/>`);
  const noThroughAhead = () => sign.square(C.blue, `<rect x="-7" y="-14" width="14" height="52" fill="#fff"/>
      <rect x="-22" y="-27" width="44" height="12" fill="${C.red}"/>`);
  const busTerminus = () => sign.square(C.blue, at(0, -16, busIcon()) + T("BUS", 18, 16) + T("TERMINUS", 36, 15, "#fff", { max: 84 }));
  const busStop = () => `<ellipse rx="56" ry="34" fill="#fff" stroke="#111" stroke-width="4"/>${at(0, 0, busIcon("#111", "#fff"), 1.3)}`;
  const taxiStop = () => `<circle r="50" fill="${C.yellow}" stroke="#111" stroke-width="2"/>
      <rect x="-14" y="-38" width="28" height="9" rx="3" fill="#111"/>
      ${T("TAXI STOP", -8, 17, "#111", { max: 84 })}${T("Wait here", 14, 10, "#111", { w: 600 })}
      <rect x="-34" y="22" width="68" height="16" rx="3" fill="#fff" stroke="#111"/>${T("Passengers", 33, 9, "#111", { w: 600 })}`;
  const taxiStand = () => textSign(112, 72, C.blue, ["TAXI STAND", "FOR 6 TAXIS", "ONLY"], 15);
  const busLane = (full) => sign.panel(84, 106, C.blue, at(0, -38, busIcon(), 0.6) + T("Bus Lane", -12, 16, "#fff", { max: 72 }) +
      (full ? T("Mon - Sat", 10, 12) + T("7.30am - 11pm", 28, 11, "#fff", { max: 72 })
            : T("Mon - Fri", 6, 12) + T("7.30am - 9.30am", 22, 11, "#fff", { max: 72 }) + T("5.00pm - 8.00pm", 38, 11, "#fff", { max: 72 })));
  const redLightCam = () => textSign(86, 92, C.blue, ["Red", "Light", "Camera"], 21);
  const uTurn = () => sign.square(C.blue, uTurnGlyph());
  const uTurnWeight = () => at(0, -26, sign.panel(70, 58, C.blue, at(0, 0, uTurnGlyph(), 0.65))) +
      at(0, 30, sign.panel(70, 50, C.yellow, stack(["Vehicles Not", "Exceeding", "2500 kg Unladen", "Weight"], 9, "#111", { max: 60 }), "#111"));
  const threeTurning = () => sign.panel(110, 80, C.blue,
      [-33, -11, 11, 33].map(x => `<line x1="${x}" y1="-34" x2="${x}" y2="34" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 4"/>`).join("") +
      smallArrow(-44) + smallArrow(-22) + smallBend(-2, "right") + smallBend(20, "right") + smallBend(42, "right"));
  const fourWaiting = () => sign.panel(112, 80, C.blue, stack(["Four", "Waiting", "Lanes", "Ahead"], 13, "#fff", { x: -24 }) +
      [-24, -8, 8, 24].map(y => at(30, y, sign.arrow(55, { fill: "#fff", scale: 0.26 }))).join(""));
  const exclLeft = () => sign.panel(104, 92, C.blue, at(-22, 6, sign.bendArrow("left", { stroke: "#fff" }), 0.7) +
      at(24, 4, sign.arrow(0, { fill: "#fff", scale: 0.95 })) + at(14, 14, sign.bendArrow("left", { stroke: "#fff" }), 0.45));
  const giveWayBus = (bg = C.blue, triangle = false) => sign.panel(76, 112, bg,
      `<rect x="-30" y="-6" width="30" height="30" rx="4" fill="#fff"/><rect x="-26" y="-2" width="22" height="11" fill="${bg}"/>
       <circle cx="-23" cy="16" r="2.5" fill="${bg}"/><circle cx="-7" cy="16" r="2.5" fill="${bg}"/>
       <path d="M-15 -10 V-24 Q-15 -36 -2 -36 H8" fill="none" stroke="#fff" stroke-width="6"/><polygon points="6,-44 20,-36 6,-28" fill="#fff"/>
       <line x1="6" y1="-50" x2="6" y2="26" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/>
       ${at(20, 6, sign.arrow(0, { fill: "#fff", scale: 0.55 }))}
       ${triangle ? `<polygon points="12,-30 28,-30 20,-18" fill="none" stroke="#fff" stroke-width="2"/>` : ""}
       <rect x="-32" y="30" width="64" height="22" rx="2" fill="${bg}" stroke="#fff" stroke-width="2"/>
       ${T("Give Way to", 39, 9)}${T("Buses Exiting", 49, 9)}`);
  const startExpressway = () => sign.square(C.blue, expresswayGlyph());
  const endExpressway = () => sign.square(C.blue, expresswayGlyph() + `<line x1="38" y1="-38" x2="-38" y2="38" stroke="${C.red}" stroke-width="10"/>`);
  const rainShelter = () => sign.square(C.blue, `<path d="M-36 2 Q-36 -32 0 -32 Q36 -32 36 2 Q27 -5 18 2 Q9 -5 0 2 Q-9 -5 -18 2 Q-27 -5 -36 2 Z" fill="#fff"/>
      <path d="M0 0 V26 A6 6 0 0 1 -12 26" fill="none" stroke="#fff" stroke-width="5"/>
      <path d="M26 -44 Q31 -36 26 -34 Q21 -36 26 -44 Z" fill="#fff"/>`);
  const towAway = () => textSign(86, 92, C.blue, ["TOW", "AWAY", "ZONE"], 21);
  const whiteStick = () => sign.panel(64, 104, "#fff", `<path d="M10 42 V-22 A12 12 0 0 0 -14 -22 V-10" fill="none" stroke="#111" stroke-width="11" stroke-linecap="round"/>
      <path d="M10 42 V-22 A12 12 0 0 0 -14 -22 V-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, "#94a3b8");
  const endZone = (word1, word2, bg = C.blue) => textSign(88, 88, bg, ["End Of", word1, word2], 18);
  const signalsHours = () => textSign(114, 78, C.blue, ["Traffic Signals", "Not In Operation", "Mon - Sat", "7am - 9am"], 13);
  const wheelClamp = () => sign.panel(78, 108, C.blue, `<circle cy="-26" r="22" fill="#fff"/><circle cy="-26" r="12" fill="none" stroke="#111" stroke-width="4"/>
      <rect x="-5" y="-50" width="10" height="26" rx="2" fill="${C.blue}"/>` + stack(["Wheel", "Clamp", "Zone"], 15, "#fff", { y: 24 }));
  const speedStrips = () => at(0, -14, sign.panel(86, 76, C.blue, stack(["Speed", "Regulating", "Strips", "Ahead"], 12, "#fff", { y: -6, max: 74 }) +
      `<path d="M-26 30 H-16 V24 H-8 V30 H4 V24 H12 V30 H26" fill="none" stroke="#fff" stroke-width="2.5"/>`)) +
      at(0, 41, sign.panel(86, 28, C.red, T("SLOW", 8, 20)));
  const parkingCam = () => sign.panel(80, 104, C.blue, `<rect x="-22" y="-38" width="30" height="16" rx="3" fill="#fff"/><polygon points="8,-34 18,-40 18,-20 8,-26" fill="#fff"/>
      <rect x="-8" y="-22" width="4" height="12" fill="#fff"/>` + stack(["Parking", "Enforcement", "Camera"], 13, "#fff", { y: 18, max: 70 }));

  // ---- pedestrian crossing signs ----
  const overpass = () => sign.square(DBLUE, `<rect x="-38" y="-30" width="32" height="7" fill="#fff"/><rect x="-34" y="-23" width="5" height="18" fill="#fff"/><rect x="-15" y="-23" width="5" height="18" fill="#fff"/>
      ${at(20, -14, walker("#fff"), 0.9)}${T("Overpass", 20, 15)}<path d="M-28 34 H28" stroke="#fff" stroke-width="3"/><polygon points="-30,34 -20,28 -20,40" fill="#fff"/>`);
  const underpass = () => sign.square(DBLUE, `<rect x="-38" y="-38" width="30" height="30" rx="2" fill="none" stroke="#fff" stroke-width="5"/>
      ${at(20, -14, walker("#fff"), 0.9)}${T("Underpass", 20, 15, "#fff", { max: 84 })}<path d="M-28 34 H28" stroke="#fff" stroke-width="3"/><polygon points="-30,34 -20,28 -20,40" fill="#fff"/>`);
  const designatedCrossing = () => sign.square(C.blue, `<polygon points="0,-40 42,36 -42,36" fill="#fff"/>
      ${[-24, -12, 0, 12, 24].map(x => `<rect x="${x - 4}" y="22" width="7" height="10" fill="#111"/>`).join("")}${at(0, 0, walker(), 0.75)}`);
  const man = (col, walking) => walking ? walker(col) : `<g fill="${col}"><circle cy="-24" r="5"/><rect x="-7" y="-17" width="14" height="22" rx="3"/><rect x="-6" y="5" width="5" height="20"/><rect x="1" y="5" width="5" height="20"/></g>`;
  const pedSignal = (kind) => `<rect x="-30" y="-56" width="60" height="112" rx="10" fill="#1f2937" stroke="#0f172a" stroke-width="2"/>
      <circle cy="-27" r="22" fill="#111"/><circle cy="27" r="22" fill="#111"/>
      ${kind === "count" ? T("07", -19, 22, "#ef4444") : at(0, -26, man(kind === "red" ? "#ef4444" : "#3f3f46", false), 0.7)}
      ${at(0, 28, man(kind === "red" ? "#3f3f46" : "#a3e635", true), 0.7)}`;
  const crossProhib = (dir) => at(0, -12, sign.prohibitSlash(at(0, 2, walker(), 1.1)), 0.78) +
      `<rect x="-36" y="38" width="72" height="18" fill="${C.yellow}" stroke="#111"/>` +
      `<g fill="#111">${dir === "both" ? `<rect x="-22" y="45" width="44" height="4"/><polygon points="-28,47 -20,41 -20,53"/><polygon points="28,47 20,41 20,53"/>`
        : `<rect x="-24" y="45" width="40" height="4" transform="${dir === "left" ? "scale(-1 1)" : ""}"/><polygon points="${dir === "left" ? "-28,47 -18,41 -18,53" : "28,47 18,41 18,53"}"/>`}</g>`;

  // ---- tunnel signs ----
  const tunnelAhead = () => sign.warning(`<path d="M-22 30 V10 Q-22 -6 0 -6 Q22 -6 22 10 V30 H14 V12 Q14 2 0 2 Q-14 2 -14 12 V30 Z" stroke="none"/>
      <path d="M-6 30 L-3 14 M6 30 L3 14" stroke-width="2"/>`);
  const dangerousGoods = () => sign.prohibit(`<rect x="-24" y="2" width="44" height="18" rx="4" fill="#111"/><rect x="-14" y="-8" width="24" height="12" rx="3" fill="#111"/>
      <circle cx="-14" cy="22" r="5" fill="#111"/><circle cx="12" cy="22" r="5" fill="#111"/>
      <polygon points="10,-30 14,-20 24,-24 18,-14 28,-10 17,-7 20,2 11,-4 4,2 5,-8 -4,-12 6,-15 2,-25" fill="${C.red}"/>`);
  const lightsRadio = () => sign.panel(96, 92, C.blue, T("Turn on Lights", -24, 12, "#fff", { max: 84 }) + T("and FM Radio", -10, 12, "#fff", { max: 84 }) +
      `<rect x="-38" y="2" width="76" height="40" rx="4" fill="#fff"/><path d="M-30 32 H-4 V24 L-10 18 H-24 L-30 24 Z" fill="${C.blue}"/>
       <rect x="8" y="14" width="22" height="20" rx="3" fill="none" stroke="${C.blue}" stroke-width="2.5"/>
       <path d="M4 12 Q0 8 4 4 M0 14 Q-6 8 0 2" fill="none" stroke="${C.blue}" stroke-width="2"/>`);
  const laneSignal = (kind, anim) => `<rect x="-46" y="-46" width="92" height="92" rx="4" fill="#0b0b0b" stroke="#334155" stroke-width="2"/>` + (
    kind === "green" ? `<g${A(anim)}>${at(0, 2, sign.arrow(180, { fill: "#22c55e", scale: 1.1 }))}</g>`
    : `<g${A(anim)} stroke="${kind === "amber" ? "#f59e0b" : "#ef4444"}" stroke-width="10" stroke-linecap="round">
        <path d="M-28 -28 L28 28 M28 -28 L-28 28"/>
        ${kind === "amber" ? `<path d="M0 -40 V-34 M0 34 V40 M-40 0 H-34 M34 0 H40" stroke-width="4"/>` : ""}</g>`);

  // ---- pedal-cycle signs ----
  const noBikes = () => sign.prohibitSlash(at(0, 0, bicycle(), 1.1));
  const noPedCycles = () => sign.prohibitSlash(at(-14, -8, walker(), 0.7) + at(12, 14, bicycle(), 0.6));
  const noRiding = () => sign.prohibitSlash(at(0, 6, rider(), 1.05));
  const bikeCrossing = () => sign.square(DBLUE, `<polygon points="0,-40 42,36 -42,36" fill="#fff"/>${at(0, 16, bicycle(), 0.8)}`);
  const bikeStand = () => sign.panel(112, 70, C.blue, at(0, -2, bicycle("#fff"), 1.5));
  const noBikeParking = () => sign.panel(80, 106, C.blue, at(0, -22, bicycle("#fff"), 1.1) +
      `<line x1="-30" y1="-44" x2="30" y2="0" stroke="${C.red}" stroke-width="6"/><rect x="-34" y="12" width="68" height="34" fill="${C.blue}" stroke="#fff" stroke-width="2"/>` +
      T("No Parking", 26, 11) + T("Of Bicycle", 40, 11));
  const cyclistsAhead = () => at(0, -14, sign.panel(82, 78, C.yellow, at(0, -16, rider(), 0.8) + T("Cyclists", 18, 15, "#111") + T("AHEAD", 33, 14, "#111"), "#111")) +
      at(0, 41, sign.panel(82, 28, C.red, T("SLOW", 8, 20)));

  // ---- directional signs (green; borders and text colours carry meaning) ----
  const GREEN = "#15803d", EXBLUE = "#0284c7";
  const exBox = (x, y, label, w) => `<rect x="${x}" y="${y - 11}" width="${w}" height="20" rx="3" fill="${EXBLUE}" stroke="#fff" stroke-width="1.5"/>` +
      T(label, y + 4, 12, "#fff", { x: x + 4, anchor: "start", max: w - 8 });
  const dirAdvance = (border, lines) => sign.panel(116, 64, GREEN, at(-42, 0, sign.arrow(-45, { fill: border === C.yellow ? C.yellow : "#fff", scale: 0.42 })) + lines, border);
  const advLocal = () => dirAdvance("#fff", T("Bishan", -5, 14, "#fff", { x: -24, anchor: "start" }) + T("Toa Payoh", 15, 14, "#fff", { x: -24, anchor: "start" }));
  const confirmShape = (border, inner) => `<polygon points="-58,-30 38,-30 58,0 38,30 -58,30" fill="${GREEN}" stroke="${border}" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="-58,-30 38,-30 58,0 38,30 -58,30" fill="none" stroke="#0f172a" stroke-width="1" stroke-linejoin="round"/>${inner}`;
  const confLocal = () => confirmShape("#fff", T("Bedok", 0, 15, "#fff", { x: -8 }) + T("North", 17, 13, "#fff", { x: -8 }));
  const advOld = () => dirAdvance(C.yellow, T("PIE (Tuas)", -6, 13, C.yellow, { x: -26, anchor: "start" }) + T("Jurong", 15, 13, C.yellow, { x: -26, anchor: "start" }));
  const advNew = () => dirAdvance("#fff", exBox(-28, -8, "PIE (Tuas)", 76) + T("Jurong", 19, 13, "#fff", { x: -26, anchor: "start" }));
  const confNew = () => confirmShape("#fff", exBox(-44, 0, "P I E", 64));
  const intermediate = () => sign.panel(112, 70, GREEN, exBox(-30, -18, "AYE", 40) + at(-38, 10, sign.arrow(-45, { fill: "#fff", scale: 0.42 })) +
      T("Exit 12", 16, 14, "#fff", { x: -18, anchor: "start" }) + `<rect x="18" y="20" width="32" height="12" rx="2" fill="none" stroke="#fff" stroke-width="1.5"/>` + T("300m", 30, 9, "#fff", { x: 34 }));
  const gantry = () => sign.panel(116, 54, GREEN, `<line x1="-6" y1="-27" x2="-6" y2="10" stroke="#fff" stroke-width="1.5"/>` +
      T("Bishan", -4, 12, "#fff", { x: -32 }) + exBox(-1, -12, "CTE", 30) + T("City", 8, 12, "#fff", { x: 26 }) +
      [-40, -20, 12, 40].map(x => `<polygon points="${x - 5},14 ${x + 5},14 ${x},22" fill="#fff"/>`).join(""));
  const extraInfo = () => `<rect x="-56" y="-46" width="112" height="92" rx="5" fill="#fff" stroke="#111" stroke-width="3"/>` +
      T("SIMS AVE", -30, 15, "#111") + `<rect x="-50" y="-18" width="100" height="58" fill="${GREEN}"/>` +
      exBox(-44, -2, "PIE (Changi)", 70) + at(36, -2, sign.arrow(90, { fill: "#fff", scale: 0.3 })) + T("Geylang", 26, 13, "#fff", { x: -44, anchor: "start" });

  // ---- small road drawings used in split scenes ----
  const curveScene = () => `<path d="M60 380 L60 230 Q60 90 200 90 L340 90" fill="none" stroke="#475569" stroke-width="80"/>
      <path d="M60 380 L60 230 Q60 90 200 90 L340 90" fill="none" stroke="#f8fafc" stroke-width="2" stroke-dasharray="14 12"/>
      ${[[130, 26, -20], [80, 60, -45], [26, 120, -70], [0, 190, -90]].map(([x, y, r], i) =>
        `<g transform="translate(${x + 18} ${y + 14}) rotate(${r + 90}) scale(0.55)"${A(`pop@${(0.6 + i * 0.4).toFixed(1)}+0.4`)}>${curveMarker()}</g>`).join("")}
      ${S.route("cv", "M40 380 L40 230 Q40 70 200 70 L360 70")}${S.mover("cv", S.car("#2563eb", { brake: true }), "move@2+7")}`;

  const busLaneScene = () => `<rect x="40" y="0" width="100" height="360" fill="#475569"/><rect x="180" y="0" width="100" height="360" fill="#475569"/>
      <rect x="40" y="0" width="38" height="360" fill="#7f1d1d" opacity=".35"/><rect x="180" y="0" width="38" height="360" fill="#7f1d1d" opacity=".35"/>
      <line x1="80" y1="0" x2="80" y2="360" stroke="#facc15" stroke-width="5"/>
      <line x1="220" y1="0" x2="220" y2="360" stroke="#facc15" stroke-width="5"/><line x1="226" y1="0" x2="226" y2="360" stroke="#dc2626" stroke-width="5"/>
      ${S.at(58, 120, S.bus(), "pop@1+0.5", -90)}${S.at(198, 220, S.bus(), "pop@2+0.5", -90)}
      ${S.label(90, 340, "Yellow line", { size: 14, a: "fade@3+0.5" })}${S.label(230, 340, "Yellow + red", { size: 14, a: "fade@4.5+0.5" })}
      ${S.label(90, 24, "Normal hours", { size: 13, a: "fade@3.5+0.5" })}${S.label(230, 24, "Full day", { size: 13, a: "fade@5+0.5" })}`;

  const busBoxScene = () => `<rect x="110" y="0" width="140" height="360" fill="#475569"/><rect x="66" y="150" width="44" height="110" fill="#64748b"/>
      <line x1="180" y1="0" x2="180" y2="360" stroke="#f8fafc" stroke-width="2" stroke-dasharray="14 12"/>
      <rect x="114" y="90" width="62" height="120" fill="none" stroke="#facc15" stroke-width="4"/>
      <path d="M114 90 L176 210 M176 90 L114 210" stroke="#facc15" stroke-width="2"/>
      <line x1="114" y1="226" x2="176" y2="226" stroke="#f8fafc" stroke-width="4" stroke-dasharray="8 6"/>
      <polygon points="130,286 160,286 145,312" fill="none" stroke="#f8fafc" stroke-width="3"/>
      ${S.label(270, 150, "Box", { size: 13 })}${S.label(270, 226, "Give-way line", { size: 12 })}${S.label(270, 300, "Triangle", { size: 12 })}
      ${S.route("bb", "M88 230 C88 170 145 170 145 110 L145 -60")}${S.mover("bb", S.bus(), "move@4+4")}
      ${S.route("bc1", "M145 400 L145 248")}${S.mover("bc1", S.car("#e11d48", { brake: true }), "move@0.5+3 show@0+8.5")}
      ${S.route("bc2", "M145 248 L145 -40")}${S.mover("bc2", S.car("#e11d48"), "show@8.5+99 move@8.5+3")}`;

  SGDT.addChapter("btt", {
    n: 3,
    title: "Regulatory, information, crossing, tunnel, cycle & directional signs",
    pages: "19–28",
    summary: "Rectangular signs that control traffic or give information, pedestrian and tunnel signals, cycle signs, and how green directional signs are colour coded.",
    targetMin: 8,
    scenes: [
      { id: "intro", title: "More signs to know",
        text: "This lesson covers the rectangular signs you'll meet every day: signs that regulate traffic, signs that inform you, plus pedestrian, tunnel, cycling and directional signs.",
        visual: () => S.title("Chapter 3", "Regulatory, information & directional signs", "Text panels, crossings, tunnels, cycle signs and the green signs that guide you to your destination.") },

      { id: "reg-speed", title: "Slow down and speed checks",
        text: "Regulatory signs control how traffic moves. A red 'Reduce Speed Now' sign means slow down. A blue 'Speed Check Area' sign means speeds are being checked here, so stay within the limit.",
        visual: () => S.signGrid("Regulatory signs", [
          { svg: reduceSpeed(), label: "Reduce Speed Now", sub: "Slow down" },
          { svg: speedCheck(), label: "Speed Check Area", sub: "Keep within the speed limit" }], { cols: 2, gap: 2 }) },

      { id: "keep-left", title: "Keep Left Unless Overtaking",
        text: "'Keep Left Unless Overtaking' tells you to drive in the left part of the road. The far right lane is reserved for vehicles that are overtaking, so don't cruise in it.",
        visual: () => S.signCard(keepLeft(), "Keep Left Unless Overtaking", "Stay to the left. Leave the outermost right lane free for vehicles overtaking.", "Move right only to pass, then move back left.", { kicker: "Regulatory sign" }) },

      { id: "roadworks-detour", title: "Roadworks, single lane and detours",
        text: "Orange and yellow panels warn of changes ahead. 'Road Works Ahead' means slow down for obstructions. 'Single Lane Traffic' means give way as lanes merge into one. 'Detour' signs tell you to get ready to divert, and which way.",
        visual: () => S.signGrid("Works and detours", [
          { svg: cautionWorks(), label: "Road works ahead", sub: "Slow down, obstruction" },
          { svg: singleLane(), label: "Single lane traffic", sub: "Give way as lanes merge" },
          { svg: detourAhead(), label: "Detour ahead", sub: "Get ready to divert" },
          { svg: detourArrow(), label: "Detour", sub: "Go the way shown" }], { cols: 4, gap: 1.8 }) },

      { id: "one-way", title: "One-way traffic vs one-way street",
        text: "These two look alike. A tall sign with an upward arrow means one-way traffic, and you may still turn left or right. A sideways arrow with 'One Way' marks the start of a one-way street.",
        visual: () => S.signGrid("Don't mix these up", [
          { svg: oneWayTraffic(), label: "One-way traffic", sub: "Traffic flows one way; turning left or right is allowed" },
          { svg: oneWayStreet(), label: "One-way street", sub: "The one-way street begins at this sign" }], { cols: 2, gap: 2.5 }) },

      { id: "deviation-barrier", title: "Sharp deviation and barrier",
        text: "White chevrons on black warn of a sharp deviation: slow down and steer the way the chevrons point. Black and yellow diagonal stripes mark a barrier, so slow down and drive carefully past it.",
        visual: () => S.signGrid("Hazard boards", [
          { svg: sharpDeviation(), label: "Sharp deviation", sub: "Slow down, follow the chevrons" },
          { svg: barrier(), label: "Barrier", sub: "Slow down, drive carefully" }], { cols: 2, gap: 2 }) },

      { id: "curve-markers", title: "Curve alignment markers",
        text: "Curve alignment markers are yellow boards with a black chevron placed around a bend. They show you the shape of the curve. Slow down and drive carefully through the bend.",
        visual: () => S.split(curveScene(), "Curve alignment markers", ["Yellow boards with black chevrons", "Placed along the outside of a bend", "Slow down before the curve"], { bg: "#bbf7d0" }) },

      { id: "no-through", title: "No through road",
        text: "Information signs give useful facts. A white road with a red bar means no through road. A bar on a side road means that road leads nowhere; a bar at the top means the road ends shortly.",
        visual: () => S.signGrid("No through road", [
          { svg: noThroughRight(), label: "Side road is a dead end", sub: "The road on the right doesn't connect" },
          { svg: noThroughAhead(), label: "Road ends ahead", sub: "Dead end a short distance on" }], { cols: 2, gap: 2.5 }) },

      { id: "bus-taxi", title: "Bus and taxi signs",
        text: "A bus terminus sign marks a terminal for buses only. The oval bus stop sign marks a bus stop. Taxi stop and taxi stand signs are for taxis only, so other vehicles shouldn't use them.",
        visual: () => S.signGrid("Buses and taxis", [
          { svg: busTerminus(), label: "Bus terminus", sub: "For buses only" },
          { svg: busStop(), label: "Bus stop" },
          { svg: taxiStop(), label: "Taxi stop", sub: "Taxis only" },
          { svg: taxiStand(), label: "Taxi stand", sub: "Taxis only" }], { cols: 4, gap: 1.5 }) },

      { id: "bus-stop-9m", title: "Keep clear of bus stops",
        text: "Near a bus stop, only buses may stop. You must not park or stop within 9 metres of a bus stop, or anywhere inside a bus bay.",
        say: "You must not park or stop within nine metres of a bus stop, or anywhere inside a bus bay. Only buses may stop there.",
        visual: () => S.fact("9 m", "No parking or stopping near a bus stop", "Applies within 9 metres of the stop and inside the bus bay. Only buses may stop there.") },

      { id: "bus-lanes", title: "Bus lanes",
        text: "During the hours shown on its blue sign, only buses may use a bus lane. A continuous yellow line marks normal bus lane hours. A continuous yellow and red line marks a full-day bus lane.",
        visual: () => S.split(busLaneScene(), "Bus lane hours", ["Only buses may use it during the hours shown", "Yellow line: normal bus lane hours", "Yellow and red line: full-day bus lane"], { bg: "#bbf7d0", start: 1.5, gap: 2 }) },

      { id: "red-light-camera", title: "Red light camera",
        text: "A 'Red Light Camera' sign warns that a camera watches the junction ahead. Be ready to stop as soon as the lights change to amber.",
        visual: () => S.signCard(redLightCam(), "Red light camera ahead", "A camera is monitoring the traffic lights ahead. Get ready to stop when the lights turn amber.", "Don't speed up to beat the amber light.", { kicker: "Information sign" }) },

      { id: "u-turn", title: "U-turn signs",
        text: "A blue sign with a U-shaped arrow means a U-turn facility is ahead; make your U-turn after the sign. If a weight plate is attached, only vehicles not heavier than the stated weight may U-turn there.",
        visual: () => S.signGrid("U-turn signs", [
          { svg: uTurn(), label: "U-turn facility ahead", sub: "U-turn after the sign" },
          { svg: uTurnWeight(), label: "U-turn with weight limit", sub: "Only vehicles within the stated weight" }], { cols: 2, gap: 2 }) },

      { id: "lane-guides", title: "Turning and waiting lanes ahead",
        text: "Some signs show the lane layout ahead, so signal early and filter into the right lane. 'Four Waiting Lanes Ahead' means turning traffic may wait in any of the four lanes, but stop for pedestrians crossing.",
        visual: () => S.signGrid("Lane layout signs", [
          { svg: threeTurning(), label: "Three turning lanes ahead", sub: "Signal and filter early" },
          { svg: fourWaiting(), label: "Four waiting lanes ahead", sub: "Any of the four; stop for pedestrians" },
          { svg: exclLeft(), label: "Exclusive & shared left-turn lanes", sub: "Usually on expressways" }], { cols: 3, gap: 1.8 }) },

      { id: "give-way-buses", title: "Give way to buses exiting",
        text: "This sign is placed near a bus bay. Slow down and give way to buses pulling out of the bay back into traffic.",
        visual: () => S.signCard(giveWayBus(), "Give way to buses exiting", "Slow down and let buses leaving the bus bay move out ahead of you.", "Watch for a bus's indicator as you pass a bus bay.", { kicker: "Information sign" }) },

      { id: "bus-priority-box", title: "Bus priority box",
        text: "A bus priority box makes giving way to buses compulsory. Slow down at the first give-way triangle and look for buses leaving the stop. Stop before the give-way lines so a waiting bus can pull out, and never wait inside the yellow box.",
        dur: 16,
        visual: () => S.split(busBoxScene(), "Bus priority box", ["Slow down at the give-way triangle", "Stop before the give-way lines", "Let the waiting bus leave first", "Never stop in the yellow box"], { bg: "#bbf7d0", start: 1, gap: 2.4 }) },

      { id: "expressway-start-end", title: "Start and end of expressway",
        text: "A road under a bridge marks the start of an expressway, where expressway rules apply. Crossed with a red line, it marks the end: slow down to the speed limit of the road ahead.",
        visual: () => S.signGrid("Expressway signs", [
          { svg: startExpressway(), label: "Start of expressway", sub: "Expressway rules apply from here" },
          { svg: endExpressway(), label: "End of expressway", sub: "Slow down to the road's limit" }], { cols: 2, gap: 2 }) },

      { id: "parking-misc", title: "Shelters, towing, clamping and cameras",
        text: "An umbrella sign marks a rain shelter for motorcyclists. 'Tow Away Zone' means parked vehicles may be towed away. A wheel clamp sign means parked vehicles may be clamped. A camera sign means parking is enforced by camera.",
        visual: () => S.signGrid("More information signs", [
          { svg: rainShelter(), label: "Rain shelter", sub: "For motorcyclists" },
          { svg: towAway(), label: "Tow away zone", sub: "Parked vehicles may be towed" },
          { svg: wheelClamp(), label: "Wheel clamp zone", sub: "Parked vehicles may be clamped" },
          { svg: parkingCam(), label: "Parking enforcement camera" }], { cols: 4, gap: 1.6 }) },

      { id: "white-stick", title: "White walking stick",
        text: "A sign showing a white walking stick means blind people may be crossing nearby. Slow down, and stop if needed to let them cross safely.",
        visual: () => S.signCard(whiteStick(), "White walking stick", "Blind pedestrians may be crossing here. Slow down and stop if necessary to give way to them.", "Be patient; they may take longer to cross.", { kicker: "Information sign" }) },

      { id: "zone-ends", title: "End of special zones",
        text: "Blue text signs tell you when a special zone ends: the end of a School Zone, the end of a Silver Zone for elderly pedestrians, and the end of a Friendly Street.",
        visual: () => S.signGrid("Zone end signs", [
          { svg: endZone("School", "Zone"), label: "End of School Zone" },
          { svg: endZone("Silver", "Zone", DBLUE), label: "End of Silver Zone" },
          { svg: endZone("Friendly", "Street", DBLUE), label: "End of Friendly Street" }], { cols: 3, gap: 1.6 }) },

      { id: "signals-strips", title: "Signal hours and speed strips",
        text: "A traffic signals operating hours sign tells you the lights are switched off during the hours stated. A 'Speed Regulating Strips Ahead' sign, often with a red 'Slow' plate, means there are humps ahead: slow down.",
        visual: () => S.signGrid("Timing and speed strips", [
          { svg: signalsHours(), label: "Signal operating hours", sub: "Lights not working in the stated hours" },
          { svg: speedStrips(), label: "Speed regulating strips ahead", sub: "Slow down" }], { cols: 2, gap: 2.5 }) },

      { id: "ped-routes", title: "Pedestrian crossing signs",
        text: "Pedestrians must obey crossing signs too. Blue signs point the way to a pedestrian overpass or underpass. A blue square with a person on a zebra marks a designated pedestrian crossing. Expect people crossing there.",
        visual: () => S.signGrid("Crossing places", [
          { svg: overpass(), label: "Pedestrian overpass" },
          { svg: underpass(), label: "Pedestrian underpass" },
          { svg: designatedCrossing(), label: "Designated crossing" }], { cols: 3, gap: 1.8 }) },

      { id: "ped-signals", title: "Red man, green man and countdown",
        text: "A red man means don't cross. A green man means pedestrians may cross, but shouldn't start once it flickers. A countdown timer shows the seconds left to cross.",
        visual: () => S.signGrid("Pedestrian signals", [
          { svg: pedSignal("red"), label: "Red man", sub: "Do not cross" },
          { svg: pedSignal("green"), label: "Green man", sub: "May cross; don't start when it flashes" },
          { svg: pedSignal("count"), label: "Countdown timer", sub: "Seconds left to cross" }], { cols: 3, gap: 2 }) },

      { id: "ped-prohibition", title: "Pedestrian crossing prohibition",
        text: "A red ring with a slash through a crossing pedestrian marks a stretch where crossing is banned. Within the area these signs cover, pedestrians must use the designated crossing.",
        visual: () => S.signGrid("No crossing here", [
          { svg: crossProhib("right"), label: "Start of the stretch" },
          { svg: crossProhib("both"), label: "Within the stretch" },
          { svg: crossProhib("left"), label: "End of the stretch" }], { cols: 3, gap: 1.5 }) },

      { id: "tunnel-signs", title: "Tunnel signs",
        text: "A triangle with a tunnel mouth means a tunnel is ahead. Vehicles carrying dangerous goods are banned from tunnels. A blue sign reminds you to switch on headlights and the radio.",
        visual: () => S.signGrid("Before the tunnel", [
          { svg: tunnelAhead(), label: "Tunnel ahead" },
          { svg: dangerousGoods(), label: "No dangerous goods vehicles", sub: "Not allowed in tunnels" },
          { svg: lightsRadio(), label: "Headlights on, radio on" }], { cols: 3, gap: 1.8 }) },

      { id: "tunnel-lanes", title: "Tunnel lane signals",
        text: "Inside tunnels, lights above each lane tell you its status. A green arrow means the lane is open. A red cross means the lane is closed to traffic.",
        visual: () => S.signGrid("Lane signals", [
          { svg: laneSignal("green"), label: "Green arrow", sub: "Lane open" },
          { svg: laneSignal("amber", "blink@2.5+20"), label: "Flashing amber cross", sub: "Caution" },
          { svg: laneSignal("red"), label: "Red cross", sub: "Lane closed" }], { cols: 3, gap: 1.6 }) },

      { id: "amber-cross", title: "Flashing amber cross",
        text: "A flashing amber cross is a caution signal. The lane is still open, but there may be an obstruction ahead. Slow down and be ready to change lanes.",
        visual: () => S.signCard(laneSignal("amber", "blink@0.8+30"), "Flashing amber cross", "The lane is open but something may be blocking it ahead. Slow down and be prepared to change lane.", "Green = open. Amber cross = caution. Red cross = closed.", { kicker: "Tunnel lane signal", bg: "#1e293b" }) },

      { id: "cycle-no-entry", title: "Cycle prohibition signs",
        text: "A slashed red ring over a bicycle means no entry for bicycles. With a pedestrian and a cycle, it bans both. With a rider, it bans riding any pedal-cycle, trishaws and tricycles included, beyond the sign.",
        visual: () => S.signGrid("No cycling here", [
          { svg: noBikes(), label: "No entry for bicycles" },
          { svg: noPedCycles(), label: "No pedestrians or pedal-cycles" },
          { svg: noRiding(), label: "No riding pedal-cycles beyond" }], { cols: 3, gap: 2 }) },

      { id: "cycle-info", title: "Cycle information signs",
        text: "A blue bicycle sign marks a bicycle stand; struck through, it means no bicycle parking. A bicycle in a white triangle marks a bicycle crossing. 'Cyclists Ahead' means slow down and watch for riders.",
        visual: () => S.signGrid("For and about cyclists", [
          { svg: bikeStand(), label: "Bicycle stand" },
          { svg: noBikeParking(), label: "No parking of bicycles" },
          { svg: bikeCrossing(), label: "Bicycle crossing" },
          { svg: cyclistsAhead(), label: "Cyclists ahead", sub: "Slow down" }], { cols: 4, gap: 1.6 }) },

      { id: "cycle-rules", title: "Rules for cyclists",
        text: "A cycling group can be at most five bicycles long: five in single file, or ten two abreast where allowed. At night cyclists need a white front light and a red rear light or reflector. Helmets are a must, and expressways and tunnels are off limits.",
        visual: () => S.points("Cyclists on the road", [
          { icon: "🚲", t: "Group length: max 5 bicycles (5 in single file, or 10 two abreast where allowed)" },
          { icon: "💡", t: "In the dark: white light in front, red light or reflector behind" },
          { icon: "⛑️", t: "Helmets on roads; at least one working hand brake" },
          { icon: "🚫", t: "No cycling on expressways, road tunnels or banned viaducts" },
          { icon: "➡️", t: "Ride with the traffic flow; single file on single-lane roads and during bus lane hours" }], { gap: 2.6 }) },

      { id: "pab-rules", title: "Power-assisted bicycles",
        text: "Power-assisted bicycles must be LTA-approved, registered and carry a rear number plate. Riders and pillion passengers must be at least 16, wear helmets, and never use a mobile phone while riding.",
        visual: () => S.points("Power-assisted bicycles", [
          { icon: "✅", t: "Only LTA-approved models" },
          { icon: "🔢", t: "Registered, with a rear number plate" },
          { icon: "🎂", t: "Minimum age 16, pillion riders included" },
          { icon: "📵", t: "Helmet on; no mobile phone while riding" }], { gap: 2.2 }) },

      { id: "dir-types", title: "Advance and confirmation signs",
        text: "Directional signs are usually green rectangles, in two kinds. Advance signs come before a junction and show where each route leads. Confirmation signs have a chevron-shaped end pointing the way.",
        visual: () => S.signGrid("Two kinds of directional sign", [
          { svg: advLocal(), label: "Advance directional sign", sub: "Before the junction" },
          { svg: confLocal(), label: "Confirmation directional sign", sub: "Chevron end points the way" }], { cols: 2, gap: 2.5 }) },

      { id: "dir-expressway", title: "Signs for expressway destinations",
        text: "On roads leading to expressways, older signs use yellow letters on green with a yellow border, and these are being phased out. Newer signs use white letters on green, with the expressway name in white on a blue box.",
        visual: () => S.signGrid("Heading for an expressway", [
          { svg: advOld(), label: "Older style", sub: "Yellow text and border (being phased out)" },
          { svg: advNew(), label: "Newer style", sub: "Expressway name on blue" },
          { svg: confNew(), label: "Newer confirmation sign" }], { cols: 3, gap: 2 }) },

      { id: "dir-gantry", title: "Intermediate and gantry signs",
        text: "You'll also see intermediate signs, which repeat the exit details as you approach, and gantry signs mounted over the road with an arrow pointing down to each lane.",
        visual: () => S.signGrid("More expressway direction signs", [
          { svg: intermediate(), label: "Intermediate sign" },
          { svg: gantry(), label: "Gantry sign", sub: "Arrows point to the lanes" }], { cols: 2, gap: 2 }) },

      { id: "dir-extra", title: "Black-on-white extra information",
        text: "Some directional signs carry an extra panel with black letters on a white background and a black border. It names the road you are approaching.",
        visual: () => S.signCard(extraInfo(), "Extra information panel", "Black letters on white with a black border tell you the name of the road you're coming up to.", "Use it to check you're at the right junction.", { kicker: "Directional sign" }) },

      { id: "dir-local", title: "Signs for other roads",
        text: "For destinations along ordinary roads, not expressways, directional signs have white letters on a green background with a white border.",
        visual: () => S.compare("Directional sign colour code", [
          { h: "Expressway destinations", tone: "info", items: ["Newer: white text, expressway name on blue", "Older: yellow text, yellow border (being phased out)"] },
          { h: "Other roads", tone: "good", items: ["White text on green", "White border"] },
          { h: "Road you're approaching", tone: "info", items: ["Black text on white", "Black border"] }]) },

      { id: "recap", title: "Recap",
        text: "To recap: red, blue, orange and yellow text panels control speed, lanes and detours. Blue information signs cover buses, U-turns, expressways and parking. Know your crossing and tunnel signals, the cycle signs, and the green directional sign colours.",
        visual: () => S.points("Remember", [
          { icon: "🛑", t: "Keep left unless overtaking; one-way traffic still allows turns" },
          { icon: "🚌", t: "No stopping within 9 m of a bus stop; give way at bus priority boxes" },
          { icon: "🚇", t: "Tunnel lanes: green open, flashing amber caution, red closed" },
          { icon: "🚲", t: "Cycle groups max 5 long; power-assisted bicycle riders 16+" },
          { icon: "🟩", t: "Blue box = expressway destination; white border = other roads" }], { gap: 2.4 }) },
    ],

    checkpoints: [
      { after: "parking-misc",
        q: "You are driving in a lane next to a bus priority box. A bus is waiting to leave the bus stop. What should you do?",
        o: ["Speed up and pass before the bus moves", "Stop inside the yellow box until the bus leaves", "Stop before the give-way lines and let the bus leave", "Sound your horn and continue"], a: 2,
        e: "Giving way at a bus priority box is mandatory. Stop before the give-way lines so the bus can move out, and never wait in the yellow box.",
        ref: "BTT p.22" },
      { after: "recap",
        q: "Which directional sign tells you the destination is reached by an expressway?",
        o: ["White text on green, with the destination name in a blue box", "White text on green with a white border only", "Black text on white with a black border", "White text on brown with pictures"], a: 0,
        e: "On the newer signs, an expressway destination is written in white on a blue background. Plain white-on-green with a white border is for other roads.",
        ref: "BTT p.27" },
    ],

    cards: [
      { f: S.cardSign(keepLeft()), b: "Keep Left Unless Overtaking: stay left, leave the outermost right lane for overtaking.", ref: "BTT p.19" },
      { f: S.cardSign(oneWayTraffic()), b: "One-way traffic. You may still turn left or right.", ref: "BTT p.20" },
      { f: S.cardSign(oneWayStreet()), b: "One-way street: it begins at this sign.", ref: "BTT p.20" },
      { f: S.cardSign(sharpDeviation()), b: "Sharp deviation: slow down and go the way the chevrons point.", ref: "BTT p.20" },
      { f: "How close to a bus stop may you park or stop?", b: "Not within 9 m of it, and not inside the bus bay (buses excepted).", ref: "BTT p.21" },
      { f: "Bus lane marked with a continuous yellow-and-red line?", b: "A full-day bus lane.", ref: "BTT p.21" },
      { f: S.cardSign(redLightCam()), b: "Red light camera ahead: be ready to stop when the lights turn amber.", ref: "BTT p.21" },
      { f: S.cardSign(endExpressway()), b: "End of expressway: slow down to the speed limit of the road.", ref: "BTT p.23" },
      { f: S.cardSign(whiteStick()), b: "Blind pedestrians may cross: slow down, stop if needed to give way.", ref: "BTT p.23" },
      { f: S.cardSign(laneSignal("amber")), b: "Tunnel lane: flashing amber cross = lane open but possible obstruction. Slow down, be ready to change lane.", ref: "BTT p.25" },
      { f: S.cardSign(dangerousGoods()), b: "Vehicles carrying dangerous goods are not allowed in the tunnel.", ref: "BTT p.25" },
      { f: S.cardSign(noRiding()), b: "No riding of pedal-cycles (bicycles, tricycles, trishaws) beyond this sign.", ref: "BTT p.26" },
      { f: "Maximum length of a cycling group on the road?", b: "5 bicycles: 5 in single file, or 10 riding two abreast where permitted.", ref: "BTT p.26" },
      { f: "Directional sign with a chevron-shaped end?", b: "A confirmation directional sign.", ref: "BTT p.27" },
    ],

    questions: [
      { q: "What does this sign mean?", img: oneWayTraffic(),
        o: ["No turning left or right", "One-way traffic; you may still turn left or right", "Straight ahead only for buses", "Start of a one-way street"], a: 1,
        e: "The tall blue sign with an upward arrow shows one-way traffic. Turns to the left or right are still permitted.", ref: "BTT p.20", see: "one-way" },
      { q: "You see this sign at the start of a road. What does it tell you?", img: oneWayStreet(),
        o: ["Turn left only", "Detour to the left", "A one-way street begins here", "Keep left of the divider"], a: 2,
        e: "The blue sign with a sideways arrow and the words 'One Way' marks where a one-way street starts.", ref: "BTT p.20", see: "one-way" },
      { q: "On a road with a 'Keep Left Unless Overtaking' sign, how should you use the outermost right lane?",
        o: ["Only for overtaking other vehicles", "For cruising at the speed limit", "Only for heavy vehicles", "For stopping in an emergency"], a: 0,
        e: "Keep to the left. The outermost right lane is left free for vehicles that are overtaking.", ref: "BTT p.19", see: "keep-left" },
      { q: "What should you do when you see this black-and-white board?", img: sharpDeviation(),
        o: ["Barrier ahead; stop", "Overtaking lane begins", "Expressway exit ahead", "Sharp deviation; slow down and follow the direction shown"], a: 3,
        e: "White chevrons on black warn of a sharp deviation. Slow down and steer in the direction they point.", ref: "BTT p.20", see: "deviation-barrier" },
      { q: "You see an orange 'Single Lane Traffic' sign. What should you do?",
        o: ["Use the right lane to overtake queuing traffic", "Slow down and give way as traffic merges into one lane", "Stop and wait for a flagman", "Turn on your hazard lights and continue"], a: 1,
        e: "Lanes are narrowing into one. Slow down and give way as the traffic converges.", ref: "BTT p.19", see: "roadworks-detour" },
      { q: "Apart from buses, where must you not park or stop near a bus stop?",
        o: ["Within 3 m of it", "Within 5 m of it", "Within 9 m of it or inside the bus bay", "Only directly beside the shelter"], a: 2,
        e: "No vehicle other than a bus may park or stop within 9 metres of a bus stop or inside the bus bay.", ref: "BTT p.21", see: "bus-stop-9m" },
      { q: "A bus lane is marked with a continuous yellow line. What does that tell you?",
        o: ["It is a bus lane with normal bus lane hours", "It is a full-day bus lane", "Buses may not use it", "Parking is allowed after 7 pm"], a: 0,
        e: "A continuous yellow line marks normal bus lane hours. A yellow-and-red line marks a full-day bus lane.", ref: "BTT p.21", see: "bus-lanes" },
      { q: "What does a 'Red Light Camera' sign ask you to do?",
        o: ["Speed up when the lights turn amber", "Flash your headlights at the camera", "Stop at every junction even on green", "Get ready to stop when the signals change to amber"], a: 3,
        e: "A camera records drivers who run red lights. Be ready to stop as soon as the lights turn amber.", ref: "BTT p.21", see: "red-light-camera" },
      { q: "A U-turn sign has a plate saying 'Vehicles Not Exceeding 2500 kg Unladen Weight'. Who may U-turn there?",
        o: ["Any vehicle, at any time", "Only vehicles whose weight is within the stated limit", "Only vehicles heavier than 2500 kg", "Only buses and taxis"], a: 1,
        e: "The plate limits the U-turn to vehicles that do not exceed the stated weight.", ref: "BTT p.22", see: "u-turn" },
      { q: "When passing a bus priority box, which of these is NOT allowed?",
        o: ["Slowing down at the give-way triangle", "Stopping before the give-way lines", "Letting a waiting bus pull out first", "Stopping inside the yellow box"], a: 3,
        e: "At a bus priority box you slow down, stop before the give-way lines for waiting buses, and must not stay in the yellow box.", ref: "BTT p.22", see: "bus-priority-box" },
      { q: "What does this blue sign with a red diagonal line mean?", img: endExpressway(),
        o: ["Expressway closed ahead", "No entry for motorcycles", "End of expressway; slow down to the road's speed limit", "Bridge ahead"], a: 2,
        e: "The expressway symbol crossed with a red line marks the end of the expressway. Slow down and keep to the speed limit of the road ahead.", ref: "BTT p.23", see: "expressway-start-end" },
      { q: "What should you do when you see a sign showing a white walking stick?",
        o: ["Slow down and stop if necessary to let blind people cross", "Sound your horn to warn pedestrians", "Expect a hospital entrance ahead", "Keep to your speed; pedestrians must wait"], a: 0,
        e: "The white stick sign warns that blind people may be crossing. Slow down and give way to them, stopping if needed.", ref: "BTT p.23", see: "white-stick" },
      { q: "A sign says 'Traffic Signals Not In Operation Mon - Sat 7am - 9am'. What does it mean?",
        o: ["The lights only work at those times", "The traffic lights are switched off during those hours", "Right turns are banned during those hours", "A police officer always directs traffic there"], a: 1,
        e: "A traffic signals operating hours sign tells you the lights are not working during the hours stated.", ref: "BTT p.23", see: "signals-strips" },
      { q: "At a pedestrian crossing, the green man starts flashing. What does that mean for pedestrians?",
        o: ["They may start crossing quickly", "Vehicles must reverse", "They should not start to cross", "The crossing is closed for the day"], a: 2,
        e: "A steady green man means pedestrians may cross, but they should not start crossing once it flickers.", ref: "BTT p.24", see: "ped-signals" },
      { q: "In a tunnel, the signal above your lane shows a red cross. What does it mean?",
        o: ["The lane is closed to traffic", "Slow down; the lane is open with an obstruction ahead", "Stop and switch off your engine", "Speed camera in the lane"], a: 0,
        e: "A red cross means that lane is closed. A flashing amber cross is the caution signal for an open lane with a possible obstruction.", ref: "BTT p.25", see: "tunnel-lanes" },
      { q: "What does a flashing amber cross above a tunnel lane tell you?",
        o: ["The lane is permanently closed", "The lane is reserved for emergency vehicles", "You may speed up to clear the tunnel", "The lane is open but may be obstructed ahead, so slow down and be ready to change lanes"], a: 3,
        e: "Flashing amber is a caution signal: the lane is still open but something may block it ahead.", ref: "BTT p.25", see: "amber-cross" },
      { q: "This sign is placed before a road tunnel. What does it mean?", img: dangerousGoods(),
        o: ["Fireworks sold ahead", "Vehicles carrying dangerous goods are not allowed in the tunnel", "Breakdown vehicles only", "No overtaking in the tunnel"], a: 1,
        e: "This tunnel sign bans vehicles carrying dangerous goods from entering.", ref: "BTT p.25", see: "tunnel-signs" },
      { q: "What is the maximum number of cyclists allowed in a group riding two abreast on the road?",
        o: ["5", "8", "10", "12"], a: 2,
        e: "A cycling group may be at most five bicycles long, which means five in single file or ten when riding two abreast where permitted.", ref: "BTT p.26", see: "cycle-rules" },
      { q: "What is the minimum age to ride, or ride pillion on, a power-assisted bicycle?",
        o: ["12", "14", "18", "16"], a: 3,
        e: "Riders of power-assisted bicycles, including pillion passengers, must be at least 16 years old.", ref: "BTT p.26", see: "pab-rules" },
      { q: "A directional sign has black letters on a white background with a black border. What does it tell you?",
        o: ["The name of the road you are approaching", "A tourist attraction nearby", "An expressway exit number", "A temporary detour"], a: 0,
        e: "The black-on-white panel added to some directional signs gives the name of the road you're approaching.", ref: "BTT p.28", see: "dir-extra" },
    ],
  });
})();
