(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 16}" font-weight="${o.weight || 700}" fill="${o.fill || "#0f172a"}"
      text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${SGDT.esc(str)}</text>`;

  // Top-down motorcycle with a rider's helmet (points right like S.bike)
  const rider = (col = "#7c3aed", helmet = "#f8fafc") => S.bike(col) + `<circle cx="-3" cy="0" r="4.5" fill="${helmet}" stroke="#0f172a"/>`;
  // Speed tag that sits above a vehicle
  const speedTag = (txt, bg = "#0f172a") => `<g transform="translate(0 -26)"><rect x="-30" y="-11" width="60" height="20" rx="5" fill="${bg}" opacity=".9"/>
    <text y="4" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" ${FONT}>${txt}</text></g>`;
  const limit50 = () => `<g transform="scale(.32)">${sign.prohibit(sign.txt("50", { size: 40, y: 14 }))}</g>`;
  const bang = () => `<polygon points="0,-20 6,-7 20,-9 9,2 16,16 2,9 -9,20 -7,5 -20,0 -7,-6" fill="#f97316" stroke="#b91c1c" stroke-width="2"/>`;

  // Side-view motorcycle facing right (about 0,0, ~160 wide). cg: y-position of the centre-of-gravity dot (or null)
  const bikeSide = (col = "#7c3aed", o = {}) => `
    <circle cx="-52" cy="22" r="24" fill="#1f2937"/><circle cx="-52" cy="22" r="11" fill="#94a3b8"/>
    <circle cx="56" cy="22" r="24" fill="#1f2937"/><circle cx="56" cy="22" r="11" fill="#94a3b8"/>
    <path d="M-52 22 L-20 -6 L30 -6 L56 22" stroke="#334155" stroke-width="6" fill="none"/>
    <path d="M-34 -14 Q-6 -36 26 -18 L30 -6 L-24 -6 Z" fill="${col}" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="-62" y="-20" width="34" height="9" rx="4" fill="#111827"/>
    <line x1="56" y1="22" x2="40" y2="-30" stroke="#334155" stroke-width="5"/>
    <line x1="34" y1="-32" x2="48" y2="-32" stroke="#111827" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="50" cy="-16" rx="6" ry="8" fill="#fef9c3" stroke="#0f172a"/>
    ${o.load ? `<rect x="-78" y="-62" width="44" height="42" rx="4" fill="#a16207" stroke="#0f172a" stroke-width="1.5"/><line x1="-78" y1="-41" x2="-34" y2="-41" stroke="#0f172a"/>` : ""}`;
  const cgDot = (x, y, a) => `<g${A(a)}><circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#0f172a" stroke-width="2"/>
    <path d="M${x} ${y - 11} A11 11 0 0 1 ${x + 11} ${y} L${x} ${y} Z M${x} ${y + 11} A11 11 0 0 1 ${x - 11} ${y} L${x} ${y} Z" fill="#0f172a"/></g>`;

  // Heavy vehicle seen from above, pointing right
  const truck = () => `<rect x="-70" y="-17" width="104" height="34" rx="2" fill="#e5e7eb" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="38" y="-16" width="30" height="32" rx="3" fill="#2563eb" stroke="#0f172a" stroke-width="1.5"/><rect x="58" y="-12" width="7" height="24" fill="#bfdbfe"/>`;

  SGDT.addChapter("rtt", {
    n: 1,
    title: "Human senses, judgement & natural forces",
    pages: "6–10",
    summary: "How your eyes, health, mood, alcohol and drugs affect riding; judging speed and distance; tailgating; mirrors and blind spots; and the natural forces of friction, centrifugal force and centre of gravity.",
    targetMin: 6,
    scenes: [
      { id: "intro", title: "You are part of the machine",
        text: "Your bike is only as safe as the person riding it. This chapter covers your senses and judgement, then the natural forces acting on a moving motorcycle.",
        visual: () => S.title("Chapter 1 · Human senses & natural forces", "Senses, judgement & natural forces", "Vision, fitness, alcohol, speed and distance, blind spots, friction, cornering forces and balance.") },

      { id: "human-factors", title: "Human factors in accidents",
        text: "Human factors linked to motorcycle accidents include perception, judgement and reaction, your reaction time, eyesight and field of vision, how you judge distance and speed, and the effects of fatigue, alcohol and drugs.",
        visual: () => S.points("Human factors behind accidents", [
          { icon: "🔗", t: "Perception, judgement and reaction" },
          { icon: "⏱️", t: "Reaction time" },
          { icon: "👁️", t: "Eyesight and field of vision" },
          { icon: "📏", t: "Judging distance and speed" },
          { icon: "🥱", t: "Fatigue, alcohol and drugs" },
        ], { gap: 2 }) },

      { id: "conditions", title: "Your condition counts",
        text: "Four things about you affect your riding: your vision, your physical health, your mental state, and whether you've taken alcohol or drugs.",
        visual: () => S.signGrid("What affects your riding?", [
          { svg: `<circle r="46" fill="#e0f2fe"/><ellipse rx="34" ry="18" fill="#fff" stroke="#0f172a" stroke-width="3"/><circle r="12" fill="#0369a1"/>`, label: "Vision" },
          { svg: `<circle r="46" fill="#dcfce7"/><path d="M0 26 C-40 0 -26 -30 0 -12 C26 -30 40 0 0 26 Z" fill="#dc2626"/>`, label: "Physical health" },
          { svg: `<circle r="46" fill="#fef3c7"/><circle cx="-12" cy="-8" r="5"/><circle cx="12" cy="-8" r="5"/><path d="M-16 18 Q0 8 16 18" stroke="#111" stroke-width="4" fill="none"/>`, label: "Mental state" },
          { svg: `<circle r="46" fill="#fee2e2"/><path d="M-14 -30 H14 L10 0 Q0 10 -10 0 Z" fill="#fca5a5" stroke="#111" stroke-width="3"/><line x1="0" y1="6" x2="0" y2="26" stroke="#111" stroke-width="3"/><line x1="-12" y1="26" x2="12" y2="26" stroke="#111" stroke-width="3"/>`, label: "Alcohol & drugs" },
        ], { gap: 1.4 }) },

      { id: "eyes", title: "80% comes through your eyes",
        text: "About 80 percent of what you take in while riding comes through your eyes, so use them well. Don't stare at one thing for longer than needed. Move your eyes about every two seconds.",
        say: "About 80 percent of what you take in while riding comes through your eyes, so use them well. Don't stare at one thing for longer than needed. Move your eyes about every two seconds.",
        visual: () => S.fact("80%", "of riding information comes through your eyes", "Keep your eyes moving: shift your gaze about every two seconds instead of fixing on one object.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "vision-speed", title: "Speed narrows your view",
        text: "Watch the rider's field of vision as speed rises. The faster you go, the narrower it gets, so hazards at the sides are easier to miss.",
        dur: 11,
        visual: () => S.svg(
          `<polygon points="120,180 620,0 620,360" fill="#38bdf8" opacity=".3"${A("out@3+1.5")}/>` +
          `<polygon points="120,180 620,90 620,270" fill="#38bdf8" opacity=".35"${A("fade@3+1.5 out@6+1.5")}/>` +
          `<polygon points="120,180 620,140 620,220" fill="#38bdf8" opacity=".45"${A("fade@6+1.5")}/>` +
          S.at(110, 180, `<g transform="scale(2)">${rider()}</g>`, "") +
          S.label(420, 40, "Slow: wide view", { a: "show@0.5+3" }) +
          S.label(420, 40, "Faster: narrower", { a: "show@3.5+3" }) +
          S.label(420, 40, "Fast: tunnel vision", { a: "fade@6.5+0.5", bg: "#b91c1c" }) +
          S.at(520, 320, `<g transform="scale(1.3)">${S.walker()}</g>`, "fade@7+0.5 pulse@8+3") +
          S.label(520, 280, "Missed!", { a: "fade@8+0.4", bg: "#b91c1c", size: 14 }), "#e2e8f0") },

      { id: "fitness", title: "Tired, unwell or upset",
        text: "Feeling tired, giddy or unwell hurts your concentration: if so, don't ride. Anger, worry and stress also break your focus and can lead to rash or careless riding.",
        visual: () => S.compare("Don't ride when…", [
          { h: "Body", tone: "bad", items: ["Tired", "Giddy", "Unwell"] },
          { h: "Mind", tone: "bad", items: ["Angry", "Worried", "Stressed: can lead to rash or careless riding"] },
        ]) },

      { id: "alcohol-drugs", title: "Alcohol, drugs & medicine",
        text: "Alcohol and some drugs weaken your judgement, concentration, reaction time and control. Even medicine can make you drowsy; if it does, don't ride. On medication? Ask your doctor whether it affects your riding.",
        visual: () => S.points("Alcohol and drugs", [
          { icon: "🧠", t: "Weaken judgement and concentration" },
          { icon: "🐌", t: "Slow your reaction time" },
          { icon: "🎛️", t: "Reduce proper control of the vehicle" },
          { icon: "💊", t: "Some medicine causes drowsiness: then don't ride" },
          { icon: "🩺", t: "Ask your doctor if your medication affects riding" },
        ], { gap: 1.9 }) },

      { id: "dont-drink", title: "If you drink, don't ride",
        text: "Even a small amount of alcohol impairs your judgement. If you'll be riding after a function, avoid alcohol. If you do drink, go home by public transport.",
        visual: () => S.compare("Going to a function?", [
          { h: "Riding home", tone: "good", items: ["Don't drink alcohol at all"] },
          { h: "Drinking", tone: "info", items: ["Leave the bike", "Go home by public transport"] },
        ]) },

      { id: "limits", title: "The legal alcohol limits",
        text: "The legal limit is 80 milligrams of alcohol per 100 millilitres of blood, or 35 micrograms per 100 millilitres of breath. If you're suspected of drinking, you'll take a breath analyser test.",
        dur: 13,
        visual: () => S.svg(
          `<rect x="40" y="70" width="260" height="210" rx="18" fill="#fee2e2" stroke="#b91c1c" stroke-width="2"${A("pop@0.5+0.5")}/>` +
          T(170, 115, "Blood", { size: 22, weight: 900, fill: "#991b1b", a: "fade@0.8+0.4" }) +
          T(170, 180, "80 mg", { size: 52, weight: 900, fill: "#b91c1c", a: "pop@1.2+0.5" }) +
          T(170, 220, "per 100 ml of blood", { size: 17, a: "fade@1.6+0.4" }) +
          `<rect x="340" y="70" width="260" height="210" rx="18" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"${A("pop@4+0.5")}/>` +
          T(470, 115, "Breath", { size: 22, weight: 900, fill: "#075985", a: "fade@4.3+0.4" }) +
          T(470, 180, "35 µg", { size: 52, weight: 900, fill: "#0369a1", a: "pop@4.7+0.5" }) +
          T(470, 220, "per 100 ml of breath", { size: 17, a: "fade@5.1+0.4" }) +
          S.label(320, 320, "Suspected? You'll take a breath analyser test", { a: "fade@8+0.5", size: 15 }), "#fff") },

      { id: "drink-law", title: "Drink-riding and the law",
        text: "Above 80 milligrams per 100 millilitres of blood, you're presumed unable to control your vehicle. But if you can't control it properly, you can be charged even below the limit. Repeat offenders face a fine, disqualification and mandatory jail.",
        visual: () => S.points("Drink-riding offences", [
          { icon: "📈", t: "Over the limit: presumed unable to control your vehicle, charged in court" },
          { icon: "⚠️", t: "Below the limit but not in proper control: you can still be charged" },
          { icon: "🔒", t: "Repeat offenders: fine, disqualification and mandatory jail" },
        ], { gap: 2.8 }) },

      { id: "too-slow", title: "Too slow causes trouble too",
        text: "Judging speed matters. Here a rider crawls at 30 in a 50 zone. The car behind gets impatient and overtakes into the path of oncoming traffic. Poor speed control can provoke dangerous overtaking.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(180, 120) + S.at(40, 100, limit50(), "") +
          S.route("ts-bike", "M 60 150 L 380 150") +
          S.route("ts-car", "M -40 150 L 200 150 C 250 150 250 210 310 210 L 400 210 C 450 210 450 150 520 150 L 700 150") +
          S.route("ts-onc", "M 700 210 L 520 210") +
          S.mover("ts-bike", rider() + speedTag("30 km/h", "#b45309"), "move@0+11") +
          S.mover("ts-car", S.car("#16a34a", { indicate: "right" }), "move@2+7") +
          S.mover("ts-onc", S.car("#dc2626", { brake: true }), "move@4.5+3") +
          S.label(470, 290, "Risky overtake into oncoming traffic", { a: "fade@6+0.5", bg: "#b91c1c" }) +
          S.label(320, 40, "Ride at a speed that suits the traffic", { a: "fade@9.5+0.5", bg: "#15803d" })) },

      { id: "too-fast", title: "Too fast to react",
        text: "Now the opposite. The rider rushes past a bus stop at 50. The bus pulls out, and at that speed there's no time to react. Regulate your speed to the traffic, and slow down near hazards.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(190, 120) +
          `<rect x="300" y="88" width="200" height="42" fill="#64748b"/><rect x="330" y="72" width="140" height="16" rx="3" fill="#dc2626"/>` +
          T(400, 85, "BUS STOP", { size: 12, weight: 900, fill: "#fff" }) +
          S.route("tf-bus", "M 400 108 C 440 108 460 160 520 160 L 560 160") +
          S.route("tf-bike", "M -40 160 L 470 160") +
          S.mover("tf-bus", S.bus(), "move@3+3") +
          S.mover("tf-bike", rider() + speedTag("50 km/h", "#b91c1c"), "move@0.3+5") +
          S.at(500, 160, bang(), "pop@5.3+0.4") +
          S.label(320, 300, "No time to react to the bus pulling out", { a: "fade@6+0.5", bg: "#b91c1c" }) +
          S.label(320, 40, "Near hazards: slow down and take care", { a: "fade@9+0.5", bg: "#15803d" })) },

      { id: "tailgate-view", title: "Tailgating blocks your view",
        text: "Don't tailgate. Ride close behind a lorry and it blocks almost everything ahead of you. Drop back and your view opens up, so you can see what's coming.",
        dur: 12,
        visual: () => S.grass(
          S.roadH(180, 120, { centre: false }) +
          S.at(380, 150, truck(), "") +
          `<g${A("show@0+5.5")}><polygon points="292,150 600,40 600,260" fill="#ef4444" opacity=".15"/>
             <polygon points="292,150 310,133 310,167" fill="#38bdf8" opacity=".5"/></g>` +
          S.at(292, 150, rider(), "show@0+5.5") +
          S.label(300, 300, "Too close: view blocked", { a: "show@1+4.5", bg: "#b91c1c" }) +
          `<g${A("fade@6+0.6")}><polygon points="120,150 640,40 640,100 310,133 310,167 640,200 640,260" fill="#38bdf8" opacity=".3"/></g>` +
          S.at(120, 150, rider(), "fade@5.5+0.5") +
          S.label(300, 300, "Dropped back: you can see past it", { a: "fade@7+0.5", bg: "#15803d" })) },

      { id: "tailgate-crash", title: "No time to stop",
        text: "If the vehicle ahead stops suddenly, or goods fall off a lorry, a tailgating rider has neither the time nor the distance to brake. The crash can't be avoided.",
        dur: 11,
        visual: () => S.grass(
          S.roadH(180, 120, { centre: false }) +
          S.route("tc-truck", "M 300 150 L 430 150") + S.route("tc-bike", "M 140 150 L 345 150") +
          S.mover("tc-truck", truck(), "move@0.3+2.6") +
          S.mover("tc-bike", rider(), "move@0.4+3") +
          S.at(372, 172, `<rect x="-9" y="-9" width="18" height="18" fill="#a16207" stroke="#0f172a"/>`, "fade@2.8+0.2") +
          S.at(352, 150, bang(), "pop@3.4+0.4") +
          S.label(320, 60, "Sudden stop or falling load", { a: "fade@2.2+0.4", bg: "#b45309" }) +
          S.label(320, 300, "Too close = no time, no distance", { a: "fade@4.5+0.5", bg: "#b91c1c" })) },

      { id: "reaction-time", title: "Reaction time & stopping",
        text: "In an emergency you must react fast to stop in the shortest distance without losing control. Your bike won't stop the instant you brake. And tiredness or alcohol makes your reaction time longer.",
        visual: () => S.compare("Reaction time", [
          { h: "Remember", tone: "info", items: ["Vehicles don't stop instantly when you brake", "Stop quickly but stay in control"] },
          { h: "Longer when you're…", tone: "bad", items: ["Tired", "Under the influence of alcohol"] },
        ]) },

      { id: "mirrors", title: "Using your mirrors",
        text: "Check your mirrors before moving off, slowing down, stopping, changing lane, overtaking and turning. While riding along, make it a habit to check them every 5 to 10 seconds.",
        visual: () => S.split(
          `<circle cx="160" cy="140" r="70" fill="#1e293b"/><circle cx="160" cy="140" r="58" fill="#93c5fd"/>
           <path d="M110 160 Q160 120 210 160" stroke="#bfdbfe" stroke-width="6" fill="none"/>
           <line x1="160" y1="210" x2="160" y2="250" stroke="#1e293b" stroke-width="8"/>
           ${T(160, 300, "every 5–10 s", { size: 30, weight: 900, fill: "#2563eb", a: "pop@1+0.5" })}`,
          "Check mirrors before…", ["Moving off", "Slowing down or stopping", "Changing lane", "Overtaking", "Making any turn"], { start: 1.6, gap: 1.6 }) },

      { id: "blind-spots", title: "Your blind spots",
        text: "Mirrors can't show the areas to your right and left: your blind spots. Turn your head and look over your shoulder before changing lane, overtaking, turning and stopping.",
        visual: () => S.split(
          `<polygon points="150,160 60,360 130,360" fill="#38bdf8" opacity=".35"/><polygon points="170,160 190,360 260,360" fill="#38bdf8" opacity=".35"/>
           ${S.at(85, 200, `<ellipse rx="34" ry="50" fill="#ef4444" opacity=".45"/>`, "fade@1+0.6 pulse@1.6+6")}
           ${S.at(235, 200, `<ellipse rx="34" ry="50" fill="#ef4444" opacity=".45"/>`, "fade@1+0.6 pulse@1.6+6")}
           <g transform="translate(160 150) rotate(-90) scale(3)">${rider()}</g>
           ${T(85, 270, "Blind spot", { size: 15, weight: 800, fill: "#991b1b", a: "fade@1.4+0.5" })}
           ${T(235, 270, "Blind spot", { size: 15, weight: 800, fill: "#991b1b", a: "fade@1.4+0.5" })}
           ${T(160, 345, "blue = what mirrors show", { size: 13, fill: "#0369a1" })}`,
          "Look over your shoulder", ["Before changing lane", "Before overtaking", "Before turning", "Before stopping"], { start: 2.5, gap: 1.6 }) },

      { id: "others-blind", title: "Don't ride in others' blind spots",
        text: "Watch the car's mirror. Far back at C, the rider shows in the mirror. Move up to B, beside the rear, and the rider disappears. Don't linger in blind spots; get out of them fast and expect the vehicle to change direction.",
        dur: 17,
        visual: () => S.grass(
          S.roadH(180, 140, { centre: false }) +
          `<line x1="0" y1="180" x2="640" y2="180" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>` +
          S.at(400, 145, S.car("#2563eb"), "") +
          `<polygon points="388,158 80,250 180,250" fill="#38bdf8" opacity=".3"${A("fade@0.5+0.5")}/>` +
          `<polygon points="388,158 300,250 380,250 395,165" fill="#ef4444" opacity=".35"${A("fade@5+0.5")}/>` +
          S.route("bs-path", "M 40 215 L 120 215 L 330 215") +
          S.mover("bs-path", rider(), "move@1+8") +
          S.label(130, 300, "C: visible in the mirror", { a: "show@1.5+3.5", bg: "#15803d" }) +
          S.label(340, 300, "B: hidden in the blind spot!", { a: "fade@8+0.4", bg: "#b91c1c" }) +
          S.label(320, 40, "Don't linger: pass through quickly, expect lane changes", { a: "fade@11+0.5", size: 15 })) },

      { id: "heavy-blind", title: "Heavy vehicles: bigger blind spots",
        text: "Heavy vehicles have much bigger blind spots, at the sides, behind, and even in front. A driver may simply not see you there.",
        visual: () => S.grass(
          S.roadH(180, 200, { centre: false }) +
          S.at(320, 180, `<g transform="scale(1.5)">${truck()}</g>`, "") +
          `<rect x="215" y="208" width="160" height="66" fill="#ef4444" opacity=".35"${A("fade@1+0.5")}/>` +
          `<rect x="215" y="90" width="160" height="65" fill="#ef4444" opacity=".35"${A("fade@1+0.5")}/>` +
          `<rect x="60" y="140" width="150" height="80" fill="#ef4444" opacity=".35"${A("fade@3+0.5")}/>` +
          `<rect x="425" y="150" width="60" height="60" fill="#ef4444" opacity=".35"${A("fade@5+0.5")}/>` +
          S.label(295, 60, "Sides", { a: "fade@1.3+0.4" }) + S.label(135, 110, "Rear", { a: "fade@3.3+0.4" }) + S.label(500, 110, "Front", { a: "fade@5.3+0.4" }) +
          S.label(320, 320, "Stay out: the driver may not see you", { a: "fade@7+0.5", bg: "#b91c1c" })) },

      { id: "friction", title: "Friction keeps you on the road",
        text: "Now the natural forces. Friction is the grip between two surfaces rubbing together, and it depends on those surfaces. Tyre-road friction keeps you on the road and lets you slow down and stop.",
        visual: () => S.split(
          `<rect x="0" y="250" width="320" height="110" fill="#475569"/>
           <circle cx="160" cy="180" r="70" fill="#1f2937"/><circle cx="160" cy="180" r="30" fill="#94a3b8"/>
           ${[...Array(5)].map((_, i) => `<line x1="${110 + i * 25}" y1="250" x2="${120 + i * 25}" y2="262" stroke="#f59e0b" stroke-width="4"${A(`fade@${1 + i * 0.2}+0.3`)}/>`).join("")}
           ${T(160, 300, "grip", { size: 26, weight: 900, fill: "#fbbf24", a: "pop@2+0.5" })}`,
          "Friction", ["Resistance between two surfaces rubbing together", "Varies with the nature of the surfaces", "Keeps the bike on the road", "Lets you slow down and stop"], { start: 1.5, gap: 1.8 }) },

      { id: "tyres-friction", title: "Tyres and braking",
        text: "Uneven tyre pressures mean each wheel grips differently under hard braking, which can be serious in an emergency. Deeper tread gives more friction. Riding on tread under 1.6 millimetres is an offence.",
        visual: () => S.fact("1.6 mm", "Minimum legal tread depth", "Less than this is an offence. Deeper tread means more friction; uneven tyre pressures give uneven braking.", { bg: "bg-amber-50", color: "text-amber-600" }) },

      { id: "wet-roads", title: "Wet roads",
        text: "Wet roads cut friction, especially in the first 20 to 30 minutes of rain, when oil, grease and dirt mix with water into a slippery film. Leave a longer stopping distance and don't turn sharply.",
        visual: () => S.fact("First 20–30 min", "of rain: the most slippery", "Oil, grease, mud and dirt mix with water. Allow more stopping distance and avoid sharp turns.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "aquaplaning", title: "Aquaplaning",
        text: "Ride fast, or on worn tyres, and water can't escape from under the tyre. A wedge of water builds up, and the tyre slides on it. That's aquaplaning: you lose steering control.",
        dur: 12,
        visual: () => S.svg(
          `<rect x="0" y="260" width="640" height="100" fill="#475569"/>` +
          `<rect x="0" y="248" width="640" height="14" fill="#38bdf8" opacity=".6"/>` +
          S.at(320, 180, `<circle r="78" fill="#1f2937"/><circle r="34" fill="#94a3b8"/>`, "") +
          `<polygon points="410,248 340,248 395,262 480,262" fill="#0284c7"${A("fade@3+1")}/>` +
          S.at(320, 180, `<g${A("fade@5+0.5")}><line x1="-70" y1="80" x2="70" y2="80" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/></g>`, "") +
          S.label(470, 200, "Wedge of water", { a: "fade@3.5+0.5" }) +
          S.label(320, 40, "Tyre lifts and slides: no steering control", { a: "fade@6+0.5", bg: "#b91c1c" }), "#e2e8f0") },

      { id: "aquaplane-action", title: "If you aquaplane",
        text: "If you're aquaplaning, the steering feels very light. Don't brake. Ease off and slow down gently until the steering feels normal again.",
        visual: () => S.compare("Steering suddenly feels very light?", [
          { h: "Do", tone: "good", items: ["Decelerate gently", "Keep slowing until steering feels normal"] },
          { h: "Don't", tone: "bad", items: ["Brake"] },
        ]) },

      { id: "centrifugal", title: "Centrifugal force",
        text: "In a curve, an outward force pushes the bike away from the bend. At low speed, friction holds it on course. Too fast, and the force beats the tyres' grip: the bike slides off the road.",
        dur: 14,
        visual: () => S.grass(
          `<path d="M -20 300 L 200 300 Q 420 300 420 80 L 420 -20" stroke="#475569" stroke-width="110" fill="none"/>` +
          S.route("cf-ok", "M -20 300 L 200 300 Q 410 300 410 80 L 410 -20") +
          S.route("cf-bad", "M -20 300 L 200 300 Q 330 300 420 250 L 560 180") +
          S.mover("cf-ok", rider("#16a34a"), "move@0.5+5 out@5.5+0.3") +
          S.label(180, 200, "Low speed: friction wins", { a: "show@1+5", bg: "#15803d" }) +
          S.mover("cf-bad", rider("#dc2626"), "move@6.5+2.5") +
          S.label(180, 200, "High speed: force beats friction", { a: "fade@7+0.5", bg: "#b91c1c" }) +
          S.cross(560, 180, "pop@9+0.4")) },

      { id: "cornering-tips", title: "Taking curves safely",
        text: "Centrifugal force affects every vehicle, and grows with speed and with how sharp the curve is. So slow to a safe speed and shift to a lower gear before a curve. Lower speed cuts the force; a lower gear gives better grip.",
        visual: () => S.compare("Centrifugal force", [
          { h: "Grows with", tone: "bad", items: ["Higher speed", "A sharper curve"] },
          { h: "Before a curve", tone: "good", items: ["Reduce to a safe speed: less force", "Shift to a lower gear: better grip"] },
        ]) },

      { id: "centre-gravity", title: "Centre of gravity",
        text: "The centre of gravity is the centre point of the bike's whole weight. The lower it is, the more stable the bike. Adding a load raises it, so take extra care in bends when loaded.",
        dur: 13,
        visual: () => S.svg(
          `<rect x="0" y="300" width="640" height="60" fill="#94a3b8"/>` +
          `<g transform="translate(170 250) scale(1.4)">${bikeSide("#16a34a")}</g>` + cgDot(170, 240, "pop@1+0.4") +
          S.label(170, 60, "Low centre of gravity: stable", { a: "fade@1.5+0.5", bg: "#15803d", size: 14 }) +
          `<g transform="translate(470 250) scale(1.4)"${A("fade@4+0.5")}>${bikeSide("#dc2626", { load: true })}</g>` + cgDot(450, 190, "pop@5+0.4") +
          S.label(470, 60, "Loaded: higher, less stable", { a: "fade@5.5+0.5", bg: "#b91c1c", size: 14 }), "#f8fafc") },

      { id: "loaded-bend", title: "Loaded bike, too fast",
        text: "Ride a loaded bike into a bend too fast, or brake hard in an emergency, and one of two things happens. If the tyres lose grip, it skids. If they keep grip and speed is high enough, it turns over.",
        visual: () => S.compare("High centre of gravity + high speed", [
          { h: "Tyres lose grip", tone: "bad", items: ["The bike skids"] },
          { h: "Tyres keep grip", tone: "bad", items: ["The bike turns over"] },
        ]) },

      { id: "recap", title: "Recap",
        text: "Recap: 80 percent of information comes through your eyes. Limits are 80 milligrams in blood, 35 micrograms in breath. Check mirrors every 5 to 10 seconds. Minimum tread 1.6 millimetres. Slow down and use a lower gear for curves.",
        visual: () => S.points("Recap", [
          { icon: "👁️", t: "80% of information comes through your eyes" },
          { icon: "🍺", t: "80 mg/100 ml blood · 35 µg/100 ml breath" },
          { icon: "🪞", t: "Mirrors every 5–10 s; shoulder-check blind spots" },
          { icon: "🛞", t: "Tread at least 1.6 mm; first 20–30 min of rain most slippery" },
          { icon: "↪️", t: "Curves: lower speed and lower gear" },
        ], { gap: 1.8 }) },
    ],
    checkpoints: [
      { after: "recap",
        q: "Your motorcycle starts to aquaplane and the steering feels very light. What should you do?",
        o: ["Brake firmly to stop quickly", "Accelerate to push through the water", "Slow down gently by decelerating, without braking", "Steer sharply to the side of the road"], a: 2,
        e: "Braking while aquaplaning makes things worse. Ease off and decelerate gently until the steering feels normal again.",
        ref: "RTT p.9" },
    ],
    cards: [
      { f: "How much riding information comes through your eyes?", b: "About 80%. Keep your eyes moving roughly every two seconds.", ref: "RTT p.6" },
      { f: "What happens to your field of vision as speed rises?", b: "It gets narrower.", ref: "RTT p.6" },
      { f: "Four personal conditions that affect riding", b: "Vision, physical health, mental state, alcohol and drugs.", ref: "RTT p.6" },
      { f: "Legal alcohol limit (blood)", b: "80 mg of alcohol per 100 ml of blood.", ref: "RTT p.6" },
      { f: "Legal alcohol limit (breath)", b: "35 µg of alcohol per 100 ml of breath.", ref: "RTT p.6" },
      { f: "Penalty for a repeat drink-driving offender", b: "Fine, disqualification and a mandatory jail sentence.", ref: "RTT p.6" },
      { f: "Two dangers of tailgating", b: "The vehicle ahead blocks your view, and you can't stop in time if it stops suddenly or drops its load.", ref: "RTT p.7" },
      { f: "How often to check mirrors while riding", b: "Every 5 to 10 seconds.", ref: "RTT p.8" },
      { f: "Where are a heavy vehicle's blind spots?", b: "Sides, rear and front. They're bigger than a car's.", ref: "RTT p.9" },
      { f: "Minimum legal tyre tread depth", b: "1.6 mm.", ref: "RTT p.9" },
      { f: "Most slippery time when it rains", b: "The first 20–30 minutes.", ref: "RTT p.9" },
      { f: "Centrifugal force increases with…", b: "Speed and the sharpness of the curve.", ref: "RTT p.10" },
      { f: "Effect of a load on centre of gravity", b: "It raises it, making the bike less stable.", ref: "RTT p.10" },
    ],
    questions: [
      { q: "Roughly what share of the information you take in while riding comes through your eyes?",
        o: ["20%", "50%", "80%", "100%"], a: 2,
        e: "About 80% of what a rider perceives comes through the eyes, so keep them moving and use them well.",
        ref: "RTT p.6", see: "eyes" },
      { q: "How should you use your eyes while riding?",
        o: ["Fix them on the vehicle ahead at all times", "Keep them moving, about every two seconds", "Look mainly at your speedometer", "Look only at the road just in front of your wheel"], a: 1,
        e: "Don't fix your gaze on one object for longer than needed. Shift it about every two seconds.",
        ref: "RTT p.6", see: "eyes" },
      { q: "You feel angry and stressed after an argument. How can this affect your riding?",
        o: ["It may lead to rash or careless riding", "It sharpens your reactions", "It has no effect if you are experienced", "It only matters at night"], a: 0,
        e: "Anger, worry and stress reduce concentration and may lead to rash or careless riding.",
        ref: "RTT p.6", see: "fitness" },
      { q: "What is the prescribed legal limit for alcohol in the breath?",
        o: ["80 µg per 100 ml of breath", "50 mg per 100 ml of breath", "35 mg per 100 ml of breath", "35 µg per 100 ml of breath"], a: 3,
        e: "The breath limit is 35 micrograms per 100 ml of breath. The blood limit is 80 mg per 100 ml of blood.",
        ref: "RTT p.6", see: "limits" },
      { q: "Your blood alcohol is below the legal limit, but you cannot control your motorcycle properly. Can you be charged with drink driving?",
        o: ["No, being under the limit is always a defence", "Yes, you can still be charged", "Only if you are a new rider", "Only if there is an accident"], a: 1,
        e: "Failing to have proper control of your vehicle after drinking can lead to a drink-driving charge even below the legal limit.",
        ref: "RTT p.6", see: "drink-law" },
      { q: "You are prescribed medicine that makes you drowsy. What should you do?",
        o: ["Ride slowly and carefully", "Ride only on expressways", "Not ride, and ask your doctor whether it affects your riding", "Drink coffee and then ride"], a: 2,
        e: "Some medicines cause drowsiness. If yours does, don't ride, and check with your doctor whether it affects your riding ability.",
        ref: "RTT p.6", see: "alcohol-drugs" },
      { q: "Riding much slower than the traffic flow (e.g. 30 km/h in a 50 km/h zone) can cause what danger?",
        o: ["Other vehicles may overtake you dangerously", "Your tyres will overheat", "You will be fined for speeding", "Your engine will stall"], a: 0,
        e: "Poor speed regulation can provoke other drivers into risky overtaking. Match your speed to the traffic conditions when it's safe.",
        ref: "RTT p.7", see: "too-slow" },
      { q: "Why is following a large vehicle too closely especially dangerous?",
        o: ["Its exhaust will damage your bike", "It blocks your view, and you can't stop in time if it brakes or drops goods", "It makes your mirrors useless", "It increases your fuel consumption"], a: 1,
        e: "Tailgating blocks your field of vision, and if the vehicle stops suddenly or its load falls off, you won't have the time or distance to brake.",
        ref: "RTT p.7", see: "tailgate-crash" },
      { q: "Which of these increases your reaction time?",
        o: ["Wearing a helmet", "Riding in daylight", "Being tired or having drunk alcohol", "Checking your mirrors often"], a: 2,
        e: "Tiredness and alcohol both slow your reactions, so you need longer to start braking in an emergency.",
        ref: "RTT p.8", see: "reaction-time" },
      { q: "Before changing lane, how should you check your blind spots?",
        o: ["Use the left mirror only", "Sound the horn and move across", "Rely on other road users to give way", "Turn your head and look over your shoulder"], a: 3,
        e: "Mirrors don't show the blind spots beside you, so you must turn your head and look over your shoulder before changing lane, overtaking, turning and stopping.",
        ref: "RTT p.8", see: "blind-spots" },
      { q: "Traffic forces you to ride in a car driver's blind spot. What should you do?",
        o: ["Get out of it as soon as you can and be ready for the car to change direction", "Stay there; it's the safest place", "Keep sounding your horn until the car moves", "Flash your headlight continuously"], a: 0,
        e: "Leave the blind spot as soon as possible, and be prepared in case the driver, who may not see you, changes direction.",
        ref: "RTT p.8", see: "others-blind" },
      { q: "Where are the blind spots of a heavy vehicle?",
        o: ["Only directly behind it", "Only on the left side", "On the sides, at the rear and in the front", "Heavy vehicles have no blind spots due to high seating"], a: 2,
        e: "Heavy vehicles have bigger blind spots than cars, on the sides, behind and in front.",
        ref: "RTT p.9", see: "heavy-blind" },
      { q: "Why are roads especially slippery during the first 20–30 minutes of rain?",
        o: ["Oil, grease and dirt on the road mix with water into a slippery film", "Tyres are colder", "Road markings wash away", "Drains overflow immediately"], a: 0,
        e: "Grease, oil, mud and dirt that have built up on the road mix with the rain to form a very slippery emulsion.",
        ref: "RTT p.9", see: "wet-roads" },
      { q: "Below what tread depth is it an offence to use a tyre?",
        o: ["2.0 mm", "1.0 mm", "3.0 mm", "1.6 mm"], a: 3,
        e: "The law makes it an offence to use a tyre with less than 1.6 mm of tread. Deeper tread gives more friction.",
        ref: "RTT p.9", see: "tyres-friction" },
      { q: "What two things should you do before rounding a sharp curve?",
        o: ["Speed up and shift to a higher gear", "Reduce to a safe speed and shift to a lower gear", "Pull in the clutch and coast through", "Brake hard while leaning"], a: 1,
        e: "Lower speed reduces centrifugal force, and a lower gear gives better grip on the road.",
        ref: "RTT p.10", see: "cornering-tips" },
      { q: "A heavily loaded motorcycle goes into a bend too fast, and the tyres keep their grip. What is likely to happen?",
        o: ["Nothing; grip prevents any problem", "The engine stalls", "The motorcycle turns over", "The brakes fade"], a: 2,
        e: "A load raises the centre of gravity. If grip is lost the bike skids; if grip holds at high enough speed, it turns over.",
        ref: "RTT p.10", see: "loaded-bend" },
    ],
  });
})();
