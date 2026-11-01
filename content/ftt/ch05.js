(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const ROAD = "#475569", LINE = "#f8fafc";
  const ME = "#2563eb";
  const sc = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;

  // A vehicle that travels several legs, pausing between them.
  // legs: [{ d: pathData, t: [start, duration], v: vehicleSvg }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // Multi-lane one-way road (eastbound). top y0, n lanes, lane width w. Top lane = left lane.
  function lanesH(y0, n, w) {
    let s = `<rect x="0" y="${y0}" width="640" height="${n * w}" fill="${ROAD}"/>
      <line x1="0" y1="${y0 + 3}" x2="640" y2="${y0 + 3}" stroke="${LINE}" stroke-width="2"/>
      <line x1="0" y1="${y0 + n * w - 3}" x2="640" y2="${y0 + n * w - 3}" stroke="${LINE}" stroke-width="2"/>`;
    for (let i = 1; i < n; i++)
      s += `<line x1="0" y1="${y0 + i * w}" x2="640" y2="${y0 + i * w}" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="20 14"/>`;
    return s;
  }

  // Crossroads centred at 320,180; both roads 120 wide.
  // Lanes: northbound x=290, southbound x=350, eastbound y=150, westbound y=210.
  // Stop lines: northbound y=246, southbound y=114, eastbound x=254, westbound x=386.
  function xroads(o = {}) {
    const dash = `stroke="${LINE}" stroke-width="3" stroke-dasharray="22 16"`;
    return S.roadH(180, 120, { centre: false }) + S.roadV(320, 120, { centre: false }) +
      `<line x1="0" y1="180" x2="245" y2="180" ${dash}/><line x1="395" y1="180" x2="640" y2="180" ${dash}/>
       <line x1="320" y1="0" x2="320" y2="105" ${dash}/><line x1="320" y1="255" x2="320" y2="360" ${dash}/>
       ${o.noStop ? "" : `<g stroke="${LINE}" stroke-width="4">
         <line x1="262" y1="246" x2="318" y2="246"/><line x1="322" y1="114" x2="378" y2="114"/>
         <line x1="254" y1="122" x2="254" y2="178"/><line x1="386" y1="182" x2="386" y2="238"/></g>`}
       ${o.zebra ? zebraH(o.zebra) : ""}`;
  }
  // Pedestrian crossing stripes across the left (westbound) arm at x
  const zebraH = x => `<g fill="${LINE}" opacity=".9">${[...Array(7)].map((_, i) => `<rect x="${x}" y="${126 + i * 16}" width="22" height="9"/>`).join("")}</g>`;

  // Traffic light head (vertical), drawn about 0,0. state timeline: [[colour, start, dur], ...] colour in r/a/g
  function light(states, o = {}) {
    const pos = { r: -26, a: 0, g: 26 }, col = { r: "#ef4444", a: "#f59e0b", g: "#22c55e" };
    return `<g transform="scale(${o.k || 1})"><rect x="-14" y="-40" width="28" height="80" rx="6" fill="#0f172a"/>
      ${["r", "a", "g"].map(c => `<circle cy="${pos[c]}" r="10" fill="#334155"/>`).join("")}
      ${states.map(([c, s, d, blink]) => `<circle cy="${pos[c]}" r="10" fill="${col[c]}"${A(blink ? `show@${s}+${d} blink@${s}+${d}` : `show@${s}+${d}`)}/>`).join("")}</g>`;
  }

  // Lettered step marker
  const mark = (x, y, ch, a) => S.at(x, y, `<circle r="13" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>
    <text y="6" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">${ch}</text>`, a);

  const cone = (x, y) => S.at(x, y, `<polygon points="0,-9 7,7 -7,7" fill="#f97316" stroke="#0f172a" stroke-width="1"/>`, "");

  SGDT.addChapter("ftt", {
    n: 5,
    title: "Changing lanes & driving through junctions",
    pages: "37–51",
    summary: "The safe lane-change routine, lane use on multi-lane roads, and step-by-step drills for turning left, going straight and turning right at junctions, including amber lights, pedestrians, signs and uncontrolled junctions.",
    targetMin: 9,

    scenes: [
      { id: "intro", title: "Chapter 5",
        text: "In this chapter we'll change lanes safely, pick the right lane, and work through junctions step by step: turning left, going straight and turning right.",
        visual: () => S.title("Chapter 5", "Changing lanes & driving through junctions", "Mirror · signal · blind spot · lane use · turning left, straight & right · amber lights · pedestrians · give-way rules") },

      { id: "lane-why", title: "The hard part of changing lanes",
        text: "The trickiest part of a lane change is judging how fast and how far away the vehicles behind you are. So keep confirming with regular glances at both the inside mirror and the wing mirror.",
        visual: () => S.split(`
          <rect x="40" y="50" width="240" height="70" rx="14" fill="#0f172a"/>
          <rect x="50" y="60" width="220" height="50" rx="9" fill="#93c5fd"/>
          <g${A("pop@2+0.5")}><rect x="135" y="80" width="50" height="26" rx="5" fill="#dc2626"/></g>
          <rect x="70" y="190" width="180" height="120" rx="20" fill="#0f172a"/>
          <rect x="80" y="200" width="160" height="100" rx="14" fill="#7dd3fc"/>
          <rect x="80" y="245" width="160" height="55" fill="#94a3b8"/>
          <g${A("pop@4+0.5 pulse@5+3")}><rect x="150" y="248" width="44" height="30" rx="5" fill="#f59e0b"/></g>`,
          "Judging traffic behind", ["How fast is it coming?", "How far back is it?", "Glance often at the inside mirror", "…and at the wing mirror"], { start: 1, gap: 2.6 }) },

      { id: "lane-steps", title: "Changing lanes: a, b, c, d",
        text: "Here's the routine. At a, check your mirrors, signal, and check your blind spot. At b, adjust your speed, slowing down or speeding up to fit the traffic behind. At c, when it's safe, accelerate smoothly and steer gently across without disrupting traffic. At d, cancel the signal and resume normal speed.",
        visual: () => S.grass(
          lanesH(110, 2, 70) +
          trip("lc", [
            { d: "M-40 145 L150 145", t: [0.3, 3], v: S.car(ME) },
            { d: "M150 145 L260 145", t: [3.5, 6], v: S.car(ME, { indicate: "right" }) },
            { d: "M260 145 C320 145 340 215 400 215", t: [11, 4], v: S.car(ME, { indicate: "right" }) },
            { d: "M400 215 L700 215", t: [17, 4], v: S.car(ME) }]) +
          S.route("lcb", "M-80 215 L700 215") + S.mover("lcb", S.car("#f59e0b"), "move@5+5") +
          mark(150, 95, "a", "pop@1+0.4") + mark(260, 95, "b", "pop@6+0.4") + mark(340, 270, "c", "pop@11+0.4") + mark(450, 270, "d", "pop@17+0.4") +
          S.label(320, 40, "a: mirrors · signal · blind spot", { a: "show@1+5" }) +
          S.label(320, 40, "b: adjust speed: let the car behind pass", { a: "show@6+5" }) +
          S.label(320, 40, "c: safe? accelerate smoothly, steer gently", { a: "show@11+6" }) +
          S.label(320, 40, "d: cancel signal, normal speed", { a: "show@17+99" })) },

      { id: "lane-unneeded", title: "Don't weave",
        text: "Don't change lanes or cross the centre dividing line unless you need to. Changing lanes recklessly is an offence, drifting into oncoming traffic is dangerous, and orderly driving keeps everyone flowing smoothly.",
        visual: () => S.compare("Lane changes", [
          { h: "Don't", tone: "bad", items: ["Change lanes unnecessarily", "Cross the centre line unnecessarily", "Change lanes recklessly: it's an offence", "Drift into oncoming traffic"] },
          { h: "Do", tone: "good", items: ["Stay in your lane", "Drive in an orderly way", "Keep traffic flowing smoothly"] }]) },

      { id: "keep-left-obstruct", title: "Keep left, except to pass an obstruction",
        text: "Keep well to the left on two-way roads and dual carriageways. If road works or a parked vehicle block your way, you may cross the centre line or move into the right lane, but only after making sure your path is safe and clear.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          cone(330, 128) + cone(350, 140) + cone(370, 152) + cone(390, 164) + cone(410, 164) +
          `<rect x="350" y="128" width="50" height="30" fill="#fde047" opacity=".7"/>` +
          S.route("oc", "M700 212 L-60 212") + S.mover("oc", S.car("#f59e0b"), "move@1+5") +
          trip("kl", [
            { d: "M-40 146 L230 146", t: [0.3, 3.5], v: S.car(ME, { brake: true }) },
            { d: "M230 146 C280 146 280 205 330 205 L420 205 C470 205 470 146 520 146 L700 146", t: [7, 5.5], v: S.car(ME, { indicate: "right" }) }]) +
          S.label(380, 70, "Road works ahead", { a: "fade@0.5+0.5", bg: "#a16207" }) +
          S.label(240, 300, "Wait until the path is safe and clear", { a: "fade@3+0.5" }) +
          S.tick(560, 290, "pop@9+0.4")) },

      { id: "lanes-two-three", title: "Which lane is for what",
        text: "On a road with two lanes, the left lane is for normal driving and the right lane is for overtaking and turning right. With three lanes, the left is for slower vehicles, the centre for faster ones, and the right for overtaking and turning right.",
        visual: () => S.grass(
          lanesH(40, 2, 50) + lanesH(190, 3, 50) +
          S.at(90, 65, S.car(ME), "") + S.at(90, 215, S.lorry(), "") + S.at(200, 265, S.car("#16a34a"), "") + S.at(300, 315, S.car("#dc2626", { indicate: "right" }), "") +
          S.label(440, 65, "2 lanes: left = normal driving", { a: "fade@1+0.5", size: 14 }) +
          S.label(440, 115, "right = overtaking & turning right", { a: "fade@4+0.5", size: 14, bg: "#b91c1c" }) +
          S.label(470, 215, "3 lanes: left = slower", { a: "fade@8+0.5", size: 14 }) +
          S.label(470, 265, "centre = faster", { a: "fade@11+0.5", size: 14 }) +
          S.label(470, 315, "right = overtaking & turning right", { a: "fade@13+0.5", size: 14, bg: "#b91c1c" })) },

      { id: "plan-lane", title: "Plan ahead and stay in lane",
        text: "Plan your route, choose the right lane early, and stay in it as much as you can. Never straddle two lanes. Missed your turn? Don't brake suddenly, reverse or swerve across. Carry on and take the next turn.",
        visual: () => S.grass(
          lanesH(90, 2, 70) + `<rect x="250" y="0" width="80" height="92" fill="${ROAD}"/><rect x="500" y="0" width="80" height="92" fill="${ROAD}"/>` +
          S.route("mt", "M-40 125 L380 125 C430 125 470 120 515 80 L525 -40") +
          S.mover("mt", S.car(ME, { indicate: "left" }), "move@0.5+10") +
          `<path d="M240 125 Q275 100 285 70" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 6" fill="none"${A("draw@2.5+1")}/>` +
          S.cross(300, 60, "pop@3.5+0.4") +
          S.label(180, 300, "Missed it? No sudden stop, reverse or swerve", { a: "fade@3.5+0.5", size: 15, bg: "#b91c1c" }) +
          S.label(470, 230, "Take the next turn", { a: "fade@8+0.5", bg: "#15803d" })) },

      { id: "junction-think", title: "Junctions: look out, then decide",
        text: "Many accidents happen at junctions, so keep analysing as you approach. Look out for the traffic lights, vehicles crossing, oncoming traffic and pedestrians. Decide where to start signalling, where to change lane, where you'll finish, and your turning path.",
        visual: () => S.compare("Approaching a junction", [
          { h: "Look out for", tone: "info", items: ["Traffic lights", "Vehicles crossing the road", "Oncoming vehicles", "Pedestrians waiting or crossing"] },
          { h: "Decide on", tone: "good", items: ["Where to start signalling", "Where to start changing lane", "Your final position", "Your turning path"] }], { gap: 3 }) },

      { id: "left-steps", title: "Turning left: the steps",
        text: "Turning left: check front and rear, and signal early. Check your left blind spot and keep left. Slow down. If the light says stop, wait behind the stop line. Look right and ahead, watch for motorcycles and bicycles, and always give way to pedestrians. Turn into the nearest lane, then build up speed.",
        visual: () => S.points("Turning left: a → g", [
          { t: "a  Check front and rear", icon: "👀" },
          { t: "b  Signal early", icon: "⬅️" },
          { t: "c  Left blind spot, then keep left", icon: "↩️" },
          { t: "d  Reduce speed", icon: "🐢" },
          { t: "e  Light against you? Stop behind the stop line", icon: "🚦" },
          { t: "f  Look right and ahead; two-wheelers; give way to pedestrians", icon: "🚶" },
          { t: "g  Turn into the nearest lane, then speed up", icon: "✅" }], { gap: 2.4 }) },

      { id: "left-demo", title: "Turning left in action", dur: 13,
        text: "Watch the car: signal early and tuck in to the left, slow down, look right for traffic and two-wheelers, then turn neatly into the nearest lane.",
        visual: () => S.grass(
          xroads() +
          S.at(250, 268, light([["g", 0, 999]], { k: 0.6 }), "") +
          trip("tl", [
            { d: "M285 400 L285 330", t: [0.3, 2], v: S.car(ME, { indicate: "left" }) },
            { d: "M285 330 L285 262", t: [2.5, 3], v: S.car(ME, { indicate: "left", brake: true }) },
            { d: "M285 262 Q285 210 235 210 L-40 210", t: [7, 4], v: S.car(ME, { indicate: "left" }) }]) +
          S.route("ml", "M700 220 L-40 220") + S.mover("ml", sc(0.9, S.bike()), "move@4+3.5") +
          S.label(470, 300, "Signal early, keep left, slow", { a: "show@0.5+4.5", size: 15 }) +
          S.label(470, 300, "Look right: two-wheelers?", { a: "show@5+2", size: 15 }) +
          S.label(470, 300, "Into the nearest lane", { a: "show@7+99", size: 15, bg: "#15803d" })) },

      { id: "straight-steps", title: "Going straight on",
        text: "Going straight: pick the lane the road markings show, and slow down as you approach. Stop behind the stop line if the light is against you. Check for pedestrians crossing, watch for oncoming vehicles that might cut across you, then pick up speed.",
        visual: () => S.grass(
          xroads() +
          S.at(250, 268, light([["r", 0, 5], ["g", 5, 999]], { k: 0.6 }), "") +
          trip("gs", [
            { d: "M290 400 L290 268", t: [0.3, 3.5], v: S.car(ME, { brake: true }) },
            { d: "M290 268 L290 -40", t: [8, 4], v: S.car(ME) }]) +
          trip("oc", [
            { d: "M350 -40 L350 100", t: [0.5, 2.5], v: sc(1, S.car("#f59e0b", { indicate: "left" })) },
            { d: "M350 100 Q350 150 400 150 L700 150", t: [5.2, 2.5], v: sc(1, S.car("#f59e0b", { indicate: "left" })) }]) +
          S.label(470, 300, "Right lane markings · slow down", { a: "show@0.5+4.5", size: 15 }) +
          S.label(470, 300, "Pedestrians? Oncoming turners?", { a: "show@5+3", size: 15 }) +
          S.label(470, 300, "Clear: increase speed", { a: "show@8+99", size: 15, bg: "#15803d" })) },

      { id: "right-steps", title: "Turning right: the steps",
        text: "Turning right: check front and rear and signal early. Check your right blind spot and take the lane the markings show. Slow down, and stop at the line if the light is against you. Creep forward to the centre of the junction, give way to oncoming traffic, and wait for a safe gap or the green arrow. Then turn briskly into the correct lane, watching for pedestrians.",
        visual: () => S.points("Turning right: a → g", [
          { t: "a  Check front and rear", icon: "👀" },
          { t: "b  Signal early", icon: "➡️" },
          { t: "c  Right blind spot; take the marked lane", icon: "↪️" },
          { t: "d  Reduce speed", icon: "🐢" },
          { t: "e  Light against you? Stop behind the stop line", icon: "🚦" },
          { t: "f  Move slowly to the centre; give way to oncoming traffic; wait for a gap or green arrow", icon: "⏳" },
          { t: "g  Turn swiftly into the correct lane, watch for pedestrians, then speed up", icon: "✅" }], { gap: 2.8 }) },

      { id: "right-demo", title: "Turning right in action", dur: 15,
        text: "Here the driver edges forward to the centre of the junction and waits. Oncoming traffic has priority. Once there's a safe gap, the car turns swiftly into the correct lane.",
        visual: () => S.grass(
          xroads() +
          trip("tr", [
            { d: "M305 400 L305 262", t: [0.3, 3], v: S.car(ME, { indicate: "right" }) },
            { d: "M305 262 L305 196", t: [3.5, 2.5], v: S.car(ME, { indicate: "right", brake: true }) },
            { d: "M305 196 Q305 150 355 150 L700 150", t: [10, 3], v: S.car(ME, { indicate: "right" }) }]) +
          S.route("o1", "M350 -40 L350 400") + S.mover("o1", S.car("#f59e0b"), "move@4+4") +
          S.route("o2", "M350 -120 L350 400") + S.mover("o2", S.car("#16a34a"), "move@5.2+4.4") +
          S.label(150, 60, "Wait at the centre", { a: "show@5+5", size: 15 }) +
          S.label(150, 60, "Give way to oncoming traffic", { a: "show@6.5+3.5", size: 15, bg: "#b91c1c" }) +
          S.label(150, 60, "Gap: turn swiftly", { a: "show@10+99", size: 15, bg: "#15803d" })) },

      { id: "big-vehicle", title: "Following a large vehicle",
        text: "Keep a safe distance behind the vehicle in front, especially a big one. Too close and the lorry blocks your view of the traffic lights. You could run into its back, or follow it through a red light without realising.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          `<line x1="470" y1="122" x2="470" y2="178" stroke="${LINE}" stroke-width="5"/>` +
          S.at(500, 90, light([["g", 0, 3], ["a", 3, 1.5], ["r", 4.5, 999]], { k: 0.7 }), "") +
          S.route("lo", "M140 150 L700 150") + S.mover("lo", sc(1.3, S.lorry("#1d4ed8")), "move@0.5+8") +
          S.route("cl", "M60 150 L620 150") + S.mover("cl", S.car("#facc15"), "move@0.6+8") +
          `<path d="M80 140 L500 90" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 5"${A("draw@1+1")}/>` +
          S.cross(300, 75, "pop@2+0.4") +
          S.label(320, 300, "Too close: you can't see the light", { a: "fade@2+0.5", bg: "#b91c1c" }) +
          S.label(320, 300, "…and may 'beat' the red by accident", { a: "fade@6+0.5", bg: "#b91c1c" })) },

      { id: "lane-markings", title: "Obey the lane arrows",
        text: "At most junctions each lane is marked for a direction. Always follow the markings. If you're in the wrong lane, don't swerve across at the last moment. The fix is to get into the correct lane early.",
        visual: () => S.grass(
          lanesH(90, 3, 60) + `<rect x="560" y="90" width="80" height="180" fill="#64748b"/><line x1="556" y1="90" x2="556" y2="270" stroke="${LINE}" stroke-width="4"/>` +
          S.at(480, 120, `<g transform="rotate(90) scale(0.45)">${sign.bendArrow("left", { stroke: LINE })}</g>`, "") +
          S.at(480, 180, sign.arrow(90, { fill: LINE, scale: 0.45 }), "") +
          S.at(480, 240, `<g transform="rotate(90) scale(0.45)">${sign.bendArrow("right", { stroke: LINE })}</g>`, "") +
          S.route("lm", "M-40 120 L40 120 C90 120 90 180 140 180 L180 180 C230 180 230 240 280 240 L520 240") +
          S.mover("lm", S.car(ME, { indicate: "right" }), "move@0.5+8") +
          S.label(240, 40, "Turning right? Move across early", { a: "fade@1+0.5" }) +
          S.label(240, 310, "Never a last-second lane change", { a: "fade@6+0.5", bg: "#b91c1c" })) },

      { id: "shared-lane", title: "Shared lanes",
        text: "Some lanes are shared for turning right and going straight. If you're turning right from one, signal early so straight-ahead drivers behind can switch lanes. If you're going straight, avoid the shared lane, so you don't block right-turners when the light goes red for straight traffic.",
        visual: () => S.compare("The shared right-turn / straight lane", [
          { h: "Turning right from it", tone: "info", items: ["Signal early", "Lets straight-going drivers behind move to another lane"] },
          { h: "Going straight", tone: "good", items: ["Avoid the shared lane", "Otherwise you may block right-turners when straight traffic gets a red"] }], { gap: 3 }) },

      { id: "no-accelerate", title: "Ease off approaching the lights",
        text: "Don't speed up as you approach a junction with traffic lights. Reduce your speed and expect the light to change. Then if green turns to amber, you can slow down evenly.",
        visual: () => S.fact("Ease off", "Never accelerate towards a signalised junction", "Slow down so you're ready if the light changes from green to amber.") },

      { id: "amber", title: "The light turns amber",
        text: "The light has just turned amber. Car A still has plenty of distance, so it slows down and stops at the stop line. Car B is already so close that it couldn't stop safely before the line, so it may carry on through.",
        visual: () => S.grass(
          lanesH(80, 2, 70) +
          `<line x1="440" y1="82" x2="440" y2="218" stroke="${LINE}" stroke-width="5"/>` +
          S.at(470, 50, light([["g", 0, 2], ["a", 2, 999]], { k: 0.6 }), "") +
          S.route("ca", "M-40 115 L405 115") + S.mover("ca", S.car(ME, { brake: true }), "move@0.5+9") +
          S.route("cb", "M330 185 L700 185") + S.mover("cb", S.car("#f59e0b"), "move@2.5+4") +
          S.text(60, 95, "A", { size: 20, a: "fade@0.5+0.5" }) + S.text(330, 225, "B", { size: 20, a: "fade@0.5+0.5" }) +
          S.label(200, 290, "A: room to stop → stop at the line", { a: "fade@3+0.5", size: 15 }) +
          S.label(470, 330, "B: too close to stop safely → may proceed", { a: "fade@7+0.5", size: 15 })) },

      { id: "congestion", title: "Don't enter a blocked junction",
        text: "If the road beyond the junction is jammed, don't move in, even on a green light, and whether or not there's a yellow box. And in a hold-up, it's courteous to let vehicles from a minor road out, even where there's no yellow box.",
        visual: () => S.grass(
          xroads() +
          `<rect x="262" y="122" width="116" height="116" fill="#facc15" opacity=".25"/>` +
          S.at(250, 268, light([["g", 0, 999]], { k: 0.6 }), "") +
          S.at(290, 60, S.car("#94a3b8"), "", -90) + S.at(290, 10, S.car("#64748b"), "", -90) +
          S.route("cg", "M290 400 L290 272") + S.mover("cg", S.car(ME, { brake: true }), "move@0.5+3") +
          S.cross(290, 180, "pop@3.5+0.4") +
          S.label(470, 300, "Green, but no space beyond: wait", { a: "fade@4+0.5", size: 15, bg: "#b91c1c" })) },

      { id: "stop-line", title: "At the stop line",
        text: "Always stop behind the stop line, never over it, so pedestrians have room. Once stopped at a red, pull up the handbrake. When your light turns green, look left and right before you move off. At complex junctions with many lights, obey the ones facing you.",
        visual: () => S.points("At the lights", [
          { t: "Stop behind the stop line, not over it", icon: "🛑" },
          { t: "Stopped at red? Handbrake on", icon: "🅿️" },
          { t: "Green: look left and right before moving off", icon: "👀" },
          { t: "Complex junction: obey the lights facing you", icon: "🚦" }], { gap: 2.8 }) },

      { id: "ped-turn", title: "Pedestrians when you turn",
        text: "When you turn at the lights, the crossing on the road you're turning into may be green for pedestrians at the same time. Go slowly. If people are crossing, come to a complete stop and wait until they've cleared your path. Never turn into a pedestrian's face.",
        visual: () => S.grass(
          xroads({ zebra: 200 }) +
          trip("pt", [
            { d: "M285 400 L285 250", t: [0.3, 3], v: S.car(ME, { indicate: "left" }) },
            { d: "M285 250 Q285 222 260 214", t: [3.5, 1.8], v: S.car(ME, { indicate: "left", brake: true }) },
            { d: "M260 214 Q250 210 235 210 L-40 210", t: [10, 3], v: S.car(ME) }]) +
          S.route("w1", "M211 110 L211 260") + S.mover("w1", S.walker(), "move@2+7") +
          S.route("w2", "M211 270 L211 105") + S.mover("w2", S.walker("#0ea5e9"), "move@2.5+6.5") +
          S.label(470, 290, "Turning? Pedestrians may have green too", { a: "show@1+5", size: 15 }) +
          S.label(470, 290, "Stop completely until they're clear", { a: "show@6+4", size: 15, bg: "#b91c1c" }) +
          S.label(470, 290, "Path clear: proceed", { a: "show@10+99", size: 15, bg: "#15803d" })) },

      { id: "flashing-amber", title: "Flashing amber lights",
        text: "If the amber lights keep flashing, the traffic lights are out of order. Slow down and watch out for other vehicles. A police officer may be directing traffic: obey their hand signals.",
        visual: () => S.split(
          S.at(160, 140, light([["a", 0.5, 999, true]], { k: 2.2 }), "") +
          S.text(160, 300, "out of order", { size: 22, fill: "#b45309", a: "fade@1.5+0.5" }),
          "Amber keeps flashing", ["The lights are out of order", "Slow down", "Look out for other vehicles", "Obey any police officer's hand signals"], { start: 1, gap: 2.4 }) },

      { id: "stop-giveway", title: "STOP and GIVE WAY signs",
        text: "At a junction with a STOP sign, stop behind the stop line and give way to traffic on the main road. At a GIVE WAY sign, slow down, and stop if you need to, to give way to main-road traffic.",
        visual: () => S.signGrid("Junction signs", [
          { svg: sign.stop(), label: "STOP", sub: "Stop behind the line, then give way to the main road" },
          { svg: sign.giveWay(), label: "GIVE WAY", sub: "Slow down or stop if needed; main road first" }], { cols: 2, gap: 4 }) },

      { id: "side-road", title: "Passing a side road",
        text: "As you approach a side road, ease off. Look out for other road users, first to the right, then to the left, and be ready to stop.",
        visual: () => S.grass(
          S.roadH(220, 120) + S.roadV(330, 90, { y0: 0, y1: 160 }) +
          S.route("sr", "M-40 190 L700 190") + S.mover("sr", S.car(ME), "move@0.3+9") +
          S.route("sv", "M352 -40 L352 140") + S.mover("sv", S.car("#f59e0b", { brake: true }), "move@1+3") +
          S.label(500, 60, "Slow down · look right, then left", { a: "fade@2+0.5", size: 15 }) +
          S.label(500, 310, "Ready to stop", { a: "fade@5+0.5", size: 15, bg: "#b91c1c" })) },

      { id: "minor-left", title: "Turning left into a minor road",
        text: "Turning left into a minor road: signal early, keep left and slow down as you approach. Don't swing out wide just because the corner is sharp. If the angle is very tight, slow down even more to finish the turn.",
        visual: () => S.grass(
          S.roadH(240, 120) +
          `<path d="M150 182 L280 182 L120 -10 L40 -10 Z" fill="${ROAD}"/>` +
          `<path d="M150 212 C270 212 280 190 245 150 L130 -10" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 6" fill="none"${A("draw@6+1.5")}/>` +
          S.cross(255, 110, "pop@7.5+0.4") +
          trip("mn", [
            { d: "M-40 212 L110 212", t: [0.3, 2.5], v: S.car(ME, { indicate: "left" }) },
            { d: "M110 212 L150 212 C215 212 215 185 175 150 L45 -40", t: [3, 7], v: S.car(ME, { indicate: "left", brake: true }) }]) +
          S.label(470, 340, "Don't swing wide on a sharp corner", { a: "fade@7.5+0.5", size: 15, bg: "#b91c1c" }) +
          S.label(470, 40, "Signal early, keep left, slow right down", { a: "fade@1+0.5", size: 15 })) },

      { id: "minor-right", title: "Turning right into a minor road", dur: 14,
        text: "Turning right into a minor road: get into the correct position early, and slow down or stop to give way to oncoming vehicles making their turn.",
        visual: () => S.grass(
          S.roadH(150, 120) + S.roadV(420, 100, { y0: 210, y1: 360 }) +
          trip("mr", [
            { d: "M-40 120 L300 140", t: [0.3, 3.5], v: S.car(ME, { indicate: "right" }) },
            { d: "M300 140 L370 140", t: [4, 1], v: S.car(ME, { indicate: "right", brake: true }) },
            { d: "M370 140 C425 140 445 180 445 240 L445 400", t: [9.5, 3], v: S.car(ME, { indicate: "right" }) }]) +
          S.route("om", "M700 180 L520 180 C460 180 445 210 445 250 L445 400") + S.mover("om", S.car("#f59e0b", { indicate: "left" }), "move@4.5+4.5") +
          S.label(180, 300, "Position early · give way to oncoming", { a: "fade@1+0.5", size: 15 })) },

      { id: "uncontrolled", title: "Uncontrolled junctions: who goes first",
        text: "Where there are no lights or signs, use the give-way rules. At a crossroads, give way to vehicles from your right. Turning vehicles give way to those going straight. At a T-junction, give way to traffic on the major road. Turning into a one-way road, keep to your own lane.",
        visual: () => S.points("Give-way rules at uncontrolled junctions", [
          { t: "Crossroads: give way to vehicles from the right", icon: "➡️" },
          { t: "Turning vehicles give way to vehicles going straight", icon: "↪️" },
          { t: "T-junction: give way to traffic on the major road", icon: "⊤" },
          { t: "Into a one-way road: keep to your respective lane", icon: "🛣️" },
          { t: "Assess your path early and slow down before turning", icon: "👀" }], { gap: 2.8 }) },

      { id: "uncontrolled-demo", title: "Give way to the right", dur: 12.5,
        text: "At this unmarked crossroads you're heading north. The orange car is coming from your right, so you wait and let it go first, then carry on.",
        visual: () => S.grass(
          xroads({ noStop: true }) +
          trip("ux", [
            { d: "M290 400 L290 262", t: [0.3, 3], v: S.car(ME, { brake: true }) },
            { d: "M290 262 L290 -40", t: [7.5, 3.5], v: S.car(ME) }]) +
          S.route("ur", "M700 210 L-40 210") + S.mover("ur", S.car("#f59e0b"), "move@2+5") +
          S.label(480, 300, "Vehicle from the right goes first", { a: "fade@2+0.5", size: 15 }) +
          S.tick(200, 300, "pop@7.5+0.4")) },

      { id: "one-way-turn", title: "Turning into a one-way road",
        text: "When several vehicles turn into a one-way road together, each keeps to its own lane through the turn instead of cutting across. Plan your path early and slow down before turning.",
        visual: () => S.grass(
          lanesH(60, 3, 50) + S.roadV(320, 140, { y0: 210, y1: 360 }) +
          S.at(560, 30, sign.panel(90, 34, sign.C.blue, sign.arrow(90, { fill: "#fff", scale: 0.5 })), "") +
          S.route("w1", "M265 400 L265 250 C265 160 300 135 380 135 L700 135") +
          S.route("w2", "M300 400 L300 250 C300 200 320 185 380 185 L700 185") +
          S.mover("w1", sc(0.9, S.car(ME, { indicate: "right" })), "move@0.5+6") +
          S.mover("w2", sc(0.9, S.car("#16a34a", { indicate: "right" })), "move@1+6") +
          S.label(170, 300, "Each car stays in its own lane", { a: "fade@3+0.5", size: 15, bg: "#15803d" })) },

      { id: "recap", title: "Recap",
        text: "Recap: mirrors, signal, blind spot before any lane change. Choose your lane early and stay in it. Slow down approaching junctions, give way to oncoming traffic when turning right, and always stop for pedestrians. At uncontrolled junctions, give way to the right.",
        visual: () => S.points("Remember", [
          { t: "Lane change: mirrors → signal → blind spot → adjust speed → move → cancel", icon: "🔁" },
          { t: "Pick your lane early; missed a turn? take the next one", icon: "🛣️" },
          { t: "Ease off approaching lights; amber: stop if you safely can", icon: "🚦" },
          { t: "Turning right: give way to oncoming traffic", icon: "↪️" },
          { t: "Turning: stop fully for pedestrians", icon: "🚶" },
          { t: "Uncontrolled: give way to the right", icon: "➡️" }], { gap: 2.4 }) },
    ],

    checkpoints: [
      { after: "plan-lane",
        q: "On a road with three lanes in your direction, which lane is meant for slower vehicles?",
        o: ["The right lane", "The centre lane", "The left lane", "Any lane"], a: 2,
        e: "With three lanes, slower vehicles use the left, faster ones the centre, and the right lane is for overtaking and turning right.",
        ref: "FTT p.39" },
      { after: "recap",
        q: "You're turning left at a signalised junction and pedestrians are crossing the road you're turning into. What should you do?",
        o: ["Sound the horn and turn slowly through them", "Turn quickly before they reach your side", "Come to a complete stop and proceed only when they've cleared your path", "Turn if your traffic light is green"], a: 2,
        e: "The pedestrian lights may be green while you turn. Give way by stopping completely, and never turn in the face of a pedestrian.",
        ref: "FTT p.47" },
    ],

    cards: [
      { f: "Hardest part of changing lanes?", b: "Judging the speed and distance of vehicles approaching from behind.", ref: "FTT p.37" },
      { f: "Lane change steps a–d?", b: "a: mirrors, signal, blind spot. b: adjust speed. c: when safe, accelerate and steer gently across. d: cancel signal, normal speed.", ref: "FTT p.37" },
      { f: "Two lanes: what is each for?", b: "Left: normal driving. Right: overtaking and turning right.", ref: "FTT p.39" },
      { f: "Three lanes: what is each for?", b: "Left: slower vehicles. Centre: faster vehicles. Right: overtaking and turning right.", ref: "FTT p.39" },
      { f: "Missed your turn?", b: "Don't stop suddenly, reverse or swerve. Carry on and leave by the next turn.", ref: "FTT p.39" },
      { f: "Turning left: which lane do you turn into?", b: "The nearest lane.", ref: "FTT p.41" },
      { f: "Turning right at a junction: where do you wait?", b: "Move slowly towards the centre of the junction and give way to oncoming vehicles (or wait for the green arrow).", ref: "FTT p.43" },
      { f: "Why not follow a large vehicle closely at a junction?", b: "You can't see the lights: risk of a rear-end collision or 'beating' the red light.", ref: "FTT p.44" },
      { f: "Light just turned amber, you're too close to stop safely?", b: "You may proceed. If there's enough distance, stop at the stop line.", ref: "FTT p.45" },
      { f: "Green light but the road ahead is congested?", b: "Don't proceed, whether or not there is a yellow box.", ref: "FTT p.45" },
      { f: "Stopped at a red light: what next?", b: "Pull up the handbrake to prevent accidental movement.", ref: "FTT p.47" },
      { f: "Amber lights flashing continuously?", b: "Lights out of order: slow down, watch for vehicles, obey any police officer's hand signals.", ref: "FTT p.48" },
      { f: "Approaching a side road: look which way first?", b: "Right first, then left. Slow down and be ready to stop.", ref: "FTT p.48" },
      { f: "Uncontrolled crossroads: who goes first?", b: "Give way to vehicles from the right. Turning vehicles give way to vehicles going straight.", ref: "FTT p.50" },
    ],

    questions: [
      { q: "What is the most difficult part of changing lanes?", o: ["Finding the indicator switch", "Estimating the speed and distance of vehicles approaching from behind", "Steering back to the centre of the new lane", "Seeing the lane markings"], a: 1,
        e: "Judging how fast and how far away the traffic behind is takes the most skill, so keep glancing at both mirrors.", ref: "FTT p.37", see: "lane-why" },
      { q: "At the start of a lane change, what should you do, in order?", o: ["Signal, change lane, check mirrors", "Check blind spot, change lane, signal", "Check mirrors, signal, check blind spot", "Change lane, signal, check mirrors"], a: 2,
        e: "First check the mirrors, then signal your intention, then look over your shoulder at the blind spot.", ref: "FTT p.37", see: "lane-steps" },
      { q: "A car is approaching fast in the lane you want to move into. What should you do?", o: ["Adjust your speed and wait until it's safe to move across", "Move across quickly before it arrives", "Brake hard in your own lane", "Sound your horn and move across"], a: 0,
        e: "At stage 'b' you adjust your speed, slowing down or speeding up to suit the traffic behind, and only move when it's safe.", ref: "FTT p.37", see: "lane-steps" },
      { q: "Road works block your side of a two-way road. What may you do?", o: ["Stop and wait for the road works to finish", "Cross the centre line once you're sure your path is safe and clear", "Drive along the footpath", "Sound your horn and push in front of oncoming traffic"], a: 1,
        e: "When your path is obstructed you may cross the centre line, but only after making sure it's safe and clear.", ref: "FTT p.38", see: "keep-left-obstruct" },
      { q: "On a road with two lanes in your direction, what is the right lane for?", o: ["Slow vehicles", "Normal driving", "Parking", "Overtaking and turning right"], a: 3,
        e: "With two lanes, the left is for normal driving and the right for overtaking and turning right.", ref: "FTT p.39", see: "lanes-two-three" },
      { q: "On a three-lane road, what is the centre lane intended for?", o: ["Faster vehicles", "Slower vehicles", "Turning left", "Buses only"], a: 0,
        e: "Left is for slower vehicles, centre for faster vehicles, and right for overtaking and turning right.", ref: "FTT p.39", see: "lanes-two-three" },
      { q: "You realise you've just missed the turn you wanted. What should you do?", o: ["Stop and reverse back to it", "Swerve sharply into the turning", "Carry on and leave by the next turn", "Stop in the lane and wait for a gap"], a: 2,
        e: "Never stop suddenly, reverse or swerve. Continue and take the next turn instead.", ref: "FTT p.39", see: "plan-lane" },
      { q: "When turning left at a junction, what should you look out for just before you turn?", o: ["Vehicles from the left only", "Two-wheeled vehicles, and pedestrians crossing", "Only the traffic light", "Vehicles behind you only"], a: 1,
        e: "Look right and ahead, watch for motorcycles and bicycles, and always give way to pedestrians crossing at the junction.", ref: "FTT p.41", see: "left-steps" },
      { q: "After turning left at a junction, which lane should you turn into?", o: ["The right-hand lane", "The centre lane", "Any lane that is empty", "The nearest lane"], a: 3,
        e: "Turn into the nearest lane, then increase your speed to suit the traffic.", ref: "FTT p.41", see: "left-demo" },
      { q: "You're turning right at a signalised junction with no green arrow showing. What should you do?", o: ["Drive slowly towards the centre of the junction and give way to oncoming vehicles", "Turn immediately because the light is green", "Wait behind the stop line until the light turns red", "Flash your headlights and turn first"], a: 0,
        e: "Move cautiously to the centre, give way to oncoming traffic, and turn when it's safe or when the green arrow appears.", ref: "FTT p.43", see: "right-demo" },
      { q: "Why should you not follow a large vehicle too closely when approaching traffic lights?", o: ["It may reverse suddenly", "Its exhaust will dirty your windscreen", "You may not see the lights and could go through a red light", "It's only allowed in the left lane"], a: 2,
        e: "A big vehicle blocks your view of the lights, so you could hit it from behind or 'beat' the red light without meaning to.", ref: "FTT p.44", see: "big-vehicle" },
      { q: "You're turning right from a lane shared by right-turning and straight-going traffic. What should you do?", o: ["Signal only once you start turning", "Signal early so straight-going vehicles behind can use another lane", "Move to the left lane first", "Stop and wave straight-going vehicles past"], a: 1,
        e: "Signalling early lets drivers behind who are going straight move to an alternate lane instead of being held up.", ref: "FTT p.44", see: "shared-lane" },
      { q: "How should you approach a signalised junction?", o: ["Accelerate to clear it before the light changes", "Keep exactly the same speed", "Reduce speed so you're prepared for the light to change", "Change into a higher gear"], a: 2,
        e: "Don't accelerate. Slowing down gives you time to decelerate evenly if the light changes from green to amber.", ref: "FTT p.44", see: "no-accelerate" },
      { q: "The light turns amber when you're so close to the stop line that you can't stop safely. What should you do?", o: ["Brake as hard as possible", "Stop beyond the stop line", "Reverse behind the line", "You may proceed"], a: 3,
        e: "If you have enough distance, stop at the line. If you're too near to stop safely, you may proceed.", ref: "FTT p.45", see: "amber" },
      { q: "Your light is green but the road beyond the junction is congested. What should you do?", o: ["Proceed only if there's no yellow box", "Do not proceed until there's space", "Proceed slowly into the junction", "Sound your horn to clear the road ahead"], a: 1,
        e: "Never enter when the road ahead is congested, even with a green light, regardless of whether there is a yellow box.", ref: "FTT p.45", see: "congestion" },
      { q: "What does it mean when the amber traffic lights flash continuously?", o: ["The lights are out of order", "You must stop and wait for green", "Pedestrians have priority", "The junction is closed"], a: 0,
        e: "Continuously flashing amber means the lights are faulty. Slow down, look out for other vehicles and obey any police officer directing traffic.", ref: "FTT p.48", see: "flashing-amber" },
      { q: "What must you do at a junction with a STOP sign?", o: ["Slow down and go if the road looks clear", "Stop only if a vehicle is coming", "Stop behind the stop line and give way to traffic on the main road", "Sound your horn and proceed"], a: 2,
        e: "A STOP sign means you must stop behind the line and give way to main-road traffic before moving on.", ref: "FTT p.48", see: "stop-giveway" },
      { q: "You're turning left into a minor road at a very sharp angle. What should you do?", o: ["Swing out wide to make the turn easier", "Slow down further to complete the turn", "Turn from the right-hand lane", "Keep your speed up to get round quickly"], a: 1,
        e: "Never make a wide turn just because the angle is acute. Slow down more to complete it.", ref: "FTT p.49", see: "minor-left" },
      { q: "At an uncontrolled crossroads, which vehicles should you give way to?", o: ["Vehicles from your left", "Vehicles behind you", "Vehicles from your right", "Only larger vehicles"], a: 2,
        e: "At an uncontrolled crossroads the rule is to give way to vehicles coming from the right.", ref: "FTT p.50", see: "uncontrolled-demo" },
      { q: "At an uncontrolled junction, you want to turn and another vehicle is going straight. Who has priority?", o: ["The vehicle going straight", "You, because you signalled", "Whoever arrived first", "The larger vehicle"], a: 0,
        e: "Turning vehicles must give way to vehicles going straight.", ref: "FTT p.50", see: "uncontrolled" },
    ],
  });
})();
