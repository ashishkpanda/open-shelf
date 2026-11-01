(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;
  const OR = "#f7931e";

  // ---- local drawing helpers ----
  // Work zone warning sign: orange diamond, black border and glyph
  const wz = g => `<g transform="rotate(45)"><rect x="-37" y="-37" width="74" height="74" rx="5" fill="${OR}" stroke="#111" stroke-width="2"/>
    <rect x="-33" y="-33" width="66" height="66" rx="3" fill="none" stroke="#111" stroke-width="2"/></g><g fill="#111" stroke="#111">${g}</g>`;
  // Work zone information sign: orange rectangle
  const wzRect = (w, h, g) => sign.panel(w, h, OR, g, "#111");
  // Two-line text for diamond signs
  const two = (a, b, size = 15) => sign.txt(a, { y: -3, size }) + sign.txt(b, { y: 15, size });
  // Lane arrows for "lane closed" signs: open lanes are straight arrows, the closed lane bends in
  const up = x => `<g transform="translate(${x} 2) scale(0.5)"><polygon points="0,-34 16,-10 6,-10 6,32 -6,32 -6,-10 -16,-10"/></g>`;
  const ends = x => `<g transform="translate(${x} 2) scale(0.5)"><rect x="-6" y="0" width="12" height="32"/><rect x="-16" y="-6" width="32" height="7"/></g>`;
  const laneClosed = which => wz(which === "left" ? ends(-14) + up(0) + up(14) : which === "right" ? up(-14) + up(0) + ends(14) : up(-14) + ends(0) + up(14));
  const bend = dir => wz(`<g transform="${dir === "left" ? "scale(-1 1)" : ""}"><path d="M-4 22 V0 Q-4 -10 6 -14" stroke-width="8" fill="none"/><polygon points="2,-26 18,-16 4,-6" stroke="none"/></g>`);
  const shiftMarker = () => sign.panel(70, 96, OR, `<polygon points="14,-36 -20,0 14,36 26,36 -8,0 26,-36" fill="#111"/>`, "#111");
  const walker = `<g stroke="#111" stroke-width="5" stroke-linecap="round" fill="none"><circle cx="0" cy="-26" r="6" fill="#111"/><path d="M0 -18 L-2 6 L-12 28 M-2 6 L10 28 M-1 -12 L-14 0 M-1 -12 L12 -2"/></g>
    <line x1="-34" y1="34" x2="34" y2="34" stroke="#111" stroke-width="3"/>`;
  // Generic zone signs (our own simple designs)
  const zonePanel = (bg, l1, l2, fg = "#111") => sign.panel(100, 70, bg, sign.txt(l1, { y: -6, size: 18, fill: fg }) + sign.txt(l2, { y: 18, size: 18, fill: fg }), "#111");
  // Traffic cone (top-down) for road scenes
  const cone = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="${OR}" stroke="#7c2d12" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`;
  // Truck Mounted Attenuator, pointing right, with a chevron board at the rear
  const tma = () => S.lorry("#facc15") + `<rect x="-58" y="-14" width="14" height="28" fill="#facc15" stroke="#111"/>
    <path d="M-56 -10 l6 5 l-6 5 M-56 2 l6 5 l-6 5" stroke="#111" stroke-width="2.5" fill="none"/>
    <g data-a="blink@0+999"><circle cx="0" cy="0" r="5" fill="#f59e0b"/></g>`;

  // A two-lane one-way road (traffic moving right) with the lower lane coned off
  const coneLine = (x0, x1, y) => { let s = ""; for (let x = x0; x <= x1; x += 26) s += cone(x, y); return s; };

  SGDT.addChapter("btt", {
    n: 12,
    title: "Work zones, Friendly Streets, School & Silver Zones, tunnels",
    pages: "73–77",
    summary: "Driving past roadworks, the orange work zone signs, TMAs, the special zones that protect pedestrians, and the rules for road tunnels.",
    targetMin: 6,
    scenes: [
      {
        id: "intro", title: "Special places on the road",
        text: "Some stretches of road need extra care: roadworks, streets designed for walkers and cyclists, school and silver zones, and tunnels. Let's take them one at a time.",
        visual: () => S.title("Chapter 12", "Work zones, special zones & tunnels", "Roadworks, Friendly Streets, School and Silver Zones, and tunnel rules."),
      },
      {
        id: "wz-approach", title: "Approaching a work zone",
        text: "When you see warnings of roadworks ahead, slow down and stay alert. Follow the orange signs, and never go above any temporary speed limit posted for the work zone.",
        visual: () => S.split(
          `<g${S.P(160, 110)}${A("pop@0.6+0.5")}>${wz(two("Works", "Ahead"))}</g>
           <g${S.P(160, 260)}${A("pop@2+0.5")}><g transform="scale(0.8)">${sign.prohibit(sign.txt("40", { y: 13, size: 38 }))}</g></g>
           <text x="160" y="335" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif"${A("fade@2.5+0.5")}>Temporary limit: obey it</text>`,
          "Roadworks ahead", ["Slow down and stay alert", "Watch for the orange warning signs", "Never exceed a temporary speed limit"]),
      },
      {
        id: "wz-lanes", title: "Getting into lane early", dur: 13,
        text: "Move into the correct lane in good time. Don't switch lanes to jump the queue, and never drive through an area marked off by cones or barriers.",
        visual: () => S.grass(
          S.roadH(180, 120, { centre: false }) +
          `<line x1="0" y1="180" x2="640" y2="180" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>` +
          `<polygon points="330,240 470,240 470,180" fill="${OR}" opacity=".25"/><rect x="470" y="180" width="170" height="60" fill="${OR}" opacity=".25"/>` +
          [...Array(6)].map((_, i) => cone(340 + i * 26, 236 - i * 10)).join("") + coneLine(496, 630, 182) +
          S.route("early", "M -40 210 L 150 210 C 220 210 230 150 300 150 L 700 150") +
          S.route("ahead", "M -40 150 L 700 150") +
          S.mover("early", S.car("#2563eb", { indicate: "left" }), "move@0.5+7") +
          S.mover("ahead", S.car("#16a34a"), "move@0+5") +
          S.label(560, 300, "Work area: keep out", { a: "fade@1+0.5" }) +
          S.label(200, 60, "Change lane early, not at the cones", { a: "fade@3+0.5" }) +
          S.tick(300, 105, "pop@6+0.4")),
      },
      {
        id: "wz-focus", title: "Stay focused",
        text: "Watch for works vehicles coming in or out of the work area, and don't get in their way. Don't be distracted by the activity. Keep your eyes on the road ahead and a safe gap to the car in front.",
        visual: () => S.points("Driving past the works", [
          { t: "Watch for vehicles entering or leaving the work area", icon: "🚧" },
          { t: "Don't be distracted by the activity", icon: "👀" },
          { t: "Concentrate on the road ahead", icon: "🛣️" },
          { t: "Keep a safe distance from the vehicle in front", icon: "↔️" },
        ], { gap: 2 }),
      },
      {
        id: "wz-pedestrians", title: "Pedestrians at work zones",
        text: "If you're on foot, keep away from the work area and never cut through it. If the footpath is blocked, follow the sign to the alternative path. Only walk in a traffic lane if it has been set aside and cordoned off for pedestrians.",
        visual: () => S.split(
          `<g${S.P(160, 150)}${A("pop@0.6+0.5")}>${wzRect(100, 100, walker)}</g>
           <text x="160" y="245" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">Pedestrian path</text>`,
          "On foot", ["Keep away from the work area, no short cuts", "Follow signs to the alternative path", "Walk in a traffic lane only if it's cordoned off for you"]),
      },
      {
        id: "tcp", title: "Traffic Control Plan", dur: 18,
        text: "Every work site follows a Traffic Control Plan with a predictable pattern. First come advance warning signs. Then a transition zone eases traffic sideways, past the work zone and its work area, and another transition brings you back.",
        visual: () => S.svg(
          `<rect x="0" y="150" width="640" height="130" fill="#64748b"/>` +
          `<line x1="0" y1="215" x2="640" y2="215" stroke="#fff" stroke-width="3" stroke-dasharray="22 16"/>` +
          `<g${A("fade@0.5+0.5")}>${[40, 80, 120].map(x => `<g transform="translate(${x} 125) scale(0.3)">${wz("")}</g>`).join("")}</g>` +
          `<polygon points="170,280 260,215 260,280" fill="#34d399"${A("fade@4+0.5")}/>` +
          `<rect x="260" y="215" width="220" height="65" fill="#fdba74"${A("fade@7+0.5")}/>` +
          `<rect x="320" y="222" width="110" height="50" fill="#fff" stroke="#dc2626" stroke-width="5" stroke-dasharray="12 8"${A("fade@9+0.5")}/>` +
          `<polygon points="480,215 570,280 480,280" fill="#4ade80"${A("fade@11+0.5")}/>` +
          S.route("tcpcar", "M -30 245 L 160 245 C 220 245 220 185 280 185 L 470 185 C 530 185 530 245 590 245 L 680 245") +
          S.mover("tcpcar", S.car("#2563eb"), "move@12+5") +
          S.label(80, 60, "Advance warning", { a: "fade@0.5+0.5", size: 13 }) +
          S.label(215, 320, "Transition", { a: "fade@4+0.5", size: 13 }) +
          S.label(300, 100, "Work zone", { a: "fade@7+0.5", size: 13 }) +
          S.label(410, 60, "Work area", { a: "fade@9+0.5", size: 13 }) +
          S.label(530, 320, "Transition", { a: "fade@11+0.5", size: 13 }), "#bbf7d0"),
      },
      {
        id: "wz-signs", title: "Work zone signs",
        text: "Work zone signs are orange with a black symbol or message. A diamond shape is a warning, like Works Ahead or Hazard Ahead. A rectangle gives information, such as a distance or the start and end of the work zone.",
        visual: () => S.signGrid("Orange = work zone", [
          { svg: wz(two("Works", "Ahead")), label: "Works ahead", sub: "diamond = warning" },
          { svg: wz(two("Works", "Access")), label: "Work access ahead" },
          { svg: wz(`<rect x="-5" y="-24" width="10" height="32" rx="3"/><circle cy="20" r="6"/>`), label: "Hazard ahead" },
          { svg: wzRect(100, 50, sign.txt("200 m", { y: 11, size: 28 })), label: "Distance plate", sub: "rectangle = information" },
        ]),
      },
      {
        id: "wz-lane-signs", title: "Lane closures & bends",
        text: "Other diamonds warn which lane is closed ahead, whether left, centre, right or the shoulder, and show bends in the diversion. A lateral shift marker, a big black chevron, shows where the road shifts sideways or bends sharply.",
        visual: () => S.signGrid("Lanes, bends and shifts", [
          { svg: laneClosed("left"), label: "Left lane closed ahead" },
          { svg: laneClosed("centre"), label: "Centre lane closed ahead" },
          { svg: bend("left"), label: "Left bend ahead" },
          { svg: shiftMarker(), label: "Lateral shift marker", sub: "road shifts sideways / sharp bend" },
        ]),
      },
      {
        id: "wz-start-end", title: "Start and end of a work zone",
        text: "Rectangular boards also mark the start and the end of a work zone, often naming the company and the type of works. Smaller plates add details, like an arrow showing exactly where a hazard is.",
        visual: () => S.signGrid("Information boards", [
          { svg: wzRect(100, 80, sign.txt("Start of", { y: -8, size: 16 }) + sign.txt("Work Zone", { y: 14, size: 16 })), label: "Start of work zone" },
          { svg: wzRect(100, 80, sign.txt("End of", { y: -8, size: 16 }) + sign.txt("Work Zone", { y: 14, size: 16 })), label: "End of work zone" },
          { svg: wzRect(100, 44, `<polygon points="-38,0 -18,-16 -18,-6 38,-6 38,6 -18,6 -18,16"/>`), label: "Indicates location", sub: "supplements another sign" },
        ], { cols: 3 }),
      },
      {
        id: "tma", title: "Truck Mounted Attenuators",
        text: "On expressways and major roads you may meet a Truck Mounted Attenuator, or TMA. It's a safety vehicle acting as a mobile barrier between traffic and the workers. It may crawl or be stopped. Be patient, keep clear, and change lane early.",
        visual: () => S.grass(
          S.roadH(180, 120, { centre: false }) +
          `<line x1="0" y1="180" x2="640" y2="180" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>` +
          S.route("tmapath", "M 360 210 L 470 210") +
          S.mover("tmapath", tma(), "move@0+12") +
          S.route("pass", "M -40 210 L 100 210 C 170 210 180 150 250 150 L 700 150") +
          S.mover("pass", S.car("#2563eb", { indicate: "left" }), "move@2+8") +
          S.label(420, 290, "TMA: moving barrier, often slow", { a: "fade@1+0.5" }) +
          S.label(180, 60, "Keep clear, change lane early", { a: "fade@4+0.5" })),
      },
      {
        id: "friendly", title: "Friendly Streets",
        text: "Friendly Streets are areas with extra safety engineering to make walking and cycling in neighbourhoods safer and more comfortable. You'll find them near town centres, markets, hawker centres, community clubs, schools and MRT stations.",
        visual: () => S.points("Friendly Streets", [
          { t: "Designed for safer walking and cycling", icon: "🚶" },
          { t: "Near town and neighbourhood centres, markets, hawker centres", icon: "🏘️" },
          { t: "Near community clubs, schools and MRT stations", icon: "🚇" },
        ], { gap: 2.4 }),
      },
      {
        id: "friendly-measures", title: "Friendly Street features",
        text: "Look for a gateway of signs and road markings at the start of a Friendly Street, green markings on the approach to crossings, the Friendly Streets logo as a reminder, and extra speed-calming features.",
        visual: () => S.split(
          `<rect x="110" y="0" width="100" height="360" fill="#475569"/>
           <rect x="110" y="140" width="100" height="60" fill="#22c55e"${A("fade@1.5+0.5")}/>
           ${[0, 1, 2, 3, 4].map(i => `<rect x="${116 + i * 19}" y="205" width="12" height="40" fill="#fff"/>`).join("")}
           <rect x="110" y="250" width="100" height="60" fill="#22c55e"${A("fade@1.5+0.5")}/>
           <text x="160" y="125" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="ui-sans-serif,system-ui,sans-serif"${A("fade@2+0.5")}>green approach</text>`,
          "What you'll see", ["Gateway signs and markings at the start", "Green markings before crossings", "Friendly Streets logos as reminders", "Extra speed-calming measures"]),
      },
      {
        id: "friendly-driving", title: "Driving in Friendly Streets",
        text: "Drive slowly and carefully, especially near crossings. Watch closely for all road users, including people on bicycles and other active mobility devices, and be patient and gracious with them. From 1 January 2026, offences here carry the same stiffer penalties as School and Silver Zones.",
        visual: () => S.points("In a Friendly Street", [
          { t: "Slow down, especially near crossings", icon: "🐢" },
          { t: "Look out for all road and active mobility users", icon: "🚲" },
          { t: "Be gracious and patient", icon: "🤝" },
          { t: "From 1 Jan 2026: stiffer penalties, like School & Silver Zones", icon: "⚖️" },
        ], { gap: 2.2 }),
      },
      {
        id: "school-measures", title: "School zones",
        text: "Children have little road experience, so school zones get special protection: prominent school zone signs, road humps, pedestrian crossings, parking restriction lines, centre railings against jaywalking, and a red textured road surface near the school gate.",
        visual: () => S.split(
          `<rect x="0" y="120" width="320" height="120" fill="#475569"/>
           <rect x="90" y="120" width="140" height="120" fill="#b91c1c" opacity=".85"${A("fade@1+0.6")}/>
           <line x1="0" y1="180" x2="320" y2="180" stroke="#94a3b8" stroke-width="6"${A("fade@2+0.5")}/>
           <g${S.P(160, 60)}${A("pop@0.4+0.5")}><g transform="scale(0.8)">${zonePanel("#facc15", "SCHOOL", "ZONE")}</g></g>
           <text x="160" y="275" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">Red surface near the gate</text>`,
          "Protecting children", ["School zone signs and road humps", "Pedestrian crossings and parking restriction lines", "Centre railings to stop jaywalking", "Red textured road near the school gate"], { gap: 1.8 }),
      },
      {
        id: "school-driving", title: "Driving in school zones",
        text: "Slow down and drive very carefully. Children are short and easily hidden behind parked cars, so watch for them crossing. Be patient at peak hours, or take another route if you're in a hurry. Drop your child only at a safe, proper drop-off point.",
        visual: () => S.points("In a school zone", [
          { t: "Slow down; drive very carefully", icon: "🐢" },
          { t: "Children can be hidden from view by their height", icon: "🧒" },
          { t: "Be patient at peak hours, or use another route", icon: "⏰" },
          { t: "Drop children off only at safe, proper points", icon: "🚸" },
        ], { gap: 2.2 }),
      },
      {
        id: "silver", title: "Silver Zones",
        text: "Silver Zones make roads safer for senior pedestrians. They're in housing estates with many older residents, higher accident rates involving seniors, and places seniors often visit.",
        visual: () => S.signCard(zonePanel("#e5e7eb", "SILVER", "ZONE"), "Silver Zone", "Engineered for elderly pedestrians: in estates with many seniors and more accidents involving them.", "Seniors may need longer to cross. Be patient.", { kicker: "Special zone" }),
      },
      {
        id: "zone-penalties", title: "Stiffer penalties",
        text: "Since 1 July 2021, certain offences in School and Silver Zones earn 2 extra demerit points and an extra 100 dollar composition fine on top of the usual penalty, with the total fine capped at 500 dollars.",
        visual: () => S.fact("+2 pts · +$100", "In School & Silver Zones (from 1 Jul 2021)", "On top of the normal points and fine. Total fine capped at $500. Friendly Streets join from 1 Jan 2026."),
      },
      {
        id: "silver-measures", title: "Silver Zone features",
        text: "Silver Zones use gateway signs and markings, setback crossings with shorter crossing distances, two-stage crossings with a centre refuge, centre dividers that narrow lanes, chicanes, pinch points, bus-friendly humps, bollards at crossings, and 3D road markings.",
        visual: () => S.points("Silver Zone features", [
          { t: "Gateway signs and markings at the start", icon: "🚪" },
          { t: "Setback and 2-stage crossings with a centre refuge", icon: "🚶" },
          { t: "Centre dividers, chicanes, eye-lands and pinch points narrow the road", icon: "↔️" },
          { t: "Bus-friendly humps and bollards at crossings", icon: "🟡" },
          { t: "3D markings make lanes look narrower to slow you", icon: "🧊" },
        ], { gap: 2.2 }),
      },
      {
        id: "silver-driving", title: "Driving in Silver Zones",
        text: "In a Silver Zone, drive slowly, especially near crossings. Watch for all pedestrians, especially seniors, and be patient: older people may need more time to get across.",
        visual: () => S.points("In a Silver Zone", [
          { t: "Drive slowly, especially near crossings", icon: "🐢" },
          { t: "Watch for pedestrians, especially seniors", icon: "👵" },
          { t: "Give them time: they may cross slowly", icon: "⏳" },
        ], { gap: 2.2 }),
      },
      {
        id: "tunnel-dos", title: "Tunnels: do",
        text: "Before entering a road tunnel, plan your route. Inside, switch on your headlights and your radio, follow the signs, and stay in your lane. Heavy vehicles keep left. Have your cash card in for ERP charges before you go in.",
        visual: () => S.compare("In a tunnel, DO…", [
          { h: "Before", tone: "info", items: ["Plan your route in advance", "Insert your cash card for ERP"] },
          { h: "Inside", tone: "good", items: ["Headlights on", "Radio on", "Follow the signs and stay in lane", "Heavy vehicles keep left"] },
        ]),
      },
      {
        id: "tunnel-donts", title: "Tunnels: don't",
        text: "Don't stop unless there's an accident, breakdown or emergency, or you are lawfully told to. No U-turns or reversing. Don't get out except in an emergency, don't sound your horn unless it's an emergency, and don't change a tyre, refuel or repair. No overtaking, tailgating or speeding.",
        visual: () => S.compare("In a tunnel, DON'T…", [
          { h: "Stopping", tone: "bad", items: ["Stop (except accident, breakdown, emergency, or lawfully told)", "U-turn or reverse", "Get out (except emergency)", "Change a tyre, refuel or repair"] },
          { h: "Driving", tone: "bad", items: ["Sound the horn (except emergency)", "Overtake", "Tailgate", "Speed"] },
        ]),
      },
      {
        id: "tunnel-banned", title: "Vehicles banned from tunnels",
        text: "Some vehicles may not use tunnels at all: those low on fuel, carrying hazardous materials or unsecured loads, 4.5 metres tall or more, over 3 metres wide or 13 metres long, and vehicles with a speed limit of 40 km/h or below.",
        say: "Some vehicles may not use tunnels at all: those low on fuel, carrying hazardous materials or unsecured loads, 4.5 metres tall or more, over 3 metres wide or 13 metres long, and vehicles with a speed limit of 40 kilometres per hour or below.",
        visual: () => S.points("Not allowed in tunnels", [
          { t: "Not enough fuel in the tank", icon: "⛽" },
          { t: "Hazardous materials, or loads and covers not secured", icon: "☢️" },
          { t: "Height 4.5 m or more · width over 3 m · length over 13 m", icon: "📏" },
          { t: "Vehicles with a speed limit of 40 km/h or less", icon: "🐌" },
          { t: "Also: container trailers, diesel tankers, cranes, tractors, sidecars and more", icon: "🚜" },
        ], { gap: 2.2 }),
      },
      {
        id: "keep-left-60", title: "Slower vehicles keep left",
        text: "And one more expressway rule: vehicles with a speed limit of 60 km/h or below must use the left lane.",
        say: "And one more expressway rule: vehicles with a speed limit of 60 kilometres per hour or below must use the left lane.",
        visual: () => S.fact("≤ 60 km/h", "Use the left lane of the expressway", "Applies to vehicles whose own speed limit is 60 km/h or below."),
      },
      {
        id: "recap", title: "Recap",
        text: "To recap: at work zones, slow down, obey temporary limits and change lane early. In Friendly Streets, School and Silver Zones, slow down and expect extra penalties. In tunnels, lights on, stay in lane, and never stop without good reason.",
        visual: () => S.points("Recap", [
          { t: "Orange signs: diamond warns, rectangle informs", icon: "🔶" },
          { t: "Obey temporary limits; keep clear of TMAs", icon: "🚧" },
          { t: "Special zones: slow down; +2 points, +$100", icon: "🏫" },
          { t: "Tunnels: lights and radio on, no stopping, no overtaking", icon: "🚇" },
        ], { gap: 2 }),
      },
    ],
    checkpoints: [
      { after: "recap",
        q: "You are driving through a road tunnel. Which of these should you do?",
        o: ["Sound your horn to warn slower drivers", "Overtake slow vehicles to keep traffic moving", "Switch on your headlights and stay in lane", "Stop briefly to check your tyres"], a: 2,
        e: "In tunnels, keep your headlights on, follow the signs and stay in your lane. Horns are for emergencies only, and overtaking and unnecessary stopping are not allowed.",
        ref: "BTT p.76" },
    ],
    cards: [
      { f: "Work zone sign colours", b: "Black symbol or message on an orange background.", ref: "BTT p.73" },
      { f: "Diamond vs rectangular work zone sign", b: "Diamond = warning. Rectangle = information.", ref: "BTT p.73" },
      { f: S.cardSign(shiftMarker()), b: "Lateral shift marker: the road shifts sideways or bends sharply through the work zone.", ref: "BTT p.74" },
      { f: S.cardSign(laneClosed("left")), b: "Left lane ahead closed (work zone).", ref: "BTT p.74" },
      { f: "What is a TMA?", b: "Truck Mounted Attenuator: a safety vehicle acting as a mobile barrier between traffic and the work area.", ref: "BTT p.74" },
      { f: "Layout of a Traffic Control Plan", b: "Advance warning signs → transition zone → work zone (with work area) → transition zone.", ref: "BTT p.73" },
      { f: "Where are Friendly Streets?", b: "Near town/neighbourhood centres, markets, hawker centres, community clubs, schools and MRT stations.", ref: "BTT p.75" },
      { f: "Red textured road surface near a school gate means…", b: "Drive carefully and watch for children crossing.", ref: "BTT p.75" },
      { f: "Extra penalty in School & Silver Zones (from 1 Jul 2021)", b: "+2 demerit points and +$100 composition fine; total fine capped at $500.", ref: "BTT p.76" },
      { f: "2-stage crossing", b: "Pedestrians can rest at the centre refuge before finishing the crossing (Silver Zones).", ref: "BTT p.76" },
      { f: "Tunnel height limit", b: "Vehicles 4.5 m tall or more are banned (also over 3 m wide or 13 m long).", ref: "BTT p.77" },
      { f: "Using the horn in a tunnel", b: "Only in an emergency.", ref: "BTT p.77" },
      { f: "Vehicles limited to 60 km/h or below on an expressway", b: "Must use the left lane.", ref: "BTT p.77" },
    ],
    questions: [
      { q: "A work zone shows a temporary speed limit lower than the road's normal limit. What should you do?",
        o: ["Keep to the road's normal limit", "Obey the temporary limit", "Obey it only when workers are visible", "Treat it as a suggestion"], a: 1,
        e: "Temporary maximum speed limits at work zones are there for safety and must not be exceeded.",
        ref: "BTT p.73", see: "wz-approach" },
      { q: "Traffic is queuing to merge before a lane closed by cones. What is the correct thing to do?",
        o: ["Use the coned-off lane to get past the queue", "Switch lanes repeatedly to find the fastest one", "Stop and wait for workers to wave you through", "Move into the correct lane in good time and wait your turn"], a: 3,
        e: "Get into the right lane early. Don't switch lanes to overtake queuing traffic, and never drive through an area marked off by cones or barriers.",
        ref: "BTT p.73", see: "wz-lanes" },
      { q: "You are walking and the footpath ahead is blocked by roadworks. What should you do?",
        o: ["Cut through the work area, as it is quickest", "Walk along the traffic lane next to the works", "Follow the direction sign to the alternative path", "Wait until the works are finished"], a: 2,
        e: "Pedestrians should follow the signed alternative path and keep out of the work area. Walk in a traffic lane only if it has been cordoned off for pedestrians.",
        ref: "BTT p.73", see: "wz-pedestrians" },
      { q: "What shape and colour is a work zone warning sign?",
        o: ["Orange diamond with a black symbol or message", "Red triangle with a white background", "Blue circle with a white symbol", "Yellow rectangle with red text"], a: 0,
        e: "Work zone signs are orange with black symbols or text. Diamonds warn, rectangles give information.",
        ref: "BTT p.73", see: "wz-signs" },
      { q: "What does this work zone sign indicate?", img: shiftMarker(),
        o: ["Road closed: turn back", "A lateral shift or sharp bend in the diversion", "Keep left of the work area only for buses", "Exit to a car park"], a: 1,
        e: "The lateral shift marker shows that the carriageway shifts sideways or bends sharply as it passes through the work zone.",
        ref: "BTT p.74", see: "wz-lane-signs" },
      { q: "In a Traffic Control Plan, what is the purpose of the transition area?",
        o: ["It's where the workers store their equipment", "It's a place for drivers to stop and read signs", "It gradually moves traffic away from the work zone", "It marks where the speed limit ends"], a: 2,
        e: "After the advance warning signs, the transition area gently guides traffic sideways and away from the work zone.",
        ref: "BTT p.73", see: "tcp" },
      { q: "On an expressway you come up behind a slow-moving Truck Mounted Attenuator (TMA). How should you respond?",
        o: ["Follow closely so others can't cut in", "Sound your horn to make it move faster", "Overtake it through the work area", "Be patient, keep clear and get into the correct lane in good time"], a: 3,
        e: "A TMA is a mobile safety barrier that may move slowly or stand still. Give it space, stay patient and change lane early.",
        ref: "BTT p.74", see: "tma" },
      { q: "What is the main purpose of Friendly Streets?",
        o: ["To make walking and cycling in neighbourhoods safer and more comfortable", "To let cars travel faster through housing estates", "To provide extra parking near MRT stations", "To give buses priority lanes"], a: 0,
        e: "Friendly Streets have extra safety engineering so that walking and cycling journeys in neighbourhoods are safer, more convenient and comfortable.",
        ref: "BTT p.75", see: "friendly" },
      { q: "In a Friendly Street, what do green markings on the road mean?",
        o: ["A bus lane", "A loading bay", "You are approaching a crossing: take extra care", "Parking is allowed"], a: 2,
        e: "Green markings on the approach to crossings help drivers notice the crossing and slow down.",
        ref: "BTT p.75", see: "friendly-measures" },
      { q: "From when do offences in Friendly Streets carry the same stiffer penalties as School and Silver Zones?",
        o: ["1 July 2021", "1 March 1983", "1 January 2026", "1 January 2024"], a: 2,
        e: "From 1 January 2026, Friendly Streets offences carry the enhanced penalties already used in School and Silver Zones.",
        ref: "BTT p.75", see: "friendly-driving" },
      { q: "Near a school gate the road surface is red and textured. Why?",
        o: ["It marks a no-stopping zone for buses", "To catch your attention so you drive carefully and look out for children", "To show where taxis may pick up passengers", "It is a cycling lane"], a: 1,
        e: "The red textured surface near school gates is there to alert drivers to slow down and watch for children crossing.",
        ref: "BTT p.75", see: "school-measures" },
      { q: "Why must you be extra watchful for children crossing in a school zone?",
        o: ["Their height means they can easily be hidden from your view", "Children always cross at traffic lights", "Children usually walk on the road", "Schools have no pedestrian crossings"], a: 0,
        e: "Children are short, so parked cars and other objects can easily hide them until they step out.",
        ref: "BTT p.76", see: "school-driving" },
      { q: "You commit a specified offence inside a Silver Zone. What extra penalty applies on top of the usual one?",
        o: ["1 extra demerit point and $50", "2 extra demerit points and $100", "4 extra demerit points and $200", "No extra penalty"], a: 1,
        e: "Since 1 July 2021, specified offences in School and Silver Zones add 2 demerit points and $100 to the fine, with the total fine capped at $500.",
        ref: "BTT p.76", see: "zone-penalties" },
      { q: "In a Silver Zone, what is a 2-stage crossing for?",
        o: ["Letting two cars turn at once", "Separating cyclists from pedestrians", "Allowing buses to stop in two places", "Letting pedestrians rest at the centre refuge before finishing the crossing"], a: 3,
        e: "A 2-stage crossing gives pedestrians, especially seniors, a safe place in the middle of the road to pause before crossing the rest.",
        ref: "BTT p.76", see: "silver-measures" },
      { q: "When may you use your horn inside a road tunnel?",
        o: ["To warn a driver who is tailgating", "Before changing lanes", "Only in an emergency", "When entering the tunnel"], a: 2,
        e: "Tunnel rules forbid using the horn except in an emergency.",
        ref: "BTT p.77", see: "tunnel-donts" },
      { q: "Which of these vehicles is NOT allowed to use a road tunnel?",
        o: ["A car with its headlights on", "A lorry 4.5 metres tall", "A bus keeping to the left lane", "A motorcycle without a sidecar"], a: 1,
        e: "Vehicles with an overall height of 4.5 m or more are banned from tunnels, as are those wider than 3 m or longer than 13 m.",
        ref: "BTT p.77", see: "tunnel-banned" },
    ],
  });
})();
