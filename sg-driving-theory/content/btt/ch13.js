(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---- local drawing helpers ----
  // "AV on test" style roadside board (our own simple design): yellow panel, black text, double arrow
  const avBoard = () => sign.panel(120, 90, "#facc15",
    sign.txt("AV", { y: -14, size: 26 }) + sign.txt("ON TEST", { y: 10, size: 16 }) +
    `<g fill="#111" stroke="none"><rect x="-36" y="22" width="72" height="5"/><polygon points="-46,24.5 -34,16 -34,33"/><polygon points="46,24.5 34,16 34,33"/></g>`, "#111");
  // An autonomous shuttle seen from above, pointing right, with a blinking yellow beacon on the roof
  const avShuttle = () => `<rect x="-30" y="-15" width="60" height="30" rx="10" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="16" y="-12" width="10" height="24" rx="3" fill="#93c5fd"/><rect x="-26" y="-12" width="8" height="24" rx="3" fill="#93c5fd"/>
    <rect x="-8" y="-15" width="16" height="30" fill="#14b8a6" opacity=".8"/>
    <g data-a="blink@0+999"><circle r="6" fill="#facc15" stroke="#a16207" stroke-width="1.5"/></g>`;
  // Simple side-view electric motorcycle with a plug symbol
  const eBike = () => `
    <circle cx="80" cy="240" r="42" fill="none" stroke="#111" stroke-width="10"/><circle cx="240" cy="240" r="42" fill="none" stroke="#111" stroke-width="10"/>
    <path d="M80 240 L130 180 H210 L240 240" fill="none" stroke="#334155" stroke-width="8"/>
    <rect x="120" y="185" width="80" height="40" rx="8" fill="#22c55e" stroke="#0f172a" stroke-width="2"/>
    <path d="M155 195 l-8 14 h10 l-6 12" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <path d="M110 170 H190 Q200 170 200 180" fill="#1f2937" stroke="#111" stroke-width="12" stroke-linecap="round"/>
    <path d="M220 200 L210 130 L235 120" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round"/>`;

  SGDT.addChapter("btt", {
    n: 13,
    title: "Autonomous vehicles & electric motorcycles",
    pages: "78–79",
    summary: "What self-driving vehicles on trial look like and how to drive around them, plus how electric motorcycles differ from petrol ones.",
    targetMin: 3,
    scenes: [
      {
        id: "intro", title: "New kinds of vehicles",
        text: "Two newer kinds of vehicle are appearing on our roads: autonomous vehicles that drive themselves, and electric motorcycles. Here's what you need to know about each.",
        visual: () => S.title("Chapter 13", "Autonomous vehicles & electric motorcycles", "Spotting self-driving vehicles on trial, and riding electric."),
      },
      {
        id: "av-what", title: "What is an AV?",
        text: "An autonomous vehicle, or AV, drives itself from a starting point to a set destination. It uses a range of sensors and technologies to sense what's around it and find its way.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("avpath", "M -40 150 L 700 150") +
          S.mover("avpath", avShuttle(), "move@0.3+9") +
          `<g${A("fade@2+0.5")}><circle cx="320" cy="150" r="70" fill="#38bdf8" opacity=".12" stroke="#0284c7" stroke-dasharray="6 6"/></g>` +
          S.label(320, 60, "Sensors read the surroundings", { a: "fade@2+0.5" }) +
          S.label(320, 300, "Drives itself to a set destination", { a: "fade@4+0.5" })),
      },
      {
        id: "av-trials", title: "Where AVs are tested",
        text: "The Land Transport Authority runs AV trials at one-north, the National University of Singapore, Singapore Science Park 1 and 2, Dover and Buona Vista, with other deployment sites around Singapore. Signboards are put up in test areas to let the public know.",
        visual: () => S.signCard(avBoard(), "AV trial areas", "LTA trials at one-north, NUS, Science Park 1 & 2, Dover and Buona Vista. Signboards mark the test areas.", "See a board like this? Expect AVs on the road.", { kicker: "Look out for" }),
      },
      {
        id: "av-spot", title: "Recognising an AV on trial",
        text: "AVs approved by LTA for road trials carry a permit and decals so you can recognise them. A blinking yellow beacon means the vehicle is driving in autonomous mode.",
        visual: () => S.split(
          `<g transform="translate(160 180) scale(2.6)">${avShuttle()}</g>
           <text x="160" y="290" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif"${A("fade@2+0.5")}>Blinking yellow beacon</text>
           <text x="160" y="312" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif"${A("fade@2+0.5")}>= autonomous mode</text>`,
          "Spot the AV", ["LTA permit", "Decals on the vehicle", "Blinking yellow beacon = autonomous mode"]),
      },
      {
        id: "av-driving", title: "Driving near an AV",
        text: "When you see an AV, just keep driving safely as normal. Don't tailgate. Keep a steady speed and a safe distance so you have time to react. Overtake only if it's necessary and safe, leave a good gap, and don't cut in sharply afterwards.",
        visual: () => S.grass(
          S.roadH(180, 120, { centre: false }) +
          `<line x1="0" y1="180" x2="640" y2="180" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>` +
          S.route("av2", "M 200 150 L 520 150") +
          S.mover("av2", avShuttle(), "move@0+13") +
          S.route("me", "M -40 150 L 60 150 L 120 150 C 180 150 190 210 250 210 L 400 210 C 460 210 480 150 560 150 L 700 150") +
          S.mover("me", S.car("#2563eb", { indicate: "right" }), "move@4+9") +
          `<g${A("show@0.5+4")}><line x1="120" y1="135" x2="160" y2="135" stroke="#0f172a" stroke-width="3"/></g>` +
          S.label(220, 60, "Safe gap, steady speed", { a: "fade@0.5+0.5 out@4+0.5" }) +
          S.label(380, 300, "Overtake only if needed; don't cut in", { a: "fade@6+0.5" })),
      },
      {
        id: "em-what", title: "Electric motorcycles",
        text: "Electric motorcycles and scooters are plug-in vehicles with two or three wheels. A rechargeable battery on board powers one or more electric motors. They're generally the same size and weight, and perform about the same, as petrol bikes.",
        visual: () => S.split(eBike(), "Electric motorcycles", ["Plug-in, two or three wheels", "Rechargeable battery drives electric motor(s)", "Similar size, weight and performance to petrol bikes"]),
      },
      {
        id: "em-features", title: "What's different",
        text: "The brakes, mirrors and lights work just like on a petrol bike. The main difference is the gearbox: electric bikes are automatic, with no clutch. They also accelerate faster thanks to higher torque, are generally lighter, and make little engine noise.",
        visual: () => S.compare("Electric vs petrol motorcycle", [
          { h: "Same", tone: "info", items: ["Brakes, mirrors, lights", "Same general controls", "Same road safety rules"] },
          { h: "Different", tone: "good", items: ["Automatic: no clutch", "Faster acceleration (more torque)", "Generally lighter", "Low engine noise"] },
        ]),
      },
      {
        id: "em-classes", title: "Licence classes by power",
        text: "Electric bikes slot into the usual licence classes by power instead of engine size. Class 2B is below 15 kilowatts, Class 2A is 15 to 25 kilowatts, and Class 2 is above 25. You still move up one class at a time, after a year on each.",
        visual: () => S.compare("Which licence?", [
          { h: "Class 2B", tone: "good", items: ["Below 15 kW", "(petrol: below 200 cc)", "BTT, RTT and practical test"] },
          { h: "Class 2A", tone: "info", items: ["15 to 25 kW", "(petrol: 200–400 cc)", "1 year with 2B + practical"] },
          { h: "Class 2", tone: "bad", items: ["Above 25 kW", "(petrol: above 400 cc)", "1 year with 2A + practical"] },
        ], { gap: 1.2 }),
      },
      {
        id: "em-adapt", title: "Getting used to it",
        text: "Because an electric motorcycle picks up speed faster, take time to get used to its acceleration. All the usual road safety rules still apply.",
        visual: () => S.fact("⚡ Faster pick-up", "Get used to the acceleration", "Electric bikes handle much like petrol ones, but they accelerate harder. The usual safety rules still apply."),
      },
      {
        id: "recap", title: "Recap",
        text: "To recap: a blinking yellow beacon means an AV is in autonomous mode. Drive around it as normal: no tailgating, safe gaps, careful overtaking. Electric bikes are automatic, quick off the mark, and licensed by power output.",
        visual: () => S.points("Recap", [
          { t: "AV on trial: LTA permit, decals, blinking yellow beacon", icon: "🤖" },
          { t: "Near an AV: no tailgating, safe gap, overtake only if needed", icon: "🚗" },
          { t: "E-bikes: automatic, no clutch, faster acceleration", icon: "⚡" },
          { t: "2B < 15 kW · 2A 15–25 kW · 2 > 25 kW", icon: "🏍️" },
        ], { gap: 2 }),
      },
    ],
    checkpoints: [
      { after: "recap",
        q: "You see a vehicle on trial with a blinking yellow beacon. What does the beacon tell you?",
        o: ["It is broken down", "It is in autonomous mode", "It is about to turn", "It is an emergency vehicle"], a: 1,
        e: "On LTA-approved trial AVs, a blinking yellow beacon shows that the vehicle is driving itself in autonomous mode.",
        ref: "BTT p.78" },
    ],
    cards: [
      { f: "What is an autonomous vehicle (AV)?", b: "A vehicle that drives itself to a set destination using sensors and other technology.", ref: "BTT p.78" },
      { f: "How do you recognise an AV on trial?", b: "LTA permit, decals on the vehicle, and a blinking yellow beacon in autonomous mode.", ref: "BTT p.78" },
      { f: "Blinking yellow beacon on an AV", b: "It is in autonomous mode.", ref: "BTT p.78" },
      { f: "Who facilitates AV trials in Singapore?", b: "The Land Transport Authority (LTA).", ref: "BTT p.78" },
      { f: "Some AV trial areas", b: "one-north, NUS, Science Park 1 & 2, Dover and Buona Vista.", ref: "BTT p.78" },
      { f: "Driving behind an AV", b: "Don't tailgate; keep a steady speed and a safe following distance.", ref: "BTT p.78" },
      { f: "After overtaking an AV…", b: "Return to your lane when safe, without cutting in sharply.", ref: "BTT p.78" },
      { f: "Electric motorcycle gearbox", b: "Automatic transmission, no clutch.", ref: "BTT p.79" },
      { f: "Why do electric motorcycles accelerate faster?", b: "They develop higher torque.", ref: "BTT p.79" },
      { f: "Electric motorcycle licence classes", b: "2B: below 15 kW. 2A: 15–25 kW. 2: above 25 kW.", ref: "BTT p.79" },
    ],
    questions: [
      { q: "Which best describes an autonomous vehicle?",
        o: ["A vehicle remotely steered by a driver at a control centre", "A vehicle that drives itself to a set destination using sensors and technology", "Any vehicle with cruise control", "An electric car with a driver"], a: 1,
        e: "An AV senses its surroundings and navigates by itself from its starting point to a pre-set destination.",
        ref: "BTT p.78", see: "av-what" },
      { q: "Which authority facilitates autonomous vehicle trials on Singapore roads?",
        o: ["The Traffic Police", "The Singapore Road Safety Council", "The Automobile Association", "The Land Transport Authority (LTA)"], a: 3,
        e: "LTA facilitates AV trials, issues permits to approved trial vehicles and puts up signboards in test areas.",
        ref: "BTT p.78", see: "av-trials" },
      { q: "How can you tell that an AV on trial has been approved for public roads?",
        o: ["It carries an LTA permit and decals", "It has a red flashing light on the front", "It always drives in the bus lane", "It shows L plates"], a: 0,
        e: "LTA-approved trial AVs carry permits and decals so other road users can recognise them.",
        ref: "BTT p.78", see: "av-spot" },
      { q: "You are driving behind an AV on trial. What should you do?",
        o: ["Follow closely so it can sense you", "Overtake it as soon as possible", "Keep a steady speed and a safe following distance", "Flash your headlights to warn it"], a: 2,
        e: "Treat it like any vehicle: don't tailgate, drive at a steady speed and leave a safe gap so you have time to react.",
        ref: "BTT p.78", see: "av-driving" },
      { q: "You have just overtaken an AV. How should you return to your lane?",
        o: ["Cut in quickly so you don't block the overtaking lane", "Return when it is safe, without cutting in sharply in front of it", "Stay in the overtaking lane until the AV turns off", "Brake in front of it to test its sensors"], a: 1,
        e: "As with any overtake, move back when it's safe and never cut in sharply in front of the vehicle you passed.",
        ref: "BTT p.78", see: "av-driving" },
      { q: "What is the main difference in how an electric motorcycle is operated compared with a manual petrol motorcycle?",
        o: ["It has no brakes on the rear wheel", "It has no mirrors", "It runs on automatic transmission with no clutch", "It must be ridden with lights off"], a: 2,
        e: "Electric motorcycles have the same brakes, mirrors and lights, but use automatic transmission without a clutch.",
        ref: "BTT p.79", see: "em-features" },
      { q: "Why should a new rider take time to get used to an electric motorcycle?",
        o: ["It is much heavier than a petrol bike", "It accelerates faster because of its higher torque", "Its brakes work in reverse", "It has a top speed limit of 40 km/h"], a: 1,
        e: "Electric motorcycles develop higher torque and pick up speed faster, so riders should get used to that acceleration.",
        ref: "BTT p.79", see: "em-adapt" },
      { q: "An electric motorcycle has a power output of 20 kW. Which licence class is needed to ride it?",
        o: ["Class 2A", "Class 2B", "Class 2", "Class 3"], a: 0,
        e: "Electric motorcycles from 15 to 25 kW fall under Class 2A. Below 15 kW is Class 2B, above 25 kW is Class 2.",
        ref: "BTT p.79", see: "em-classes" },
    ],
  });
})();
