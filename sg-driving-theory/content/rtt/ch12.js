(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const bk = (color = "#7c3aed", o = {}) => `<g transform="scale(1.5)">${S.bike(color)}
    ${o.brake ? `<rect x="-15" y="-2" width="2.5" height="4" fill="#ef4444"/>` : ""}</g>`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" font-weight="800" fill="${o.fill || "#0f172a"}" text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${SGDT.esc(str)}</text>`;
  // side view of a rider + pillion (simple, original)
  const pillionSide = () => `
    <circle cx="80" cy="270" r="34" fill="#1f2937"/><circle cx="80" cy="270" r="14" fill="#94a3b8"/>
    <circle cx="245" cy="270" r="34" fill="#1f2937"/><circle cx="245" cy="270" r="14" fill="#94a3b8"/>
    <path d="M 80 270 L 120 215 L 230 215 L 245 270" fill="none" stroke="#334155" stroke-width="8"/>
    <rect x="110" y="200" width="120" height="22" rx="10" fill="#7c3aed"/>
    <path d="M 225 200 L 250 160" stroke="#334155" stroke-width="7"/>
    <circle cx="190" cy="120" r="18" fill="#7c3aed" stroke="#0f172a" stroke-width="2"/>
    <path d="M 185 140 L 175 200 M 180 150 L 245 165" stroke="#0f172a" stroke-width="9" stroke-linecap="round"/>
    <path d="M 175 200 L 200 230 L 195 255" stroke="#0f172a" stroke-width="8" stroke-linecap="round" fill="none"/>
    <g${A("fade@0.8+0.6")}><circle cx="140" cy="128" r="16" fill="#0ea5e9" stroke="#0f172a" stroke-width="2"/>
    <path d="M 140 146 L 135 200" stroke="#0369a1" stroke-width="9" stroke-linecap="round"/>
    <path d="M 140 160 L 178 168" stroke="#0369a1" stroke-width="7" stroke-linecap="round"/>
    <path d="M 135 200 L 150 230 L 140 255" stroke="#0369a1" stroke-width="8" stroke-linecap="round" fill="none"/>
    <rect x="128" y="252" width="22" height="6" fill="#334155"/></g>
    <text x="140" y="95" font-size="15" font-weight="800" fill="#0369a1" text-anchor="middle" ${FONT}${A("fade@1.2+0.5")}>pillion</text>
    <text x="160" y="335" font-size="17" font-weight="900" fill="#b91c1c" text-anchor="middle" ${FONT}${A("pop@2+0.5")}>No child under 10</text>`;
  const smoke = (x, y, spec) => S.at(x, y, `<circle r="14" fill="#94a3b8" opacity=".7"/><circle cx="12" cy="-10" r="11" fill="#cbd5e1" opacity=".7"/><circle cx="-10" cy="-14" r="9" fill="#e2e8f0" opacity=".8"/>`, spec);

  SGDT.addChapter("rtt", {
    n: 12,
    title: "General knowledge: insurance, pillion, heavy vehicles, malfunctions & more",
    pages: "88–90",
    summary: "Third-party insurance, carrying a pillion, riding near heavy vehicles, handling breakdowns, stuck throttles, brake failures, punctures and overheating, bus lanes, fuel use, fire, and what to do after an accident.",
    targetMin: 5,
    scenes: [
      { id: "ch12-title", title: "General knowledge",
        text: "This chapter collects the everyday knowledge every rider needs: insurance, carrying a passenger, sharing the road with heavy vehicles, dealing with breakdowns, and what to do after an accident.",
        visual: () => S.title("Chapter 12 · General knowledge", "Insurance, pillions, heavy vehicles & breakdowns", "Plus bus lanes, fuel, fire and accidents.") },

      { id: "insurance", title: "Insurance",
        text: "By law, every motor vehicle user must be insured, at the very least against third-party risks. This covers compensation if the use of your vehicle causes someone's death or bodily injury.",
        visual: () => S.fact("Third-party", "Minimum insurance required by law", "Covers compensation for death or bodily injury to others caused by the use of your vehicle.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "pillion", title: "Carrying a pillion",
        text: "You must never carry a child below ten years old as a pillion. Any passenger's weight changes the bike's balance, acceleration and braking, so you need a longer stopping distance and a longer stretch of clear road to overtake.",
        visual: () => S.split(pillionSide(), "Riding two-up", ["No pillion below 10 years of age", "Extra weight changes balance, acceleration and braking", "Longer stopping distance", "More clear road needed to overtake"], { start: 2.5, gap: 2.2 }) },

      { id: "pillion-instructions", title: "Briefing your passenger",
        text: "Unless your passenger is experienced, tell them: sit close to you, astride the bike, with feet on the footrests at all times, even when stopped. Keep in line with you and relax, hold your waist with both hands, grip your hips with their knees, don't shift about, and lean with you through bends.",
        visual: () => S.points("Tell your pillion to…", [
          { icon: "🤝", t: "Sit as close to you as possible, astride the bike" },
          { icon: "🦶", t: "Keep feet on the footrests all the time, even at rest" },
          { icon: "🧘", t: "Stay in line with your body and relax" },
          { icon: "✋", t: "Hold your waist with both hands; grip your hips with their knees" },
          { icon: "↩️", t: "Don't shift about; lean with you on bends" },
        ], { gap: 2.4 }) },

      { id: "pillion-checks", title: "Before riding with a pillion",
        text: "Before you set off, adjust your mirrors once the passenger is seated, make sure their clothing can't get caught in the wheel, and check the tyre pressure is high enough for the extra weight.",
        visual: () => S.points("Before you ride two-up", [
          { icon: "🪞", t: "Adjust mirrors after the pillion is seated" },
          { icon: "👖", t: "Loose clothing must not tangle with the wheel" },
          { icon: "🛞", t: "Tyre pressure enough for the extra weight" },
        ], { gap: 2.4 }) },

      { id: "heavy-vehicles", title: "Heavy vehicles",
        text: "Crashes with large vehicles are usually very serious or fatal. They're high, long and bulky, so they block your view, need lots of room to turn, and move slowly. Keep further back than usual, so the driver can see you in the mirrors and you can see ahead. On wet roads, drop back out of the spray.",
        dur: 20,
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.route("hv-l", "M 300 145 L 560 145") + S.route("hv-b", "M 20 145 L 110 145") +
          S.mover("hv-l", S.lorry(), "move@0.5+9") +
          S.mover("hv-b", bk("#7c3aed"), "move@0.5+9") +
          `<g${A("fade@9+0.8")}>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${470 - i * 14}" cy="${135 + (i % 3) * 10}" r="${5 + i}" fill="#e0f2fe" opacity=".7"/>`).join("")}</g>` +
          S.label(320, 40, "Keep well back from large vehicles", { a: "fade@1+0.4", size: 16 }) +
          S.label(320, 280, "Driver can see you in the mirrors · you can see ahead", { a: "fade@4+0.5", size: 14, bg: "#15803d" }) +
          S.label(320, 320, "Wet road? Drop back out of the spray", { a: "fade@9.5+0.5", size: 14, bg: "#0369a1" })) },

      { id: "falling-goods", title: "Loads can fall off",
        text: "Follow a loaded vehicle too closely and you won't be able to react in time if goods fall off it. Another good reason to stay well back.",
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.at(380, 145, S.lorry() + `<rect x="-38" y="-10" width="16" height="10" fill="#a16207" stroke="#0f172a"/><rect x="-20" y="0" width="16" height="10" fill="#a16207" stroke="#0f172a"/>`, "") +
          S.route("fg-box", "M 340 140 L 300 150 L 250 148") +
          S.mover("fg-box", `<rect x="-8" y="-6" width="16" height="12" fill="#a16207" stroke="#0f172a"/>`, "move@1.5+1.2") +
          S.at(180, 145, bk("#7c3aed"), "") +
          S.label(320, 40, "Too close to react if a load falls!", { a: "fade@2.6+0.4", size: 16, bg: "#b91c1c" }) +
          S.cross(180, 100, "pop@3+0.4")) },

      { id: "large-turning", title: "Large vehicles turning",
        text: "A large vehicle may have to swing right before turning left, or left before turning right. So watch out when lorries and buses turn left, right or make a U-turn, and never try to pass on the side they're turning into.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(200, 120) + S.roadV(440, 120, { y0: 0, y1: 140 }) +
          `<rect x="380" y="139" width="120" height="3" fill="#475569"/>` +
          S.route("lt-l", "M 60 170 L 250 170 C 300 170 320 192 350 192 C 395 192 410 150 410 110 L 410 -60") +
          S.mover("lt-l", S.lorry("#ea580c"), "move@0.5+8") +
          `<path d="M 120 170 L 250 160 L 340 150" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="7 6"${A("fade@2.5+0.3 draw@2.5+1")}/>` +
          S.cross(345, 150, "pop@3.6+0.4") +
          S.at(110, 170, bk("#7c3aed", { brake: true }), "") +
          S.label(200, 40, "Lorry swings right to turn left", { a: "fade@1+0.4", size: 14 }) +
          S.label(200, 290, "Don't squeeze through on its left", { a: "fade@3.8+0.4", size: 15, bg: "#b91c1c" }) +
          S.tick(110, 230, "pop@6+0.4") + S.label(200, 330, "Wait behind until it has turned", { a: "fade@6.2+0.4", size: 15, bg: "#15803d" })) },

      { id: "breakdown", title: "Breakdown",
        text: "No one can predict an emergency, so know what to do in advance. If your bike breaks down while riding, the most important thing is to keep control. Warn others with your horn and hazard lights, then move to the side of the road once it's safe.",
        visual: () => S.points("If you break down", [
          { icon: "🎯", t: "Keep control of the motorcycle: top priority" },
          { icon: "📯", t: "Warn others: sound the horn, switch on hazard lights" },
          { icon: "⬅️", t: "Check it's safe, then move to the side of the road" },
        ], { gap: 2.6 }) },

      { id: "throttle-stuck", title: "Throttle stuck open",
        text: "If the throttle sticks and won't close, immediately squeeze the clutch lever, turn off the engine and brake. Beware of free-wheeling when stopping from high speed. Once stopped, switch off the ignition.",
        visual: () => S.points("Throttle stuck open", [
          { icon: "✊", t: "Squeeze the clutch lever immediately" },
          { icon: "🔌", t: "Turn off the engine" },
          { icon: "🛑", t: "Apply the brakes; beware of free-wheeling at high speed" },
          { icon: "🔑", t: "Stop, then switch off the ignition" },
        ], { gap: 2.2 }) },

      { id: "brake-failure", title: "Brake failure",
        text: "If either brake fails, switch on your hazard lights and move safely to the side. Use the brake that still works: gently, in the case of the front one. Change down, preferably to second gear, and release the clutch to use engine braking. Then switch off the engine.",
        visual: () => S.compare("Brake failure", [
          { h: "Front brake fails", items: ["Hazard lights on, move to the side", "Apply the REAR brake", "Down to 2nd gear; release clutch for engine braking", "Switch off the engine"], tone: "info" },
          { h: "Rear brake fails", items: ["Hazard lights on, move to the side", "GENTLY apply the FRONT brake", "Down to 2nd gear; release clutch for engine braking", "Switch off the engine"], tone: "info" },
        ]) },

      { id: "puncture", title: "Tyre puncture",
        text: "A puncture makes the bike pull strongly and sway from side to side, and the pull is stronger with a front-wheel puncture. Grip the handlebar more firmly and steer against the pull to stay on course. Brake gently and progressively, and stop at the roadside.",
        dur: 16,
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.route("pu", "M 30 145 L 160 145 C 190 128 210 162 240 145 C 270 130 290 158 320 145 C 350 136 370 152 400 140 C 440 126 470 122 520 120") +
          S.mover("pu", bk("#7c3aed"), "move@0.5+7") +
          S.label(220, 40, "Bang! Strong pull and sway", { a: "fade@1.8+0.3", size: 15, bg: "#b91c1c" }) +
          S.label(400, 290, "Grip firmly · steer against the pull", { a: "fade@3.5+0.4", size: 15 }) +
          S.label(400, 330, "Brake gently, stop at the side", { a: "fade@6+0.4", size: 15, bg: "#15803d" })) },

      { id: "overheating", title: "Engine overheating",
        text: "An overheating engine suddenly gets louder and revs higher. Move safely towards the side with your hazard lights or left indicator on, pull the clutch lever in fully, steer to the side of the road and switch off the engine.",
        visual: () => S.points("Engine overheating", [
          { icon: "🔊", t: "Signs: sudden rise in engine noise and revs" },
          { icon: "⚠️", t: "Hazard lights or left indicator on, head for the side" },
          { icon: "✊", t: "Pull the clutch lever in fully" },
          { icon: "⬅️", t: "Steer safely to the side of the road" },
          { icon: "🔌", t: "Switch off the engine" },
        ], { gap: 2 }) },

      { id: "bus-lane-fuel-fire", title: "Bus lanes, fuel and fire",
        text: "You may ride in a bus lane outside its restricted hours. During those hours, you may only enter it to avoid a collision. Rapid acceleration and harsh braking burn more fuel. And if your motorcycle catches fire while you're riding, stop immediately.",
        visual: () => S.compare("Quick rules", [
          { h: "Bus lane", items: ["Outside restricted hours: you may use it", "During restricted hours: only to avoid a collision"], tone: "info" },
          { h: "Fuel", items: ["Rapid acceleration and harsh braking cause high fuel consumption"], tone: "good" },
          { h: "Fire", items: ["Bike catches fire while riding? Stop immediately"], tone: "bad" },
        ], { gap: 1.8 }) },

      { id: "accident-factors", title: "What causes accidents",
        text: "Three factors contribute to accidents: road users, the environment and the vehicle. Most are caused by road users, mainly through errors of judgement, especially by children and the elderly, and through riding without due care and attention.",
        visual: () => S.points("Three factors behind accidents", [
          { icon: "🧍", t: "Road users: the cause of most accidents" },
          { icon: "🌧️", t: "The environment" },
          { icon: "🏍️", t: "The vehicle" },
          { icon: "⚖️", t: "Main road-user errors: misjudgement (esp. children and the elderly) and lack of due care" },
        ], { gap: 2.2 }) },

      { id: "after-accident", title: "If you're in an accident",
        text: "Always stop after an accident, injury or not, and switch on your hazard lights. With no injuries, move the vehicles to the roadside, settle it between you or inform your insurers; there's no need to call the police. With injuries, get help warning traffic, call the police and ambulance, don't move your vehicle without police authority except in an emergency, and tell your insurer.",
        visual: () => S.compare("Always stop · hazard lights on", [
          { h: "No one injured", items: ["Move vehicles quickly and safely to the roadside", "Settle it between yourselves", "Can't agree? Both inform your insurance companies", "No need to report to the police"], tone: "info" },
          { h: "Someone injured", items: ["Get passers-by to warn other traffic", "Call the police and an ambulance", "Don't move your vehicle without police authority (unless taking the injured to hospital, freeing someone trapped, preventing fire or a serious hazard)", "Inform your insurance company"], tone: "bad" },
        ], { gap: 2.5 }) },

      { id: "ch12-recap", title: "Recap",
        text: "To recap: third-party insurance is compulsory, no pillion under ten, keep well back from heavy vehicles, and know your drills: clutch in for a stuck throttle, use the working brake, and steer against a puncture. After any accident, stop.",
        visual: () => S.points("Remember", [
          { icon: "📄", t: "Third-party insurance is the legal minimum" },
          { icon: "🧒", t: "No pillion below 10 years old" },
          { icon: "🚚", t: "Stay well back; don't pass large vehicles on their turning side" },
          { icon: "🔧", t: "Stuck throttle: clutch, engine off, brake" },
          { icon: "🚨", t: "Always stop after an accident; hazard lights on" },
        ], { gap: 2 }) },
    ],

    checkpoints: [
      { after: "ch12-recap",
        q: "Your front brake fails while riding. Which brake should you use to slow down?",
        o: ["Neither: just switch off the engine", "The rear brake, with engine braking from a lower gear", "Pump the front brake harder", "Put your feet down to slow the bike"], a: 1,
        e: "With a front brake failure, put on hazard lights, use the rear brake, change down (preferably to 2nd) and release the clutch for engine braking, then switch off.",
        ref: "RTT p.89" },
    ],

    cards: [
      { f: "Minimum motor insurance required by law", b: "Cover against third-party risks (death or bodily injury to others).", ref: "RTT p.88" },
      { f: "Youngest age for a pillion passenger", b: "No child below 10 years old may be carried as a pillion.", ref: "RTT p.88" },
      { f: "How does a pillion change your riding?", b: "Balance, acceleration and braking change: longer stopping distance and more clear road needed to overtake.", ref: "RTT p.88" },
      { f: "Three checks before riding with a pillion", b: "Adjust mirrors once they're seated · clothing clear of the wheel · tyre pressure for the extra weight.", ref: "RTT p.88" },
      { f: "Why keep well back from a large vehicle?", b: "Its driver can see you in the mirrors, you can see the road ahead, and you avoid spray on wet roads.", ref: "RTT p.88" },
      { f: "A large vehicle is turning left", b: "It may swing right first. Don't pass on the side it's turning into.", ref: "RTT p.89" },
      { f: "Breakdown while riding: top priority?", b: "Keep control of the bike. Then horn + hazard lights, and move aside when safe.", ref: "RTT p.89" },
      { f: "Throttle stuck open", b: "Squeeze the clutch, turn off the engine, brake (beware free-wheeling), stop, ignition off.", ref: "RTT p.89" },
      { f: "Rear brake fails", b: "Hazard lights, move aside, gently use the front brake, change down (pref. 2nd) for engine braking, engine off.", ref: "RTT p.89" },
      { f: "Which puncture pulls harder: front or rear?", b: "Front. Grip firmly, steer against the pull, brake gently and progressively.", ref: "RTT p.90" },
      { f: "Signs of an overheating engine", b: "A sudden increase in engine noise and revs.", ref: "RTT p.90" },
      { f: "Bus lane during restricted hours", b: "Only allowed to avoid a collision.", ref: "RTT p.90" },
      { f: "Three factors that contribute to accidents", b: "Road users (most), the environment, the vehicle.", ref: "RTT p.90" },
      { f: "Accident with no injuries: police report?", b: "Not necessary. Move to the roadside and settle it, or both inform your insurers.", ref: "RTT p.90" },
    ],

    questions: [
      { q: "What is the minimum insurance cover a motor vehicle user must have by law?",
        o: ["Cover against third-party risks", "Comprehensive cover including theft", "Cover for the rider's own medical bills only", "No insurance is required for motorcycles"], a: 0,
        e: "The law requires at least third-party cover, providing compensation for death or bodily injury to others.", ref: "RTT p.88", see: "insurance" },
      { q: "What is the minimum age of a child you may carry as a pillion passenger?",
        o: ["6 years", "8 years", "10 years", "12 years"], a: 2,
        e: "No child below 10 years of age may be carried as a pillion on a motorcycle or scooter.", ref: "RTT p.88", see: "pillion" },
      { q: "How does carrying a pillion passenger affect your motorcycle?",
        o: ["It shortens your stopping distance", "It needs a longer stopping distance and more clear road to overtake", "It improves acceleration", "It has no effect on balance"], a: 1,
        e: "The extra weight changes balance, acceleration and braking, so you need longer to stop and longer clear road to overtake.", ref: "RTT p.88", see: "pillion" },
      { q: "How should an inexperienced pillion passenger behave on a bend?",
        o: ["Lean the opposite way to balance the bike", "Sit upright and stay still", "Put a foot down for support", "Lean with the rider in the same direction"], a: 3,
        e: "The pillion should lean together with you in the same direction, keep in line with your body and not shift about.", ref: "RTT p.88", see: "pillion-instructions" },
      { q: "When should you adjust your mirrors when carrying a pillion?",
        o: ["After the pillion is seated on the motorcycle", "Before the pillion gets on", "Only after you've started riding", "Mirrors don't need adjusting"], a: 0,
        e: "The passenger's weight changes how the bike sits, so adjust your mirrors once they're seated.", ref: "RTT p.88", see: "pillion-checks" },
      { q: "You're following a lorry on a wet road and its spray makes it hard to see. What should you do?",
        o: ["Overtake on the left", "Move closer so you're out of the spray", "Drop back until you can see better", "Switch on your hazard lights and keep your distance the same"], a: 2,
        e: "Spray from a large vehicle's rear wheels hides the road. Drop back until your view improves.", ref: "RTT p.88", see: "heavy-vehicles" },
      { q: "A long vehicle ahead moves to the right before turning left. What should you do?",
        o: ["Pass it quickly on the left", "Sound your horn and pass on the left", "Overtake on the right at speed", "Stay behind and don't pass on the side it's turning into"], a: 3,
        e: "Large vehicles often swing right to turn left. Passing on their left puts you right where they're turning.", ref: "RTT p.89", see: "large-turning" },
      { q: "Your motorcycle breaks down unexpectedly while you're riding. What is the most important thing?",
        o: ["Keeping control of the motorcycle", "Phoning a mechanic straight away", "Stopping immediately where you are", "Restarting the engine"], a: 0,
        e: "Keep control first. Then warn others with horn and hazard lights and move aside when it's safe.", ref: "RTT p.89", see: "breakdown" },
      { q: "The throttle sticks open and won't close. What should you do immediately?",
        o: ["Twist the throttle harder to free it", "Squeeze the clutch lever, turn off the engine and brake", "Change up to a higher gear", "Only use the rear brake"], a: 1,
        e: "Clutch in to cut drive, engine off, then brake, watching out for free-wheeling at high speed. Stop and switch off the ignition.", ref: "RTT p.89", see: "throttle-stuck" },
      { q: "Your rear brake fails. Which is correct?",
        o: ["Brake hard with the front brake", "Change up to top gear", "Gently apply the front brake and use engine braking in a lower gear", "Switch off the engine first, then steer"], a: 2,
        e: "Gently use the front brake, change down (preferably to 2nd) and release the clutch for engine braking, with hazard lights on.", ref: "RTT p.89", see: "brake-failure" },
      { q: "When a brake fails, which gear is preferred for engine braking?",
        o: ["1st gear", "3rd gear", "Top gear", "2nd gear"], a: 3,
        e: "Change down to a lower gear, preferably 2nd, and release the clutch to use the engine to slow down.", ref: "RTT p.89", see: "brake-failure" },
      { q: "A tyre punctures while you're riding. What should you do?",
        o: ["Grip the handlebar firmly, steer against the pull and brake gently", "Brake hard immediately", "Let go of the handlebar to let the bike straighten", "Accelerate to stabilise the bike"], a: 0,
        e: "Hold firm and steer against the pull, then brake gently and progressively and stop at the roadside. A front puncture pulls harder.", ref: "RTT p.90", see: "puncture" },
      { q: "What warns you that your motorcycle's engine is overheating?",
        o: ["The horn stops working", "A sudden increase in engine noise and revs", "The headlight dims", "The tyres lose pressure"], a: 1,
        e: "Overheating shows as a sudden rise in engine noise and revolutions. Pull the clutch in fully, get to the side and switch off.", ref: "RTT p.90", see: "overheating" },
      { q: "During a bus lane's restricted hours, when may a motorcyclist use it?",
        o: ["Whenever traffic is heavy", "When turning left at the next junction only", "Only to avoid a collision", "At any time on a motorcycle"], a: 2,
        e: "Outside restricted hours you may use it; during them, only to avoid a collision.", ref: "RTT p.90", see: "bus-lane-fuel-fire" },
      { q: "Which of these causes high fuel consumption?",
        o: ["Keeping a steady speed", "Riding in a lower gear when starting off", "Correct tyre pressure", "Rapid acceleration and harsh braking"], a: 3,
        e: "Rapid acceleration and harsh braking waste fuel.", ref: "RTT p.90", see: "bus-lane-fuel-fire" },
      { q: "You're in an accident where nobody is hurt. Which is correct?",
        o: ["Leave the vehicles where they are until the police arrive", "Move the vehicles safely to the roadside; reporting to the police isn't necessary", "You must report it to the police within one hour", "Leave the scene immediately"], a: 1,
        e: "Stop, put on hazard lights, move vehicles to the roadside, and settle it or inform your insurers. A police report isn't needed when no one is injured.", ref: "RTT p.90", see: "after-accident" },
    ],
  });
})();
