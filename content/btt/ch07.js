(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc";
  const sc = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;
  const ME = "#2563eb";
  // point on a circle (for roundabout paths), angle in degrees, screen coords (clockwise = increasing angle)
  const pt = (r, deg, cx = 320, cy = 150) =>
    `${(cx + r * Math.cos(deg * Math.PI / 180)).toFixed(1)} ${(cy + r * Math.sin(deg * Math.PI / 180)).toFixed(1)}`;

  // A vehicle that travels several legs, pausing between them.
  // legs: [{ d: pathData, t: [start, duration], v: vehicleSvg }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // Crossroads centred at 320,180; both roads 120 wide.
  // Lanes: northbound x=290, southbound x=350, eastbound y=150, westbound y=210.
  function xroads() {
    const dash = `stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16"`;
    return S.roadH(180, 120, { centre: false }) + S.roadV(320, 120, { centre: false }) +
      `<line x1="0" y1="180" x2="245" y2="180" ${dash}/><line x1="395" y1="180" x2="640" y2="180" ${dash}/>
       <line x1="320" y1="0" x2="320" y2="105" ${dash}/><line x1="320" y1="255" x2="320" y2="360" ${dash}/>
       <g stroke="${LINE}" stroke-width="3" stroke-dasharray="8 6">
         <line x1="262" y1="246" x2="318" y2="246"/><line x1="322" y1="114" x2="378" y2="114"/>
         <line x1="254" y1="122" x2="254" y2="178"/><line x1="386" y1="182" x2="386" y2="238"/></g>`;
  }

  // Multi-lane one-direction road (eastbound). top y, n lanes, lane width w.
  function lanesH(y0, n, w, o = {}) {
    let s = `<rect x="0" y="${y0}" width="640" height="${n * w}" fill="${ROAD}"/>
      <line x1="0" y1="${y0 + 3}" x2="640" y2="${y0 + 3}" stroke="${LINE}" stroke-width="2"/>
      <line x1="0" y1="${y0 + n * w - 3}" x2="640" y2="${y0 + n * w - 3}" stroke="${LINE}" stroke-width="2"/>`;
    for (let i = 1; i < n; i++)
      s += `<line x1="0" y1="${y0 + i * w}" x2="${o.x1 ?? 640}" y2="${y0 + i * w}" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="20 14"/>`;
    return s;
  }
  const laneArrow = (x, y, kind) => {
    if (kind === "straight") return S.at(x, y, sign.arrow(90, { fill: LINE, scale: 0.45 }));
    return S.at(x, y, `<g transform="rotate(90) scale(0.42)">${sign.bendArrow(kind, { stroke: LINE })}</g>`);
  };

  // Roundabout centred at 320,150: ring radius 100, island 38, arms 132 wide.
  // Bottom approach lanes (northbound): A x=265, B x=287, C x=309.
  function roundabout() {
    const dash = `stroke="${LINE}" stroke-width="2.5" stroke-dasharray="14 10"`;
    return `<rect x="254" y="0" width="132" height="360" fill="${ROAD}"/>
      <rect x="0" y="84" width="640" height="132" fill="${ROAD}"/>
      <circle cx="320" cy="150" r="100" fill="${ROAD}"/>
      <circle cx="320" cy="150" r="38" fill="#4ade80" stroke="${LINE}" stroke-width="3"/>
      <line x1="320" y1="262" x2="320" y2="360" stroke="${LINE}" stroke-width="3"/>
      <line x1="320" y1="0" x2="320" y2="40" stroke="${LINE}" stroke-width="3"/>
      <line x1="0" y1="150" x2="210" y2="150" stroke="${LINE}" stroke-width="3"/>
      <line x1="430" y1="150" x2="640" y2="150" stroke="${LINE}" stroke-width="3"/>
      <line x1="276" y1="262" x2="276" y2="360" ${dash}/><line x1="298" y1="262" x2="298" y2="360" ${dash}/>
      <line x1="256" y1="254" x2="318" y2="254" stroke="${LINE}" stroke-width="3" stroke-dasharray="7 5"/>`;
  }
  const rbCar = (c, o) => sc(0.75, S.car(c, o));

  // Bend road for the split layout (320x360)
  const bend = `<path d="M100 380 C100 170 250 190 250 -20" stroke="${ROAD}" stroke-width="110" fill="none"/>
    <path d="M100 380 C100 170 250 190 250 -20" stroke="${LINE}" stroke-width="3" fill="none"/>`;

  SGDT.addChapter("btt", {
    n: 7,
    title: "Keep-left, lanes, overtaking, speed limits, give-way & roundabouts",
    pages: "50–53",
    summary: "Keeping left, choosing the right lane, overtaking safely, speed limits, who gives way at junctions and how to use a roundabout.",
    targetMin: 8,

    scenes: [
      { id: "intro", title: "Chapter 7", dur: 7,
        text: "This chapter is about where to put your car on the road: keeping left, using lanes, overtaking, speed limits, and who goes first at junctions and roundabouts.",
        visual: () => S.title("Chapter 7", "Lanes, overtaking, speed & give-way", "Keep left · lane discipline · overtaking · 50 km/h · uncontrolled junctions · roundabouts") },

      { id: "keep-left", title: "The keep-left rule", dur: 15,
        text: "On a two-way road, stay well over to the left, as close to the edge as is practical. Only move out when you are overtaking or turning right. Sitting in the middle of the road is hogging it, and the same rule applies on dual carriageways.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("kl", "M-40 140 L700 140") + S.mover("kl", S.car(ME), "move@0.5+7") +
          S.route("on", "M700 216 L-60 216") + S.mover("on", S.car("#f59e0b"), "move@1+6") +
          S.at(470, 178, S.car("#94a3b8"), "fade@4+0.5") +
          S.cross(470, 140, "pop@4.6+0.4") +
          S.label(150, 70, "Keep well to the left", { a: "fade@1.5+0.5" }) +
          S.label(470, 290, "Don't hog the middle", { a: "fade@5+0.5", bg: "#b91c1c" })) },

      { id: "centre-line", title: "Never cross the centre line blind", dur: 13,
        text: "Never cross the centre line on a bend, near the top of a rise, or anywhere you can't clearly see the road ahead. An oncoming vehicle can appear with no warning at all.",
        visual: () => S.split(
          bend +
          `<g fill="#15803d"><circle cx="205" cy="250" r="26"/><circle cx="230" cy="285" r="22"/><circle cx="185" cy="290" r="20"/></g>` +
          S.at(78, 300, S.car(ME), "", -90) +
          S.at(268, 40, S.car("#dc2626"), "fade@3+0.6", 95) +
          `<path d="M78 278 C 95 220 140 190 170 150" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 6" fill="none"${A("draw@1+1.5")}/>` +
          S.cross(170, 140, "pop@4+0.4"),
          "Don't cross the centre line…", ["On a bend or corner", "Near the crest of a rise", "Anywhere you can't see clearly ahead"]) },

      { id: "obstruction", title: "Passing an obstruction", dur: 12,
        text: "Sometimes roadworks or parked vehicles block your side. Before moving right to get past, make extra sure your path is safe and clear. On a narrow road you may cross the centre line to do this.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.at(345, 146, S.lorry("#64748b"), "") +
          S.route("oc", "M700 214 L-60 214") + S.mover("oc", S.car("#f59e0b"), "move@0.5+4") +
          trip("ob", [
            { d: "M-40 146 L250 146", t: [0.3, 3], v: S.car(ME, { brake: true }) },
            { d: "M250 146 C290 146 290 208 330 208 L370 208 C410 208 410 146 450 146 L700 146", t: [5.2, 4.5], v: S.car(ME, { indicate: "right" }) }]) +
          S.label(240, 70, "Wait until it's clear", { a: "fade@2+0.5" }) +
          S.tick(390, 280, "pop@5.4+0.4")) },

      { id: "lane-discipline", title: "Lane discipline",
        text: "Arrows painted in a lane are instructions, so follow them. Change lanes smoothly, never suddenly, and always signal early so others know your plan. In a jam, don't jump the queue by squeezing between lanes. Be patient.",
        visual: () => S.points("Lane discipline", [
          { t: "Obey the arrows marked in your lane", icon: "⬆️" },
          { t: "Signal well before changing lanes", icon: "💡" },
          { t: "Never swerve across suddenly", icon: "⚠️" },
          { t: "In a jam, don't jump the queue: be patient", icon: "🚗" }], { gap: 2.6 }) },

      { id: "lane-early", title: "Choose your lane early", dur: 12,
        text: "Get into the correct lane well before you reach a junction, for the direction you want to go. Here the driver wants to turn right, so they move across early, one lane at a time, signalling first.",
        visual: () => S.grass(
          lanesH(105, 3, 50, { x1: 560 }) +
          `<rect x="560" y="105" width="80" height="150" fill="#64748b"/>
           <line x1="556" y1="105" x2="556" y2="255" stroke="${LINE}" stroke-width="4"/>` +
          laneArrow(480, 130, "left") + laneArrow(480, 180, "straight") + laneArrow(480, 230, "right") +
          S.route("le", "M-40 130 L60 130 C110 130 110 180 160 180 L200 180 C250 180 250 230 300 230 L520 230") +
          S.mover("le", S.car(ME, { indicate: "right" }), "move@0.5+7") +
          S.label(220, 60, "Turning right? Move over early", { a: "fade@1+0.5" })) },

      { id: "multi-lane", title: "Two-lane and three-lane roads", dur: 16,
        text: "On a two-lane carriageway, keep to the left lane unless you're overtaking. On three lanes, you may stay in the centre lane when the left lane has slower vehicles in it. The right-hand lane is only for overtaking and for emergency vehicles.",
        visual: () => S.grass(
          lanesH(105, 3, 50) +
          S.at(110, 130, S.lorry(), "") + S.at(200, 180, S.car(ME), "") + S.at(90, 230, S.car("#94a3b8"), "") +
          S.label(440, 130, "Left: slower traffic", { a: "fade@2+0.5", size: 15 }) +
          S.label(440, 180, "Centre: OK if left lane is slow", { a: "fade@5+0.5", size: 15 }) +
          S.label(440, 230, "Right: overtaking & emergency only", { a: "fade@9+0.5", size: 15, bg: "#b91c1c" })) },

      { id: "overtake-safe", title: "When to overtake",
        text: "Only overtake if you can do it without putting yourself or anyone else at risk. Take extra care at night, in heavy rain and in mist. When you can't see well, it's much harder to judge speed and distance.",
        visual: () => S.compare("Overtake only when it's safe", [
          { h: "Ask yourself", tone: "info", items: ["Can I pass without endangering anyone?", "Can I see far enough ahead?", "If in doubt: don't"] },
          { h: "Extra care", tone: "bad", items: ["At night", "In heavy rain", "In mist", "Speed and distance are harder to judge"] }]) },

      { id: "overtake-steps", title: "The 12 overtaking steps",
        text: "There's a proper sequence. Check ahead, check behind, signal right, check your blind spot, move right, accelerate, and tap the horn only if needed. Then check your mirror, signal left, move left, cancel the signal and resume normal speed.",
        visual: () => S.compare("Overtaking in 12 steps", [
          { h: "Going out and past", tone: "info", items: ["1 Check traffic ahead", "2 Check traffic behind", "3 Signal right", "4 Check blind spot", "5 Move right", "6 Accelerate", "7 Tap horn (if necessary)"] },
          { h: "Coming back in", tone: "good", items: ["8 Check mirror", "9 Signal left", "10 Move left", "11 Cancel signal", "12 Resume normal speed"] }], { gap: 3 }) },

      { id: "overtake-demo", title: "Overtaking on the right", dur: 14,
        text: "Watch it in action. Overtake on the right, pass with a good margin, and once the lorry is well behind you, signal left and move back without cutting in.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("lo", "M150 146 L400 146") + S.mover("lo", S.lorry(), "move@0+10.5") +
          trip("ov", [
            { d: "M-40 146 L60 146", t: [0.3, 2.2], v: S.car(ME) },
            { d: "M60 146 L100 146", t: [2.5, 1.5], v: S.car(ME, { indicate: "right" }) },
            { d: "M100 146 C150 146 160 214 210 214 L470 214", t: [4, 4], v: S.car(ME, { indicate: "right" }) },
            { d: "M470 214 C510 214 520 146 570 146", t: [8, 2], v: S.car(ME, { indicate: "left" }) },
            { d: "M570 146 L700 146", t: [10.5, 2], v: S.car(ME) }]) +
          S.label(320, 50, "1–2  Check ahead & behind", { a: "show@0+2.5" }) +
          S.label(320, 50, "3–4  Signal right, check blind spot", { a: "show@2.5+1.5" }) +
          S.label(320, 50, "5–7  Move out & accelerate past", { a: "show@4+4" }) +
          S.label(320, 50, "8–10  Mirror, signal left, move back", { a: "show@8+2.5" }) +
          S.label(320, 50, "11–12  Cancel signal, normal speed", { a: "show@10.5+99" })) },

      { id: "overtake-left", title: "When you may pass on the left",
        text: "Overtake on the right as a rule. You may pass on the left only when the driver ahead has signalled a right turn, when you are turning left at a junction, when queues on your right are moving slower than yours, or on a one-way street, but not a dual carriageway.",
        visual: () => S.points("Passing on the LEFT is allowed only when…", [
          { t: "The driver in front has signalled to turn right", icon: "➡️" },
          { t: "You want to turn left at a junction", icon: "⬅️" },
          { t: "Traffic is queuing and lanes on your right are moving slower than yours", icon: "🐢" },
          { t: "On a one-way street (not a dual carriageway)", icon: "↕️" }], { gap: 3 }) },

      { id: "overtake-left-demo", title: "Passing a right-turner", dur: 11,
        text: "For example, this car has stopped just left of the centre line, signalling to turn right. You may carefully pass it on its left.",
        visual: () => S.grass(
          S.roadH(150, 120) + S.roadV(450, 100, { y0: 210 }) +
          trip("rt", [
            { d: "M330 136 L420 136", t: [0, 0.1], v: S.car("#f59e0b", { indicate: "right" }) },
            { d: "M420 136 C470 136 475 200 475 250 L475 400", t: [7, 3], v: S.car("#f59e0b", { indicate: "right" }) }]) +
          S.route("pl", "M-40 106 L700 106") + S.mover("pl", S.car(ME), "move@1+5.5") +
          S.label(420, 40, "Signalling right: OK to pass on its left", { a: "fade@1.5+0.5", size: 15 }) +
          S.tick(560, 250, "pop@5+0.4")) },

      { id: "after-overtake", title: "Moving back in", dur: 11,
        text: "After overtaking, return to your proper lane as soon as it's safe, but never cut in sharply in front of the vehicle you've just passed.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.at(250, 146, S.lorry(), "") +
          `<path d="M150 214 L330 214 C400 214 420 146 500 146 L620 146" stroke="#16a34a" stroke-width="5" fill="none"${A("draw@1+2")}/>
           <path d="M150 214 L300 214 C320 214 320 146 345 146" stroke="#dc2626" stroke-width="5" stroke-dasharray="9 6" fill="none"${A("draw@4+1.5")}/>` +
          S.label(530, 80, "Return when safe", { a: "fade@2.5+0.5", bg: "#15803d" }) +
          S.label(330, 290, "Don't cut in sharply", { a: "fade@5.5+0.5", bg: "#b91c1c" })) },

      { id: "no-overtake-places", title: "Places not to overtake",
        text: "Never overtake when you're at, or coming up to, a pedestrian crossing, a road junction, a corner or bend, the brow of a hill, or double white lines.",
        visual: () => S.points("No overtaking at or near…", [
          { t: "A pedestrian crossing", icon: "🚶" },
          { t: "A road junction", icon: "✚" },
          { t: "A corner or bend", icon: "↪️" },
          { t: "The brow of a hill", icon: "⛰️" },
          { t: "Double white lines", icon: "‖" }], { gap: 1.8 }) },

      { id: "no-overtake-when", title: "Other times not to overtake",
        text: "Don't overtake where the road narrows, if it would force another vehicle to swerve or slow down, or if you're in any doubt. And when someone is overtaking you, don't speed up. Ease off if needed so they can get past.",
        visual: () => S.compare("", [
          { h: "Don't overtake…", tone: "bad", items: ["Where the road narrows", "If it would make another vehicle swerve or slow down", "If you're in any doubt"] },
          { h: "Being overtaken?", tone: "good", items: ["Don't increase your speed", "Slow down if necessary to let them pass"] }], { gap: 4 }) },

      { id: "danger-cases", title: "Especially dangerous overtakes",
        text: "Three situations are especially dangerous. Don't overtake when the car ahead is about to overtake the one in front of it, when it's moving from the left to the right lane to turn right, or when you'd have to drive into the path of oncoming traffic.",
        visual: () => S.points("Never attempt to overtake when…", [
          { t: "The car ahead is about to overtake the car in front of it", icon: "🚗" },
          { t: "The car ahead is moving from the left to the right lane to turn right", icon: "↗️" },
          { t: "You'd have to enter the path of oncoming traffic", icon: "⛔" }], { gap: 3.2 }) },

      { id: "road-hogging", title: "Road-hogging", dur: 21,
        text: "Road-hogging means driving unreasonably slowly, especially in the right lane or the middle of the road. It holds up traffic and tempts others to pass dangerously on your left. Slow vehicles, like small motorcycles, goods vehicles and lorries, should keep left. Use the right lane only to overtake, turn right or make a U-turn.",
        visual: () => S.grass(
          lanesH(120, 2, 60) +
          S.route("hg", "M300 210 L420 210") + S.mover("hg", S.car("#94a3b8"), "move@0+12") +
          S.at(220, 210, S.car("#f59e0b"), "") + S.at(150, 210, S.car("#16a34a"), "") + S.at(80, 210, S.lorry(), "") +
          S.route("pass", "M-40 150 L700 150") + S.mover("pass", S.car("#dc2626"), "move@6+4") +
          S.label(360, 280, "Crawling in the right lane = road-hogging", { a: "fade@1.5+0.5", size: 15, bg: "#b91c1c" }) +
          S.label(330, 70, "Others may pass dangerously on the left", { a: "fade@7+0.5", size: 15 })) },

      { id: "speed-default", title: "Default speed limit",
        text: "Unless a sign says otherwise, every road in Singapore has a speed limit of 50 km/h.",
        say: "Unless a sign says otherwise, every road in Singapore has a speed limit of fifty kilometres per hour.",
        visual: () => S.fact("50 km/h", "Default speed limit on all roads", "Applies unless signs show a different limit") },

      { id: "speed-lesser", title: "Road limit vs vehicle limit",
        text: "Some vehicles have their own speed limit too. Always keep to whichever is lower, the road's limit or your vehicle's. And whenever you see a Reduce Speed Now sign, slow down straight away.",
        visual: () => S.split(
          S.at(90, 110, sc(0.8, sign.prohibit(sign.txt("70", { size: 40, y: 14 }))), "pop@0.5+0.5") +
          S.text(90, 180, "Road limit", { size: 18, a: "fade@0.8+0.4" }) +
          S.at(230, 110, sc(0.8, `<circle r="50" fill="#fff" stroke="#0f172a" stroke-width="3"/>` + sign.txt("60", { size: 40, y: 14 })), "pop@1.5+0.5") +
          S.text(230, 180, "Vehicle limit", { size: 18, a: "fade@1.8+0.4" }) +
          S.text(160, 270, "You drive at: 60", { size: 28, weight: 800, fill: "#15803d", a: "pop@3+0.5" }),
          "Whichever is lower", ["Never exceed your vehicle's limit or the road's limit, whichever is less", "Always obey a \"Reduce Speed Now\" sign"], { start: 3.5, gap: 3 }) },

      { id: "major-road", title: "Joining a major road", dur: 13,
        text: "When you come to a junction with a major road, slow down gradually and give way to the traffic on it. If there's a STOP sign, you must stop before the stop line.",
        visual: () => S.grass(
          S.roadH(150, 120) + S.roadV(320, 100, { y0: 210 }) +
          `<line x1="272" y1="216" x2="318" y2="216" stroke="${LINE}" stroke-width="5"/>` +
          S.at(400, 285, sc(0.42, sign.stop()), "pop@0.3+0.5") +
          S.route("w", "M700 180 L-60 180") + S.mover("w", S.car("#f59e0b"), "move@2+4") +
          S.route("e", "M-60 120 L700 120") + S.mover("e", S.car("#16a34a"), "move@1+4") +
          trip("mr", [
            { d: "M295 400 L295 240", t: [0.3, 2], v: S.car(ME, { brake: true, indicate: "left" }) },
            { d: "M295 240 Q295 180 240 180 L-40 180", t: [6.5, 3], v: S.car(ME, { indicate: "left" }) }]) +
          S.label(160, 290, "STOP: wait behind the line", { a: "fade@2.3+0.5", bg: "#b91c1c" })) },

      { id: "uncontrolled", title: "Uncontrolled junctions",
        text: "Now a favourite test topic: the uncontrolled junction. That means no traffic lights, no GIVE WAY sign and no STOP sign. Who gives way depends on which way you're going.",
        visual: () => S.points("No lights, no signs: who goes first?", [
          { t: "Going straight: give way to straight traffic from your right", icon: "⬆️" },
          { t: "Turning left: give way to straight traffic from your right", icon: "⬅️" },
          { t: "Turning right: give way to almost everyone", icon: "➡️" }], { gap: 2.6 }) },

      { id: "gw-straight", title: "Going straight across", dur: 11,
        text: "Going straight across? Give way to traffic coming straight from your right. Here the yellow car from the right goes first, then you cross.",
        visual: () => S.grass(
          xroads() +
          S.route("r1", "M700 210 L-60 210") + S.mover("r1", S.car("#f59e0b"), "move@1+4") +
          trip("gs", [
            { d: "M290 400 L290 270", t: [0.3, 2], v: S.car(ME, { brake: true }) },
            { d: "M290 270 L290 -40", t: [5.5, 3.5], v: S.car(ME) }]) +
          S.label(130, 50, "Straight from right: first", { a: "fade@1.2+0.5", size: 14 }) +
          S.tick(520, 300, "pop@5.5+0.4")) },

      { id: "gw-right", title: "Turning right", dur: 15,
        text: "Turning right is the hardest. Give way to traffic going straight from every direction, plus vehicles turning right from your right, and vehicles turning left from the opposite direction. Only then make your turn.",
        visual: () => S.grass(
          xroads() +
          S.route("s1", "M350 -40 L350 400") + S.mover("s1", S.car("#16a34a"), "move@1+3") +
          S.route("s2", "M-60 150 L700 150") + S.mover("s2", S.car("#a855f7"), "move@1.5+3.5") +
          S.route("s3", "M700 210 L-60 210") + S.mover("s3", S.car("#f59e0b"), "move@2.5+3.5") +
          S.route("t1", "M700 210 L420 210 Q290 210 290 120 L290 -40") + S.mover("t1", S.car("#dc2626", { indicate: "right" }), "move@4.5+3.5") +
          S.route("t2", "M350 -40 L350 110 Q350 150 400 150 L700 150") + S.mover("t2", S.car("#0d9488", { indicate: "left" }), "move@6+3") +
          trip("gr", [
            { d: "M290 400 L290 270", t: [0.3, 2], v: S.car(ME, { brake: true, indicate: "right" }) },
            { d: "M290 270 L290 220 Q290 150 350 150 L700 150", t: [9.5, 3.5], v: S.car(ME, { indicate: "right" }) }]) +
          S.label(130, 30, "Straight: every direction", { a: "fade@1+0.5", size: 13 }) +
          S.label(130, 60, "Right-turners from right", { a: "fade@4.5+0.5", size: 13 }) +
          S.label(130, 90, "Left-turners from opposite", { a: "fade@6+0.5", size: 13 }) +
          S.tick(560, 300, "pop@9.5+0.4")) },

      { id: "gw-left", title: "Turning left", dur: 11,
        text: "Turning left? Give way to traffic going straight from your right, because you're both heading for the same lane.",
        visual: () => S.grass(
          xroads() +
          S.route("r3", "M700 210 L-60 210") + S.mover("r3", S.car("#f59e0b"), "move@1+4") +
          trip("gl", [
            { d: "M290 400 L290 270", t: [0.3, 2], v: S.car(ME, { brake: true, indicate: "left" }) },
            { d: "M290 270 Q290 210 230 210 L-40 210", t: [5.5, 3], v: S.car(ME, { indicate: "left" }) }]) +
          S.label(130, 50, "Straight from right: first", { a: "fade@1.2+0.5", size: 14 }) +
          S.tick(520, 300, "pop@5.5+0.4")) },

      { id: "look-rlr", title: "Right, left, right",
        text: "At any junction, look right, then left, then right again, and don't move off until you're sure it's safe. Don't rely on someone waving you on unless they're authorised to direct traffic.",
        visual: () => S.points("At every junction", [
          { t: "Look RIGHT", icon: "👉" },
          { t: "Look LEFT", icon: "👈" },
          { t: "Look RIGHT again", icon: "👉" },
          { t: "Go only when sure it's safe. Ignore signals from unauthorised people", icon: "✋" }], { gap: 1.6 }) },

      { id: "turn-right-position", title: "Positioning to turn right",
        text: "Before a right turn, check the traffic behind you, then signal when safe. On a two-way street, wait just left of the middle; on a one-way street, use the far-right lane. Turn when there's a safe gap. Turning into a two-way road, enter the lane just left of its centre line. Into a one-way street, enter its far-right lane.",
        visual: () => S.compare("Turning right", [
          { h: "Two-way street", tone: "info", items: ["Wait just left of the middle of the road", "Turn into the lane just left of the new road's centre line"] },
          { h: "One-way street", tone: "info", items: ["Wait in the extreme right lane", "Turn into the extreme right lane of the new road"] }], { gap: 4 }) },

      { id: "turn-left", title: "Turning left and the rear wheel", dur: 18,
        text: "To turn left, keep left, signal in good time, and don't swing out to the right before or after the turn. The rear nearside wheel cuts closer to the kerb than the front one, so watch for pedestrians, cyclists and motorcyclists on your left.",
        visual: () => S.split(
          `<rect x="120" y="0" width="200" height="360" fill="${ROAD}"/><rect x="0" y="60" width="130" height="140" fill="${ROAD}"/>
           <path d="M0 200 L90 200 Q120 200 120 230 L120 360 L0 360 Z" fill="#bbf7d0"/>
           <rect x="0" y="0" width="120" height="60" fill="#bbf7d0"/>` +
          S.at(150, 290, S.car(ME, { indicate: "left" }), "", -90) +
          `<path d="M139 276 Q139 150 20 150" stroke="#2563eb" stroke-width="4" stroke-dasharray="7 5" fill="none"${A("draw@1.5+2")}/>
           <path d="M139 304 Q130 190 20 180" stroke="#dc2626" stroke-width="4" fill="none"${A("draw@4+2")}/>` +
          S.at(118, 335, S.bike(), "fade@6.5+0.5", -90) +
          S.text(60, 130, "front wheel", { size: 15, fill: "#1d4ed8", a: "fade@2.5+0.5" }) +
          S.text(55, 235, "rear wheel", { size: 15, fill: "#b91c1c", a: "fade@5+0.5" }),
          "Turning left", ["Keep left and signal in good time", "Don't swing out to the right", "Rear wheel cuts in: watch for people and bikes on your left"], { start: 1, gap: 3.5 }) },

      { id: "roundabout-giveway", title: "Roundabouts: give way to the right", dur: 12,
        text: "At a roundabout, slow down and give way to traffic from your right. In Singapore traffic goes round clockwise, so the car already circling towards you has priority.",
        visual: () => S.grass(
          roundabout() +
          S.route("circ", `M${pt(75, 300)} A75 75 0 1 1 ${pt(75, 165)} Q230 205 190 205 L-40 205`) +
          S.mover("circ", rbCar("#dc2626"), "fade@0.3+0.5 move@0.5+5") +
          trip("rg", [
            { d: "M287 400 L287 268", t: [0.3, 2], v: rbCar(ME, { brake: true }) },
            { d: `M287 268 L287 250 Q287 232 ${pt(78, 110)} A78 78 0 0 1 ${pt(78, 235)} Q287 70 287 40 L287 -40`, t: [6, 4], v: rbCar(ME) }]) +
          S.label(510, 290, "Traffic from the right first", { a: "fade@1.5+0.5" }) +
          `<path d="M455 60 A 150 150 0 0 1 470 230" stroke="#0f172a" stroke-width="4" fill="none" marker-end="url(#rbArr)"${A("draw@0.5+1.5")}/>
           <defs><marker id="rbArr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#0f172a"/></marker></defs>` +
          S.text(540, 150, "clockwise", { size: 16, a: "fade@1.5+0.5" })) },

      { id: "roundabout-lanes", title: "Roundabouts: choosing a lane", dur: 15,
        text: "Choose your lane early. As a general rule, the left lane, A, takes the first exit to the left. The middle lane, B, goes straight on. The right lane, C, is for exits further round to the right. Each car leaves in its matching lane.",
        visual: () => S.grass(
          roundabout() +
          S.route("ra", "M265 400 L265 250 Q265 205 220 205 L-40 205") +
          S.route("rb", `M287 400 L287 250 Q287 232 ${pt(78, 110)} A78 78 0 0 1 ${pt(78, 235)} Q287 70 287 40 L287 -40`) +
          S.route("rc", `M309 400 L309 250 Q309 215 ${pt(54, 115)} A54 54 0 1 1 ${pt(54, 345)} Q400 105 440 105 L700 105`) +
          S.mover("ra", rbCar("#f59e0b", { indicate: "left" }), "move@1+4") +
          S.mover("rb", rbCar("#16a34a"), "move@3+5") +
          S.mover("rc", rbCar("#dc2626", { indicate: "right" }), "move@5.5+6.5") +
          S.text(265, 352, "A", { size: 16, fill: "#fff" }) + S.text(287, 352, "B", { size: 16, fill: "#fff" }) + S.text(309, 352, "C", { size: 16, fill: "#fff" }) +
          S.label(120, 255, "A → first exit left", { a: "fade@1+0.5", size: 14 }) +
          S.label(120, 290, "B → straight on", { a: "fade@3+0.5", size: 14 }) +
          S.label(120, 325, "C → exits to the right", { a: "fade@5.5+0.5", size: 14 })) },

      { id: "roundabout-rules", title: "Roundabout manners",
        text: "Decide early which exit you need, and follow the signs, lights and markings that guide you into the right lane. Signal clearly and in good time, obey the right-hand rule, use your mirror so you don't block anyone behind, and be considerate.",
        visual: () => S.points("At every roundabout", [
          { t: "Decide your exit early and follow lane markings", icon: "🧭" },
          { t: "Signal clearly and in good time", icon: "💡" },
          { t: "Right-hand rule: traffic from your right goes first", icon: "👉" },
          { t: "Use your mirror; don't obstruct vehicles behind", icon: "🪞" },
          { t: "Don't inconvenience others; be considerate", icon: "🤝" }], { gap: 2.4 }) },

      { id: "recap", title: "Recap",
        text: "Quick recap. Keep left. Use lanes properly. Overtake on the right, with only four exceptions. The default limit is 50 km/h. At uncontrolled junctions, give way to straight traffic from the right. At roundabouts, give way to the right.",
        say: "Quick recap. Keep left. Use lanes properly. Overtake on the right, with only four exceptions. The default limit is fifty kilometres per hour. At uncontrolled junctions, give way to straight traffic from the right. At roundabouts, give way to the right.",
        visual: () => S.points("Chapter 7 recap", [
          { t: "Keep left; right lane is for overtaking and turning right", icon: "⬅️" },
          { t: "Overtake on the right (4 exceptions for the left)", icon: "🚗" },
          { t: "50 km/h unless signs say otherwise", icon: "🔢" },
          { t: "Uncontrolled junction: straight traffic from the right first", icon: "✚" },
          { t: "Roundabout: clockwise, give way to the right", icon: "🔄" }], { gap: 2.2 }) },
    ],

    checkpoints: [
      { after: "danger-cases",
        q: "Traffic is crawling in queues, and the lane on your right is moving more slowly than yours. May you pass vehicles on their left?",
        o: ["No, passing on the left is never allowed", "Yes, this is one of the allowed exceptions", "Only if you sound your horn first", "Only on a dual carriageway"], a: 1,
        e: "Slow-moving queues where the lanes on your right are slower than yours are one of the four cases where passing on the left is allowed.",
        ref: "BTT p.50" },
      { after: "recap",
        q: "You're about to enter a roundabout. A car already on it is coming towards you from your right. What should you do?",
        o: ["Give way and let it pass first", "Go first, because you were there first", "Flash your headlights and enter", "Enter quickly before it reaches you"], a: 0,
        e: "At a roundabout, traffic from your right has priority, so you give way to it.",
        ref: "BTT p.53" },
    ],

    cards: [
      { f: "The keep-left rule?", b: "Keep well to the left on two-way roads, except when overtaking or turning right. Don't hog the middle.", ref: "BTT p.50" },
      { f: "Three-lane carriageway: what's the right lane for?", b: "Overtaking and emergency vehicles only.", ref: "BTT p.50" },
      { f: "Two-lane carriageway: which lane?", b: "The left lane, except when overtaking.", ref: "BTT p.50" },
      { f: "Which side do you normally overtake on?", b: "The right.", ref: "BTT p.50" },
      { f: "Four cases when you may pass on the left?", b: "Driver ahead signalled right · you're turning left · slow queues where right lanes are slower · one-way streets (not dual carriageways).", ref: "BTT p.50" },
      { f: "Five places not to overtake at or near?", b: "Pedestrian crossing, junction, corner/bend, brow of a hill, double white lines.", ref: "BTT p.50" },
      { f: "Someone is overtaking you. What do you do?", b: "Don't speed up. Slow down if needed to let them pass.", ref: "BTT p.50" },
      { f: "Road-hogging?", b: "Driving unreasonably slowly, especially in the right lane or the middle of the road.", ref: "BTT p.52" },
      { f: "Default speed limit?", b: "50 km/h unless signs show otherwise. Never exceed the road or vehicle limit, whichever is lower.", ref: "BTT p.52" },
      { f: "Uncontrolled junction, going straight or turning left: give way to…?", b: "Traffic going straight from your right.", ref: "BTT p.52" },
      { f: "Uncontrolled junction, turning right: give way to…?", b: "Straight traffic from all directions, right-turners from your right, left-turners from the opposite direction.", ref: "BTT p.52" },
      { f: "Order to look at a junction?", b: "Right, left, then right again.", ref: "BTT p.53" },
      { f: "Turning right into a one-way street: which lane?", b: "The extreme right lane.", ref: "BTT p.53" },
      { f: "Roundabout: who has priority?", b: "Traffic from your right. Singapore roundabouts go clockwise.", ref: "BTT p.53" },
    ],

    questions: [
      { q: "You're on a road with no speed-limit signs. What is the most you may drive at?",
        o: ["40 km/h", "60 km/h", "50 km/h", "70 km/h"], a: 2,
        e: "Unless a sign shows a different limit, every road in Singapore has a 50 km/h limit.", ref: "BTT p.52", see: "speed-default" },
      { q: "Your vehicle is limited to 60 km/h and the road's posted limit is 70 km/h. What is your maximum speed?",
        o: ["60 km/h", "70 km/h", "65 km/h", "80 km/h when overtaking"], a: 0,
        e: "You must not exceed the road's limit or your vehicle's limit, whichever is lower, so 60 km/h.", ref: "BTT p.52", see: "speed-lesser" },
      { q: "On a three-lane carriageway, what is the right-hand lane meant for?",
        o: ["Slow heavy vehicles", "Vehicles about to turn left", "Any car keeping to the speed limit", "Overtaking and emergency vehicles only"], a: 3,
        e: "The outer right lane is reserved for overtaking and for emergency vehicles.", ref: "BTT p.50", see: "multi-lane" },
      { q: "On a three-lane carriageway, when may you keep to the centre lane?",
        o: ["Only at night", "When the left lane is occupied by slower-moving vehicles", "Only when driving a goods vehicle", "Never; you must always use the left lane"], a: 1,
        e: "You may stay in the centre lane when slower vehicles occupy the left lane.", ref: "BTT p.50", see: "multi-lane" },
      { q: "In which of these situations may you overtake on the left?",
        o: ["The driver in front has signalled that they are turning right", "The vehicle ahead is slow on a dual carriageway", "You are approaching a bend", "The right lane is busy on a two-way road"], a: 0,
        e: "Passing on the left is allowed when the driver ahead has signalled a right turn. It is one of only four exceptions.", ref: "BTT p.50", see: "overtake-left" },
      { q: "On which type of road may vehicles pass on either side?",
        o: ["Dual carriageways", "Roads with double white lines", "Expressway slip roads", "One-way streets"], a: 3,
        e: "On one-way streets, but not dual carriageways, vehicles may pass on either side.", ref: "BTT p.50", see: "overtake-left" },
      { q: "Where must you NOT overtake?",
        o: ["On a straight, clear road with good visibility", "On a one-way street", "When approaching a pedestrian crossing", "After the driver ahead signals to turn right"], a: 2,
        e: "You must not overtake at or when approaching a pedestrian crossing, junction, bend, brow of a hill or double white lines.", ref: "BTT p.50", see: "no-overtake-places" },
      { q: "Another vehicle starts to overtake you. What should you do?",
        o: ["Speed up so it can pass faster", "Don't speed up, and slow down if necessary to let it pass", "Move to the right to block it", "Sound your horn to warn it"], a: 1,
        e: "Never increase speed while being overtaken. Ease off if needed so the other driver can get past safely.", ref: "BTT p.50", see: "no-overtake-when" },
      { q: "The car in front is moving from the left lane to the right lane to make a right turn. Should you overtake it?",
        o: ["Yes, on its right, as quickly as possible", "Yes, provided you signal right first", "No, overtaking in this situation is dangerous", "Yes, if you tap your horn"], a: 2,
        e: "Overtaking a car that is moving across to the right lane to turn right is one of the situations the handbook calls dangerous.", ref: "BTT p.50", see: "danger-cases" },
      { q: "In the correct overtaking sequence, what do you do immediately after signalling right?",
        o: ["Check your blind spot", "Move right", "Accelerate", "Tap the horn"], a: 0,
        e: "The order is: check ahead, check behind, signal right, check blind spot, then move right.", ref: "BTT p.51", see: "overtake-steps" },
      { q: "After overtaking, when should you return to your lane?",
        o: ["Straight away, even if close in front of the vehicle", "Only at the next junction", "As soon as it's safe, without cutting in sharply", "Never; stay in the right lane"], a: 2,
        e: "Move back as soon as it is safe, but don't cut in sharply in front of the vehicle you've just passed.", ref: "BTT p.50", see: "after-overtake" },
      { q: "What is 'road-hogging'?",
        o: ["Following the car ahead too closely", "Driving unreasonably slowly, especially in the right lane or centre of the road", "Parking across two lots", "Using the horn too often"], a: 1,
        e: "Road-hogging is crawling along unreasonably slowly, particularly in the right lane or the middle of the road.", ref: "BTT p.52", see: "road-hogging" },
      { q: "Why is road-hogging dangerous?",
        o: ["It may tempt other drivers to pass dangerously on the left", "It wears out your brakes", "It confuses traffic lights", "It uses more fuel"], a: 0,
        e: "It holds up traffic and can push frustrated drivers into passing on your left, which is dangerous.", ref: "BTT p.52", see: "road-hogging" },
      { q: "At an uncontrolled junction, you want to go straight across. Whom must you give way to?",
        o: ["Traffic going straight from your left", "Nobody; straight-ahead traffic always has priority", "Only vehicles turning left", "Traffic going straight from your right"], a: 3,
        e: "When going straight across an uncontrolled junction, you give way to traffic going straight from your right.", ref: "BTT p.52", see: "gw-straight" },
      { q: "At an uncontrolled junction, you are turning left. Whom must you give way to?",
        o: ["Traffic turning right from the opposite direction", "Traffic going straight from your left", "Traffic going straight from your right", "Nobody, because turning left is always free"], a: 2,
        e: "A left-turner gives way to traffic going straight from the right, since both are heading into the same lane.", ref: "BTT p.52", see: "gw-left" },
      { q: "At an uncontrolled junction you are turning right. Which of these must you give way to?",
        o: ["Only oncoming vehicles", "Only traffic from your right", "Only vehicles turning left from your left", "Straight traffic from all directions, right-turners from your right and left-turners from the opposite direction"], a: 3,
        e: "Turning right has the lowest priority: give way to straight traffic from every direction, plus right-turners from your right and left-turners from the opposite direction.", ref: "BTT p.52", see: "gw-right" },
      { q: "Before turning right from a two-way street, where should you position your vehicle?",
        o: ["Close to the left kerb", "Just left of the middle of the road", "In the oncoming lane", "Anywhere, as long as you signal"], a: 1,
        e: "Signal, then take up a position just left of the middle of a two-way street and wait for a safe gap.", ref: "BTT p.53", see: "turn-right-position" },
      { q: "You're turning right into a one-way street. Which lane should you turn into?",
        o: ["The extreme right lane", "The extreme left lane", "The middle lane", "Whichever lane is empty"], a: 0,
        e: "When turning right into a one-way street, turn into its extreme right lane.", ref: "BTT p.53", see: "turn-right-position" },
      { q: "When you turn left, why must you take special care with cyclists and motorcyclists close on your left?",
        o: ["Your indicators switch off during the turn", "They always have right of way", "The rear nearside wheel pulls closer to the kerb than the front wheel", "Your headlights point away from them"], a: 2,
        e: "During a turn, the rear nearside (left) wheel cuts in closer to the kerb than the front, so it can brush people on that side.", ref: "BTT p.53", see: "turn-left" },
      { q: "You're approaching a roundabout in the left lane of a three-lane approach. Generally, which exit is this lane for?",
        o: ["Exits to the right", "Going straight on", "Making a U-turn", "The first exit on the left"], a: 3,
        e: "As a general rule, lane A (the left lane) leads to the first exit on the left, B goes straight on and C to the right.", ref: "BTT p.53", see: "roundabout-lanes" },
    ],
  });
})();
