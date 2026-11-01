(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" font-weight="${o.w || 800}" fill="${o.fill || "#0f172a"}"
    text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${str}</text>`;
  const carL = (color, letter, o = {}) => S.car(color, o) +
    `<text x="-5" y="5" font-size="13" font-weight="800" fill="#fff" text-anchor="middle" ${FONT}>${letter}</text>`;
  const ring = (x, y, r, spec, col = "#f59e0b") => S.at(x, y, `<circle r="${r}" fill="none" stroke="${col}" stroke-width="4"/>`, spec);
  // side-view car pointing right, wheels touching y = 0
  const sideCar = (color = "#2563eb") => `
    <path d="M-30 -6 L-30 -16 Q-29 -20 -22 -21 L-13 -32 Q-10 -35 -3 -35 L12 -35 Q17 -35 21 -29 L27 -21 Q34 -20 35 -14 L35 -6 Z" fill="${color}" stroke="#0f172a" stroke-width="1.5"/>
    <path d="M-10 -30 L-3 -30 L-3 -22 L-17 -22 Z M1 -30 L12 -30 L18 -22 L1 -22 Z" fill="#bfdbfe"/>
    <circle cx="-17" cy="-7" r="7" fill="#111827"/><circle cx="21" cy="-7" r="7" fill="#111827"/>
    <circle cx="-17" cy="-7" r="3" fill="#9ca3af"/><circle cx="21" cy="-7" r="3" fill="#9ca3af"/>`;
  // top-down car with visible wheels; front wheels turned by deg (positive = towards the car's right)
  const wheelCar = (color, deg) => `
    <rect x="-20" y="-15" width="11" height="6" rx="2" fill="#111827"/><rect x="-20" y="9" width="11" height="6" rx="2" fill="#111827"/>
    <rect x="9" y="-15" width="11" height="6" rx="2" fill="#111827" transform="rotate(${deg} 14.5 -12)"/>
    <rect x="9" y="9" width="11" height="6" rx="2" fill="#111827" transform="rotate(${deg} 14.5 12)"/>
    ${S.car(color)}`;
  const lamp = (x, y) => `<g transform="translate(${x} ${y})"><circle r="7" fill="#334155"/><rect x="-3" y="0" width="6" height="26" fill="#334155"/>
    <circle cy="30" r="8" fill="#fde047" stroke="#334155" stroke-width="2"/></g>`;
  const cone = (x, y) => `<g transform="translate(${x} ${y})"><polygon points="0,-10 8,8 -8,8" fill="#f97316" stroke="#7c2d12" stroke-width="1.5"/><rect x="-5" y="-1" width="10" height="3" fill="#fff"/></g>`;
  const puff = (x, y, spec) => S.at(x, y, `<circle r="7" fill="#94a3b8" opacity=".8"/><circle cx="-9" cy="-4" r="5" fill="#cbd5e1" opacity=".8"/>`, spec);
  const gapMark = (x, y1, y2, txt, spec) => `<g${A(spec)}>
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#0f172a" stroke-width="2"/>
    <line x1="${x - 6}" y1="${y1}" x2="${x + 6}" y2="${y1}" stroke="#0f172a" stroke-width="2"/>
    <line x1="${x - 6}" y1="${y2}" x2="${x + 6}" y2="${y2}" stroke="#0f172a" stroke-width="2"/>
    <text x="${x + 10}" y="${(y1 + y2) / 2 + 5}" font-size="14" font-weight="800" fill="#0f172a" ${FONT}>${txt}</text></g>`;
  // hill profile used by the uphill / crest scenes
  const HILL = "M 0 290 L 170 290 C 260 290 330 150 420 130 C 470 120 500 120 540 130";

  SGDT.addChapter("ftt", {
    n: 10,
    title: "Hills, the vehicle in front, oncoming traffic, jams & obstacles",
    pages: "82–91",
    summary: "Gears and speed on hills, parking on a slope, keeping a safe gap, dealing with oncoming vehicles, traffic jams, stationary vehicles, road works and obstacles.",
    targetMin: 7,
    scenes: [
      { id: "ch10-title", title: "Hills, traffic and obstacles",
        text: "This chapter covers climbing and descending hills, parking on a slope, and how to deal with the vehicle in front, oncoming traffic, jams, parked cars and obstacles on the road.",
        visual: () => S.title("Chapter 10 · Driving in traffic", "Hills, traffic & obstacles", "Uphill, downhill, slope parking, the car ahead, oncoming vehicles, jams, stationary vehicles and road works.") },

      { id: "uphill", title: "Driving uphill",
        text: "As you come up to a hill, build up a bit more speed than you'd use on the flat, so you can carry it up the slope. If the car starts losing speed on the way up, change down to a lower gear quickly and accelerate.",
        dur: 14,
        visual: () => S.svg(
          `<path d="${HILL} L 640 140 L 640 360 L 0 360 Z" fill="#86efac"/><path d="${HILL} L 640 140" stroke="#475569" stroke-width="8" fill="none"/>` +
          S.route("up-p", "M 0 286 L 170 286 C 260 286 330 146 420 126") +
          S.mover("up-p", sideCar("#2563eb"), "move@0.5+8") +
          S.label(150, 230, "Build speed before the hill", { size: 15, a: "fade@1+0.4 out@4.5+0.4" }) +
          S.label(220, 70, "Slowing? Change down + accelerate", { size: 15, bg: "#15803d", a: "fade@5+0.4" }), "#e0f2fe") },

      { id: "steep-hill", title: "Steep hills",
        text: "On a steep hill, get into second or first gear before you start climbing. Changing gear halfway up is difficult, and the car may roll backwards while you do it. And don't follow the vehicle ahead too closely on the slope.",
        visual: () => S.split(
          `<polygon points="0,330 320,90 320,360 0,360" fill="#86efac"/><line x1="0" y1="330" x2="320" y2="90" stroke="#475569" stroke-width="8"/>
           <g transform="translate(110 247) rotate(-37)">${sideCar("#2563eb")}</g>
           <g transform="translate(240 150) rotate(-37)">${sideCar("#64748b")}</g>
           ${T(80, 120, "2nd / 1st", { size: 30, fill: "#1e3a8a", a: "pop@1+0.5" })}
           ${T(80, 150, "before the climb", { size: 14, a: "fade@1.4+0.4" })}`,
          "Steep climb", ["Select 2nd or 1st gear before going up", "Gear changes on the slope are hard", "The car may roll back while you change", "Don't follow too closely"], { start: 2, gap: 2.3 }) },

      { id: "crest", title: "Near the top of a hill",
        text: "Take great care as you near the top. You can't see what's coming up the other side. Keep to the left, go carefully, and don't drive too close to the vehicle ahead. Here, the oncoming car only appears at the last moment.",
        dur: 14,
        visual: () => S.svg(
          `<path d="M 0 300 C 150 300 230 140 320 130 C 410 140 490 300 640 300 L 640 360 L 0 360 Z" fill="#86efac"/>
           <path d="M 0 300 C 150 300 230 140 320 130 C 410 140 490 300 640 300" stroke="#475569" stroke-width="8" fill="none"/>` +
          S.route("cr-me", "M 20 296 C 130 296 200 170 270 140") +
          S.mover("cr-me", sideCar("#2563eb"), "move@0.5+5") +
          `<g transform="translate(560 296) scale(-1 1)"${A("fade@4.5+0.4")}>${sideCar("#dc2626")}</g>` +
          `<line x1="150" y1="210" x2="420" y2="90" stroke="#f59e0b" stroke-width="3" stroke-dasharray="8 6"${A("fade@1.5+0.4 out@5+0.4")}/>` +
          S.label(500, 60, "Hidden over the crest", { size: 15, bg: "#b91c1c", a: "fade@5+0.4" }) +
          S.label(260, 340, "Keep left · proceed carefully · keep your distance", { size: 14, a: "fade@7+0.4" }), "#e0f2fe") },

      { id: "downhill-gears", title: "Driving downhill",
        text: "Pick your gear before you start down. On a gentle downhill slope, use third or second gear. On a steep one, use second or first.",
        visual: () => S.compare("Choose the gear before the descent", [
          { h: "⛰️ Low, gentle slope", tone: "info", items: ["3rd or 2nd gear"] },
          { h: "🏔️ Steep slope", tone: "bad", items: ["2nd or 1st gear"] },
        ], { start: 1, gap: 2 }) },

      { id: "engine-brake", title: "Let the engine do the braking",
        text: "On a long way down, rely on engine braking rather than the footbrake. Riding the footbrake makes the brakes overheat and fade, so they work less and less. Use the footbrake only when you need it.",
        visual: () => S.fact("Engine brake", "On long descents", "Holding the footbrake all the way down overheats the brakes and makes them 'fade'. Footbrake only when necessary.", { bg: "bg-orange-50", color: "text-orange-600" }) },

      { id: "hill-priority", title: "Who goes first on a hill",
        text: "When you're going downhill, the vehicle climbing up has the right of way. Coming down, also leave a bigger gap to the vehicle in front than you normally would.",
        visual: () => S.split(
          `<polygon points="0,330 320,110 320,360 0,360" fill="#86efac"/><line x1="0" y1="330" x2="320" y2="110" stroke="#475569" stroke-width="8"/>
           <g transform="translate(90 268) rotate(-34)">${sideCar("#16a34a")}</g>
           <g transform="translate(250 158) rotate(-34) scale(-1 1) rotate(0)">${sideCar("#64748b")}</g>
           ${S.tick(90, 205, "pop@1+0.4")}
           ${T(90, 175, "Climbing", { size: 15, a: "fade@1+0.4" })}${T(250, 95, "Descending", { size: 15, a: "fade@1.6+0.4" })}`,
          "Right of way on a hill", ["The ascending vehicle has priority", "Descending? Give way to it", "Keep a greater following distance downhill"], { start: 2, gap: 2.3 }) },

      { id: "slope-park", title: "Parking on a slope",
        text: "Park close to the edge of the road with the handbrake pulled up fully. Then turn the wheels. Facing uphill, turn the front wheels outward, away from the kerb. If the car rolls back, it swings into the kerb and stops. Facing downhill, turn them inward, towards the kerb.",
        dur: 20,
        visual: () => S.svg(
          `<rect x="0" y="0" width="318" height="360" fill="#e2e8f0"/><rect x="322" y="0" width="318" height="360" fill="#e2e8f0"/>
           <rect x="0" y="120" width="318" height="180" fill="#475569"/><rect x="322" y="120" width="318" height="180" fill="#475569"/>
           <rect x="0" y="110" width="318" height="12" fill="#cbd5e1" stroke="#0f172a"/><rect x="322" y="110" width="318" height="12" fill="#cbd5e1" stroke="#0f172a"/>` +
          T(160, 40, "Facing UPHILL", { size: 18 }) + T(160, 64, "uphill →", { size: 14, fill: "#475569" }) +
          T(480, 40, "Facing DOWNHILL", { size: 18 }) + T(480, 64, "downhill →", { size: 14, fill: "#475569" }) +
          `<g transform="translate(160 150) scale(1.6)"${A("show@0+3")}>${wheelCar("#2563eb", 0)}</g>` +
          `<g transform="translate(160 150) scale(1.6)"${A("show@3+4")}>${wheelCar("#2563eb", 30)}</g>` +
          `<g transform="translate(140 146) rotate(-14) scale(1.6)"${A("show@7+99")}>${wheelCar("#2563eb", 30)}</g>` +
          T(160, 250, "Wheels turned OUT", { size: 15, fill: "#fde047", a: "fade@3+0.4" }) +
          T(160, 280, "Rolls back → front meets kerb", { size: 13, fill: "#f8fafc", a: "fade@7+0.4" }) +
          `<g transform="translate(480 150) scale(1.6)"${A("show@0+10")}>${wheelCar("#16a34a", 0)}</g>` +
          `<g transform="translate(480 150) scale(1.6)"${A("show@10+3.5")}>${wheelCar("#16a34a", -30)}</g>` +
          `<g transform="translate(500 146) rotate(-14) scale(1.6)"${A("show@13.5+99")}>${wheelCar("#16a34a", -30)}</g>` +
          T(480, 250, "Wheels turned IN", { size: 15, fill: "#fde047", a: "fade@10+0.4" }) +
          T(480, 280, "Rolls forward → front meets kerb", { size: 13, fill: "#f8fafc", a: "fade@13.5+0.4" }) +
          T(160, 100, "kerb", { size: 12, fill: "#334155" }) + T(480, 100, "kerb", { size: 12, fill: "#334155" })) },

      { id: "slope-gear", title: "Gear and wedge when parked on a slope",
        text: "Leave the car in first gear if it's facing uphill, and in reverse if it's facing downhill. If needed, put a wedge against a wheel to stop it sliding. And don't park on a slope that's too steep.",
        visual: () => S.compare("Parked on a slope", [
          { h: "⬆️ Facing uphill", tone: "info", items: ["Handbrake fully up", "Front wheels turned outward", "Engage 1st gear"] },
          { h: "⬇️ Facing downhill", tone: "info", items: ["Handbrake fully up", "Front wheels turned inward", "Engage reverse gear"] },
          { h: "Also", tone: "bad", items: ["Use a wedge if necessary", "Don't park on a slope that's too steep"] },
        ], { start: 1, gap: 2.2 }) },

      { id: "interaction", title: "Sharing the road",
        text: "To drive safely you need to know and follow the highway code. Watch for the tell-tale signs that a hazard is building and react to them. And give other road users the time and space to finish whatever they're doing.",
        visual: () => S.points("Interacting with other road users", [
          { icon: "📘", t: "Know and follow the highway code" },
          { icon: "🔎", t: "Watch for tell-tale signs of a hazard, and react" },
          { icon: "⏳", t: "Give others time and space to finish their move" },
        ], { gap: 2.5 }) },

      { id: "vehicle-in-front", title: "Watching the vehicle in front",
        text: "When driving forward, position yourself so you can see most of what the driver ahead can see. Watch all the vehicles, especially the one in front, stay alert for changes in the traffic, and look for brake lights and indicators ahead. They give you time to react.",
        visual: () => S.points("The vehicle in front", [
          { icon: "📍", t: "Position to see most of what the driver ahead sees" },
          { icon: "👀", t: "Watch all vehicles, especially the one in front" },
          { icon: "🔄", t: "Be alert for changes in traffic patterns" },
          { icon: "🔴", t: "Look out for brake lights and indicators ahead" },
        ], { gap: 2.4 }) },

      { id: "tailgate-view", title: "Tailgating blocks your view",
        text: "Follow too closely and the vehicle ahead fills your view, so you miss what's happening beyond it. If it stops suddenly, you won't have the time or distance to brake. Watch the view open up as this car drops back.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(180, 130) +
          S.at(560, 150, S.car("#64748b", { brake: true })) +
          S.at(390, 150, S.lorry()) +
          `<polygon points="300,150 345,105 345,195" fill="#f59e0b" opacity=".35"${A("show@0+5")}/>` +
          S.at(278, 150, S.car("#2563eb"), "show@0+5") +
          S.label(300, 60, "Too close: all you see is the lorry", { size: 15, bg: "#b91c1c", a: "fade@1+0.4 out@4.6+0.3" }) +
          S.route("tv", "M 278 150 L 150 150") +
          `<g${A("fade@5+0.3")}><polygon points="172,150 640,95 640,205" fill="#f59e0b" opacity=".25"/></g>` +
          S.mover("tv", S.car("#2563eb"), "move@5+2 show@5+99") +
          ring(560, 150, 26, "fade@7.5+0.3 pulse@7.8+4") +
          S.label(300, 60, "Dropped back: braking car spotted early", { size: 15, bg: "#15803d", a: "fade@7.5+0.4" })) },

      { id: "three-second", title: "The three-second rule",
        text: "Here's how to check your gap. When the vehicle ahead passes a fixed object like a lamp post, say to yourself: one-thousand-and-one, one-thousand-and-two, one-thousand-and-three. That's about three seconds. If you reach the post before you finish those eight words, you're too close. Slow down.",
        visual: () => S.fact("3 seconds", "“One-thousand-and-one, one-thousand-and-two, one-thousand-and-three”", "Eight words. Reach the same spot before you finish? Too close. Works for all vehicles, at any speed.") },

      { id: "three-second-demo", title: "Three-second rule in action",
        text: "Watch car B pass the lamp post. We start counting, and car A only reaches the post after we've finished all three phrases. So A is at a safe following distance from B.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(200, 100, { centre: false }) + lamp(360, 122) +
          S.route("ts", "M -60 200 L 760 200") +
          S.mover("ts", carL("#f59e0b", "B"), "move@0.5+8") +
          S.mover("ts", carL("#dc2626", "A"), "move@4.2+8") +
          S.label(320, 50, "one-thousand-and-one…", { size: 18, a: "show@4.5+1" }) +
          S.label(320, 50, "one-thousand-and-two…", { size: 18, a: "show@5.5+1" }) +
          S.label(320, 50, "one-thousand-and-three!", { size: 18, a: "show@6.5+1.3" }) +
          S.label(320, 50, "A hasn't reached the post: safe gap", { size: 17, bg: "#15803d", a: "fade@7.8+0.4" }) +
          S.tick(320, 310, "pop@8+0.4")) },

      { id: "traffic-behind", title: "The traffic behind you",
        text: "Keep track of what's behind you with your interior mirror and your wing mirrors. Before switching lanes, turn your head to check your blind spot. Don't swing out, change lanes or stop suddenly, and give clear, correct signals so drivers behind know what you're going to do.",
        visual: () => S.points("Behind you", [
          { icon: "🪞", t: "Check the interior and wing mirrors regularly" },
          { icon: "↩️", t: "Look over your shoulder before switching lanes" },
          { icon: "🚫", t: "No sudden swinging out, lane changes or stops" },
          { icon: "💡", t: "Clear, correct signals for the driver behind" },
        ], { gap: 2.4 }) },

      { id: "oncoming", title: "The oncoming vehicle",
        text: "Look well ahead and think about what oncoming vehicles might do. Here an oncoming car pulls out of its lane to get past a lorry and needs room on your side. Don't speed up. Slow down and leave a gap so it can get in safely.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(180, 130) +
          S.route("on-l", "M 470 210 L 330 210") + S.mover("on-l", S.lorry(), "move@0+10") +
          S.route("on-o", "M 720 210 L 560 210 C 500 210 500 150 440 150 L 280 150 C 220 150 220 210 160 210 L -60 210") +
          S.mover("on-o", S.car("#dc2626", { indicate: "right" }), "move@1+8") +
          S.route("on-me", "M -40 150 L 100 150") +
          S.mover("on-me", S.car("#16a34a", { brake: true }), "move@0.5+5") +
          S.label(500, 60, "Oncoming car moves out and signals", { size: 14, bg: "#b91c1c", a: "fade@2.5+0.4 out@6.5+0.3" }) +
          S.label(320, 60, "Don't accelerate: slow down, leave a gap", { size: 15, bg: "#15803d", a: "fade@6.8+0.4" })) },

      { id: "jam", title: "In a traffic jam",
        text: "In a jam, be patient. Honking or shouting won't clear it. Stay in your lane rather than weaving in and out of slow traffic. And be courteous: let vehicles from a minor road join the main stream. Watch the blue car leave a gap.",
        dur: 16,
        visual: () => S.grass(
          S.roadH(180, 120) + S.roadV(320, 70, { y0: 0, y1: 120 }) +
          [60, 120, 180].map(x => S.at(x, 150, S.car("#64748b"))).join("") +
          [450, 510, 570, 630].map(x => S.at(x, 150, S.car("#64748b", { brake: true }))).join("") +
          [80, 200, 330, 470, 590].map((x, i) => S.at(x, 210, S.car("#94a3b8"), "", 180)).join("") +
          S.at(250, 150, carL("#2563eb", "", { brake: true })) +
          S.route("jm-in", "M 336 -40 L 336 100 Q 336 150 386 150") +
          S.mover("jm-in", S.car("#db2777", { indicate: "left" }), "move@3+5") +
          S.label(320, 330, "Leave a gap: let the side-road car in", { size: 15, bg: "#15803d", a: "fade@1+0.4" }) +
          S.label(140, 40, "Stay in your lane · no horn", { size: 14, a: "fade@8.5+0.4" })) },

      { id: "avoid-jams", title: "Avoiding jams",
        text: "Better still, avoid the jam. Plan your route before you set out, stay off congested roads and avoid peak hours. Give yourself plenty of time so you're calmer and more patient. Listen to the radio for news of accidents and jams, and check the electronic signboards.",
        visual: () => S.points("Avoid getting stuck", [
          { icon: "🗺️", t: "Plan your route before setting out" },
          { icon: "🚧", t: "Avoid congested roads and peak hours" },
          { icon: "⏰", t: "Allow plenty of time: less anxious, more patient" },
          { icon: "📻", t: "Radio traffic announcements" },
          { icon: "🪧", t: "Electronic Sign Boards for traffic information" },
        ], { gap: 2.2 }) },

      { id: "stationary-left", title: "A row of stationary vehicles",
        text: "On a road with two lanes your way, if several vehicles are stopped in the left lane, don't weave in and out between them. Move into the next lane on the right, pass them all, and only then move back to the left lane.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(180, 120) +
          [250, 310, 370, 430].map(x => S.at(x, 150, S.car("#64748b"))).join("") +
          T(560, 112, "→ one-way, two lanes", { size: 13, fill: "#14532d" }) +
          S.route("sl", "M -40 150 L 120 150 C 170 150 170 210 220 210 L 470 210 C 520 210 520 150 570 150 L 700 150") +
          S.mover("sl", S.car("#2563eb"), "move@0.5+9") +
          S.label(320, 300, "Pass them all, then return to the left lane", { size: 15, bg: "#15803d", a: "fade@3+0.4" }) +
          S.label(340, 40, "Don't weave between them", { size: 14, bg: "#b91c1c", a: "fade@1+0.4" })) },

      { id: "stationary-twoway", title: "Passing a parked vehicle on a two-way road",
        text: "On a two-way road, getting past a stationary vehicle on your side means using the other side for a moment. So give way to vehicles coming from the opposite direction first, then go round.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(180, 130) + S.at(380, 150, S.lorry("#0f766e")) +
          S.route("tw-o", "M 700 212 L -60 212") + S.mover("tw-o", S.car("#dc2626"), "move@0.8+5") +
          S.route("tw-a", "M -40 150 L 280 150") + S.mover("tw-a", S.car("#2563eb", { brake: true }), "move@0.3+3 show@0+6.3") +
          S.route("tw-b", "M 280 150 C 320 150 320 208 360 208 L 410 208 C 450 208 450 150 490 150 L 700 150") +
          S.mover("tw-b", S.car("#2563eb", { indicate: "right" }), "move@6.3+5 show@6.3+99") +
          S.label(300, 50, "Wait: oncoming car first", { size: 15, bg: "#b91c1c", a: "fade@2+0.4 out@6+0.3" }) +
          S.label(300, 50, "Clear: now pass", { size: 15, bg: "#15803d", a: "fade@6.3+0.4" })) },

      { id: "doors-gap", title: "Car doors",
        text: "When you pass parked vehicles, watch for drivers or passengers flinging their doors open. Keep about one metre between you and the parked vehicles.",
        dur: 11,
        visual: () => S.grass(
          `<rect x="0" y="60" width="640" height="40" fill="#cbd5e1"/>` + S.roadH(180, 160, { centre: false }) +
          [180, 300, 420].map(x => S.at(x, 124, S.car("#64748b"))).join("") +
          `<rect x="290" y="134" width="20" height="5" fill="#64748b" stroke="#0f172a" transform="rotate(35 290 136)"${A("pop@3+0.3")}/>` +
          S.route("dg", "M -40 180 L 700 180") + S.mover("dg", S.car("#2563eb"), "move@0.5+8") +
          gapMark(500, 136, 168, "≈ 1 m", "fade@1+0.4") +
          S.label(320, 300, "Doors can open without warning", { size: 15, a: "fade@3.3+0.4" })) },

      { id: "pulling-out", title: "Vehicles about to pull out",
        text: "Always expect a vehicle to pull out from the roadside or a car park. Two clues it might: someone sitting in the driver's seat, and smoke coming from the exhaust. Be ready to slow down or stop.",
        dur: 12,
        visual: () => S.grass(
          `<rect x="0" y="60" width="640" height="40" fill="#cbd5e1"/>` + S.roadH(180, 160, { centre: false }) +
          S.at(330, 124, S.car("#a855f7")) + S.at(332, 120, `<circle r="5" fill="#fde68a" stroke="#0f172a"/>`, "pop@1.5+0.3") +
          puff(298, 124, "fade@2.5+0.3 out@3.6+0.4") + puff(290, 120, "fade@3.4+0.3 out@4.6+0.4") + puff(296, 128, "fade@4.4+0.3 out@5.6+0.4") +
          ring(320, 124, 34, "fade@2+0.3 pulse@2.3+5") +
          S.route("po", "M -40 190 L 220 190") + S.mover("po", S.car("#2563eb", { brake: true }), "move@0.5+6") +
          S.label(330, 290, "Driver inside + exhaust smoke = may move off", { size: 14, a: "fade@3+0.4" })) },

      { id: "bus-stop", title: "At a bus stop",
        text: "At a bus stop, stay alert and be ready to stop for pedestrians, especially schoolchildren. They may dash out from in front of the bus or between buses.",
        dur: 12,
        visual: () => S.grass(
          `<rect x="0" y="60" width="640" height="40" fill="#cbd5e1"/>` + S.roadH(180, 160) +
          T(560, 92, "→ one-way", { size: 12, fill: "#334155" }) +
          S.at(320, 135, S.bus()) +
          S.route("bs-k", "M 372 92 L 372 176") + S.mover("bs-k", S.walker("#f59e0b"), "move@3+1.5") +
          S.route("bs", "M -40 215 L 300 215") + S.mover("bs", S.car("#2563eb", { brake: true }), "move@0.5+4.5") +
          ring(372, 176, 20, "fade@4.5+0.3 pulse@4.8+4") +
          S.label(330, 300, "Children may dash out from in front of the bus", { size: 14, bg: "#b91c1c", a: "fade@4.5+0.4" })) },

      { id: "roadworks", title: "Road works on your side",
        text: "Approaching road works, look for workers, equipment and materials on the road. If the obstruction is on your side, give way to oncoming traffic before you pass. Slow down enough that you could stop about one vehicle length short of it.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(180, 130) +
          `<rect x="330" y="122" width="110" height="52" fill="#fde68a" opacity=".6"/>` +
          [330, 360, 390, 420, 440].map(x => cone(x, 168)).join("") + cone(330, 132) + cone(440, 132) +
          S.at(385, 145, S.walker("#f97316")) +
          S.route("rw-o", "M 700 212 L -60 212") + S.mover("rw-o", S.car("#dc2626"), "move@1+5") +
          S.route("rw-a", "M -40 150 L 262 150") + S.mover("rw-a", S.car("#2563eb", { brake: true }), "move@0.3+3.5 show@0+7") +
          S.route("rw-b", "M 262 150 C 300 150 300 210 340 210 L 440 210 C 480 210 480 150 520 150 L 700 150") +
          S.mover("rw-b", S.car("#2563eb", { indicate: "right" }), "move@7+5 show@7+99") +
          `<g${A("fade@4+0.4 out@7+0.3")}><line x1="286" y1="128" x2="326" y2="128" stroke="#0f172a" stroke-width="2"/>
            <text x="306" y="118" font-size="12" font-weight="800" text-anchor="middle" ${FONT}>1 car length</text></g>` +
          S.label(320, 320, "Your side blocked: oncoming traffic goes first", { size: 14, a: "fade@2+0.4" })) },

      { id: "clearances", title: "How much room to leave",
        text: "Some handy distances. Pass a fixed obstacle with at least half a metre to spare. Pass moving vehicles with at least one and a half metres. And keep about one metre from parked vehicles, in case a door opens.",
        say: "Some handy distances. Pass a fixed obstacle with at least half a metre to spare. Pass moving vehicles with at least one and a half metres. And keep about one metre from parked vehicles, in case a door opens.",
        visual: () => S.compare("Minimum gaps when passing", [
          { h: "🚧 Fixed obstacle", tone: "info", items: ["At least 0.5 m"] },
          { h: "🅿️ Parked vehicle", tone: "info", items: ["About 1 m (doors!)"] },
          { h: "🚗 Moving vehicle", tone: "info", items: ["At least 1.5 m"] },
        ], { start: 1, gap: 2 }) },

      { id: "ch10-recap", title: "Recap",
        text: "To recap: build speed and choose a low gear before climbing, use engine braking going down, and give way to vehicles coming up. Park on slopes with the wheels turned and the right gear. Keep a three-second gap, slow down for oncoming vehicles, be patient in jams, and give way when your side is blocked.",
        visual: () => S.points("Remember", [
          { icon: "⛰️", t: "Uphill: build speed, 2nd/1st for steep; keep left near the crest" },
          { icon: "⬇️", t: "Downhill: 3rd/2nd (low) or 2nd/1st (steep), engine brake; climbers have priority" },
          { icon: "🅿️", t: "Slope parking: uphill wheels out + 1st; downhill wheels in + reverse" },
          { icon: "⏱️", t: "Three-second gap; don't tailgate" },
          { icon: "🚧", t: "Your side blocked? Oncoming traffic first. Gaps 0.5 m / 1 m / 1.5 m" },
        ], { gap: 2.4 }) },
    ],

    checkpoints: [
      { after: "slope-gear",
        q: "You park facing downhill next to a kerb. Which way should you turn the front wheels?",
        o: ["Inward, towards the kerb", "Outward, away from the kerb", "Keep them straight", "It doesn't matter if the handbrake is on"], a: 0,
        e: "Facing downhill, wheels turned inward mean that if the car creeps forward, the front wheel runs into the kerb and stops it.",
        ref: "FTT p.84" },
      { after: "ch10-recap",
        q: "Road works block your side of a two-way road and a car is coming the other way. What should you do?",
        o: ["Go first, since you got there first", "Flash your lights so the other car stops", "Give way to the oncoming car, then pass the works", "Squeeze through alongside the oncoming car"], a: 2,
        e: "When the obstruction is on your side, oncoming vehicles have priority. Slow down so you can stop about one vehicle length short, and pass once it's clear.",
        ref: "FTT p.91" },
    ],

    cards: [
      { f: "Approaching a hill", b: "Accelerate to a higher speed than on the flat. Losing speed? Change down quickly and accelerate.", ref: "FTT p.82" },
      { f: "Gear for a steep uphill climb", b: "Shift to 2nd or 1st before going up; changing on the hill is hard and the car may roll back.", ref: "FTT p.82" },
      { f: "Nearing the top of a hill", b: "Keep left and proceed carefully: you can't see oncoming traffic. Don't follow closely.", ref: "FTT p.83" },
      { f: "Downhill gears", b: "Low slope: 3rd or 2nd. Steep slope: 2nd or 1st.", ref: "FTT p.83" },
      { f: "Why use engine braking on long descents?", b: "Constant footbrake use overheats the brakes and makes them fade.", ref: "FTT p.83" },
      { f: "Who has right of way on a hill?", b: "The vehicle going up (ascending).", ref: "FTT p.83" },
      { f: "Parked facing uphill", b: "Handbrake fully up, front wheels turned outward, 1st gear.", ref: "FTT p.84" },
      { f: "Parked facing downhill", b: "Handbrake fully up, front wheels turned inward, reverse gear.", ref: "FTT p.84" },
      { f: "The three-second rule: how many words?", b: "Eight: “one-thousand-and-one, one-thousand-and-two, one-thousand-and-three”.", ref: "FTT p.86" },
      { f: "Oncoming vehicle signals to change lane into your path", b: "Don't accelerate. Slow down and leave a gap for it.", ref: "FTT p.87" },
      { f: "Several stationary vehicles in the left lane", b: "Don't weave. Use the next lane on the right, then move back left after passing them.", ref: "FTT p.89" },
      { f: "Clues that a parked car may pull out", b: "A driver inside and smoke from the exhaust.", ref: "FTT p.90" },
      { f: "Obstruction on your side of the road", b: "Give way to oncoming vehicles; slow enough to stop one vehicle length short of it.", ref: "FTT p.91" },
      { f: "Passing gaps: fixed obstacle / parked vehicle / moving vehicle", b: "At least 0.5 m / about 1 m / at least 1.5 m.", ref: "FTT p.91" },
    ],

    questions: [
      { q: "As you approach a hill, what should you do with your speed?",
        o: ["Slow down to below your flat-road speed", "Accelerate to a speed higher than on a flat road", "Coast in neutral to save fuel", "Keep exactly the same speed and gear"], a: 1,
        e: "Building extra speed before the incline helps the car climb without labouring.", ref: "FTT p.82", see: "uphill" },
      { q: "Why should you select 2nd or 1st gear before climbing a steep hill?",
        o: ["Lower gears use less fuel", "The law requires it", "It keeps the engine cooler", "Changing gear on the hill is difficult and the car may roll back"], a: 3,
        e: "Mid-slope gear changes are hard, and the car can roll backwards while you change.", ref: "FTT p.82", see: "steep-hill" },
      { q: "You are nearing the crest of a hill. What should you do?",
        o: ["Keep to the left and proceed carefully", "Move to the centre of the road for a better view", "Speed up to get over quickly", "Overtake the vehicle in front"], a: 0,
        e: "You can't see what's coming over the top, so keep left, go carefully and don't follow closely.", ref: "FTT p.83", see: "crest" },
      { q: "Which gears does the handbook recommend for driving down a low, gentle hill?",
        o: ["5th or 4th", "4th only", "3rd or 2nd", "Neutral"], a: 2,
        e: "On a low downhill slope use 3rd or 2nd gear; on a steep slope, 2nd or 1st.", ref: "FTT p.83", see: "downhill-gears" },
      { q: "What can happen if you rely on the footbrake all the way down a long hill?",
        o: ["The engine stalls", "The brakes overheat and fade", "The tyres go flat", "The gearbox locks"], a: 1,
        e: "Continuous braking overheats the brakes and they lose effectiveness. Use engine braking instead.", ref: "FTT p.83", see: "engine-brake" },
      { q: "On a hill, which vehicle has the right of way?",
        o: ["The descending vehicle", "The larger vehicle", "The vehicle that flashes its lights first", "The ascending vehicle"], a: 3,
        e: "When you are going downhill, give way to the vehicle coming up.", ref: "FTT p.83", see: "hill-priority" },
      { q: "You park facing uphill beside a kerb. How should you leave the car?",
        o: ["Front wheels turned outward, in 1st gear, handbrake fully up", "Front wheels turned inward, in reverse gear", "Wheels straight, in neutral", "Front wheels turned outward, in reverse gear"], a: 0,
        e: "Facing uphill: wheels out so a roll-back is stopped by the kerb, 1st gear, and the handbrake fully applied.", ref: "FTT p.84", see: "slope-park" },
      { q: "Which gear should be engaged when your car is parked facing downhill?",
        o: ["1st gear", "Neutral", "Reverse gear", "3rd gear"], a: 2,
        e: "Reverse holds a car parked facing downhill; 1st gear is for facing uphill.", ref: "FTT p.84", see: "slope-gear" },
      { q: "Besides the risk of a collision, what is another danger of tailgating?",
        o: ["It wastes fuel", "It damages your tyres", "Your view of the road ahead is blocked by the vehicle in front", "It makes your indicators fail"], a: 2,
        e: "Following too closely means the vehicle ahead fills your view, hiding hazards beyond it.", ref: "FTT p.85", see: "tailgate-view" },
      { q: "Using the three-second rule, you reach the lamp post before finishing the eight words. What does this mean?",
        o: ["You are at a safe distance", "You are following too closely and should slow down", "You should overtake", "The vehicle ahead is going too slowly"], a: 1,
        e: "Reaching the spot before finishing the count means the gap is under three seconds, so drop back.", ref: "FTT p.86", see: "three-second" },
      { q: "An oncoming vehicle signals to change lane into your path. What should you do?",
        o: ["Accelerate so it can't get in", "Sound your horn and hold your position", "Flash your headlights", "Slow down and leave a gap for it"], a: 3,
        e: "Don't speed up. Slowing down gives it room and avoids a head-on conflict.", ref: "FTT p.87", see: "oncoming" },
      { q: "You are in a traffic jam and a car is waiting to come out of a minor road. What should you do?",
        o: ["Allow it to join the main traffic stream", "Close the gap so it can't cut in", "Sound your horn to warn it", "Switch to another lane"], a: 0,
        e: "Showing courtesy to vehicles from a minor road keeps traffic moving and is what the handbook asks.", ref: "FTT p.88", see: "jam" },
      { q: "Which of these helps you avoid getting caught in a traffic jam?",
        o: ["Driving only during peak hours", "Checking the Electronic Sign Boards for traffic information", "Leaving at the last minute", "Weaving between lanes"], a: 1,
        e: "Electronic Sign Boards, radio announcements, route planning and avoiding peak hours all help.", ref: "FTT p.89", see: "avoid-jams" },
      { q: "Several stationary vehicles are in the left lane of a two-lane road. What should you do?",
        o: ["Weave in and out between them", "Sound your horn until they move", "Stop and wait behind them", "Use the lane on the right and return to the left after passing them"], a: 3,
        e: "Weaving is dangerous. Pass them all in the right lane, then move back left.", ref: "FTT p.89", see: "stationary-left" },
      { q: "What is the minimum gap you should leave when passing a fixed obstacle?",
        o: ["0.5 m", "0.2 m", "2 m", "3 m"], a: 0,
        e: "Keep at least half a metre from fixed obstacles; for moving vehicles, at least 1.5 m.", ref: "FTT p.91", see: "clearances" },
      { q: "When passing a parked vehicle, about how much space should you leave in case a door opens?",
        o: ["10 cm", "3 m", "About 1 m", "No gap is needed"], a: 2,
        e: "About one metre gives room if a driver or passenger opens a door.", ref: "FTT p.90", see: "doors-gap" },
    ],
  });
})();
