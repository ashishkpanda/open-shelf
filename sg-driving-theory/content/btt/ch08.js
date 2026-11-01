(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc", YEL = "#facc15";
  const ME = "#2563eb";
  const sc = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;

  // A vehicle that travels several legs, pausing between them.
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // Car with all four hazard lights flashing
  const hazardCar = c => S.car(c) + `<g data-a="blink@0+999">${[[19, -10], [19, 10], [-19, -10], [-19, 10]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#f59e0b"/>`).join("")}</g>`;

  // Crossroads centred at 320,180 (roads 120 wide). Lanes: N x=290, S x=350, E y=150, W y=210.
  function xroads() {
    const dash = `stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16"`;
    return S.roadH(180, 120, { centre: false }) + S.roadV(320, 120, { centre: false }) +
      `<line x1="0" y1="180" x2="245" y2="180" ${dash}/><line x1="395" y1="180" x2="640" y2="180" ${dash}/>
       <line x1="320" y1="0" x2="320" y2="105" ${dash}/><line x1="320" y1="255" x2="320" y2="360" ${dash}/>
       <g stroke="${LINE}" stroke-width="4">
         <line x1="262" y1="250" x2="318" y2="250"/><line x1="322" y1="110" x2="378" y2="110"/>
         <line x1="250" y1="122" x2="250" y2="178"/><line x1="390" y1="182" x2="390" y2="238"/></g>`;
  }
  // Yellow box: outline plus criss-cross hatching (our own simple drawing)
  const ybox = (x = 262, y = 122, w = 116, h = 116) => `<g stroke="${YEL}" stroke-width="4" fill="none">
      <rect x="${x}" y="${y}" width="${w}" height="${h}"/>
      <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y + h}"/><line x1="${x + w}" y1="${y}" x2="${x}" y2="${y + h}"/></g>`;
  // Traffic light that is green until `g` seconds, then red
  const tlight = (x, y, g) => `<g transform="translate(${x} ${y})">
      <rect x="-11" y="-26" width="22" height="52" rx="5" fill="#111827" stroke="#0f172a"/>
      <circle cy="-13" r="7" fill="#7f1d1d"/><circle cy="13" r="7" fill="#14532d"/>
      <circle cy="-13" r="7" fill="#ef4444"${A(`show@${g}+999`)}/>
      <circle cy="13" r="7" fill="#22c55e"${A(`show@0+${g}`)}/></g>`;
  const queueN = (xs, ys) => ys.map((y, i) => S.at(xs, y, S.car(["#94a3b8", "#a855f7", "#16a34a"][i % 3]), "", -90)).join("");

  // U-turn sign glyph: up, over to the right, and back down
  const uturnSign = () => sign.square(sign.C.blue,
    `<path d="M-16 32 V-4 A16 16 0 0 1 16 -4 V14" stroke="#fff" stroke-width="10" fill="none"/>
     <polygon points="2,12 30,12 16,34" fill="#fff"/>`);

  SGDT.addChapter("btt", {
    n: 8,
    title: "Expressways, yellow boxes, U-turns, parking, seat belts, lights, alcohol & phones",
    pages: "54–59",
    summary: "Expressway rules, yellow-box junctions, U-turns, where not to park, breakdowns, seat belts, using your lights, drink-driving limits, lorries carrying workers, height limits and phones.",
    targetMin: 8,

    scenes: [
      { id: "intro", title: "Chapter 8", dur: 7,
        text: "This chapter covers a mix of everyday rules: expressways, yellow boxes, U-turns, parking, seat belts, lights, alcohol, lorries, height limits and phones.",
        visual: () => S.title("Chapter 8", "Expressways, yellow boxes, parking & more", "Expressways · yellow boxes · U-turns · parking · seat belts · lights · alcohol · phones") },

      { id: "expressway", title: "Joining an expressway", dur: 15,
        text: "Joining an expressway from the slip road, signal early and blend smoothly into a safe gap, never suddenly. Vehicles whose speed limit is 60 km/h or less, like this lorry, must keep to the left lane.",
        say: "Joining an expressway from the slip road, signal early and blend smoothly into a safe gap, never suddenly. Vehicles whose speed limit is sixty kilometres per hour or less, like this lorry, must keep to the left lane.",
        visual: () => S.grass(
          `<rect x="0" y="110" width="640" height="160" fill="${ROAD}"/>
           <rect x="0" y="245" width="640" height="25" fill="#64748b"/>
           <path d="M700 330 C590 330 540 252 420 248 L380 248" stroke="${ROAD}" stroke-width="44" fill="none"/>
           <line x1="0" y1="113" x2="640" y2="113" stroke="${LINE}" stroke-width="3"/>
           <line x1="0" y1="245" x2="410" y2="245" stroke="${LINE}" stroke-width="3"/>
           <g stroke="${LINE}" stroke-width="2.5" stroke-dasharray="20 14"><line x1="0" y1="155" x2="640" y2="155"/><line x1="0" y1="200" x2="640" y2="200"/></g>` +
          S.route("lor", "M330 222 L60 222") + S.mover("lor", S.lorry(), "move@0+12") +
          S.at(150, 258, sc(0.8, hazardCar("#94a3b8")), "fade@9+0.5", 180) +
          trip("mg", [
            { d: "M700 322 C600 322 540 222 440 222 L400 222", t: [0.5, 3.5], v: S.car(ME, { indicate: "right" }) },
            { d: "M400 222 L330 222", t: [4, 1], v: S.car(ME) },
            { d: "M330 222 C290 222 280 177 240 177 L-40 177", t: [5.5, 4], v: S.car(ME, { indicate: "right" }) }]) +
          S.label(510, 60, "Signal early, merge smoothly", { a: "fade@0.8+0.5" }) +
          S.label(170, 60, "60 km/h vehicles: left lane", { a: "fade@5+0.5" }) +
          S.label(330, 310, "Shoulder: breakdowns & emergencies only", { a: "fade@9.5+0.5", size: 14, bg: "#b91c1c" })) },

      { id: "expressway-rules", title: "Shoulders and who's banned",
        text: "The road shoulder and verge are not extra lanes. Don't drive, move or stop on them unless there's a breakdown, an accident or an emergency. And cycling, skating and walking are all banned on expressways.",
        visual: () => S.compare("Expressway rules", [
          { h: "Shoulder & verge", tone: "info", items: ["No driving, moving or stopping on them", "Except: breakdown, accident or emergency"] },
          { h: "Not allowed on expressways", tone: "bad", items: ["Cycling", "Skating", "Walking"] }], { gap: 3.5 }) },

      { id: "ybox-intro", title: "Yellow boxes: keep the junction clear", dur: 13,
        text: "A yellow box marks a junction that must be kept clear. Driving into it and causing an obstruction is an offence, even if your light is green. This driver went in with nowhere to go, and now blocks the cross traffic.",
        visual: () => S.grass(
          xroads() + ybox() + tlight(230, 290, 4.5) +
          queueN(290, [90, 40, -10]) +
          S.route("yb", "M290 400 L290 172") + S.mover("yb", S.car(ME), "move@0.5+3") +
          S.route("xt", "M-60 150 L215 150") + S.mover("xt", S.car("#f59e0b", { brake: true }), "move@5+2") +
          S.cross(400, 270, "pop@7.2+0.4") +
          S.label(500, 320, "Blocking the box = offence", { a: "fade@7.5+0.5", bg: "#b91c1c" })) },

      { id: "ybox-straight", title: "Exit blocked? Wait at the line", dur: 14,
        text: "So if you're going straight and your exit is blocked, wait behind the stop line. Turning vehicles are treated differently: they may enter even when their exit is blocked for a moment, as long as they won't block other traffic if the lights change.",
        visual: () => S.grass(
          xroads() + ybox() +
          queueN(290, [90, 40, -10]) +
          `<path d="M290 260 L290 170" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 6" fill="none"${A("draw@2.5+1")}/>` +
          S.cross(290, 160, "pop@3.5+0.4") +
          S.route("ws", "M290 400 L290 272") + S.mover("ws", S.car(ME, { brake: true }), "move@0.3+2") +
          S.tick(230, 300, "pop@4.5+0.4") +
          S.label(140, 335, "Going straight: wait here", { a: "fade@4.5+0.5", size: 15 }) +
          S.at(362, 140, S.car("#f59e0b", { indicate: "left" }), "fade@7+0.5", 160) +
          S.label(500, 90, "Turning, not blocking: may enter", { a: "fade@7.5+0.5", size: 14, bg: "#15803d" })) },

      { id: "ybox-right-turn", title: "Waiting in the box to turn right", dur: 14,
        text: "Turning right against oncoming traffic? You may wait inside the yellow box until there's a safe gap. If the lights turn red while you're waiting, complete your turn and clear the box.",
        visual: () => S.grass(
          xroads() + ybox() + tlight(230, 290, 7.5) +
          S.route("o1", "M350 -40 L350 400") + S.mover("o1", S.car("#16a34a"), "move@2+3") +
          S.route("o2", "M350 -40 L350 400") + S.mover("o2", S.car("#a855f7"), "move@4+3") +
          trip("rt", [
            { d: "M290 400 L300 188", t: [0.3, 3], v: S.car(ME, { indicate: "right" }) },
            { d: "M300 188 Q305 150 350 150 L700 150", t: [8, 3], v: S.car(ME, { indicate: "right" }) }]) +
          S.label(140, 60, "Wait in the box for a gap", { a: "fade@3+0.5", size: 15 }) +
          S.label(500, 320, "Lights red? Finish the turn", { a: "fade@7.7+0.5", size: 15, bg: "#b91c1c" })) },

      { id: "ybox-pedestrians", title: "Held up by pedestrians", dur: 12,
        text: "You may also enter the box to turn left or right when pedestrians on the crossing are stopping you from completing the turn. Wait for them to cross, then go.",
        visual: () => S.grass(
          xroads() + ybox() +
          `<g fill="${LINE}">${[128, 144, 160, 176, 192, 208, 224].map(y => `<rect x="206" y="${y}" width="36" height="8"/>`).join("")}</g>` +
          S.route("wk", "M224 95 L224 265") + S.mover("wk", S.walker(), "move@0.8+5") +
          trip("pl", [
            { d: "M290 400 L290 240 Q290 214 268 210", t: [0.3, 2.5], v: S.car(ME, { indicate: "left" }) },
            { d: "M268 210 L-40 210", t: [6.5, 3], v: S.car(ME, { indicate: "left" }) }]) +
          S.label(120, 60, "Wait for walkers to cross", { a: "fade@2.5+0.5", size: 15 }) +
          S.tick(500, 300, "pop@6.5+0.4")) },

      { id: "uturn-where", title: "Where you may U-turn",
        text: "U-turns are only allowed where a U-turn sign is put up. Don't make a U-turn at an intersection, junction or gap in the road divider without one.",
        visual: () => S.signCard(uturnSign(), "U-turn permitted", "Only make a U-turn where this sign is placed.", "No sign means no U-turn: not at junctions, intersections or divider openings.", { kicker: "U-turns" }) },

      { id: "uturn-demo", title: "Making a U-turn safely", dur: 13,
        text: "When you do make one, take it carefully. Roadside trees or hedges can hide oncoming traffic. And watch for vehicles, especially motorcycles, turning together with you on your right.",
        visual: () => S.grass(
          `<rect x="0" y="90" width="640" height="80" fill="${ROAD}"/><rect x="0" y="190" width="640" height="80" fill="${ROAD}"/>
           <rect x="380" y="170" width="60" height="20" fill="${ROAD}"/>
           <g stroke="${LINE}" stroke-width="2.5" stroke-dasharray="20 14"><line x1="0" y1="130" x2="640" y2="130"/><line x1="0" y1="230" x2="640" y2="230"/></g>
           <g fill="#15803d"><circle cx="120" cy="180" r="12"/><circle cx="200" cy="180" r="12"/><circle cx="280" cy="180" r="12"/><circle cx="520" cy="180" r="12"/><circle cx="600" cy="180" r="12"/></g>` +
          S.at(470, 50, sc(0.35, uturnSign()), "pop@0.3+0.5") +
          S.route("bk", "M-40 162 L395 162 A16 16 0 0 1 395 196 L-40 196") + S.mover("bk", S.bike(), "move@0.5+5.5") +
          trip("ut", [
            { d: "M-40 145 L380 145", t: [0.3, 3.5], v: S.car(ME, { indicate: "right" }) },
            { d: "M380 145 A34 34 0 0 1 380 213 L-40 213", t: [5.5, 4.5], v: S.car(ME, { indicate: "right" }) }]) +
          S.label(190, 40, "Watch for motorcycles on your right", { a: "fade@1.2+0.5", size: 15 }) +
          S.label(320, 320, "Trees & hedges can hide oncoming traffic", { a: "fade@6+0.5", size: 15 })) },

      { id: "parking-meaning", title: "What counts as parking",
        text: "First, what does parking mean? It's bringing your vehicle to a stop and leaving it waiting, for anything more than immediately picking up or dropping off passengers.",
        visual: () => S.compare("Parking vs a quick stop", [
          { h: "Not parking", tone: "good", items: ["Stopping just to pick up or let down passengers immediately"] },
          { h: "Parking", tone: "info", items: ["Bringing the vehicle to a stop and leaving it waiting for any other reason"] }], { gap: 2 }) },

      { id: "no-park-distances", title: "No-parking distances", dur: 16,
        text: "Some no-parking zones have exact distances. Don't park within 6 metres of a junction, within 9 metres of a bus stop, measured from its yellow box or the tip of the bus bay, or within 3 metres either side of a fire hydrant.",
        visual: () => S.grass(
          S.roadH(220, 120) + S.roadV(110, 90, { y1: 160 }) +
          `<rect x="155" y="162" width="80" height="24" fill="#dc2626" opacity=".55"${A("fade@1+0.5")}/>
           <rect x="0" y="162" width="65" height="24" fill="#dc2626" opacity=".55"${A("fade@1+0.5")}/>
           <rect x="330" y="162" width="80" height="26" fill="none" stroke="${YEL}" stroke-width="3"/>
           <text x="370" y="180" text-anchor="middle" font-size="12" font-weight="800" fill="${YEL}" font-family="ui-sans-serif,system-ui,sans-serif">BUS</text>
           <rect x="370" y="122" width="4" height="36" fill="#334155"/><rect x="358" y="110" width="28" height="16" rx="3" fill="#1e3a8a"/>
           <rect x="260" y="162" width="70" height="24" fill="#dc2626" opacity=".55"${A("fade@4.5+0.5")}/>
           <rect x="410" y="162" width="70" height="24" fill="#dc2626" opacity=".55"${A("fade@4.5+0.5")}/>
           <rect x="545" y="162" width="60" height="24" fill="#dc2626" opacity=".55"${A("fade@8.5+0.5")}/>
           <g transform="translate(575 145)"><rect x="-7" y="-14" width="14" height="22" rx="4" fill="#dc2626"/><rect x="-11" y="-6" width="22" height="5" fill="#b91c1c"/></g>` +
          S.label(195, 125, "6 m", { a: "pop@1.5+0.4" }) +
          S.label(295, 125, "9 m", { a: "pop@5+0.4" }) + S.label(445, 125, "9 m", { a: "pop@5+0.4" }) +
          S.label(575, 105, "3 m each side", { a: "pop@9+0.4", size: 14 }) +
          S.at(195, 176, S.car("#94a3b8"), "fade@2.5+0.5") + S.cross(195, 230, "pop@3+0.4")) },

      { id: "no-park-places", title: "Where not to park (1)",
        text: "Don't park or wait at a bend, the brow of a hill or a bridge; on a footway or cycle track; near traffic lights or pedestrian crossings; on a main road with fast traffic; opposite another stationary vehicle or roadworks; alongside another vehicle; or blocking an entrance.",
        visual: () => S.points("Don't park or wait…", [
          { t: "At a bend, the brow of a hill or a bridge", icon: "⛰️" },
          { t: "On a footway or cycle track", icon: "🚲" },
          { t: "Near traffic lights or pedestrian crossings", icon: "🚦" },
          { t: "On a main road or one with fast-moving traffic", icon: "💨" },
          { t: "Opposite a stationary vehicle or roadworks, or abreast of another vehicle", icon: "🚧" },
          { t: "Where you'd block any entrance", icon: "🚪" }], { gap: 2.4 }) },

      { id: "no-park-places-2", title: "Where not to park (2)",
        text: "Also don't park facing oncoming traffic; on slip roads, flyovers, underpasses or their ramps; on grass verges or road shoulders; in bus lanes or bus terminuses; at taxi stops or stands unless you're a taxi; or in No Waiting and No Stopping zones.",
        visual: () => S.points("…and not…", [
          { t: "Facing oncoming traffic", icon: "↔️" },
          { t: "On slip roads, flyovers, underpasses or their ramps", icon: "🌉" },
          { t: "On grass verges or road shoulders", icon: "🌿" },
          { t: "In bus lanes or bus terminuses", icon: "🚌" },
          { t: "At taxi stops or taxi stands (unless you're a taxi)", icon: "🚕" },
          { t: "In No Waiting or No Stopping zones", icon: "🚫" }], { gap: 2.4 }) },

      { id: "doors-stopping", title: "Stopping and opening doors", dur: 14,
        text: "When you stop, pull in as close to the edge of the road as you can. Before opening a door, make sure it won't endanger or inconvenience anyone on the road or footpath, and get out on the kerb side whenever possible.",
        visual: () => S.split(
          `<rect x="60" y="0" width="260" height="360" fill="${ROAD}"/><rect x="0" y="0" width="60" height="360" fill="#cbd5e1"/>
           <line x1="190" y1="0" x2="190" y2="360" stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16"/>` +
          S.at(88, 200, S.car(ME), "", -90) +
          S.route("cy", "M135 400 L135 -40") + S.mover("cy", S.bike(), "move@1+4") +
          `<rect x="99" y="186" width="24" height="5" rx="2" fill="#1d4ed8"${A("pop@5.5+0.4")}/>` +
          S.tick(150, 120, "pop@6+0.4"),
          "Stopping & doors", ["Pull in close to the edge of the road", "Check before you open a door: road and footpath", "Get out on the kerb side when possible"], { gap: 3.5 }) },

      { id: "park-checklist", title: "Parking checklist",
        text: "Every time you park: switch off the engine and apply the handbrake. Facing downhill, leave it in reverse gear; facing uphill, in a low gear. Take out the key, lock the steering or set the alarm, close the windows, lock the doors and keep valuables out of sight.",
        visual: () => S.points("Every time you park", [
          { t: "Engine off, handbrake on", icon: "🅿️" },
          { t: "Facing downhill: reverse gear. Facing uphill: low gear", icon: "⛰️" },
          { t: "Remove the ignition key", icon: "🔑" },
          { t: "Lock the steering or set the burglar alarm", icon: "🔒" },
          { t: "Windows up, doors locked, valuables in the boot or out of sight", icon: "👜" }], { gap: 2.8 }) },

      { id: "breakdown", title: "If you break down", dur: 18,
        text: "You can't leave a broken-down vehicle on a public road. Push it into a breakdown bay or as close to the side as possible, switch on your hazard lights even in daylight, put a reflective warning triangle at least 20 metres behind, and arrange a tow straight away.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          trip("bd", [
            { d: "M-40 146 L420 134", t: [0.3, 2.5], v: S.car(ME) },
            { d: "M420 134 L421 134", t: [3, 0.1], v: hazardCar(ME) }]) +
          S.at(220, 134, `<polygon points="0,-14 13,10 -13,10" fill="none" stroke="#dc2626" stroke-width="4"/>`, "pop@5+0.4") +
          `<line x1="225" y1="100" x2="398" y2="100" stroke="#0f172a" stroke-width="2"${A("draw@6+1")}/>` +
          S.label(310, 75, "at least 20 m", { a: "fade@6.5+0.5" }) +
          S.label(420, 290, "Hazard lights on, even by day", { a: "fade@3.5+0.5", size: 15 }) +
          S.label(160, 290, "Arrange a tow right away", { a: "fade@10+0.5", size: 15 })) },

      { id: "seatbelts", title: "Seat belts for everyone",
        text: "Everyone in the vehicle, whatever their age, should be properly belted up. Adults shorter than 1.35 metres should use a booster seat or an approved adjustable seat belt to lower the risk of injury in a crash.",
        visual: () => S.fact("1.35 m", "Shorter than this? Booster seat or approved adjustable belt", "Everyone, of any age, should be properly belted up") },

      { id: "seatbelt-fine", title: "Seat belt penalty",
        text: "Failing to belt up gets you a 120 dollar composition fine and 3 demerit points.",
        visual: () => S.fact("$120 + 3 points", "For not wearing a seat belt", "A composition fine plus demerit points", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "lights-night", title: "Headlights at night",
        text: "Between 7 pm and 7 am you must drive with your headlights on. Always drive well within the distance your lights show, and look out for pedestrians standing on the centre divider. They're very hard to see when oncoming lights dazzle you.",
        visual: () => S.fact("7 pm – 7 am", "Headlights must be on", "Drive within the range of your lights; watch for people on the centre divider", { bg: "bg-slate-800", color: "text-amber-300" }) },

      { id: "lights-beam", title: "High beam and dipping", dur: 17,
        text: "On unlit roads, use your high beam, but dip it when you meet other vehicles or cyclists, and whenever you're driving behind another vehicle. In built-up areas, and when it's raining at night, use dipped headlights.",
        visual: () => S.svg(
          S.roadH(180, 140) +
          `<polygon points="142,150 560,70 560,200" fill="#fde68a" opacity=".35"${A("show@0+5")}/>
           <polygon points="142,150 330,128 330,172" fill="#fde68a" opacity=".45"${A("show@5+999")}/>` +
          S.at(120, 150, S.car(ME), "") +
          S.route("op", "M720 216 L-60 216") +
          S.mover("op", S.car("#f59e0b") + `<polygon points="22,0 110,-18 110,18" fill="#fde68a" opacity=".35"/>`, "move@4+6") +
          S.label(320, 40, "Unlit road: high beam", { a: "show@0+5", bg: YEL, fill: "#0f172a" }) +
          S.label(320, 40, "Vehicle approaching: dip your lights", { a: "show@5+999", bg: YEL, fill: "#0f172a" }) +
          S.label(320, 320, "Following a vehicle? Dip too", { a: "fade@10.5+0.5", bg: YEL, fill: "#0f172a" }), "#0b1220") },

      { id: "lights-dazzle", title: "Dazzle and other light tips",
        text: "If oncoming lights dazzle you, slow down, and stop if you need to. Try not to look straight at them; aim your eyes slightly to the left. Watch for brake lights flashing ahead, and keep interior lights off while driving because they cut your view outside.",
        visual: () => S.points("Seeing at night", [
          { t: "Dazzled? Slow down, stop if necessary", icon: "😵" },
          { t: "Look slightly to the left, not into the lights", icon: "👈" },
          { t: "Watch for brake lights flashing ahead", icon: "🔴" },
          { t: "Interior lights off while driving", icon: "💡" }], { gap: 2.8 }) },

      { id: "lights-day", title: "Lights in the daytime and when parked",
        text: "In daytime rain or poor visibility, switch your headlights on so others can see you; it doesn't affect fuel consumption. Parking on an unlit road at night, leave side or parking lights on. Flash your headlights approaching a blind curve or junction. Motorcyclists keep headlights on all day.",
        visual: () => S.points("More about lights", [
          { t: "Daytime rain or poor visibility: headlights on (no extra fuel)", icon: "🌧️" },
          { t: "Parked on an unlit road at night: side or parking lights on", icon: "🅿️" },
          { t: "Blind curve or junction: flash your headlights", icon: "↪️" },
          { t: "Motorcyclists: headlights on throughout the day", icon: "🏍️" }], { gap: 3 }) },

      { id: "alcohol-limits", title: "Alcohol limits",
        text: "The safest rule is simple: if you drink, don't drive. Even a little alcohol makes you less safe, and the same goes for drugs, even medicine. The legal limits are 80 milligrams of alcohol per 100 millilitres of blood, or 35 micrograms per 100 millilitres of breath.",
        visual: () => S.compare("If you drink, don't drive", [
          { h: "Blood limit", tone: "info", items: ["80 mg of alcohol per 100 ml of blood"] },
          { h: "Breath limit", tone: "info", items: ["35 µg (micrograms) of alcohol per 100 ml of breath"] },
          { h: "Also unsafe", tone: "bad", items: ["Any amount of alcohol", "Drugs, even medicinal ones"] }], { gap: 2.5 }) },

      { id: "alcohol-penalty", title: "Drink-driving penalties",
        text: "Over the limit, you'll be charged in court. You can even be charged below the limit if there's evidence you couldn't control the vehicle because of alcohol. A first offence means a fine of 2,000 to 10,000 dollars, up to 12 months in jail, or both. Repeat offenders face 5,000 to 20,000 dollars and up to 2 years in jail.",
        visual: () => S.compare("Drink driving: charged in court", [
          { h: "First offence", tone: "bad", items: ["Fine of $2,000 – $10,000", "or jail up to 12 months", "or both"] },
          { h: "Repeat offender", tone: "bad", items: ["Fine of $5,000 – $20,000", "and jail up to 2 years"] },
          { h: "Below the limit?", tone: "info", items: ["Can still be charged if alcohol left you unable to control the vehicle"] }], { gap: 3.5 }) },

      { id: "lorry-workers", title: "Lorries carrying workers",
        text: "Lorries carrying workers on the deck need canopies and higher side railings. The front passenger seats in the cabin must be filled first. A Maximum Passenger Capacity label, on the right side of the rear tailboard, shows how many workers can ride when the deck is empty.",
        visual: () => S.points("Carrying workers in a lorry", [
          { t: "Canopy and higher side railings fitted", icon: "🛻" },
          { t: "Fill the cabin's front passenger seats first", icon: "💺" },
          { t: "MPC label on the right side of the rear tailboard", icon: "🏷️" }], { gap: 3.5 }) },

      { id: "lorry-workers-2", title: "Seating, space and speed",
        text: "Workers must sit properly, no higher than 1.1 metres above the deck, with at least 0.372 square metres, or 4 square feet, each. Fewer workers if goods take up space. Top speed is 60 km/h or the road limit, whichever is lower. Any load must always be securely fastened.",
        say: "Workers must sit properly, no higher than 1.1 metres above the deck, with at least 0.372 square metres, or 4 square feet, each. Fewer workers if goods take up space. Top speed is sixty kilometres per hour or the road limit, whichever is lower. Any load must always be securely fastened.",
        visual: () => S.points("On the deck", [
          { t: "Seated height: no more than 1.1 m above the deck", icon: "📏" },
          { t: "At least 0.372 m² (4 sq ft) per seated worker, less space if goods are carried", icon: "⬛" },
          { t: "Max 60 km/h, or the road limit if lower", icon: "🔢" },
          { t: "Loads always securely fastened", icon: "🪢" }], { gap: 3 }) },

      { id: "height", title: "Height limits",
        text: "Driving a vehicle over 4.5 metres tall without a police escort is an offence. To avoid hitting overhead structures: check your height, plan your route, obey speed and height limits, and if you're diverted, lost or find a structure too low, stop and find another way.",
        visual: () => S.fact("4.5 m", "Taller than this? Police escort required", "Check height · plan your route · obey limits · stop and re-route if diverted, lost or blocked") },

      { id: "phone-use", title: "Phones while driving",
        text: "Using a mobile communication device while driving is an offence. Using means holding it in at least one hand while working any of its functions: calls, messages, documents, pictures, audio or video, or the internet. That covers phones, tablets, walkie-talkies and handheld gaming consoles.",
        visual: () => S.compare("\"Using\" a device", [
          { h: "Means", tone: "info", items: ["Holding it in at least one hand", "while operating any of its functions"] },
          { h: "Functions include", tone: "info", items: ["Calls and messages", "Documents, images, audio, video", "Internet access"] },
          { h: "Devices", tone: "info", items: ["Phones, tablets", "Walkie-talkies", "Handheld gaming consoles"] }], { gap: 2.5 }) },

      { id: "phone-rule", title: "The three conditions",
        text: "An offence needs all three: a hand holding the device, any function being used, and the vehicle moving. Hands-free headsets are fine, unless you're holding the device too. If you must use it, drive somewhere safe like a car park and stop first.",
        visual: () => S.points("Offence = all three together", [
          { t: "At least one hand holding the device", icon: "✋" },
          { t: "Using any of its functions", icon: "📱" },
          { t: "Vehicle in motion", icon: "🚗" },
          { t: "Hands-free headset: OK, if you're not holding the device", icon: "🎧" }], { gap: 2.6 }) },

      { id: "phone-penalty", title: "Phone penalties",
        text: "A driver caught using a device is charged in court: a fine of up to 1,000 dollars, up to 6 months in jail, or both, and their licence is likely to be disqualified. Cyclists, on a bicycle or power-assisted bicycle, can be fined 75 dollars.",
        visual: () => S.compare("Penalties", [
          { h: "Drivers", tone: "bad", items: ["Charged in court", "Fine up to $1,000, jail up to 6 months, or both", "Licence likely disqualified"] },
          { h: "Cyclists (bicycle or PAB)", tone: "bad", items: ["$75 fine"] }], { gap: 3 }) },

      { id: "recap", title: "Recap",
        text: "Recap. Slow vehicles keep left on expressways. Never block a yellow box. U-turn only at a sign. Remember 6, 9 and 3 metres for parking. Belt up. Headlights from 7 pm to 7 am. Blood limit 80, breath limit 35. And never hold your phone while driving.",
        visual: () => S.points("Chapter 8 recap", [
          { t: "Expressway: 60 km/h vehicles keep left; shoulder for emergencies", icon: "🛣️" },
          { t: "Yellow box: don't enter unless you can clear it (turning exceptions)", icon: "🟨" },
          { t: "No parking: 6 m junction · 9 m bus stop · 3 m hydrant", icon: "🅿️" },
          { t: "Belt up ($120 + 3 points) · lights 7 pm–7 am", icon: "💡" },
          { t: "Alcohol: 80 mg blood / 35 µg breath · no hand-held phone", icon: "🚫" }], { gap: 2.4 }) },
    ],

    checkpoints: [
      { after: "no-park-distances",
        q: "Which driver is allowed to wait inside a yellow-box junction?",
        o: ["A driver going straight whose exit is jammed", "A driver dropping off a passenger", "A driver turning right who is waiting for oncoming traffic to clear", "Any driver who entered on a green light"], a: 2,
        e: "Right-turners may wait in the box for a gap in oncoming traffic. Going straight into a jammed exit causes an obstruction, even on green.",
        ref: "BTT p.55" },
      { after: "recap",
        q: "A driver's phone sits in a dashboard holder. They take a call through a wireless headset without touching the phone while driving. Is this an offence?",
        o: ["Yes, any call while driving is an offence", "Yes, unless the car is on an expressway", "Only if the call lasts more than a minute", "No, hands-free use is acceptable when the device isn't held"], a: 3,
        e: "The offence needs a hand holding the device. Using a hands-free headset is fine as long as you aren't holding the device.",
        ref: "BTT p.59" },
    ],

    cards: [
      { f: "Expressway shoulder: when can you use it?", b: "Only for a breakdown, accident or emergency.", ref: "BTT p.54" },
      { f: "Expressway lane for vehicles limited to 60 km/h or less?", b: "The left-hand lane.", ref: "BTT p.54" },
      { f: "Banned on expressways?", b: "Cycling, skating and walking.", ref: "BTT p.54" },
      { f: "Yellow box: the basic rule?", b: "Don't enter and cause an obstruction, even on a green light.", ref: "BTT p.54" },
      { f: "Turning right in a yellow box and the lights turn red?", b: "Complete your turn and clear the box.", ref: "BTT p.55" },
      { f: "Where may you U-turn?", b: "Only where a U-turn sign is located.", ref: "BTT p.56" },
      { f: "No-parking distances?", b: "6 m from a junction · 9 m from a bus stop · 3 m either side of a fire hydrant.", ref: "BTT p.56" },
      { f: "Parked facing downhill / uphill: which gear?", b: "Downhill: reverse. Uphill: low gear.", ref: "BTT p.56" },
      { f: "Breakdown: where does the warning triangle go?", b: "At least 20 m behind the vehicle, with hazard lights on even by day.", ref: "BTT p.56" },
      { f: "Penalty for not wearing a seat belt?", b: "$120 composition fine and 3 demerit points.", ref: "BTT p.57" },
      { f: "When must headlights be on?", b: "At night, 7 pm to 7 am, and in daytime rain or poor visibility.", ref: "BTT p.57" },
      { f: "Legal alcohol limits?", b: "80 mg per 100 ml of blood; 35 µg per 100 ml of breath.", ref: "BTT p.58" },
      { f: "Height needing a police escort?", b: "Overall height over 4.5 m.", ref: "BTT p.58" },
      { f: "Phone offence: the 3 conditions?", b: "Holding it in at least one hand + using any function + vehicle moving.", ref: "BTT p.59" },
    ],

    questions: [
      { q: "When may you drive or stop on the shoulder of an expressway?",
        o: ["To overtake slow traffic", "Only for a breakdown, accident or emergency", "To answer a phone call", "Whenever traffic is jammed"], a: 1,
        e: "The shoulder and verge are only for breakdowns, accidents and emergencies.", ref: "BTT p.54", see: "expressway-rules" },
      { q: "Which vehicles must use the left-hand lane of an expressway?",
        o: ["Vehicles with a speed limit of 60 km/h and below", "All private cars", "Taxis only", "Any vehicle with passengers"], a: 0,
        e: "Vehicles limited to 60 km/h or less must be driven in the expressway's left lane.", ref: "BTT p.54", see: "expressway" },
      { q: "Which of these is permitted on an expressway?",
        o: ["Cycling along the left lane", "Skating on the shoulder", "Walking to a nearby exit", "Driving a car in the correct lane"], a: 3,
        e: "Cycling, skating and walking are all prohibited on expressways.", ref: "BTT p.54", see: "expressway-rules" },
      { q: "Your light is green, but the road beyond a yellow-box junction is jammed and you're going straight. What should you do?",
        o: ["Enter the box and wait there", "Sound your horn to clear the jam", "Wait behind the stop line until your exit is clear", "Go through quickly before the light changes"], a: 2,
        e: "Entering the box and causing an obstruction is an offence even on green, so wait behind the stop line.", ref: "BTT p.54", see: "ybox-straight" },
      { q: "You're waiting in a yellow box to turn right when the lights turn red. What should you do?",
        o: ["Complete your turn and clear the box", "Reverse back behind the stop line", "Stay put until the next green light", "Switch on your hazard lights and wait"], a: 0,
        e: "Right-turners waiting for oncoming traffic should complete the turn and clear the box if the lights turn red.", ref: "BTT p.55", see: "ybox-right-turn" },
      { q: "You're turning left at a yellow-box junction and pedestrians on the crossing stop you finishing the turn. May you enter the box?",
        o: ["No, never enter until the crossing is empty", "Only if the lights are amber", "Only if a police officer waves you in", "Yes, you may enter and wait for them to cross"], a: 3,
        e: "Drivers turning left or right may enter the box when pedestrians on the crossings are preventing the turn.", ref: "BTT p.55", see: "ybox-pedestrians" },
      { q: "Where are you allowed to make a U-turn?",
        o: ["At any junction when traffic is light", "Through any opening in the road divider", "Only where a U-turn sign is located", "At any intersection with traffic lights"], a: 2,
        e: "U-turns are only allowed where a U-turn sign is placed.", ref: "BTT p.56", see: "uturn-where" },
      { q: "While making a U-turn, which road users should you especially watch for?",
        o: ["Pedestrians on the footpath behind you", "Motorcycles turning together with you on your right", "Parked cars on your left", "Buses at the next bus stop"], a: 1,
        e: "Vehicles, especially motorcycles, may be turning alongside you on your right during a U-turn.", ref: "BTT p.56", see: "uturn-demo" },
      { q: "Within what distance of a road junction must you not park?",
        o: ["3 metres", "9 metres", "15 metres", "6 metres"], a: 3,
        e: "Don't park within 6 m (20 ft) of a junction or intersection.", ref: "BTT p.56", see: "no-park-distances" },
      { q: "Within what distance of a bus stop must you not park?",
        o: ["9 metres", "3 metres", "6 metres", "20 metres"], a: 0,
        e: "The no-parking zone is 9 m (30 ft) from a bus stop, measured from the yellow box edge or the tip of the bus bay.", ref: "BTT p.56", see: "no-park-distances" },
      { q: "How close to a fire hydrant may you park?",
        o: ["Right next to it if you stay in the car", "No closer than 3 metres on either side", "No closer than 1 metre in front", "No closer than 9 metres behind"], a: 1,
        e: "Keep at least 3 m (10 ft) clear on either side of a fire hydrant.", ref: "BTT p.56", see: "no-park-distances" },
      { q: "Which of these counts as 'parking'?",
        o: ["Stopping briefly to let a passenger out", "Waiting at a red traffic light", "Leaving your vehicle stationary and waiting, beyond immediately picking up or dropping off passengers", "Slowing down in a traffic jam"], a: 2,
        e: "Parking means stopping and letting the vehicle wait for anything other than immediately picking up or setting down passengers.", ref: "BTT p.56", see: "parking-meaning" },
      { q: "You park on a slope facing downhill. Which gear should you leave the car in?",
        o: ["Neutral", "Reverse gear", "A low forward gear", "Top gear"], a: 1,
        e: "Facing downhill, leave it in reverse; facing uphill, leave it in a low gear.", ref: "BTT p.56", see: "park-checklist" },
      { q: "Your car breaks down on the road. Where should the reflective warning triangle go?",
        o: ["At least 20 metres behind the vehicle", "Directly behind the rear bumper", "At least 5 metres in front", "On the roof of the car"], a: 0,
        e: "Place a reflective warning triangle at least 20 m behind, switch on hazard lights and arrange a tow at once.", ref: "BTT p.56", see: "breakdown" },
      { q: "What is the penalty for failing to wear a seat belt?",
        o: ["A $70 fine only", "A warning letter", "A $200 fine and 6 demerit points", "A $120 composition fine and 3 demerit points"], a: 3,
        e: "Not belting up carries a $120 composition fine and 3 demerit points.", ref: "BTT p.57", see: "seatbelt-fine" },
      { q: "Between which hours must you drive with your headlights on?",
        o: ["6 pm to 6 am", "8 pm to 6 am", "7 pm to 7 am", "Only from midnight to dawn"], a: 2,
        e: "At night, defined as 7.00 pm to 7.00 am, headlights must be on.", ref: "BTT p.57", see: "lights-night" },
      { q: "You're on an unlit road using high beam and a car approaches from the opposite direction. What should you do?",
        o: ["Keep high beam on so you can see it", "Dip your headlights", "Switch your headlights off", "Flash your high beam repeatedly"], a: 1,
        e: "On unlit roads use high beam, but dip when meeting other vehicles and cyclists.", ref: "BTT p.57", see: "lights-beam" },
      { q: "What is the legal limit for alcohol in your breath?",
        o: ["80 µg per 100 ml of breath", "35 µg per 100 ml of breath", "35 mg per 100 ml of breath", "50 µg per 100 ml of breath"], a: 1,
        e: "The breath limit is 35 micrograms of alcohol per 100 ml of breath. The blood limit is 80 mg per 100 ml.", ref: "BTT p.58", see: "alcohol-limits" },
      { q: "A lorry is carrying workers on its carriage deck. What is its maximum speed?",
        o: ["50 km/h", "70 km/h", "Whatever the road's posted limit is", "60 km/h, or the posted road limit if that is lower"], a: 3,
        e: "With workers on the deck, the lorry must not exceed 60 km/h or the posted limit, whichever is lower.", ref: "BTT p.58", see: "lorry-workers-2" },
      { q: "What is the maximum penalty for a driver caught using a hand-held phone while driving?",
        o: ["A fine of up to $1,000, jail of up to 6 months, or both", "A $75 fine", "A $120 fine and 3 demerit points", "A warning only for a first offence"], a: 0,
        e: "It's a court charge: a fine up to $1,000, up to 6 months' jail, or both, and the licence is likely to be disqualified. The $75 fine is for cyclists.", ref: "BTT p.59", see: "phone-penalty" },
    ],
  });
})();
