(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc";
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const ME = "#7c3aed";
  // Motorcycle seen from above, pointing right, with optional indicators / brake light.
  const moto = (c = ME, o = {}) => `<g transform="scale(1.4)">${S.bike(c)}
    ${o.indicate ? `<g data-a="blink@0+999"><circle cx="12" cy="${o.indicate === "left" ? -6 : 6}" r="2.6" fill="#f59e0b"/>
      <circle cx="-13" cy="${o.indicate === "left" ? -6 : 6}" r="2.6" fill="#f59e0b"/></g>` : ""}
    ${o.brake ? `<rect x="-16.5" y="-2" width="3" height="4" fill="#ef4444"/>` : ""}</g>`;

  // A vehicle that travels several legs, pausing between them. legs: [{ d, t: [start, duration], v }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }
  // A sequence of captions in the same spot, each replacing the last.
  const steps = (x, y, list, o = {}) => list.map(([str, t0], i) => {
    const t1 = i < list.length - 1 ? list[i + 1][1] : null;
    return S.label(x, y, str, { size: o.size || 16, bg: o.bg, a: t1 === null ? `fade@${t0}+0.3` : `show@${t0}+${+(t1 - t0).toFixed(2)}` });
  }).join("");

  // T-junction: major road along y=150 (eastbound y=120, westbound y=180), minor road from below at x=320
  // (northbound x=295, southbound x=345), stop line across the northbound half.
  function tBelow() {
    return S.roadH(150, 120) + `<rect x="270" y="210" width="100" height="150" fill="${ROAD}"/>
      <line x1="320" y1="230" x2="320" y2="360" stroke="${LINE}" stroke-width="3" stroke-dasharray="18 12"/>
      <rect x="262" y="206" width="116" height="10" fill="${ROAD}"/>
      <line x1="272" y1="216" x2="318" y2="216" stroke="${LINE}" stroke-width="5"/>`;
  }
  // T-junction with the minor road going UP from the major road at x=420 (northbound x=395, southbound x=445)
  function tAbove() {
    return S.roadH(180, 120) + `<rect x="370" y="0" width="100" height="125" fill="${ROAD}"/>
      <line x1="420" y1="0" x2="420" y2="105" stroke="${LINE}" stroke-width="3" stroke-dasharray="18 12"/>`;
  }
  // T-junction with the minor road going DOWN from the major road at x=420 (southbound x=445)
  function tDown() {
    return S.roadH(150, 120) + `<rect x="370" y="205" width="100" height="155" fill="${ROAD}"/>
      <line x1="420" y1="230" x2="420" y2="360" stroke="${LINE}" stroke-width="3" stroke-dasharray="18 12"/>`;
  }
  // One-direction carriageway (eastbound) of n lanes, top y0, lane width w
  function lanesH(y0, n, w) {
    let s = `<rect x="0" y="${y0}" width="640" height="${n * w}" fill="${ROAD}"/>
      <line x1="0" y1="${y0 + 3}" x2="640" y2="${y0 + 3}" stroke="${LINE}" stroke-width="2"/>
      <line x1="0" y1="${y0 + n * w - 3}" x2="640" y2="${y0 + n * w - 3}" stroke="${LINE}" stroke-width="2"/>`;
    for (let i = 1; i < n; i++)
      s += `<line x1="0" y1="${y0 + i * w}" x2="640" y2="${y0 + i * w}" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="20 14"/>`;
    return s;
  }
  const cone = () => `<polygon points="0,-9 7,7 -7,7" fill="#f97316" stroke="#7c2d12" stroke-width="1"/><rect x="-5" y="0" width="10" height="2.5" fill="#fff"/>`;
  // U-turn sign glyph (white on blue)
  const uTurnSign = () => sign.square(sign.C.blue,
    `<path d="M-18 34 V-4 A18 18 0 0 1 18 -4 V14" stroke="#fff" stroke-width="11" fill="none"/>
     <polygon points="5,12 31,12 18,34" fill="#fff"/>`, "#fff");
  // A rear-view mirror containing a car image of a given scale (0 = nothing visible)
  const mirror = (x, k, caption, spec, bad) => `<g transform="translate(${x} 130)"${A(spec)}>
      <ellipse rx="54" ry="44" fill="#1e293b"/><ellipse rx="47" ry="37" fill="#bae6fd"/>
      <path d="M-47 18 L47 18 L47 25 Q0 50 -47 25 Z" fill="#94a3b8"/>
      ${k ? `<g transform="translate(0 ${18 - 12 * k}) scale(${k})"><rect x="-16" y="-10" width="32" height="20" rx="5" fill="#0d9488" stroke="#0f172a"/>
        <rect x="-11" y="-7" width="22" height="7" rx="2" fill="#ccfbf1"/></g>` : `<text y="12" text-anchor="middle" font-size="34" font-weight="900" fill="#dc2626" ${FONT}>?</text>`}
      <text y="76" text-anchor="middle" font-size="13" font-weight="800" fill="${bad ? "#b91c1c" : "#0f172a"}" ${FONT}>${caption[0]}</text>
      <text y="93" text-anchor="middle" font-size="13" font-weight="800" fill="${bad ? "#b91c1c" : "#0f172a"}" ${FONT}>${caption[1] || ""}</text></g>`;

  SGDT.addChapter("rtt", {
    n: 7,
    title: "Turning, U-turns, changing lanes & overtaking",
    pages: "45–55",
    summary: "How to turn left and right at every kind of junction, make a legal U-turn, keep left, change lanes safely using your mirrors, overtake step by step, and when overtaking is unsafe.",
    targetMin: 9,

    scenes: [
      { id: "intro", title: "Chapter 7",
        text: "This chapter is all about changing direction on a motorcycle: turning left and right, U-turns, changing lanes and overtaking. We'll watch each one step by step.",
        visual: () => S.title("Chapter 7", "Turning, U-turns, lane changes & overtaking", "Left and right turns · filter lanes · U-turns · keep left · reading your mirrors · overtaking safely") },

      { id: "turn-control", title: "Turning on your intended path", dur: 16,
        text: "Whichever way you turn, smooth control of the clutch and throttle keeps you on the path you planned, instead of running too wide or cutting in too sharply. At low speed, grip the petrol tank with your knees for better control.",
        visual: () => S.split(
          `<rect x="0" y="0" width="320" height="150" fill="${ROAD}"/><rect x="170" y="0" width="150" height="360" fill="${ROAD}"/>
           <path d="M0 150 L170 150 L170 360 L0 360 Z" fill="#bbf7d0"/>
           <path d="M245 360 L245 200 Q245 95 120 95 L0 95" stroke="#16a34a" stroke-width="6" fill="none"${A("draw@1+2")}/>
           <path d="M245 360 L245 230 Q265 30 60 30" stroke="#dc2626" stroke-width="5" stroke-dasharray="9 6" fill="none"${A("draw@4+1.5")}/>
           <path d="M245 360 L245 260 Q200 150 150 150" stroke="#dc2626" stroke-width="5" stroke-dasharray="9 6" fill="none"${A("draw@6+1.5")}/>
           ${S.at(245, 320, moto(ME, { indicate: "left" }), "", -90)}
           ${S.text(100, 20, "too wide", { size: 15, fill: "#b91c1c", a: "fade@5+0.4" })}
           ${S.text(110, 180, "too sharp", { size: 15, fill: "#b91c1c", a: "fade@7+0.4" })}
           ${S.text(80, 85, "planned path", { size: 15, fill: "#15803d", a: "fade@2.5+0.4" })}`,
          "Smooth turns", ["Control clutch and throttle together", "Don't swing wide or cut in sharp", "Grip the tank with your knees at low speed"], { start: 2, gap: 3.5 }) },

      { id: "left-minor-major", title: "Left turn: side road onto main road", dur: 21,
        text: "Turning left out of a side road onto a main road: signal left, check your mirror for anyone close behind, and slow down gradually. Stop at the stop line and watch traffic from the right. Go only when it's more than six seconds away, checking your left blind spot and hazards on the left as you turn out.",
        visual: () => S.grass(
          tBelow() +
          S.route("rc", "M700 180 L-60 180") + S.mover("rc", S.car("#f59e0b"), "move@6+4") +
          S.route("far", "M720 180 L600 180") + S.mover("far", S.car("#16a34a"), "fade@11+0.3 move@11+7") +
          trip("lm", [
            { d: "M295 400 L295 240", t: [0.3, 4.5], v: moto(ME, { indicate: "left" }) },
            { d: "M295 240 L295 239", t: [5, 0.1], v: moto(ME, { indicate: "left", brake: true }) },
            { d: "M295 240 Q295 180 240 180 L-40 180", t: [12, 5], v: moto(ME, { indicate: "left" }) }]) +
          steps(460, 300, [["A  Signal left, mirror, slow down", 0.5], ["B  Stop at the line, watch the right", 5], ["Car close: wait", 6.5], ["C  Next one > 6 s away: go", 11], ["D  Left blind spot as you turn", 13]]) +
          S.tick(150, 260, "pop@14+0.4")) },

      { id: "left-major-minor", title: "Left turn: main road into side road", dur: 24,
        text: "Turning left off a main road into a side road: signal left, check your mirror and ease off gradually. Check your blind spot, scan into the turn and make final speed adjustments. Lean in with a steady throttle, aiming for the centre of the new lane. Then pick the bike upright, speed up gradually and merge with the traffic.",
        visual: () => S.grass(
          tAbove() +
          trip("mm", [
            { d: "M-40 150 L200 150", t: [0.3, 5], v: moto(ME, { indicate: "left" }) },
            { d: "M200 150 L330 150 Q395 150 395 90 L395 -40", t: [5.5, 10], v: moto(ME, { indicate: "left" }) }]) +
          steps(250, 300, [["A  Signal left, mirror, ease off", 0.5], ["B  Check your blind spot", 4], ["C  Scan into the turn, adjust speed", 6], ["D  Blind spot again", 8.5], ["E–F  Steer to lane centre, steady throttle", 10.5], ["G–H  Upright, speed up, merge", 14]], { size: 15 })) },

      { id: "filter-lane", title: "Left turn using a filter lane",
        text: "Some junctions have a slip road, called a filter lane, for turning left. Signal, slow down and check your mirror and left blind spot before entering it. Keep a safe gap to the vehicle in front. Watch for pedestrians at the crossing and stop behind the white line for them. At the end, give way to traffic coming from your right, stopping at the give-way line if needed, then merge briskly when it's clear.",
        visual: () => S.points("Filter lane, step by step", [
          { t: "Signal left, slow down, mirror and left blind spot", icon: "↩️" },
          { t: "Keep a safe gap; be ready to stop", icon: "↔️" },
          { t: "Pedestrians at the crossing? Stop behind the white line", icon: "🚶" },
          { t: "Watch for vehicles heading to the filter lane exit", icon: "👀" },
          { t: "Give way to traffic from the right at the give-way line", icon: "🔻" },
          { t: "Clear? Accelerate and merge with the flow", icon: "🏍️" }], { gap: 3.2 }) },

      { id: "left-lights", title: "Left turn at traffic lights",
        text: "At a traffic-light junction, watch in front and behind, and signal at least three seconds before the turn. Check your left blind spot, keep to the left of your lane, slow down and change down a gear. If the light doesn't let you go, stop behind the stop line. Check right, left and ahead, give way to any pedestrians, then turn into the nearest left lane and look well ahead.",
        visual: () => S.compare("Turning left at the lights", [
          { h: "Approach", tone: "info", items: ["Monitor front and rear", "Signal at least 3 s before the turn", "Left blind spot", "Keep to the left of your lane", "Slow down, change down"] },
          { h: "At the junction", tone: "good", items: ["Light not with you? Stop at the line", "Check right, left and ahead", "Stop for pedestrians", "Turn into the nearest left lane", "Look far ahead"] }], { gap: 4 }) },

      { id: "cancel-signal", title: "Cancel your signal",
        text: "Once the turn is done, switch the signal off. A signal left flashing after a turn is very likely to confuse other road users, and may lead them to turn right into your path.",
        visual: () => S.grass(
          S.roadH(180, 120) + `<rect x="270" y="0" width="100" height="120" fill="${ROAD}"/>` +
          S.route("cs", "M-40 150 L700 150") + S.mover("cs", moto(ME, { indicate: "left" }), "move@0.5+6") +
          trip("sc", [
            { d: "M345 -40 L345 98", t: [0.3, 2], v: S.car("#f59e0b", { brake: true }) },
            { d: "M345 98 L345 112", t: [3.5, 1], v: S.car("#f59e0b") }]) +
          S.label(320, 280, "Forgotten signal: others may misread you", { a: "fade@2+0.5", bg: "#b91c1c", size: 15 }) +
          S.cross(345, 60, "pop@4.5+0.4")) },

      { id: "right-minor-major", title: "Right turn: side road onto main road", dur: 21,
        text: "Turning right out of a side road onto a main road, look both ways and check your blind spot before moving off. Go only when traffic on the right is more than six seconds away, and traffic on the left is about eight seconds away. Shift up to second gear as you complete the turn.",
        visual: () => S.grass(
          tBelow() +
          S.route("rr", "M700 180 L-60 180") + S.mover("rr", S.car("#f59e0b"), "move@1.5+4") +
          S.route("rl", "M-60 120 L700 120") + S.mover("rl", S.car("#0d9488"), "move@4.5+4") +
          trip("rm", [
            { d: "M295 400 L295 240", t: [0.3, 3.5], v: moto(ME, { indicate: "right", brake: true }) },
            { d: "M295 240 L295 205 Q295 120 375 120 L700 120", t: [11, 6], v: moto(ME, { indicate: "right" }) }]) +
          S.label(520, 230, "Right: more than 6 s away", { a: "fade@9+0.5", size: 15, bg: "#15803d" }) +
          S.label(140, 60, "Left: about 8 s away", { a: "fade@10+0.5", size: 15, bg: "#15803d" }) +
          S.label(500, 60, "Change up to 2nd", { a: "fade@14.5+0.5", size: 15 }) +
          S.label(140, 300, "Look both ways, blind spot", { a: "fade@3+0.5", size: 15 })) },

      { id: "right-major-minor", title: "Right turn: main road into side road", dur: 22,
        text: "Turning right off a main road: check your mirror for tailgaters, signal right and move to the right side of your lane. Slow down, check oncoming traffic and pick the right gear. If something's coming, stop and give way. When it's clear, check your blind spot and make the turn.",
        visual: () => S.grass(
          tDown() +
          S.route("oc", "M760 180 L-80 180") + S.mover("oc", S.car("#dc2626"), "move@6.5+4.5") +
          trip("rj", [
            { d: "M-40 124 L120 124 C170 124 180 138 230 138 L330 138", t: [0.3, 5.5], v: moto(ME, { indicate: "right" }) },
            { d: "M330 138 L380 138", t: [6, 2.5], v: moto(ME, { indicate: "right", brake: true }) },
            { d: "M380 138 Q445 138 445 230 L445 400", t: [12.5, 4.5], v: moto(ME, { indicate: "right" }) }]) +
          steps(200, 300, [["A  Mirror, signal right, move to right of lane", 0.5], ["B–C  Slow down, check oncoming, right gear", 4], ["D  Oncoming car: stop and give way", 6.5], ["Clear: blind spot, then turn", 11.5]], { size: 15 })) },

      { id: "right-lights", title: "Right turn at traffic lights",
        text: "At traffic lights, signal, check your right blind spot and move into the outer right lane in good time. Slow down, change gear and check the light and oncoming traffic. Move up slowly towards the centre of the junction or the turning pocket. If right-turners opposite block your view, wait for the green arrow. Make sure no pedestrians are crossing, then turn into the nearest right lane.",
        visual: () => S.points("Turning right at the lights", [
          { t: "Monitor front and rear, signal, right blind spot", icon: "👀" },
          { t: "Get into the outer right lane early", icon: "➡️" },
          { t: "Slow down, change gear, check the light and oncoming traffic", icon: "🚦" },
          { t: "Edge up to the centre of the junction or the turning pocket", icon: "🎯" },
          { t: "View blocked by opposite right-turners? Wait for the green arrow", icon: "🟢" },
          { t: "No pedestrians? Turn into the nearest right lane", icon: "🚶" }], { gap: 3 }) },

      { id: "u-turn-rule", title: "Where U-turns are allowed",
        text: "You may not make a U-turn at any junction, intersection or gap in a road divider unless a U-turn sign says you can. Where it's allowed, a smooth U-turn still needs good positioning, speed control and careful checks.",
        visual: () => S.signCard(uTurnSign(), "U-turn permitted", "Only where this sign is shown may you U-turn at a junction or a divider opening.", "No sign? No U-turn, even if the gap in the divider looks inviting.", { kicker: "U-turns" }) },

      { id: "u-turn-demo", title: "Making a U-turn", dur: 26,
        text: "Watch the steps. Check front and rear and adjust your speed. Signal right, check your blind spot and move into the right-hand lane. Slow down and change down. If there's a stop line in the opening, stop behind it, and don't move off into the path of other traffic. Check your blind spot, make a tidy turn, then speed up and keep left.",
        visual: () => S.grass(
          `<rect x="0" y="60" width="640" height="110" fill="${ROAD}"/><rect x="0" y="190" width="640" height="110" fill="${ROAD}"/>
           <rect x="0" y="170" width="640" height="20" fill="#86efac"/><rect x="360" y="168" width="100" height="24" fill="${ROAD}"/>
           <line x1="0" y1="115" x2="640" y2="115" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="20 14"/>
           <line x1="0" y1="245" x2="640" y2="245" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="20 14"/>
           <line x1="384" y1="118" x2="384" y2="168" stroke="${LINE}" stroke-width="4"/>` +
          S.at(320, 180, `<g transform="scale(.22)">${uTurnSign()}</g>`) +
          S.route("ot", "M760 218 L-80 218") + S.mover("ot", S.car("#f59e0b"), "move@11+4") +
          trip("ut", [
            { d: "M-40 88 L120 88", t: [0.3, 3], v: moto(ME) },
            { d: "M120 88 C170 88 180 142 230 142 L330 142", t: [3.5, 4], v: moto(ME, { indicate: "right" }) },
            { d: "M330 142 L362 142", t: [7.5, 3], v: moto(ME, { indicate: "right", brake: true }) },
            { d: "M362 142 C450 142 450 218 390 218 L300 218 C250 218 240 272 190 272 L-40 272", t: [16, 8], v: moto(ME, { indicate: "right" }) }]) +
          steps(320, 30, [["A  Check front and rear, adjust speed", 0.3], ["B  Signal right, blind spot, move right", 3.5], ["C–D  Slow, lower gear, stop at the line", 7.5], ["Wait: don't cut into traffic", 11], ["E  Blind spot, turn neatly", 16], ["F  Speed up and keep left", 20]], { size: 15 })) },

      { id: "keep-left", title: "Keep left; don't hog the road",
        text: "On two-way roads and dual carriageways, keep well to the left except when overtaking or turning right. Riding unreasonably slowly in the right lane or the middle of the road is road-hogging. It holds up traffic and tempts others to pass dangerously on your left. Small-capacity motorcycles especially should keep left.",
        visual: () => S.compare("Keep left", [
          { h: "Do", tone: "good", items: ["Keep as near the left edge as practical", "Use the right lane only to overtake, turn right or U-turn", "Slow riders keep left, especially small motorcycles"] },
          { h: "Don't", tone: "bad", items: ["Crawl in the right lane or the middle", "Cross the centre line on bends, crests or blind spots"] }], { gap: 4 }) },

      { id: "lane-discipline", title: "Lane discipline",
        text: "Follow the arrows painted in your lane. Never change lanes suddenly; signal at least three seconds before you move. Get into the correct lane well before a junction. And in a jam, don't jump the queue by squeezing between lanes. Be patient.",
        visual: () => S.points("Lane discipline", [
          { t: "Obey the lane arrows", icon: "⬆️" },
          { t: "Signal at least 3 seconds before changing lane", icon: "⏱️" },
          { t: "Pick your lane well before the junction", icon: "🧭" },
          { t: "No squeezing between lanes to jump a queue", icon: "🚫" }], { gap: 2.6 }) },

      { id: "emergency", title: "Emergency vehicles",
        text: "Hear a siren or see flashing beacons? Pull over to the nearest edge, left or right as the situation allows, signal so the driver knows you've seen them, and stop if needed until they've all passed. But don't block a junction, don't follow them closely, don't stop on a bridge, bend or hill crest, and never brake hard right in front of one.",
        visual: () => S.compare("Ambulance, fire engine or police?", [
          { h: "Do", tone: "good", items: ["Stay alert for them", "Pull to the nearest edge; stop if needed", "Signal as you pull over"] },
          { h: "Don't", tone: "bad", items: ["Block an intersection", "Follow closely behind", "Stop on a bridge, bend or crest: ride on first", "Slam on the brakes in front of one"] }], { gap: 4.5 }) },

      { id: "lane-change", title: "Changing lanes in four steps", dur: 20,
        text: "The hardest part of changing lanes is judging the speed and distance of traffic behind you. So: check your mirrors, signal for at least three seconds and check your blind spot. Adjust your speed. When it's safe, accelerate smoothly and steer gently across. Then cancel the signal.",
        visual: () => S.grass(
          lanesH(110, 2, 60) +
          S.route("lc0", "M-200 200 L760 200") + S.mover("lc0", S.car("#0d9488"), "move@0+5") +
          trip("lc", [
            { d: "M-40 140 L160 140", t: [0.3, 4], v: moto(ME, { indicate: "right" }) },
            { d: "M160 140 L260 140", t: [4.5, 4], v: moto(ME, { indicate: "right" }) },
            { d: "M260 140 C320 140 330 200 390 200 L450 200", t: [9, 4], v: moto(ME, { indicate: "right" }) },
            { d: "M450 200 L700 200", t: [13.5, 4], v: moto(ME) }]) +
          steps(320, 50, [["A  Mirrors, signal 3 s, blind spot", 0.3], ["B  Adjust speed to the traffic", 4.5], ["C  Accelerate and steer gently across", 9], ["D  Cancel signal, normal speed", 13.5]])) },

      { id: "mirror-distance", title: "Reading the mirror: distance", dur: 18,
        text: "The size of a vehicle in your mirror tells you how far back it is. Tiny means far behind. Bigger means about five, then about two car lengths. Filling the mirror means too close to change lanes. And not there at all? It may be hiding in your blind spot.",
        visual: () => S.svg(
          mirror(70, 0.5, ["Far behind"], "pop@0.8+0.5") +
          mirror(195, 0.9, ["About 5 car", "lengths away"], "pop@3+0.5") +
          mirror(320, 1.6, ["About 2 car", "lengths away"], "pop@5+0.5") +
          mirror(445, 2.6, ["Too close:", "don't change"], "pop@7+0.5", true) +
          mirror(570, 0, ["In your", "blind spot?"], "pop@10+0.5", true) +
          S.label(320, 320, "Quick glances only: don't stare at the mirror", { a: "fade@13+0.5", size: 15 }), "#f8fafc") },

      { id: "mirror-speed", title: "Reading the mirror: speed",
        text: "Distance isn't enough; you need speed too. Watch how the image changes. If it stays the same size, the vehicle is going at your speed. Getting bigger means it's faster than you. Getting smaller means it's slower.",
        visual: () => S.points("What the image is doing", [
          { t: "Same size: same speed as you", icon: "⏸️" },
          { t: "Getting bigger: faster than you", icon: "🔺" },
          { t: "Getting smaller: slower than you", icon: "🔻" }], { gap: 2.8 }) },

      { id: "lane-reasons", title: "When and how to change lanes",
        text: "Change lanes only for a reason: to get left or right for a turn, to pass a slow vehicle holding up traffic, or to get round an obstruction. In heavy traffic, slow down and wait for someone to let you in. Never ride between two lanes. Missed your turn? Don't stop, reverse or swerve. Carry on and take the next one.",
        visual: () => S.compare("Changing lanes", [
          { h: "Good reasons", tone: "info", items: ["Positioning for a left or right turn", "Passing a slow vehicle holding up traffic", "Passing an obstruction"] },
          { h: "Rules", tone: "good", items: ["Heavy traffic: slow down, wait to be let in", "Stay in one lane, never between two", "Missed a turn? Take the next one"] }], { gap: 4.5 }) },

      { id: "scenario-bus", title: "Scenario: car too close behind", dur: 17,
        text: "A parked bus is ahead in your lane, and a car is coming up close in the next lane. It's not safe to move out. Slow down as you approach the bus, let the car go past, then signal and change lanes behind it.",
        visual: () => S.grass(
          lanesH(110, 2, 60) +
          S.at(500, 140, `<g transform="scale(1.3)">${S.bus("#facc15")}</g>`) +
          S.text(500, 105, "Parked bus", { size: 14 }) +
          S.route("rcar", "M-60 200 L760 200") + S.mover("rcar", S.car("#dc2626"), "move@2.5+6") +
          trip("bs", [
            { d: "M-40 140 L250 140", t: [0.3, 4], v: moto(ME) },
            { d: "M250 140 L330 140", t: [4.5, 3.5], v: moto(ME, { indicate: "right", brake: true }) },
            { d: "M330 140 C380 140 390 200 440 200 L700 200", t: [9, 4.5], v: moto(ME, { indicate: "right" }) }]) +
          S.label(220, 60, "Car too close: slow down", { a: "fade@3.5+0.4", bg: "#b91c1c" }) +
          S.label(440, 290, "Then change lane behind it", { a: "fade@9+0.4", bg: "#15803d" })) },

      { id: "scenario-merge", title: "Scenario: far back but fast", dur: 13,
        text: "Here the car behind is still far back, but it's travelling fast. To change lanes safely, accelerate so you merge in at the speed of the traffic flow.",
        visual: () => S.grass(
          lanesH(110, 2, 60) +
          S.route("yc", "M-260 200 L620 200") + S.mover("yc", S.car("#facc15"), "move@1.5+8") +
          S.route("mg", "M40 140 L180 140 C240 140 250 200 310 200 L760 200") +
          S.mover("mg", moto(ME, { indicate: "right" }), "move@1+5.5") +
          S.label(320, 60, "Far, but fast: accelerate and merge", { a: "fade@1.5+0.5" }) +
          S.tick(560, 290, "pop@6.5+0.4")) },

      { id: "lanes-2-3", title: "Two-lane and three-lane roads",
        text: "Where there are two lanes, the left lane is for normal riding and the right lane is for overtaking and turning right. With three lanes, the left lane is for slower vehicles, the centre lane for faster ones, and the right lane for overtaking and turning right.",
        visual: () => S.compare("Which lane?", [
          { h: "Two lanes", tone: "info", items: ["Left: normal riding", "Right: overtaking and turning right"] },
          { h: "Three lanes", tone: "info", items: ["Left: slower vehicles", "Centre: faster vehicles", "Right: overtaking and turning right"] }], { gap: 3.5 }) },

      { id: "obstruction", title: "Passing an obstruction", dur: 18,
        text: "Don't change lanes or cross a continuous centre line without a good reason. Reckless lane-changing is an offence. But if roadworks or a parked vehicle block your path, you may cross the continuous centre line to get past, as long as you've made sure the way is safe and clear.",
        visual: () => S.grass(
          S.roadH(180, 120, { solid: true }) +
          [0, 1, 2, 3].map(i => S.at(300 + i * 18, 150 - (i % 2) * 6, cone())).join("") +
          `<rect x="318" y="128" width="40" height="34" fill="#1f2937"/>` +
          S.route("oc2", "M760 210 L-80 210") + S.mover("oc2", S.car("#f59e0b"), "move@1+4.5") +
          trip("ob", [
            { d: "M-40 150 L220 150", t: [0.3, 3.5], v: moto(ME, { brake: true }) },
            { d: "M220 150 C260 150 265 200 300 200 L390 200 C425 200 430 150 470 150 L700 150", t: [7, 6], v: moto(ME, { indicate: "right" }) }]) +
          S.label(220, 60, "Wait for a safe, clear path", { a: "fade@1.5+0.5" }) +
          S.tick(380, 280, "pop@7.5+0.4")) },

      { id: "overtake-basics", title: "Before you overtake",
        text: "Overtaking is like a lane change, but oncoming traffic makes it far more dangerous, and one slip can be fatal. Whenever in doubt, don't. To overtake safely you need good judgement of speed and distance, good handling, a quick read of the traffic, the right speed, and enough distance and road space.",
        visual: () => S.points("Safe overtaking needs…", [
          { t: "Good judgement of speed and distance", icon: "📏" },
          { t: "Good handling skill", icon: "🏍️" },
          { t: "Quick analysis of the traffic", icon: "🧠" },
          { t: "The appropriate speed", icon: "⚡" },
          { t: "Enough distance and road space", icon: "↔️" }], { gap: 2.2 }) },

      { id: "overtake-demo", title: "Overtaking, step by step", dur: 30,
        text: "Signal and hang back at a safe distance. Make sure the road ahead is clear for about twelve seconds, the time the whole move takes. Check your mirror and blind spot, then ease out. If it's not safe, slow down and drop back. If it is, speed up and pass with a safe side gap, using the horn if needed. Signal left for at least three seconds, check your mirror and blind spot, move back gradually, then cancel the signal.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("lo", "M170 150 L430 150") + S.mover("lo", S.lorry(), "move@0+24") +
          trip("ov", [
            { d: "M-40 150 L80 150", t: [0.3, 2.5], v: moto(ME, { indicate: "right" }) },
            { d: "M80 150 L110 150", t: [3, 5], v: moto(ME, { indicate: "right" }) },
            { d: "M110 150 C160 150 170 205 220 205 L250 205", t: [8.5, 3.5], v: moto(ME, { indicate: "right" }) },
            { d: "M250 205 L450 205", t: [12.5, 5], v: moto(ME, { indicate: "right" }) },
            { d: "M450 205 L500 205", t: [18, 2.5], v: moto(ME, { indicate: "left" }) },
            { d: "M500 205 C540 205 550 150 590 150 L620 150", t: [21, 3.5], v: moto(ME, { indicate: "left" }) },
            { d: "M620 150 L720 150", t: [25, 2], v: moto(ME) }]) +
          steps(320, 40, [["A  Signal, keep a safe distance", 0.3], ["B  Road clear for about 12 seconds?", 3], ["C–D  Mirror, blind spot, ease out", 8.5], ["E  Speed up, safe side gap", 12.5], ["G  Signal left for 3 s or more", 18], ["H–I  Mirror, blind spot, move back", 21], ["J  Cancel signal, regulate speed", 25]])) },

      { id: "being-overtaken", title: "When you're being overtaken",
        text: "If someone is following close behind or signals to overtake, move to the left and let them by. While they pass, slow down and keep left to give them room. And if an overtaking vehicle comes at you from the other direction, slow down, keep left, or even stop. Leave the road on the left if you must to avoid a crash.",
        visual: () => S.points("Being overtaken", [
          { t: "Followed closely, or they signal to pass? Move left", icon: "⬅️" },
          { t: "As they pass: slow down and keep left", icon: "🐢" },
          { t: "Oncoming overtaker in your path? Slow, keep left, even stop", icon: "⚠️" },
          { t: "If needed, move off the road on the left", icon: "🛟" }], { gap: 3 }) },

      { id: "no-overtake-places", title: "Don't overtake here",
        text: "Never overtake near or around a sharp bend, near a pedestrian crossing or near a road junction. Don't overtake on a narrow road or bridge, on a steep slope, or whenever your view ahead is restricted.",
        visual: () => S.points("No overtaking…", [
          { t: "Near or around a sharp bend", icon: "↪️" },
          { t: "Near a pedestrian crossing", icon: "🚶" },
          { t: "Near a road junction", icon: "✚" },
          { t: "On a narrow road or bridge", icon: "🌉" },
          { t: "On a steep slope", icon: "⛰️" },
          { t: "When your view ahead is restricted", icon: "🌫️" }], { gap: 1.8 }) },

      { id: "no-overtake-when", title: "Don't overtake when…",
        text: "And don't overtake more than one vehicle at a time. Give up if the vehicle ahead suddenly speeds up. Don't pass a car that's about to overtake the one in front of it, or one moving to the right lane to turn right. And never overtake if it would force someone else to swerve or slow down.",
        visual: () => S.points("Also never…", [
          { t: "Overtake more than one vehicle at a time", icon: "🚗" },
          { t: "Keep trying if the vehicle ahead speeds up", icon: "⏩" },
          { t: "Pass a car that's about to overtake", icon: "↗️" },
          { t: "Pass a car moving right to turn right", icon: "➡️" },
          { t: "Force another vehicle to swerve or slow down", icon: "⛔" }], { gap: 2.4 }) },

      { id: "recap", title: "Recap",
        text: "Recap. Control the clutch and throttle so you turn on your path. From a side road, go when traffic from the right is over six seconds away. U-turn only where a sign allows. Signal three seconds before changing lanes, and read your mirror. Overtake only when you're sure, and cancel your signal afterwards.",
        visual: () => S.points("Chapter 7 recap", [
          { t: "Smooth clutch and throttle: no wide or sharp turns", icon: "↩️" },
          { t: "Pulling out: traffic from the right > 6 s away", icon: "⏱️" },
          { t: "U-turn only where a U-turn sign allows", icon: "🔄" },
          { t: "Signal 3 s, mirror, blind spot before changing lane", icon: "🪞" },
          { t: "In doubt? Don't overtake", icon: "⛔" }], { gap: 2.2 }) },
    ],

    checkpoints: [
      { after: "u-turn-demo",
        q: "You see a gap in the road divider at a junction, but there's no U-turn sign. Can you U-turn there?",
        o: ["Yes, if no traffic is coming", "No, a U-turn there needs a sign permitting it", "Yes, but only at night", "Yes, if you signal right for 3 seconds"], a: 1,
        e: "U-turns at junctions, intersections and divider openings are not allowed unless a U-turn sign permits them.",
        ref: "RTT p.48" },
      { after: "recap",
        q: "You're unsure whether there's enough room to overtake the lorry ahead. What should you do?",
        o: ["Go for it quickly", "Sound your horn and pass", "Don't overtake", "Pass on its left instead"], a: 2,
        e: "Overtaking can have serious or fatal consequences. Whenever you're in doubt, don't overtake.",
        ref: "RTT p.53" },
    ],

    cards: [
      { f: "Why control the clutch and throttle carefully when turning?", b: "So you follow your intended path, not turning too wide or too sharp.", ref: "RTT p.45" },
      { f: "Turning out of a side road: how far away should traffic from the right be?", b: "More than 6 seconds away.", ref: "RTT p.45" },
      { f: "Turning right out of a side road: traffic from the left should be…?", b: "About 8 seconds away (traffic from the right more than 6 s).", ref: "RTT p.47" },
      { f: "Better control at low speed when turning?", b: "Grip the petrol tank with your knees.", ref: "RTT p.47" },
      { f: "Left turn at the lights: signal how early?", b: "At least 3 seconds before the turn.", ref: "RTT p.46" },
      { f: "End of a filter lane: give way to…?", b: "Approaching vehicles from the right, stopping at the give-way line if necessary.", ref: "RTT p.46" },
      { f: "Right turn at the lights, view blocked by opposite right-turners?", b: "Don't proceed until the green arrow shows.", ref: "RTT p.48" },
      { f: "When may you U-turn at a junction or divider opening?", b: "Only where a U-turn sign permits it.", ref: "RTT p.48" },
      { f: "Four lane-change steps?", b: "A mirrors, signal ≥3 s, blind spot · B adjust speed · C accelerate and steer gently across · D cancel signal.", ref: "RTT p.50" },
      { f: "Mirror image getting bigger means…?", b: "The vehicle behind is faster than you. Same size = same speed; smaller = slower.", ref: "RTT p.51" },
      { f: "Missed your turn?", b: "Don't stop, reverse or swerve. Carry on and take the next turn.", ref: "RTT p.51" },
      { f: "Three lanes: what's each for?", b: "Left: slower vehicles · centre: faster vehicles · right: overtaking and turning right.", ref: "RTT p.53" },
      { f: "Overtaking: how far ahead must be clear?", b: "About 12 seconds, the time the whole manoeuvre takes.", ref: "RTT p.53" },
      { f: "Being overtaken?", b: "Move left, slow down and keep left so they can finish safely.", ref: "RTT p.54" },
    ],

    questions: [
      { q: "Why is proper control of the clutch and throttle important when turning?",
        o: ["It keeps the indicator flashing", "It saves petrol", "It keeps you on your intended path, not too wide or too sharp", "It lets you turn without signalling"], a: 2,
        e: "Smooth clutch and throttle control lets you follow the path you planned instead of swinging wide or cutting in.", ref: "RTT p.45", see: "turn-control" },
      { q: "When turning at low speed, what helps you control the motorcycle better?",
        o: ["Gripping the petrol tank with your knees", "Putting both feet down", "Riding on full throttle", "Holding the rear brake throughout"], a: 0,
        e: "Gripping the tank with your knees gives you better control at low speed.", ref: "RTT p.47", see: "turn-control" },
      { q: "You're at the stop line, about to turn left from a minor road onto a major road. When should you move off?",
        o: ["When traffic from the left is 2 seconds away", "When traffic from the right is more than 6 seconds away", "As soon as the vehicle behind sounds its horn", "When traffic from the right is about 3 seconds away"], a: 1,
        e: "Proceed only when traffic coming from the right is more than six seconds away.", ref: "RTT p.45", see: "left-minor-major" },
      { q: "Turning right from a minor road onto a major road, how far away should traffic on your left be before you go?",
        o: ["About 2 seconds", "About 4 seconds", "About 12 seconds", "About 8 seconds"], a: 3,
        e: "Go when traffic on the right is more than 6 seconds away and traffic on the left is about 8 seconds away.", ref: "RTT p.47", see: "right-minor-major" },
      { q: "When turning left at a traffic-light junction, how early should you signal?",
        o: ["At least 3 seconds before the turn", "Only once you start turning", "At least 1 second before the turn", "At least 10 seconds before the turn"], a: 0,
        e: "Signal your intention at least three seconds before the turn.", ref: "RTT p.46", see: "left-lights" },
      { q: "Why must you switch off your signal after completing a turn?",
        o: ["It drains the battery", "It is only allowed for 10 seconds", "Other road users may be confused and turn into your path", "It distracts you from the speedometer"], a: 2,
        e: "A signal left flashing after a turn can confuse other road users and cause them to turn into your path.", ref: "RTT p.46", see: "cancel-signal" },
      { q: "At the end of a filter lane for turning left, whom must you give way to?",
        o: ["Vehicles behind you in the filter lane", "Approaching vehicles on your right", "Traffic turning right from the opposite side", "Nobody: filter lanes have priority"], a: 1,
        e: "Give way to vehicles approaching from the right, stopping behind the give-way line if necessary.", ref: "RTT p.46", see: "filter-lane" },
      { q: "Turning right from a major road into a minor road, where should you position your motorcycle?",
        o: ["On the left side of your lane", "On the shoulder", "In the oncoming lane", "On the right side of your lane"], a: 3,
        e: "Check your mirror, signal right and position the bike on the right side of your lane.", ref: "RTT p.47", see: "right-major-minor" },
      { q: "You're waiting to turn right at a traffic light junction and opposite right-turning vehicles block your view. What should you do?",
        o: ["Edge out slowly until you can see", "Turn quickly behind them", "Do not proceed until the green arrow appears", "Sound your horn and go"], a: 2,
        e: "If opposite right-turners block your view, wait until the green arrow signal appears.", ref: "RTT p.48", see: "right-lights" },
      { q: "When may you make a U-turn at an opening in a road divider?",
        o: ["Only where a U-turn sign permits it", "Whenever the road is clear", "Only after 10 pm", "At any opening, as long as you stop first"], a: 0,
        e: "U-turns at junctions, intersections and divider openings are only allowed where a U-turn sign permits them.", ref: "RTT p.48", see: "u-turn-rule" },
      { q: "What is the most difficult part of changing lanes?",
        o: ["Finding the indicator switch", "Judging the speed and distance of vehicles approaching from behind", "Reading the lane arrows", "Changing gear while steering"], a: 1,
        e: "Estimating how fast and how far back the following vehicles are is the hardest part, so glance at your mirrors regularly.", ref: "RTT p.50", see: "lane-change" },
      { q: "For how long should you signal before changing lanes?",
        o: ["At least 3 seconds", "At least 1 second", "Only as you move across", "No signal is needed on a motorcycle"], a: 0,
        e: "Signal your intention for at least three seconds before changing lanes.", ref: "RTT p.50", see: "lane-change" },
      { q: "The image of the car in your mirror is getting bigger. What does this tell you?",
        o: ["It is slower than you", "It is going at your speed", "It is about to turn off", "It is faster than you"], a: 3,
        e: "An image that keeps growing means the vehicle behind is closing in, so it's travelling faster than you.", ref: "RTT p.51", see: "mirror-speed" },
      { q: "You realise you've missed the turn you wanted. What should you do?",
        o: ["Stop and reverse back to it", "Swerve sharply into the turning lane", "Carry on and exit at the next turn", "Make a U-turn immediately"], a: 2,
        e: "Don't stop suddenly, reverse or swerve. Continue and take the next turn.", ref: "RTT p.51", see: "lane-reasons" },
      { q: "Traffic is heavy and you're finding it hard to move into the next lane. What should you do?",
        o: ["Force your way in", "Slow down and wait for someone to give way to you", "Ride along the lane line until a gap appears", "Use your horn continuously"], a: 1,
        e: "In heavy traffic, slow down and wait for someone to let you in rather than making an abrupt lane change.", ref: "RTT p.51", see: "lane-reasons" },
      { q: "On a road with three lanes in your direction, what is the centre lane for?",
        o: ["Overtaking only", "Slower vehicles", "Turning right", "Faster vehicles"], a: 3,
        e: "Left is for slower vehicles, centre for faster vehicles, and right for overtaking and turning right.", ref: "RTT p.53", see: "lanes-2-3" },
      { q: "Before overtaking, about how far ahead should you confirm the traffic situation?",
        o: ["About 3 seconds", "About 12 seconds", "About 30 seconds", "About 1 minute"], a: 1,
        e: "Check the road ahead for about 12 seconds, roughly the time it takes to complete the overtake.", ref: "RTT p.53", see: "overtake-demo" },
      { q: "Another vehicle is overtaking you. What should you do?",
        o: ["Speed up to keep your position", "Move to the right to block it", "Brake hard immediately", "Slow down and keep left to give it space"], a: 3,
        e: "Slowing down and keeping left gives the overtaking vehicle more room to finish safely.", ref: "RTT p.54", see: "being-overtaken" },
      { q: "Which of these is an unsafe overtake according to the handbook?",
        o: ["Overtaking more than one vehicle at a time", "Overtaking a slow lorry on a clear straight road", "Overtaking after checking your mirror and blind spot", "Overtaking with a safe side clearance"], a: 0,
        e: "You should not overtake more than one vehicle at a time.", ref: "RTT p.55", see: "no-overtake-when" },
      { q: "You hear a siren and see an ambulance's flashing lights behind you as you're on a bridge. What should you do?",
        o: ["Stop on the bridge immediately", "Signal and keep going until you can safely pull over and stop", "Brake hard so it can see you", "Speed up and follow it closely"], a: 1,
        e: "Don't stop on a bridge, bend or hill crest. Signal and continue until you can pull over safely.", ref: "RTT p.50", see: "emergency" },
    ],
  });
})();
