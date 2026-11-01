(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" font-weight="${o.w || 800}" fill="${o.fill || "#0f172a"}"
    text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${str}</text>`;
  const ring = (x, y, r, spec, col = "#f59e0b") => S.at(x, y, `<circle r="${r}" fill="none" stroke="${col}" stroke-width="4"/>`, spec);
  // zebra stripes across a horizontal road (x centre, road top/bottom)
  const zebra = (x, y0, y1) => { let g = ""; for (let y = y0 + 4; y < y1 - 6; y += 16) g += `<rect x="${x - 18}" y="${y}" width="36" height="9" fill="#f8fafc"/>`; return g; };
  // zig-zag line along a lane between x0 and x1 at height y
  const zigzag = (x0, x1, y) => { let d = `M ${x0} ${y}`; for (let x = x0 + 14, up = true; x <= x1; x += 14, up = !up) d += ` L ${x} ${y + (up ? -6 : 6)}`; return `<path d="${d}" stroke="#f8fafc" stroke-width="2.5" fill="none"/>`; };
  const stopLine = (x, y0, y1) => `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="#f8fafc" stroke-width="5"/>`;
  // ambulance pointing right, with a flashing light bar
  const ambulance = () => `
    <rect x="-36" y="-13" width="72" height="26" rx="4" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="-36" y="-2" width="72" height="4" fill="#dc2626"/>
    <rect x="22" y="-10" width="8" height="20" rx="1" fill="#bfdbfe"/>
    <g data-a="blink@0+999"><rect x="8" y="-12" width="6" height="8" fill="#ef4444"/><rect x="8" y="4" width="6" height="8" fill="#3b82f6"/></g>`;
  const cart = () => `<rect x="-16" y="-11" width="32" height="22" rx="3" fill="#f9a8d4" stroke="#0f172a" stroke-width="1.5"/>
    <circle cx="-6" r="5" fill="#fef3c7"/><circle cx="6" r="5" fill="#a16207"/>`;
  const gapMark = (x, y1, y2, txt, spec) => `<g${A(spec)}>
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#0f172a" stroke-width="2"/>
    <line x1="${x - 6}" y1="${y1}" x2="${x + 6}" y2="${y1}" stroke="#0f172a" stroke-width="2"/>
    <line x1="${x - 6}" y1="${y2}" x2="${x + 6}" y2="${y2}" stroke="#0f172a" stroke-width="2"/>
    <text x="${x + 10}" y="${(y1 + y2) / 2 + 5}" font-size="14" font-weight="800" fill="#0f172a" ${FONT}>${txt}</text></g>`;
  // our own stylised "crossing ahead" road marking (triangle facing approaching traffic, with bars)
  const pcam = () => `<g fill="none" stroke="#f8fafc" stroke-width="3"><polygon points="-24,0 16,-16 16,16"/>
    <line x1="24" y1="-10" x2="24" y2="10"/><line x1="31" y1="-10" x2="31" y2="10"/></g>`;

  SGDT.addChapter("ftt", {
    n: 11,
    title: "Pedestrians, cyclists, motorcyclists, emergency & large vehicles",
    pages: "92–100",
    summary: "Protecting the most vulnerable road users: children, the elderly, jaywalkers and joggers, zebra and junction crossings, cyclists and motorcyclists, plus making way for emergency vehicles and keeping clear of large vehicles.",
    targetMin: 7,
    scenes: [
      { id: "ch11-title", title: "Vulnerable road users",
        text: "This chapter is about the people who come off worst in a collision: pedestrians, cyclists and motorcyclists. We'll also look at emergency vehicles and the special care large vehicles need.",
        visual: () => S.title("Chapter 11 · Driving in traffic", "Pedestrians, cyclists, motorcyclists & more", "Children, the elderly, crossings, cyclists, motorcyclists, emergency vehicles and large vehicles.") },

      { id: "ped-duty", title: "Protecting pedestrians",
        text: "When a car hits a pedestrian, the result is often serious injury or death. Pedestrians, especially the very young and the very old, are the most vulnerable road users of all, and it's your duty as a driver to protect them.",
        visual: () => S.fact("Your duty", "Protect pedestrians", "They are the most vulnerable road users, especially the very young and the very old.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "children", title: "Children",
        text: "Children under fifteen are especially likely to have accidents. They're impulsive, playful and curious, and they don't understand road dangers. Take great care near schools, playgrounds and housing estates, and be extra alert near ice-cream sellers and roadside vendors.",
        visual: () => S.points("Children under 15", [
          { icon: "⚡", t: "Impulsive, playful and curious" },
          { icon: "❓", t: "Unaware of the dangers on the road" },
          { icon: "🏫", t: "Take care near schools, playgrounds, residential areas" },
          { icon: "🍦", t: "Extra alert near ice-cream sellers and roadside vendors" },
        ], { gap: 2.3 }) },

      { id: "child-dash", title: "A child dashes out",
        text: "Here's why. An ice-cream seller is parked at the roadside. A child spots it from across the road and runs straight out. The driver who was already going slowly and watching can stop in time.",
        dur: 12,
        visual: () => S.grass(
          `<rect x="0" y="60" width="640" height="40" fill="#cbd5e1"/><rect x="0" y="260" width="640" height="40" fill="#cbd5e1"/>` +
          S.roadH(180, 160) +
          S.at(400, 80, cart()) +
          S.route("cd-k", "M 380 280 L 380 100") + S.mover("cd-k", S.walker("#f59e0b"), "move@2.5+3") +
          S.route("cd-me", "M -40 140 L 300 140") + S.mover("cd-me", S.car("#2563eb", { brake: true }), "move@0.5+5") +
          ring(380, 190, 22, "fade@3.5+0.3 pulse@3.8+4") +
          S.label(320, 330, "Slow down and watch for children near vendors", { size: 14, bg: "#15803d", a: "fade@6+0.4" }) +
          S.label(400, 40, "Ice cream!", { size: 14, a: "fade@1+0.4" })) },

      { id: "elderly", title: "Elderly and disabled pedestrians",
        text: "Older and disabled people are vulnerable too. From about age fifty, eyesight starts to fade, hearing weakens, and the body gets weaker with slower reflexes. They may be slow to react to traffic, so give them plenty of room and stop if needed to let them cross.",
        visual: () => S.split(
          `<rect width="320" height="360" fill="#f1f5f9"/>
           ${T(160, 120, "50+", { size: 72, fill: "#7c3aed", a: "pop@0.5+0.6" })}
           ${T(160, 170, "years of age", { size: 18, a: "fade@1+0.5" })}
           ${T(160, 230, "👁️  👂  💪", { size: 40, a: "fade@1.6+0.5" })}`,
          "From about 50 years old", ["Vision begins to fade", "Hearing is impaired", "Body weakens, reflexes slow", "Give plenty of room; stop to let them cross"], { start: 2.2, gap: 2.4 }) },

      { id: "jaywalkers-joggers", title: "Jaywalkers and joggers",
        text: "Jaywalkers cross wherever they like, ignoring traffic rules and vehicles, so keep an eye out for them. Joggers can also dash across the road without warning or any thought for traffic. Stay alert and give way to them if necessary.",
        visual: () => S.compare("Expect the unexpected", [
          { h: "🚶 Jaywalkers", tone: "bad", items: ["Cross anywhere they please", "Ignore traffic rules and vehicles", "Look out for them"] },
          { h: "🏃 Joggers", tone: "bad", items: ["May dash across unexpectedly", "Pay no attention to traffic", "Stay alert; give way if necessary"] },
        ], { start: 1, gap: 3 }) },

      { id: "zebra", title: "Zebra crossings",
        text: "At a zebra crossing, pedestrians have the right of way. Zig-zag lines on the road warn you that one is coming. Slow down and watch for people crossing, and when you stop for them, stop well before the stop line.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(180, 130) + zebra(470, 115, 245) + stopLine(440, 115, 180) + stopLine(500, 180, 245) +
          zigzag(240, 432, 126) + zigzag(508, 640, 234) +
          T(330, 106, "zig-zag lines", { size: 13, fill: "#14532d" }) +
          S.route("zb-p", "M 470 90 L 470 270") + S.mover("zb-p", S.walker("#db2777"), "move@3+6") +
          S.route("zb-me", "M -40 150 L 395 150") + S.mover("zb-me", S.car("#2563eb", { brake: true }), "move@0.5+4.5") +
          S.label(220, 300, "Stop well before the stop line", { size: 15, bg: "#15803d", a: "fade@5+0.4" }) +
          S.label(470, 40, "Pedestrians have right of way", { size: 15, a: "fade@2+0.4" })) },

      { id: "zigzag-rules", title: "Inside the zig-zag area",
        text: "Within the area marked by zig-zag lines, don't park, don't overtake and don't accelerate. If visibility of a zebra crossing is poor, for example round a bend, Pedestrian Crossing Ahead Markings, or PCAMs, are painted on the road to warn you that a crossing is hidden ahead.",
        dur: 18,
        visual: () => S.split(
          `<rect width="320" height="360" fill="#bbf7d0"/>
           <path d="M -10 320 C 120 320 230 250 250 -10" stroke="#475569" stroke-width="110" fill="none"/>
           <path d="M -10 320 C 120 320 230 250 250 -10" stroke="#f8fafc" stroke-width="3" stroke-dasharray="18 12" fill="none"/>
           <g transform="translate(90 297)"${A("pop@4+0.5")}>${pcam()}</g>
           <rect x="0" y="0" width="320" height="110" fill="#15803d" opacity=".8"${A("fade@1+0.5")}/>
           ${T(160, 60, "crossing hidden round the bend", { size: 14, fill: "#f8fafc", a: "fade@1.5+0.4" })}
           ${T(90, 345, "PCAM", { size: 16, a: "fade@4.5+0.4" })}`,
          "Zig-zag area & PCAMs", ["No parking", "No overtaking", "No accelerating", "PCAMs warn of a zebra crossing hidden from view"], { start: 1, gap: 2.6 }) },

      { id: "hidden-ped", title: "A stopped car at a crossing",
        text: "If a vehicle beside you slows down or stops at or near a zebra crossing, there may be someone crossing that you can't see. Approach carefully and be ready to stop. Watch the pedestrian appear from in front of the stopped car.",
        dur: 14,
        visual: () => S.grass(
          S.roadH(180, 130, { centre: false }) +
          `<line x1="0" y1="180" x2="640" y2="180" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>` +
          zebra(470, 115, 245) + stopLine(440, 115, 245) +
          T(560, 106, "→ one-way, two lanes", { size: 13, fill: "#14532d" }) +
          S.route("hp-v", "M 120 148 L 410 148") + S.mover("hp-v", S.lorry("#0f766e"), "move@0+3") +
          S.route("hp-p", "M 470 95 L 470 260") + S.mover("hp-p", S.walker("#f59e0b"), "move@3.5+5") +
          S.route("hp-me", "M -40 212 L 400 212") + S.mover("hp-me", S.car("#2563eb", { brake: true }), "move@1+5.5") +
          S.label(300, 40, "Why has the lorry stopped?", { size: 15, a: "fade@3+0.4 out@6+0.3" }) +
          S.label(300, 40, "Someone is crossing: stop!", { size: 15, bg: "#15803d", a: "fade@6+0.4" }) +
          ring(470, 200, 22, "fade@6+0.3 pulse@6.3+4")) },

      { id: "junction-crossing", title: "Crossings at controlled junctions",
        text: "At a pedestrian crossing at a junction with traffic lights, watch what pedestrians are doing and always give way to them. Don't overshoot the stop line, or you'll block their way across.",
        visual: () => S.points("At a signal-controlled junction crossing", [
          { icon: "👀", t: "Observe pedestrian movements" },
          { icon: "✋", t: "Always give way to pedestrians" },
          { icon: "🛑", t: "Don't overshoot the stop line and block the crossing" },
        ], { gap: 2.5 }) },

      { id: "refuge", title: "Pedestrians on a centre refuge",
        text: "Some pedestrians wait in the middle of the road while crossing. Drive past slowly with plenty of clearance. If you pass too close, you might make them step backwards, right into the path of traffic on the other side.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(180, 150, { centre: false }) +
          `<rect x="260" y="170" width="140" height="20" rx="10" fill="#cbd5e1" stroke="#0f172a"/>` +
          S.at(330, 176, S.walker("#9333ea")) +
          S.at(500, 220, S.car("#94a3b8"), "", 180) +
          S.route("rf", "M -40 132 L 700 132") + S.mover("rf", S.car("#2563eb"), "move@0.5+9") +
          gapMark(345, 143, 168, "wide gap", "fade@3+0.4") +
          S.label(320, 300, "Too close and they may step back into traffic", { size: 14, bg: "#b91c1c", a: "fade@5+0.4" })) },

      { id: "turning-peds", title: "Pedestrians when turning",
        text: "When you turn into a side road, look out for pedestrians crossing it. And when you're coming out of a side road and turning left into the main road, look out for pedestrians coming from your left.",
        visual: () => S.compare("Turning", [
          { h: "↪️ Into a side road", tone: "info", items: ["Look out for pedestrians crossing it"] },
          { h: "⬅️ Left out of a side road", tone: "info", items: ["Look out for pedestrians from the left"] },
        ], { start: 1, gap: 2.5 }) },

      { id: "ped-gaps", title: "Room for pedestrians on the road",
        text: "On roads without a pavement, don't drive too close to people walking. If they're facing the traffic, leave at least one metre. If their back is turned to the traffic, leave at least one and a half metres. And go slowly through puddles so you don't splash anyone.",
        say: "On roads without a pavement, don't drive too close to people walking. If they're facing the traffic, leave at least one metre. If their back is turned to the traffic, leave at least one and a half metres. And go slowly through puddles so you don't splash anyone.",
        dur: 17,
        visual: () => S.grass(
          S.roadH(200, 160, { centre: false }) +
          S.at(200, 132, S.walker("#db2777"), "pop@0.5+0.4", 180) +
          S.at(440, 132, S.walker("#9333ea"), "pop@0.8+0.4") +
          `<ellipse cx="560" cy="160" rx="30" ry="9" fill="#7dd3fc" opacity=".8"/>` +
          S.route("pg", "M -40 180 L 700 180") + S.mover("pg", S.car("#2563eb"), "move@1.5+12") +
          gapMark(220, 140, 168, "≥ 1 m", "fade@3+0.4") + gapMark(460, 140, 168, "≥ 1.5 m", "fade@7+0.4") +
          S.label(200, 70, "Facing traffic", { size: 14, a: "fade@3+0.4" }) +
          S.label(440, 70, "Back to traffic", { size: 14, a: "fade@7+0.4" }) +
          S.label(560, 300, "Puddle: go slowly", { size: 14, a: "fade@10+0.4" })) },

      { id: "cyclists", title: "Cyclists",
        text: "When passing a cyclist, leave at least one and a half metres where practicable. If a cyclist glances over their shoulder, be ready to slow down or stop: they may be about to change direction. Watch for cyclists swerving into your path, riding against the traffic, or wobbling with a passenger or heavy load. Give those a wider berth.",
        visual: () => S.points("Cyclists", [
          { icon: "↔️", t: "Pass with at least 1.5 m where practicable" },
          { icon: "👀", t: "Glancing behind? They may change direction: be ready to stop" },
          { icon: "⚠️", t: "Watch for riders cutting into your path or against the traffic" },
          { icon: "🎒", t: "Wobbling with a pillion or heavy load? Keep a wider gap" },
        ], { gap: 2.6 }) },

      { id: "cyclist-turn", title: "Turning near a cyclist",
        text: "When you turn, check your mirrors and blind spots and look for a cyclist between you and the kerb. Don't tailgate them; give them room. Here the driver waits for the cyclist to ride past before turning left.",
        dur: 14,
        visual: () => S.grass(
          S.roadH(200, 130) + S.roadV(420, 90, { y0: 0, y1: 136 }) +
          S.route("ct-b", "M 180 146 L 700 146") + S.mover("ct-b", S.bike("#0d9488"), "move@0.5+8") +
          S.route("ct-a", "M -40 172 L 300 172") + S.mover("ct-a", S.car("#2563eb", { indicate: "left", brake: true }), "move@0.3+3 show@0+6.5") +
          S.route("ct-c", "M 300 172 C 370 172 398 150 398 110 L 398 -40") + S.mover("ct-c", S.car("#2563eb", { indicate: "left" }), "move@6.5+3.5 show@6.5+99") +
          ring(250, 146, 20, "fade@1+0.3 pulse@1.3+3") +
          S.label(320, 320, "Cyclist between you and the kerb: let them go first", { size: 14, a: "fade@1.5+0.4" })) },

      { id: "cyclist-overtake", title: "Overtaking and parking near cyclists",
        text: "When overtaking a cyclist, keep a safe distance and don't cut in sharply afterwards. If there isn't room, slow down behind and wait. When parked, check for passing cyclists before you open your door.",
        dur: 14,
        visual: () => S.grass(
          S.roadH(180, 130) +
          S.route("co-b", "M 140 128 L 520 128") + S.mover("co-b", S.bike("#0d9488"), "move@0+9") +
          S.route("co-a", "M -40 150 L 160 150 C 210 150 210 172 260 172 L 460 172 C 520 172 540 150 600 150 L 700 150") +
          S.mover("co-a", S.car("#2563eb"), "move@1+8") +
          S.label(320, 60, "Wide, safe gap", { size: 15, bg: "#15803d", a: "fade@3+0.4" }) +
          S.label(320, 300, "Don't cut in sharply after passing", { size: 15, a: "fade@6+0.4" })) },

      { id: "cycling-groups", title: "Cycling groups",
        text: "Meeting a group of more than five cyclists? Travel between the cycling groups, overtake only when it's safe, and watch for riders who are slowing down.",
        visual: () => S.fact("More than 5", "Cycling groups", "Travel between groups, overtake only when it's safe, and look out for cyclists slowing down.", { bg: "bg-teal-50", color: "text-teal-600" }) },

      { id: "motorcyclists", title: "Motorcyclists",
        text: "Motorcycles are small and quick, so they can be hard to see. Always look out for them. Give way to them, because they're easily hurt if they fall, and don't insist on your right of way. They may not know you plan to pull out, so let them pass first.",
        visual: () => S.points("Motorcyclists", [
          { icon: "🔎", t: "Small and fast: easy to miss, so keep looking" },
          { icon: "🤕", t: "Easily injured if they fall: give way" },
          { icon: "🙅", t: "Don't insist on your right of way" },
          { icon: "⏸️", t: "Pulling out? Let them pass first" },
        ], { gap: 2.4 }) },

      { id: "moto-tailgate", title: "Motorcyclists behind and on poor surfaces",
        text: "Motorcyclists sometimes tailgate. When you slow down or stop, signal early so you don't get hit from behind. Riders crossing sandy or wet patches can lose control, so slow down and be ready to stop. And always check your blind spot for a motorcycle before changing direction.",
        visual: () => S.points("More about motorcyclists", [
          { icon: "💡", t: "Slowing or stopping? Signal early: they may tailgate" },
          { icon: "🏖️", t: "Sandy or wet patches: they may lose control; slow down" },
          { icon: "↩️", t: "Check your blind spot for them before changing direction" },
        ], { gap: 2.8 }) },

      { id: "moto-bend", title: "A motorcyclist on a bend",
        text: "A motorcyclist coming the other way round a bend may drift wide into your path. Give them plenty of room by keeping further to your left.",
        dur: 12,
        visual: () => S.grass(
          `<path d="M -20 260 Q 320 20 660 260" stroke="#475569" stroke-width="120" fill="none"/>
           <path d="M -20 260 Q 320 20 660 260" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16" fill="none"/>` +
          S.route("mb-me", "M -20 236 Q 320 -4 660 236") + S.route("mb-me2", "M -20 222 Q 320 -24 660 222") +
          S.mover("mb-me2", S.car("#2563eb"), "move@0.5+8") +
          S.route("mb-b", "M 660 284 Q 320 6 -20 284") + S.mover("mb-b", S.bike("#dc2626"), "move@0.5+8") +
          S.label(320, 330, "Oncoming rider drifts wide: keep further left", { size: 15, a: "fade@3+0.4" })) },

      { id: "emergency", title: "Emergency vehicles",
        text: "Fire engines, ambulances and police vehicles on call must be allowed through quickly and safely. As soon as you hear a siren or see flashing lights, give way: move to the left, slow down, and stop if you need to.",
        dur: 14,
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.route("em-c", "M 160 160 L 250 160 C 300 160 300 132 350 132 L 390 132") +
          S.mover("em-c", S.car("#2563eb", { indicate: "left", brake: true }), "move@2.5+4") +
          S.route("em-a", "M -100 160 L 760 160") + S.mover("em-a", ambulance(), "move@5.5+5") +
          S.label(320, 40, "Siren or flashing lights?", { size: 15, bg: "#b91c1c", a: "fade@0.8+0.4 out@5+0.3" }) +
          S.label(320, 40, "Move left, slow down, stop if necessary", { size: 15, bg: "#15803d", a: "fade@5.2+0.4" })) },

      { id: "large-vehicles", title: "Large vehicles",
        text: "Crashes with large vehicles are usually very serious or fatal. Remember three things: they're high, long and bulky and block your view; they need lots of room to turn; and their speed is limited by their size and load.",
        visual: () => S.points("Large vehicles", [
          { icon: "🚛", t: "High, long and bulky: they block your view" },
          { icon: "↩️", t: "Need plenty of space to turn" },
          { icon: "🐢", t: "Speed restricted by their size and load" },
        ], { gap: 2.5 }) },

      { id: "large-follow", title: "Following a large vehicle",
        text: "Keep a bigger gap behind a large vehicle than you would behind a car. Too close, and it blocks your view of the road ahead. And if goods fall off a loaded lorry, you won't have time to react.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(180, 130) +
          S.route("lf-l", "M 300 150 L 700 150") + S.mover("lf-l", S.lorry("#ea580c"), "move@0.5+10") +
          S.at(330, 150, `<rect x="-6" y="-6" width="12" height="12" fill="#a16207" stroke="#0f172a"/>`, "show@0+3") +
          S.route("lf-box", "M 262 150 L 230 150") + S.mover("lf-box", `<rect x="-6" y="-6" width="12" height="12" fill="#a16207" stroke="#0f172a"/>`, "show@3+99 move@3+1") +
          S.route("lf-c", "M -40 150 L 120 150") + S.mover("lf-c", S.car("#2563eb", { brake: true }), "move@0.5+3.5") +
          S.label(320, 60, "Load falls off!", { size: 15, bg: "#b91c1c", a: "fade@3+0.3" }) +
          S.label(320, 300, "A bigger gap gives you time to react", { size: 15, bg: "#15803d", a: "fade@5+0.4" })) },

      { id: "large-turn", title: "Large vehicles turning",
        text: "A long vehicle may need to swing right before it can turn left, or swing left before turning right. Watch out when one is turning, and never try to pass it on the side it's turning towards. Here, the car waits behind.",
        dur: 16,
        visual: () => S.grass(
          S.roadH(200, 130) + S.roadV(440, 100, { y0: 0, y1: 136 }) +
          S.route("lt-l", "M -60 170 L 240 170 C 300 170 320 192 360 192 C 410 192 415 150 415 110 L 415 -80") +
          S.mover("lt-l", S.lorry("#ea580c"), "move@0.5+9") +
          S.route("lt-c", "M -60 172 L 140 172") + S.mover("lt-c", S.car("#2563eb", { brake: true }), "move@1+4") +
          S.at(330, 152, S.car("#94a3b8"), "fade@4+0.4 out@8+0.4") + S.cross(330, 112, "pop@4.5+0.4 out@8+0.4") +
          S.label(330, 80, "Never squeeze in on the turning side", { size: 14, bg: "#b91c1c", a: "fade@4.5+0.4" }) +
          S.label(320, 320, "It swings right first, then turns left", { size: 15, a: "fade@2+0.4" })) },

      { id: "ch11-recap", title: "Recap",
        text: "To recap: protect pedestrians, especially children and the elderly. Pedestrians have right of way at zebra crossings; don't park, overtake or accelerate in the zig-zag area. Give pedestrians one to one and a half metres and cyclists one and a half. Watch for motorcycles, make way for emergency vehicles, and keep well back from large vehicles.",
        visual: () => S.points("Remember", [
          { icon: "🧒", t: "Children under 15 and people over 50 need extra care" },
          { icon: "🦓", t: "Zebra: pedestrians first; no parking, overtaking or accelerating in the zig-zag area" },
          { icon: "↔️", t: "Pedestrians 1 m facing / 1.5 m back turned; cyclists 1.5 m" },
          { icon: "🏍️", t: "Look for motorcycles; signal early; check blind spots" },
          { icon: "🚑", t: "Emergency vehicles: move left, slow, stop if needed" },
          { icon: "🚛", t: "Large vehicles: bigger gap; never pass on their turning side" },
        ], { gap: 2.2 }) },
    ],

    checkpoints: [
      { after: "zigzag-rules",
        q: "Who has the right of way at a zebra crossing?",
        o: ["Vehicles already moving", "Pedestrians", "Whoever arrives first", "Buses and taxis"], a: 1,
        e: "Pedestrians have the right of way at a zebra crossing. Slow down and be ready to stop well before the stop line.",
        ref: "FTT p.93" },
      { after: "ch11-recap",
        q: "You hear a siren and see flashing lights of a fire engine approaching. What should you do?",
        o: ["Keep your speed so you don't confuse it", "Speed up to clear the road ahead", "Give way by moving to the left, slowing down and stopping if necessary", "Stop immediately in your lane"], a: 2,
        e: "Emergency vehicles on call must be given priority. Move left, slow down, and stop if you need to.",
        ref: "FTT p.99" },
    ],

    cards: [
      { f: "Most vulnerable road users", b: "Pedestrians, especially the very young and the very old.", ref: "FTT p.92" },
      { f: "Children below what age are prone to accidents?", b: "Below 15: impulsive, playful, curious and unaware of road dangers.", ref: "FTT p.92" },
      { f: "From what age do vision, hearing and reflexes start to decline?", b: "About 50 years old.", ref: "FTT p.92" },
      { f: "Purpose of zig-zag lines", b: "Advance warning of a zebra crossing ahead.", ref: "FTT p.93" },
      { f: "Not allowed within the zig-zag area", b: "Parking, overtaking and accelerating.", ref: "FTT p.93" },
      { f: "What are PCAMs?", b: "Pedestrian Crossing Ahead Markings: painted where a zebra crossing is hidden from view.", ref: "FTT p.93" },
      { f: "A vehicle stops at a zebra crossing beside you", b: "Pedestrians may be crossing. Approach cautiously and stop if necessary.", ref: "FTT p.94" },
      { f: "Pedestrian waiting on the centre of the road", b: "Drive slowly with ample clearance so they don't step back into other traffic.", ref: "FTT p.95" },
      { f: "Gap for pedestrians facing / turned away from traffic", b: "At least 1 m / at least 1.5 m.", ref: "FTT p.96" },
      { f: "A cyclist glances behind", b: "They may change direction at any moment. Be ready to slow down or stop.", ref: "FTT p.97" },
      { f: "Cycling groups of more than 5", b: "Travel between groups, overtake only when safe, watch for cyclists slowing.", ref: "FTT p.98" },
      { f: "Oncoming motorcyclist at a bend", b: "They may glide into your path: keep further to your left.", ref: "FTT p.99" },
      { f: "Three things to remember about large vehicles", b: "They block your view, need plenty of space to turn, and their speed is restricted.", ref: "FTT p.99" },
      { f: "Large vehicle about to turn left", b: "It may swing right first. Don't pass it on the side it's turning into.", ref: "FTT p.100" },
    ],

    questions: [
      { q: "Which group of pedestrians is described as the most vulnerable?",
        o: ["Office workers at lunchtime", "Joggers on park connectors", "Tourists in the city centre", "The very young and the very old"], a: 3,
        e: "Very young and very old pedestrians are the most vulnerable, and drivers have a duty to protect them.", ref: "FTT p.92", see: "ped-duty" },
      { q: "Children below what age are described as prone to road accidents?",
        o: ["10", "15", "18", "21"], a: 1,
        e: "Under-15s tend to be impulsive, playful, curious and unaware of road dangers.", ref: "FTT p.92", see: "children" },
      { q: "According to the handbook, from about what age do a person's vision, hearing and reflexes begin to decline?",
        o: ["50", "40", "65", "70"], a: 0,
        e: "From about 50, vision fades, hearing is impaired and reflexes slow, so older pedestrians may react slowly.", ref: "FTT p.92", see: "elderly" },
      { q: "You are driving past an ice-cream seller at the roadside. What should you do?",
        o: ["Sound your horn as you pass", "Speed up to pass quickly", "Be especially alert for children who may dash across", "Move to the right lane and keep your speed"], a: 2,
        e: "Vendors attract children, who may run across the road without looking.", ref: "FTT p.92", see: "child-dash" },
      { q: "What is the purpose of zig-zag lines on the road?",
        o: ["They mark a bus lane", "They show where you may park briefly", "They warn of a zebra crossing ahead", "They mark the end of a speed limit"], a: 2,
        e: "Zig-zag lines give advance warning of a zebra crossing.", ref: "FTT p.93", see: "zebra" },
      { q: "Which of these must you NOT do within the area marked by zig-zag lines?",
        o: ["Overtake another vehicle", "Slow down", "Look out for pedestrians", "Stop for pedestrians crossing"], a: 0,
        e: "Parking, overtaking and accelerating are not allowed in the zig-zag area.", ref: "FTT p.93", see: "zigzag-rules" },
      { q: "What do Pedestrian Crossing Ahead Markings (PCAMs) tell you?",
        o: ["A school is nearby", "Pedestrians must give way to vehicles", "A traffic light junction is ahead", "A zebra crossing is ahead but hidden from view"], a: 3,
        e: "PCAMs are painted where a zebra crossing has poor visibility, to warn that one is out of sight ahead.", ref: "FTT p.93", see: "zigzag-rules" },
      { q: "A vehicle in the lane next to you slows down and stops at a zebra crossing. What should you assume?",
        o: ["The driver has broken down", "Pedestrians may be crossing, so approach cautiously and be ready to stop", "You may overtake it", "The crossing is closed"], a: 1,
        e: "A stopped vehicle may hide a pedestrian on the crossing. Approach with care and stop if necessary.", ref: "FTT p.94", see: "hidden-ped" },
      { q: "At a pedestrian crossing at a signal-controlled junction, why must you not overshoot the stop line?",
        o: ["It damages the road markings", "It obstructs the passage of pedestrians", "It confuses the traffic light sensors", "It is only a guideline"], a: 1,
        e: "Stopping beyond the line blocks the crossing for pedestrians.", ref: "FTT p.94", see: "junction-crossing" },
      { q: "A pedestrian is waiting in the centre of the road while crossing. Why should you pass slowly with ample clearance?",
        o: ["So you can wave them across", "Because it's a parking area", "To avoid splashing them", "Passing too close may make them step back into the path of other vehicles"], a: 3,
        e: "Startled pedestrians may step backwards into traffic, so give them plenty of room.", ref: "FTT p.95", see: "refuge" },
      { q: "You are turning left out of a side road to join the main road. Where should you especially look for pedestrians?",
        o: ["From the left", "Only from the right", "Behind you", "On the opposite pavement only"], a: 0,
        e: "Drivers turning left from a side road should look out for pedestrians coming from the left.", ref: "FTT p.95", see: "turning-peds" },
      { q: "On a road without a pavement, what is the minimum gap to leave when passing a pedestrian who is facing traffic?",
        o: ["0.5 m", "2 m", "1 m", "3 m"], a: 2,
        e: "At least 1 m if they face traffic; at least 1.5 m if their back is turned.", ref: "FTT p.96", see: "ped-gaps" },
      { q: "A cyclist ahead glances back over their shoulder. What does this suggest?",
        o: ["They may change direction at any moment", "They want you to overtake now", "They are about to stop and dismount", "They are checking for a police car"], a: 0,
        e: "A glance behind often comes before a change of direction, so be ready to slow down or stop.", ref: "FTT p.97", see: "cyclists" },
      { q: "You come up behind a cycling group of more than five riders. What should you do?",
        o: ["Overtake the whole group in one go", "Sound your horn so they move left", "Travel between the groups and overtake only when safe", "Follow closely to encourage them to speed up"], a: 2,
        e: "Travel between groups, overtake only when it's safe and watch for riders slowing down.", ref: "FTT p.98", see: "cycling-groups" },
      { q: "Why should you signal early when slowing down or stopping with motorcyclists behind?",
        o: ["It is only required at night", "Motorcyclists cannot see brake lights", "To let them overtake on the left", "Motorcyclists may be tailgating and could hit you from behind"], a: 3,
        e: "Some motorcyclists follow closely; an early signal gives them time to react.", ref: "FTT p.98", see: "moto-tailgate" },
      { q: "A long vehicle ahead is about to turn left and has moved slightly to the right. What should you do?",
        o: ["Pass it quickly on the left", "Stay behind and don't pass on the side it's turning into", "Sound your horn and overtake on the right", "Drive alongside it"], a: 1,
        e: "Large vehicles may swing right before turning left. Passing on the turning side puts you in their path.", ref: "FTT p.100", see: "large-turn" },
    ],
  });
})();
