(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  // car with a letter painted on the roof
  const carL = (color, letter, o = {}) => S.car(color, o) +
    `<text x="-5" y="5" font-size="13" font-weight="800" fill="#fff" text-anchor="middle" ${FONT}>${letter}</text>`;
  // roadside lamp post seen from above/side (base at x,y)
  const lamp = (x, y) => `<g transform="translate(${x} ${y})">
    <rect x="-3" y="-70" width="6" height="70" fill="#334155"/>
    <path d="M0 -70 Q0 -82 14 -82" stroke="#334155" stroke-width="5" fill="none"/>
    <rect x="10" y="-86" width="16" height="7" rx="3" fill="#fde047" stroke="#334155"/>
    <circle cy="0" r="6" fill="#334155"/></g>`;
  // ambulance pointing right, with a flashing light bar
  const ambulance = () => `
    <rect x="-36" y="-13" width="72" height="26" rx="4" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="-36" y="-2" width="72" height="4" fill="#dc2626"/>
    <rect x="22" y="-10" width="8" height="20" rx="1" fill="#bfdbfe"/>
    <rect x="-12" y="-7" width="14" height="14" fill="#fff"/>
    <path d="M-5 -6 V6 M-11 0 H1" stroke="#dc2626" stroke-width="4"/>
    <g data-a="blink@0+999"><rect x="8" y="-12" width="6" height="8" fill="#ef4444"/><rect x="8" y="4" width="6" height="8" fill="#3b82f6"/></g>`;
  // red "bang" star for a crash
  const bang = () => `<polygon points="0,-22 6,-8 22,-10 10,2 18,18 2,10 -10,22 -8,6 -22,0 -8,-6" fill="#f97316" stroke="#b91c1c" stroke-width="2"/>`;
  // a pulsing ring to highlight something
  const ring = (x, y, r, spec) => S.at(x, y, `<circle r="${r}" fill="none" stroke="#f59e0b" stroke-width="4"/>`, spec);
  const hazard = () => `<g transform="scale(.42)">${sign.warning(`<text y="26" text-anchor="middle" font-size="44" font-weight="900" stroke="none">!</text>`)}</g>`;
  // a small "gap" marker between two y values at x
  const gapMark = (x, y1, y2, txt, spec) => `<g${A(spec)}>
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#0f172a" stroke-width="2"/>
    <line x1="${x - 6}" y1="${y1}" x2="${x + 6}" y2="${y1}" stroke="#0f172a" stroke-width="2"/>
    <line x1="${x - 6}" y1="${y2}" x2="${x + 6}" y2="${y2}" stroke="#0f172a" stroke-width="2"/>
    <text x="${x + 10}" y="${(y1 + y2) / 2 + 5}" font-size="14" font-weight="800" fill="#0f172a" ${FONT}>${txt}</text></g>`;

  // Handbook chart (BTT p.61): [speed km/h, reaction m, braking m]; stopping = sum
  const SD = [[20, 6, 4], [30, 9, 6], [40, 10, 10], [50, 15, 20], [60, 18, 27], [70, 20, 40], [80, 22, 53], [90, 25, 70], [100, 28, 82]];
  const stopChart = () => {
    const k = 4.4, x0 = 86;
    let g = `<text x="20" y="30" font-size="15" font-weight="700" fill="#334155" ${FONT}>km/h</text>
      <rect x="150" y="17" width="16" height="16" fill="#22c55e"/><text x="172" y="30" font-size="15" font-weight="700" fill="#334155" ${FONT}>Reaction</text>
      <text x="252" y="30" font-size="16" font-weight="800" fill="#334155" ${FONT}>+</text>
      <rect x="272" y="17" width="16" height="16" fill="#f59e0b"/><text x="294" y="30" font-size="15" font-weight="700" fill="#334155" ${FONT}>Braking</text>
      <text x="372" y="30" font-size="16" font-weight="800" fill="#334155" ${FONT}>= Stopping distance</text>`;
    SD.forEach(([v, r, b], i) => {
      const y = 62 + i * 33, t = 1 + i * 1.1, xr = x0 + r * k, xb = xr + b * k;
      g += `<text x="58" y="${y + 6}" font-size="16" font-weight="800" fill="#0f172a" text-anchor="end" ${FONT}>${v}</text>
        <line x1="${x0}" y1="${y}" x2="${xr}" y2="${y}" stroke="#22c55e" stroke-width="24"${A(`draw@${t.toFixed(1)}+0.5`)}/>
        <line x1="${xr}" y1="${y}" x2="${xb}" y2="${y}" stroke="#f59e0b" stroke-width="24"${A(`draw@${(t + 0.5).toFixed(1)}+0.6`)}/>
        <text x="${(x0 + xr) / 2}" y="${y + 5}" font-size="12" font-weight="800" fill="#14532d" text-anchor="middle" ${FONT}${A(`fade@${(t + 0.4).toFixed(1)}+0.3`)}>${r}</text>
        <text x="${(xr + xb) / 2}" y="${y + 5}" font-size="12" font-weight="800" fill="#78350f" text-anchor="middle" ${FONT}${A(`fade@${(t + 1).toFixed(1)}+0.3`)}>${b}</text>
        <text x="${xb + 10}" y="${y + 6}" font-size="16" font-weight="800" fill="#0f172a" ${FONT}${A(`pop@${(t + 1.1).toFixed(1)}+0.4`)}>${r + b} m</text>`;
    });
    return S.svg(g, "#ffffff");
  };

  SGDT.addChapter("btt", {
    n: 9,
    title: "Code of conduct: following & stopping distance, reversing, pedestrians & emergency vehicles",
    pages: "60–64",
    summary: "Moving off, mirrors and signals, the three-second rule, stopping distances, reversing, sharing the road with pedestrians and cyclists, making way for emergency vehicles, and road courtesy.",
    targetMin: 8,
    scenes: [
      { id: "ch9-title", title: "Code of conduct on the road",
        text: "This chapter is about how a careful driver behaves on the road: keeping a safe gap, knowing how far you need to stop, and looking after pedestrians, cyclists and emergency vehicles.",
        visual: () => S.title("Chapter 9 · Code of conduct", "Safe gaps, stopping & sharing the road", "Following distance, stopping distance, reversing, pedestrians, cyclists, emergency vehicles and courtesy.") },

      { id: "moving-off", title: "Moving off",
        text: "Before you pull away: belt up, check your mirrors, give the right signal and look around for traffic and people. Only move off when it's safe and you won't inconvenience anyone. Let passing and overtaking vehicles go first.",
        visual: () => S.points("Before you move off", [
          { icon: "🔒", t: "Fasten your seat belt" },
          { icon: "🪞", t: "Check your mirrors" },
          { icon: "↪️", t: "Give the proper signal" },
          { icon: "👀", t: "Look around for traffic and pedestrians" },
          { icon: "✋", t: "Give way to passing and overtaking vehicles" },
        ], { gap: 2 }) },

      { id: "mirrors", title: "When to use your mirrors",
        text: "Check your mirrors before moving off, slowing down, stopping, changing lane, overtaking or turning. And while you're just driving along, make a habit of glancing at them every five to ten seconds.",
        visual: () => S.split(
          `<rect x="40" y="70" width="240" height="90" rx="40" fill="#1e293b"/>
           <rect x="56" y="84" width="208" height="62" rx="30" fill="#93c5fd"/>
           <path d="M70 130 Q160 100 250 130" stroke="#bfdbfe" stroke-width="6" fill="none"/>
           <text x="160" y="215" font-size="44" font-weight="900" fill="#2563eb" text-anchor="middle" ${FONT}${A("pop@1+0.5")}>5–10 s</text>
           <text x="160" y="250" font-size="17" font-weight="700" fill="#334155" text-anchor="middle" ${FONT}${A("fade@1.4+0.5")}>between mirror checks</text>
           <text x="160" y="275" font-size="17" font-weight="700" fill="#334155" text-anchor="middle" ${FONT}${A("fade@1.4+0.5")}>while driving along</text>`,
          "Check mirrors before…", ["Moving off", "Slowing down or stopping", "Changing lane", "Overtaking", "Making any turn"], { start: 2, gap: 1.6 }) },

      { id: "blind-spots", title: "Blind spots",
        text: "Your mirrors can't show everything. The areas beside and just behind you that they miss are called blind spots. Before changing lane, overtaking, turning or stopping, turn your head and look over your shoulder.",
        visual: () => S.split(
          `<polygon points="138,170 50,360 120,360" fill="#38bdf8" opacity=".35"${A("fade@0.8+0.6")}/>
           <polygon points="182,170 200,360 270,360" fill="#38bdf8" opacity=".35"${A("fade@0.8+0.6")}/>
           ${S.at(88, 225, `<ellipse rx="32" ry="52" fill="#ef4444" opacity=".45"/>`, "fade@2+0.6 pulse@2.6+6")}
           ${S.at(232, 225, `<ellipse rx="32" ry="52" fill="#ef4444" opacity=".45"/>`, "fade@2+0.6 pulse@2.6+6")}
           <g transform="translate(160 190) rotate(-90) scale(2)">${S.car("#2563eb")}</g>
           <text x="88" y="300" font-size="15" font-weight="800" fill="#991b1b" text-anchor="middle" ${FONT}${A("fade@2.4+0.5")}>Blind spot</text>
           <text x="232" y="300" font-size="15" font-weight="800" fill="#991b1b" text-anchor="middle" ${FONT}${A("fade@2.4+0.5")}>Blind spot</text>
           <text x="160" y="345" font-size="13" font-weight="700" fill="#0369a1" text-anchor="middle" ${FONT}${A("fade@1.2+0.5")}>blue = what the mirrors show</text>`,
          "Look over your shoulder", ["Mirrors miss areas to your left and right", "Turn your head to check them", "Before changing lane, overtaking, turning and stopping"], { start: 3, gap: 2 }) },

      { id: "signal-early", title: "Signal early",
        text: "Give clear signals well before you act, at least three seconds ahead, so other road users have time to react. And once you've finished, cancel the signal so you don't confuse anyone.",
        visual: () => S.fact("≥ 3 seconds", "Signal before you manoeuvre", "Clear signals, given early, then cancelled once you're done.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "speed-conditions", title: "Adjusting your speed",
        text: "Keep matching your speed to the road so you can always stop in an emergency without skidding. A good driver slows down automatically in built-up areas, near schools or a stopped bus with children getting on or off, on narrow winding roads, near children playing, at bends and hill crests, and when the road is wet.",
        visual: () => S.points("Slow down automatically when…", [
          { icon: "🏙️", t: "Entering a built-up area" },
          { icon: "🏫", t: "Near a school, or a stopped bus with children boarding or alighting" },
          { icon: "〰️", t: "On narrow, winding roads" },
          { icon: "⚽", t: "Children are playing nearby" },
          { icon: "⛰️", t: "A bend, hill crest or obstruction limits your view" },
          { icon: "🌧️", t: "The road is wet" },
        ], { gap: 2.3 }) },

      { id: "tailgating", title: "Tailgating",
        text: "Tailgating means following too closely. Watch what happens if the car in front stops suddenly: there's no room to stop, so a crash can't be avoided. Tailgating also makes the driver ahead nervous, which can cause an accident too.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(180, 110, { centre: false }) +
          S.route("tg-b", "M 120 180 L 430 180") + S.route("tg-a", "M 40 180 L 384 180") +
          S.mover("tg-b", carL("#16a34a", "B"), "move@0.5+3.2 show@0+2.6") +
          S.mover("tg-b", carL("#16a34a", "B", { brake: true }), "move@0.5+3.2 show@2.6+99") +
          S.mover("tg-a", carL("#2563eb", "A"), "move@0.6+3.4") +
          S.label(320, 90, "B brakes hard!", { a: "fade@2.6+0.3", bg: "#b91c1c" }) +
          S.at(408, 180, bang(), "pop@3.9+0.4") +
          S.label(320, 290, "Too close to stop in time", { a: "fade@4.6+0.5" }) +
          S.cross(320, 330, "pop@5+0.4")) },

      { id: "three-second-rule", title: "The three-second rule",
        text: "Here's an easy way to judge a safe gap. When the vehicle ahead passes a fixed object, like a lamp post, count: one-thousand-and-one, one-thousand-and-two, one-thousand-and-three. That takes about three seconds. If you reach the object first, you're too close. Slow down.",
        visual: () => S.fact("3 seconds", "The three-second rule", "“One-thousand-and-one, one-thousand-and-two, one-thousand-and-three.” It works for every type of vehicle, at any speed. It used to be the two-second rule.") },

      { id: "three-second-demo", title: "Three-second rule: a safe gap",
        text: "Watch it in action. Car B passes the lamp post and we start counting. We finish all three before car A gets to the post, so A is at a safe following distance.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(220, 100, { centre: false }) + lamp(350, 166) +
          S.route("ts-path", "M -60 220 L 760 220") +
          S.mover("ts-path", carL("#f59e0b", "B"), "move@0.5+8") +
          S.mover("ts-path", carL("#dc2626", "A"), "move@4.2+8") +
          S.label(320, 40, "one-thousand-and-one…", { a: "show@4.5+1", size: 20 }) +
          S.label(320, 40, "one-thousand-and-two…", { a: "show@5.5+1", size: 20 }) +
          S.label(320, 40, "one-thousand-and-three!", { a: "show@6.5+1.3", size: 20 }) +
          S.label(320, 40, "Count done before A reached the post", { a: "fade@7.8+0.4", size: 18, bg: "#15803d" }) +
          S.tick(320, 320, "pop@8+0.4")) },

      { id: "three-second-close", title: "Three-second rule: too close",
        text: "Now car A is following closer. It reaches the lamp post before we've even said the second phrase. That's too close. A needs to ease off and let the gap grow.",
        dur: 11,
        visual: () => S.grass(
          S.roadH(220, 100, { centre: false }) + lamp(350, 166) +
          S.route("tc-path", "M -60 220 L 760 220") +
          S.mover("tc-path", carL("#f59e0b", "B"), "move@0.5+8") +
          S.mover("tc-path", carL("#dc2626", "A"), "move@1.9+8") +
          S.label(320, 40, "one-thousand-and-one…", { a: "show@4.5+1", size: 20 }) +
          S.label(320, 40, "one-thousand-and-tw…", { a: "show@5.5+0.5", size: 20 }) +
          S.label(320, 40, "A reached the post already: too close!", { a: "fade@6+0.3", size: 18, bg: "#b91c1c" }) +
          S.cross(320, 320, "pop@6.2+0.4") +
          S.label(320, 85, "Slow down to widen the gap", { a: "fade@7.5+0.5" })) },

      { id: "brake-lights", title: "Look beyond the car in front",
        text: "Keep an eye on the brake lights of the car directly in front, and on the traffic ahead of it too. If cars further up are braking, you get an early warning.",
        dur: 10,
        visual: () => S.grass(
          S.roadH(180, 90, { centre: false }) +
          S.at(140, 180, S.car("#2563eb")) +
          S.at(300, 180, S.car("#64748b")) + S.at(300, 180, S.car("#64748b", { brake: true }), "fade@3.5+0.2") +
          S.at(460, 180, S.car("#64748b")) + S.at(460, 180, S.car("#64748b", { brake: true }), "fade@1.5+0.2") +
          ring(438, 180, 20, "fade@1.5+0.3 pulse@1.8+3") + ring(278, 180, 20, "fade@3.5+0.3 pulse@3.8+3") +
          S.label(460, 100, "Braking up ahead", { a: "fade@1.6+0.4" }) +
          S.label(300, 260, "Then the car in front", { a: "fade@3.6+0.4" }) +
          S.label(320, 320, "Spot it early and ease off", { a: "fade@5.5+0.5", bg: "#15803d" })) },

      { id: "stopping-sum", title: "Stopping distance",
        text: "Stopping takes longer than most people think. Stopping distance is roughly your reaction distance, travelled while you notice and move to the brake, plus the braking distance. At 50 kilometres per hour that's about 15 plus 20, so 35 metres.",
        say: "Stopping takes longer than most people think. Stopping distance is roughly your reaction distance, travelled while you notice and move to the brake, plus the braking distance. At 50 kilometres per hour that's about 15 plus 20, so 35 metres.",
        dur: 18,
        visual: () => S.grass(
          S.roadH(150, 90, { centre: false }) +
          S.at(598, 150, hazard(), "pop@0.6+0.4") +
          S.route("sd-path", "M 60 150 L 545 150") +
          S.mover("sd-path", S.car("#2563eb"), "move@1+5.5 show@0+3.58") +
          S.mover("sd-path", S.car("#2563eb", { brake: true }), "move@1+5.5 show@3.58+99") +
          `<line x1="60" y1="230" x2="274" y2="230" stroke="#22c55e" stroke-width="26"${A("draw@1+2.58")}/>
           <line x1="274" y1="230" x2="560" y2="230" stroke="#f59e0b" stroke-width="26"${A("draw@3.58+2.92")}/>` +
          S.text(167, 236, "Reaction 15 m", { size: 15, fill: "#14532d", a: "fade@2+0.5" }) +
          S.text(417, 236, "Braking 20 m", { size: 15, fill: "#78350f", a: "fade@4.5+0.5" }) +
          S.label(320, 300, "At 50 km/h: stopping distance ≈ 35 m", { a: "fade@7+0.5", size: 18 })) },

      { id: "stopping-chart", title: "Stopping distance grows with speed",
        text: "Here are the handbook's approximate figures. Both parts grow as you go faster, and braking grows fastest. At 30 kilometres per hour you need about 15 metres. At 60, about 45. At 100, about 110 metres: 28 to react and 82 to brake.",
        dur: 20,
        visual: stopChart },

      { id: "stopping-longer", title: "What makes it longer",
        text: "Braking distance gets longer on a wet road, with worn tyre treads, or when the car is fully loaded. Reaction time gets longer if you're tired or have been drinking alcohol. Either way, you need a bigger gap.",
        visual: () => S.compare("When stopping takes longer", [
          { h: "🛑 Longer braking distance", tone: "bad", items: ["Wet road surface", "Worn tyre treads", "Car fully loaded"] },
          { h: "🧠 Longer reaction time", tone: "info", items: ["Driver is tired", "Driver has drunk alcohol"] },
        ], { start: 1, gap: 2.5 }) },

      { id: "reversing", title: "Reversing",
        text: "Before reversing, make sure no children, other pedestrians or obstructions are hiding in the blind area behind you. Never reverse out of a side road into a main road. And if you can't see well behind, get someone to help guide you.",
        visual: () => S.split(
          `<rect x="90" y="0" width="140" height="360" fill="#475569"/>
           <polygon points="120,180 200,180 250,340 70,340" fill="#ef4444" opacity=".3"${A("fade@1+0.6")}/>
           <g transform="translate(160 120) rotate(-90) scale(1.8)">${S.car("#2563eb")}</g>
           <text x="160" y="250" font-size="15" font-weight="800" fill="#7f1d1d" text-anchor="middle" ${FONT}${A("fade@1.4+0.5")}>Hard to see here</text>
           ${S.at(185, 300, S.walker("#f59e0b"), "pop@3+0.4")}
           ${ring(185, 300, 22, "fade@3+0.3 pulse@3.3+6")}`,
          "Before you reverse", ["Check for children, pedestrians and obstructions behind", "Never reverse from a side road into a main road", "Rear view blocked? Get someone to help"], { start: 2, gap: 2.4 }) },

      { id: "ped-crossings", title: "Pedestrian crossings",
        text: "At pedestrian crossings, pedestrians have the right of way. As you approach, slow down and don't overtake. Be ready to stop, signal that you're slowing, and allow extra stopping room when it's wet. Even when lights or a policeman let you go, give way to anyone still crossing.",
        visual: () => S.points("Approaching a pedestrian crossing", [
          { icon: "🚶", t: "Pedestrians have the right of way" },
          { icon: "🐢", t: "Slow down and do not overtake" },
          { icon: "✋", t: "Be ready to stop; signal that you're slowing" },
          { icon: "🌧️", t: "Allow more stopping room on a wet road" },
          { icon: "🚦", t: "Your signal says go? Still give way to people crossing" },
        ], { gap: 2.4 }) },

      { id: "ped-hazards", title: "Watching for pedestrians",
        text: "Stop when a school patrol warden shows you a STOP Children sign. Watch for people stepping out from behind parked vehicles, and take extra care near schools and bus stops. Pedestrians on rural roads may be less road-wise. Drive slowly through puddles so you don't splash anyone.",
        visual: () => S.points("Keep pedestrians safe", [
          { icon: "🛑", t: "Stop for a school patrol warden's “STOP – Children” sign" },
          { icon: "🚌", t: "Watch for people stepping out from behind stopped vehicles" },
          { icon: "🏫", t: "Extra care near schools and bus stops" },
          { icon: "🌾", t: "Rural-road pedestrians may be less road-wise" },
          { icon: "💦", t: "Slow down through mud and puddles: don't splash" },
        ], { gap: 2.4 }) },

      { id: "passing-gaps", title: "Room when passing",
        text: "Pass pedestrians slowly and as wide as you can. If they're facing you, leave at least one metre. If their back is turned to traffic, leave at least one and a half metres. Give cyclists at least one and a half metres too, where practicable, just like another vehicle.",
        say: "Pass pedestrians slowly and as wide as you can. If they're facing you, leave at least one metre. If their back is turned to traffic, leave at least one and a half metres. Give cyclists at least one and a half metres too, where practicable, just like another vehicle.",
        dur: 18,
        visual: () => S.grass(
          `<rect x="0" y="96" width="640" height="34" fill="#cbd5e1"/>` +
          S.roadH(200, 140, { centre: false }) +
          S.at(150, 144, S.walker("#db2777"), "pop@0.5+0.4", 180) +
          S.at(330, 144, S.walker("#9333ea"), "pop@0.8+0.4") +
          S.at(510, 144, S.bike("#0d9488"), "pop@1.1+0.4") +
          S.route("pg-path", "M -60 196 L 700 196") +
          S.mover("pg-path", S.car("#2563eb"), "move@2+12") +
          gapMark(170, 152, 185, "≥ 1 m", "fade@3+0.5") +
          gapMark(350, 152, 185, "≥ 1.5 m", "fade@6+0.5") +
          gapMark(530, 152, 185, "≥ 1.5 m", "fade@9+0.5") +
          S.label(150, 60, "Facing traffic", { a: "fade@3+0.5", size: 14 }) +
          S.label(330, 60, "Back to traffic", { a: "fade@6+0.5", size: 14 }) +
          S.label(510, 60, "Cyclist", { a: "fade@9+0.5", size: 14 }) +
          S.label(320, 320, "Pass slowly and as wide as you can", { a: "fade@11+0.5", bg: "#15803d" })) },

      { id: "cyclists", title: "Sharing with cyclists",
        text: "When you're stopped at a junction, wait behind cyclists, not beside them, and give way to cyclists who are turning. If a cyclist is ahead and you want to turn, turn behind them. Don't expect them to ride right against the kerb: pedals can strike it and drain holes can trap a wheel.",
        visual: () => S.compare("Cyclists", [
          { h: "Do", tone: "good", items: ["Stop behind cyclists at junctions", "Give way to cyclists who are turning", "Turn behind a cyclist ahead of you", "Check for cyclists before opening your door", "Be patient: wait until it's safe to pass"] },
          { h: "Don't", tone: "bad", items: ["Overtake and cut across a cyclist", "Merge sharply into their lane", "Expect them to hug the kerb", "Splash them on wet roads"] },
        ], { start: 1, gap: 4 }) },

      { id: "emergency-why", title: "Emergency vehicles",
        text: "Ambulances, fire engines and police vehicles are racing to save lives. Getting in their way could cost someone dearly. When you hear a siren or see flashing beacon lights, make way by pulling over to the left or right, whichever the situation calls for.",
        visual: () => S.split(
          `<rect x="0" y="120" width="320" height="120" fill="#475569"/>
           ${S.at(160, 180, `<g transform="scale(2.4)">${ambulance()}</g>`, "pop@0.4+0.5")}
           <text x="160" y="80" font-size="30" font-weight="900" fill="#dc2626" text-anchor="middle" ${FONT}${A("blink@1+30")}>WEE-WOO</text>`,
          "Make way for", ["Ambulances", "Fire engines", "Police vehicles", "…whenever you hear sirens or see flashing beacons"], { start: 1.5, gap: 1.8 }) },

      { id: "emergency-demo", title: "Giving way to an ambulance",
        text: "Here an ambulance is coming up behind. The driver stays alert, switches on the left signal, which tells the ambulance driver they've been seen, pulls to the nearest edge and stops until it has gone by.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.route("em-car", "M 200 215 L 260 215 C 320 215 320 132 380 132 L 400 132") +
          S.route("em-amb", "M -100 215 L 760 215") +
          S.mover("em-car", S.car("#2563eb"), "move@3+4 show@0+2.5") +
          S.mover("em-car", S.car("#2563eb", { indicate: "left" }), "move@3+4 show@2.5+99") +
          S.mover("em-amb", ambulance(), "move@5+6") +
          S.label(320, 40, "Siren behind you!", { a: "fade@0.8+0.4 out@4.5+0.4", bg: "#b91c1c" }) +
          S.label(320, 40, "Signal, pull to the edge, stop", { a: "fade@5+0.4", bg: "#15803d" }) +
          S.label(320, 320, "Wait until every emergency vehicle has passed", { a: "fade@9+0.5" })) },

      { id: "emergency-rules", title: "Emergency vehicles: dos and don'ts",
        text: "Don't block a junction, even while trying to make way. Don't follow closely behind an emergency vehicle. Don't stop on a bridge, bend or hill crest; signal and keep going until you can pull over safely. And never slam on your brakes or stop right in front of it.",
        visual: () => S.compare("", [
          { h: "Do", tone: "good", items: ["Stay alert for emergency vehicles", "Pull to the nearest edge; stop if needed until all have passed", "Switch on your signal as you pull over"] },
          { h: "Don't", tone: "bad", items: ["Block a junction, even to make way", "Follow closely behind it", "Stop on a bridge, bend or hill crest: signal and carry on to a safe spot", "Slam on the brakes or stop right in front of it"] },
        ], { start: 1, gap: 4 }) },

      { id: "attention", title: "Keep your attention",
        text: "Keep your eyes on the road, apart from quick, regular glances at your mirrors and dashboard. Don't turn to chat with passengers. Children shouldn't be allowed to distract you. Steel plates at roadworks are very slippery, especially when wet. Avoid floods; if you must cross one, pump the brakes afterwards to dry them.",
        visual: () => S.points("Stay focused", [
          { icon: "👀", t: "Eyes ahead, with quick checks of mirrors and dashboard" },
          { icon: "🗣️", t: "Don't turn your head to talk to passengers" },
          { icon: "🧒", t: "Don't let children distract or block you" },
          { icon: "🔩", t: "Steel plates at roadworks: very slippery, worst when wet" },
          { icon: "🌊", t: "After a flood, pump the brake pedal to dry the brakes" },
        ], { gap: 2.3 }) },

      { id: "animals", title: "Animals on the road",
        text: "Slow down near nature areas and wildlife crossings, and take extra care at dawn and dusk, when animals move most. Scan the verges for shining eyes. If you can't avoid hitting an animal, brake firmly and stay in your lane. If it's blocking the road, stop, put on your hazard lights and call 999.",
        visual: () => S.points("Animals crossing", [
          { icon: "🌳", t: "Slow down near nature areas and wildlife crossings" },
          { icon: "🌅", t: "Most animal movement: dawn and dusk" },
          { icon: "👁️", t: "Scan the road edges for reflecting eyes" },
          { icon: "🛑", t: "Can't avoid it? Brake firmly and stay in your lane" },
          { icon: "📞", t: "Blocking the road? Stop, hazard lights on, call Traffic Police on 999" },
        ], { gap: 2.4 }) },

      { id: "courtesy", title: "Courtesy and the horn",
        text: "Keep up with the traffic around you: don't crawl along more than 15 kilometres per hour below the limit. Let others go when you can, and thank those who let you in. Use the horn only to warn of danger, never to vent anger. Near schools or hospitals, sounding it is an offence except to avoid an accident.",
        say: "Keep up with the traffic around you: don't crawl along more than 15 kilometres per hour below the limit. Let others go when you can, and thank those who let you in. Use the horn only to warn of danger, never to vent anger. Near schools or hospitals, sounding it is an offence except to avoid an accident.",
        visual: () => S.compare("Good road manners", [
          { h: "🚗 Driving along", tone: "info", items: ["Don't drive slower than 15 km/h below the speed limit (road hogging)", "Give way to others when you can", "Say thanks with a hand gesture"] },
          { h: "📯 The horn", tone: "bad", items: ["Only to warn of danger", "Never to show anger or demand right of way", "Near schools and hospitals: an offence, unless avoiding an accident"] },
        ], { start: 1, gap: 4 }) },

      { id: "lanes-queues", title: "Lanes and queues",
        text: "Keep left so faster traffic can pass, stay inside your lane, and don't weave or cut in. In a jam, stay in the queue, and leave a gap across side-road junctions. Watch how that lets cars turn in and out.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(180, 120) + S.roadV(320, 70, { y0: 0, y1: 120, centre: false }) +
          [60, 120, 180, 240, 400, 460, 520, 590].map(x => S.at(x, 150, S.car("#64748b", { brake: true }))).join("") +
          `<rect x="270" y="122" width="100" height="56" fill="none" stroke="#22c55e" stroke-width="3" stroke-dasharray="6 5"${A("fade@0.8+0.5")}/>` +
          S.label(320, 280, "Keep this gap clear", { a: "fade@1+0.5", bg: "#15803d" }) +
          S.route("lq-out", "M 320 -30 L 320 140 C 320 200 300 210 260 210 L -60 210") +
          S.route("lq-in", "M 700 210 L 380 210 C 335 210 320 190 320 140 L 320 -40") +
          S.mover("lq-out", S.car("#2563eb", { indicate: "right" }), "move@2.5+5") +
          S.mover("lq-in", S.car("#db2777", { indicate: "right" }), "move@8+5")) },

      { id: "being-overtaken", title: "Overtaking, following and stopping courteously",
        text: "Overtake only when it's really needed. When someone overtakes you, slow down and keep left; never speed up. Don't flash your lights or honk at slower cars. Stop close to the road edge, and don't wait under a shady spot far back from the traffic lights: it holds everyone up.",
        visual: () => S.points("Be a considerate driver", [
          { icon: "↗️", t: "Overtake only when it's really necessary" },
          { icon: "⬅️", t: "Being overtaken? Slow down and keep left" },
          { icon: "🔦", t: "Don't flash or honk at slower vehicles" },
          { icon: "🅿️", t: "Stop or park close to the road edge, centred in a lot" },
          { icon: "🌴", t: "Don't wait in the shade far from the junction" },
        ], { gap: 2.3 }) },

      { id: "patience", title: "Patience",
        text: "Stay calm and patient. Nobody makes a mistake on purpose, so don't make rude gestures. If you inconvenience someone, show you're sorry; it soothes the other driver. If you're involved in an accident, stop, help and exchange particulars.",
        visual: () => S.fact("Be patient", "To err is human", "Apologise when you're wrong, forgive when others are. If you're in an accident, stop to help and exchange particulars.", { bg: "bg-emerald-50", color: "text-emerald-600" }) },

      { id: "ch9-recap", title: "Recap",
        text: "To recap: mirrors every five to ten seconds, signal at least three seconds ahead, keep a three-second gap, and remember stopping distance is reaction plus braking. Give pedestrians one to one and a half metres, cyclists one and a half, and make way for emergency vehicles.",
        visual: () => S.points("Remember", [
          { icon: "🪞", t: "Mirrors every 5–10 s; check blind spots" },
          { icon: "⏱️", t: "Signal ≥ 3 s ahead; keep a 3-second gap" },
          { icon: "📏", t: "Stopping = reaction + braking (50 km/h ≈ 35 m)" },
          { icon: "🚶", t: "Pedestrians 1 m (facing) / 1.5 m (back turned); cyclists 1.5 m" },
          { icon: "🚑", t: "Signal, pull over, stop; never block a junction" },
        ], { gap: 2.3 }) },
    ],

    checkpoints: [
      { after: "stopping-longer",
        q: "The car ahead passes a lamp post and you start counting. You reach the lamp post as you say “one-thousand-and-two”. What does this tell you?",
        o: ["You are at a safe distance", "You are following too closely and should slow down", "You should overtake the car ahead", "You need to count to five instead"], a: 1,
        e: "You should finish all three phrases (about 3 seconds) before reaching the same spot. Getting there early means the gap is too small, so ease off.",
        ref: "BTT p.61" },
      { after: "ch9-recap",
        q: "You hear a siren and see flashing lights behind you. What should you do?",
        o: ["Speed up to stay ahead of it", "Stop at once wherever you are", "Signal, pull to the nearest edge of the road and stop if necessary until it passes", "Keep going and follow it closely through traffic"], a: 2,
        e: "Make way by pulling to the nearest edge with your signal on, stopping if needed until all emergency vehicles have gone by. Don't stop suddenly in front of it or tail it.",
        ref: "BTT p.62" },
    ],

    cards: [
      { f: "How often should you glance at your mirrors while driving along?", b: "About every 5 to 10 seconds, and always before moving off, slowing, stopping, changing lane, overtaking or turning.", ref: "BTT p.60" },
      { f: "What is a blind spot and how do you check it?", b: "An area beside/behind you the mirrors can't show. Turn your head and look over your shoulder.", ref: "BTT p.60" },
      { f: "How early should you signal?", b: "At least 3 seconds before your manoeuvre.", ref: "BTT p.60" },
      { f: "The three-second rule", b: "When the vehicle ahead passes a fixed object, count “one-thousand-and-one … -two … -three”. Reach it before you finish? Too close: slow down.", ref: "BTT p.61" },
      { f: "Stopping distance =", b: "Reaction distance + braking distance (both grow with speed).", ref: "BTT p.61" },
      { f: "Stopping distance at 50 km/h?", b: "About 35 m (15 m reaction + 20 m braking).", ref: "BTT p.61" },
      { f: "Stopping distance at 100 km/h?", b: "About 110 m (28 m reaction + 82 m braking).", ref: "BTT p.61" },
      { f: "What lengthens braking distance? What lengthens reaction time?", b: "Braking: wet road, worn treads, full load. Reaction: tiredness, alcohol.", ref: "BTT p.61" },
      { f: "Gap when passing pedestrians?", b: "At least 1 m if they face traffic; at least 1.5 m if their back is to traffic.", ref: "BTT p.62" },
      { f: "Gap when passing a cyclist?", b: "At least 1.5 m where practicable, like another vehicle.", ref: "BTT p.62" },
      { f: "Reversing: one place you must never reverse", b: "From a side/minor road into a main road.", ref: "BTT p.62" },
      { f: "Emergency vehicle behind you on a bend or hill crest?", b: "Don't stop there. Signal and carry on until you can pull over safely.", ref: "BTT p.62" },
      { f: "Using the horn near a school or hospital", b: "An offence, except to avoid an accident.", ref: "BTT p.63" },
      { f: "In a traffic queue at a side road", b: "Leave a gap so vehicles can turn in and out of the side road.", ref: "BTT p.63" },
    ],

    questions: [
      { q: "While driving along normally, how often should you check your mirrors?",
        o: ["Every 5 to 10 seconds", "Every 30 seconds", "Only when you change lane", "About once a minute"], a: 0,
        e: "A glance every 5 to 10 seconds keeps you aware of what's happening behind and around you.", ref: "BTT p.60", see: "mirrors" },
      { q: "Before changing lane, how should you check the area your mirrors cannot show?",
        o: ["Adjust the interior mirror", "Rely on the wing mirror on that side", "Turn your head and look over your shoulder", "Sound the horn briefly"], a: 2,
        e: "Blind spots can't be seen in the mirrors, so you must physically look over your shoulder.", ref: "BTT p.60", see: "blind-spots" },
      { q: "How long before a manoeuvre should you give your signal?",
        o: ["Just as you start to turn", "At least 3 seconds before", "Only if there are cars behind", "At least 10 seconds before"], a: 1,
        e: "Signalling at least 3 seconds ahead gives other road users time to respond safely.", ref: "BTT p.60", see: "signal-early" },
      { q: "In which situation should a good driver automatically reduce speed?",
        o: ["On a straight, dry road in light traffic", "When the car behind is following closely", "When joining an empty expressway", "Approaching a stopped bus with children getting on or off"], a: 3,
        e: "Children near a stationary bus may step out without warning, so slow down.", ref: "BTT p.60", see: "speed-conditions" },
      { q: "How do you use the three-second rule?",
        o: ["Start counting when the vehicle ahead passes a fixed object, and check you haven't reached it before you finish", "Count three seconds after you signal before changing lane", "Wait three seconds after the car in front brakes before braking", "Stay three car-lengths behind the vehicle ahead"], a: 0,
        e: "Pick a fixed point such as a lamp post. Count from when the vehicle ahead passes it; you should not reach it before finishing the count.", ref: "BTT p.61", see: "three-second-rule" },
      { q: "The three-second rule applies to…",
        o: ["Cars only, below 50 km/h", "All types of vehicles at any speed", "Heavy vehicles only", "Expressways only"], a: 1,
        e: "The handbook says the rule works for every type of vehicle at any speed.", ref: "BTT p.61", see: "three-second-rule" },
      { q: "Your total stopping distance is roughly equal to…",
        o: ["Your braking distance only", "Twice your reaction distance", "Your reaction distance plus your braking distance", "Your braking distance minus your reaction distance"], a: 2,
        e: "You travel some distance before you even press the brake (reaction), then more while the car slows (braking). Add them together.", ref: "BTT p.61", see: "stopping-sum" },
      { q: "According to the handbook's chart, what is the approximate stopping distance at 50 km/h?",
        o: ["20 m", "35 m", "45 m", "60 m"], a: 1,
        e: "At 50 km/h it's about 15 m reaction + 20 m braking = 35 m.", ref: "BTT p.61", see: "stopping-chart" },
      { q: "According to the handbook's chart, what is the approximate stopping distance at 100 km/h?",
        o: ["75 m", "82 m", "110 m", "95 m"], a: 2,
        e: "About 28 m reaction + 82 m braking = 110 m. 82 m is the braking part alone.", ref: "BTT p.61", see: "stopping-chart" },
      { q: "Which of these increases your braking distance?",
        o: ["Worn tyre treads", "Feeling tired", "Using dipped headlights", "Driving on a dry road"], a: 0,
        e: "Worn treads (as well as wet roads and a full load) make braking distance longer. Tiredness affects reaction time instead.", ref: "BTT p.61", see: "stopping-longer" },
      { q: "Which of these would lengthen your reaction time?",
        o: ["A fully loaded car", "A wet road surface", "Worn tyres", "Having drunk alcohol"], a: 3,
        e: "Alcohol and tiredness slow your reactions. The other three affect braking distance.", ref: "BTT p.61", see: "stopping-longer" },
      { q: "Which of these should you never do when reversing?",
        o: ["Reverse into a parking lot", "Reverse from a side road into a main road", "Ask someone to guide you", "Check behind for children first"], a: 1,
        e: "Reversing out of a minor road into a main road is forbidden; it's very dangerous to traffic on the main road.", ref: "BTT p.62", see: "reversing" },
      { q: "At a signal-controlled crossing your light turns green, but pedestrians are still crossing. What should you do?",
        o: ["Move off; the green light gives you priority", "Sound your horn so they hurry", "Give way until they have finished crossing", "Drive slowly around them"], a: 2,
        e: "Even when the signal lets vehicles go, pedestrians still on the crossing must be allowed to finish.", ref: "BTT p.62", see: "ped-crossings" },
      { q: "A pedestrian is walking along the road with their back to traffic. What is the minimum gap you should leave when passing?",
        o: ["0.5 m", "1 m", "3 m", "1.5 m"], a: 3,
        e: "Someone who can't see you coming needs more room: at least 1.5 m. Pedestrians facing traffic need at least 1 m.", ref: "BTT p.62", see: "passing-gaps" },
      { q: "Where practicable, what is the minimum distance to give when passing a cyclist?",
        o: ["1.5 m", "0.5 m", "1 m", "No minimum is set"], a: 0,
        e: "Give cyclists at least 1.5 m, the same as you would another vehicle.", ref: "BTT p.62", see: "passing-gaps" },
      { q: "You are about to give way to a fire engine approaching with its siren on. Which of these should you avoid?",
        o: ["Pulling to the nearest edge of the road", "Switching on your direction signal", "Stopping inside the intersection to let it pass", "Staying alert to where it is heading"], a: 2,
        e: "Never block an intersection, even while trying to make way; it's dangerous. The other actions are what you should do.", ref: "BTT p.62", see: "emergency-rules" },
      { q: "An ambulance comes up behind you while you're on the crest of a hill. What should you do?",
        o: ["Stop immediately on the crest", "Brake hard so it can overtake", "Speed up and follow it closely", "Signal and keep going until you can pull over safely, then stop"], a: 3,
        e: "Stopping on a crest, bend or bridge is dangerous. Signal and drive on to a safe spot to pull over.", ref: "BTT p.62", see: "emergency-rules" },
      { q: "You have just driven through flood water. What should you do?",
        o: ["Pump the brake pedal repeatedly to dry the brakes", "Accelerate hard to shake off the water", "Switch on the hazard lights and keep driving", "Use the handbrake only for the next few kilometres"], a: 0,
        e: "Wet brakes may not work properly; pumping the pedal helps dry them out.", ref: "BTT p.63", see: "attention" },
      { q: "An animal runs out and a collision cannot be avoided. What should you do?",
        o: ["Swerve sharply into the next lane", "Brake firmly and stay in your lane", "Accelerate past it", "Brake and steer onto the grass verge"], a: 1,
        e: "Swerving can put you into other traffic or off the road. Brake firmly and keep your lane.", ref: "BTT p.63", see: "animals" },
      { q: "On a road with a 60 km/h limit, which speed would count as road hogging even in the left lane?",
        o: ["58 km/h", "50 km/h", "60 km/h", "40 km/h"], a: 3,
        e: "Don't drive more than 15 km/h below the limit. Below 45 km/h on a 60 km/h road is too slow, so 40 km/h holds up traffic.", ref: "BTT p.63", see: "courtesy" },
    ],
  });
})();
