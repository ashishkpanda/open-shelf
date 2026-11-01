(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, size, fill, spec, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="${anchor}" ${FONT}${A(spec)}>${SGDT.esc(str)}</text>`;
  const ring = (x, y, r, spec) => S.at(x, y, `<circle r="${r}" fill="none" stroke="#f59e0b" stroke-width="4"/>`, spec);

  // Expressway carriageway, traffic heading EAST. Keep left: the road shoulder is at the TOP,
  // with a guardrail above it. Lanes centred at y = 140, 200, 260.
  const xway = () => `
    <rect x="0" y="80" width="640" height="30" fill="#64748b"/>
    <rect x="0" y="110" width="640" height="180" fill="#475569"/>
    <line x1="0" y1="110" x2="640" y2="110" stroke="#f8fafc" stroke-width="3"/>
    <line x1="0" y1="170" x2="640" y2="170" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>
    <line x1="0" y1="230" x2="640" y2="230" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>
    <line x1="0" y1="290" x2="640" y2="290" stroke="#facc15" stroke-width="3"/>
    <rect x="0" y="292" width="640" height="16" fill="#cbd5e1"/>
    <line x1="0" y1="76" x2="640" y2="76" stroke="#cbd5e1" stroke-width="5"/>
    ${[...Array(17)].map((_, i) => `<rect x="${i * 40 + 2}" y="70" width="4" height="12" fill="#94a3b8"/>`).join("")}`;
  // Car with all four corner lamps flashing (hazard lights), pointing right
  const hazardCar = (color, spec = "blink@0+999") => S.car(color) +
    `<g${A(spec)}>${[[19, -10], [19, 10], [-19, -10], [-19, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#f59e0b"/>`).join("")}</g>`;
  // Red warning triangle (breakdown sign), standing on the road
  const triangle = () => `<polygon points="0,-14 13,9 -13,9" fill="#fff" stroke="#dc2626" stroke-width="4" stroke-linejoin="round"/>`;
  // A little bang / burst shape
  const burst = (fill = "#f97316") => `<polygon points="0,-18 5,-6 17,-10 9,0 18,9 5,6 0,18 -5,6 -18,9 -9,0 -17,-10 -5,-6" fill="${fill}" stroke="#7c2d12" stroke-width="1.5"/>`;
  // Flames
  const flames = () => `<path d="M -16 10 C -22 -6 -8 -10 -10 -26 C 0 -16 4 -22 2 -34 C 16 -20 22 -8 16 10 Z" fill="#f97316"/>
    <path d="M -8 10 C -10 0 -2 -4 -2 -14 C 6 -6 10 0 8 10 Z" fill="#fde047"/>`;
  // Temperature gauge: needle steps from cold (C) up into the red zone (H), starting at time `spec`
  const tempGauge = spec => `
    <path d="M 70 230 A 90 90 0 0 1 250 230" stroke="#334155" stroke-width="22" fill="none"/>
    <path d="M 224 166 A 90 90 0 0 1 250 230" stroke="#ef4444" stroke-width="22" fill="none"/>
    ${T(64, 266, "C", 22, "#0f172a")}${T(256, 266, "H", 22, "#b91c1c")}
    <g transform="translate(160 230) rotate(-70)"><g${A(`out@${spec}+0.6`)}><polygon points="-5,0 5,0 0,-84" fill="#0f172a"/></g></g>
    <g transform="translate(160 230) rotate(-5)"><g${A(`fade@${spec}+0.3 out@${spec + 0.6}+0.3`)}><polygon points="-5,0 5,0 0,-84" fill="#0f172a"/></g></g>
    <g transform="translate(160 230) rotate(65)"><g${A(`fade@${spec + 0.9}+0.3 pulse@${spec + 1.2}+4`)}><polygon points="-5,0 5,0 0,-84" fill="#b91c1c"/></g></g>
    <circle cx="160" cy="230" r="10" fill="#0f172a"/>
    ${T(160, 300, "Engine temperature", 18, "#334155")}`;

  SGDT.addChapter("ftt", {
    n: 13,
    title: "Emergencies & accidents",
    pages: "103–107",
    summary: "Breaking down on the expressway, loose bonnet, shattered windscreen, overheating, fire, stuck accelerator, brake failure, loose wheel, tyre blow-out, and what to do after an accident.",
    targetMin: 6,
    scenes: [
      { id: "ch13-title", title: "Emergencies & accidents",
        text: "Nobody plans for an emergency, and nobody can predict when one will happen. That's exactly why you should know what to do before it does. In this chapter we'll walk through the common ones, and what to do after an accident.",
        visual: () => S.title("Chapter 13 · Driving in traffic", "Emergencies & accidents", "Stay in control, warn others, get to safety, then deal with the problem.") },

      { id: "em-first", title: "First: stay in control",
        text: "If something goes wrong while you're driving, the most important thing is to keep control of the car. Warn other road users by sounding the horn and switching on your headlights and hazard lights. Then, after checking it's safe, move to the side of the road.",
        visual: () => S.points("Any sudden breakdown", [
          { icon: "🎯", t: "Keep control of the vehicle: that comes first" },
          { icon: "📢", t: "Sound the horn" },
          { icon: "💡", t: "Headlights and hazard lights on" },
          { icon: "↖️", t: "Check it's safe, then move to the side" },
        ], { gap: 2.4 }) },

      { id: "em-xw-breakdown", title: "Breaking down on the expressway",
        text: "Break down on an expressway? Hazard lights on, and if you can, get off the carriageway onto the road shoulder. Everyone gets out and stands behind the guardrail, well clear of traffic, to wait for the rescue vehicle. Never step out into the expressway.",
        dur: 18,
        visual: () => S.grass(
          xway() +
          S.route("bd-me", "M -40 200 L 120 200 C 200 200 220 95 300 95 L 440 95") +
          S.mover("bd-me", hazardCar("#2563eb", "blink@2+999"), "move@0.5+5") +
          S.route("bd-o", "M -300 200 L 760 200") +
          S.mover("bd-o", S.car("#64748b"), "move@6+6") +
          S.at(420, 52, S.walker("#db2777"), "fade@7+0.5") +
          S.at(450, 48, S.walker("#0d9488"), "fade@7.6+0.5") +
          S.at(480, 54, S.walker("#7c3aed"), "fade@8.2+0.5") +
          S.label(220, 330, "Hazard lights · onto the shoulder", { a: "fade@1+0.5 out@6.5+0.4", size: 15 }) +
          S.label(220, 330, "Everyone behind the guardrail", { a: "fade@7+0.5", bg: "#15803d", size: 15 }) +
          ring(450, 52, 40, "fade@7+0.3 pulse@7.3+5") +
          S.label(500, 18, "Never step into the expressway", { a: "fade@11+0.5", bg: "#b91c1c", size: 14 })) },

      { id: "em-triangle", title: "The breakdown sign",
        text: "Place your breakdown sign, the red equilateral triangle, at least 20 metres behind your car, to warn drivers coming up behind. Then arrange a tow as soon as possible. A car left on the shoulder is a hazard.",
        dur: 14,
        visual: () => S.grass(
          xway() +
          S.at(470, 95, hazardCar("#2563eb")) +
          S.route("tr-p", "M 440 50 L 280 50 L 280 95") +
          S.mover("tr-p", S.walker("#db2777"), "move@1+3 out@5+0.5") +
          S.at(280, 95, triangle(), "pop@4.2+0.4") +
          `<g${A("fade@5+0.5")}><line x1="290" y1="122" x2="445" y2="122" stroke="#facc15" stroke-width="4"/>
            <line x1="290" y1="112" x2="290" y2="132" stroke="#facc15" stroke-width="4"/><line x1="445" y1="112" x2="445" y2="132" stroke="#facc15" stroke-width="4"/></g>` +
          T(368, 150, "20 m or more", 20, "#facc15", "fade@5.3+0.5") +
          S.route("tr-o", "M -60 140 L 120 140 C 160 140 170 200 220 200 L 760 200") +
          S.mover("tr-o", S.car("#64748b"), "move@6.5+6") +
          S.label(320, 330, "Then get the car towed away quickly", { a: "fade@9+0.5", size: 15 })) },

      { id: "em-bonnet", title: "Loose bonnet",
        text: "If the bonnet isn't properly latched, the wind can fling it up at speed and block your view of the road. Stay calm. Slow down by braking smoothly and progressively, not suddenly. Then stop at the side of the road and shut the bonnet properly.",
        visual: () => S.split(
          `<rect x="0" y="250" width="320" height="110" fill="#475569"/>
           <path d="M 40 250 L 40 200 Q 50 170 110 165 L 230 165 Q 280 170 290 210 L 290 250 Z" fill="#2563eb" stroke="#0f172a" stroke-width="3"/>
           <circle cx="90" cy="252" r="24" fill="#1f2937"/><circle cx="240" cy="252" r="24" fill="#1f2937"/>
           <path d="M 160 166 L 210 120 L 230 125 L 190 168 Z" fill="#94a3b8"/>
           <polygon points="232,168 226,58 236,56 240,168" fill="#1d4ed8" stroke="#0f172a" stroke-width="2"${A("fade@1+0.5")}/>
           <path d="M 232 168 L 290 168 L 300 200 L 240 200" fill="#1d4ed8" stroke="#0f172a" stroke-width="2"${A("out@1+0.4")}/>
           ${T(160, 60, "View blocked!", 22, "#b91c1c", "pop@1.5+0.4")}`,
          "Bonnet flies up", ["Stay calm", "Brake smoothly and progressively", "Stop at the roadside", "Close the bonnet securely"], { start: 2.5, gap: 2.2 }) },

      { id: "em-windscreen-cause", title: "Why windscreens shatter",
        text: "Windscreens are often shattered by stones flicked up by other vehicles' wheels, or by loose loads falling from lorries. So don't follow closely behind lorries carrying loads or gravel, and drop further back from other vehicles on stony roads.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.at(380, 150, S.lorry("#a16207")) +
          `<g transform="translate(380 150)"><rect x="-40" y="-11" width="54" height="22" fill="#a8a29e"/></g>` +
          S.route("ws-stone", "M 336 152 Q 300 135 250 150") +
          S.mover("ws-stone", `<circle r="4" fill="#57534e"/>`, "move@1.5+1 show@1.5+1.2") +
          S.route("ws-me", "M 260 150 L 120 150") +
          S.at(260, 150, S.car("#2563eb"), "show@0+5.5") +
          S.cross(260, 110, "show@2.5+3") +
          S.at(140, 150, S.car("#2563eb"), "fade@5.5+0.6") +
          S.tick(140, 110, "pop@6.3+0.4") +
          S.label(320, 300, "Too close behind a loaded lorry", { a: "show@2.5+3", bg: "#b91c1c", size: 15 }) +
          S.label(320, 300, "Hang back, especially on stony roads", { a: "fade@6+0.5", bg: "#15803d", size: 15 })) },

      { id: "em-windscreen-do", title: "If the windscreen shatters",
        text: "If it does shatter, stay calm and switch on your hazard lights. Slow down and pull over to the side. Remove the shattered screen and broken glass, but never with your bare hands. Use a rag or a cloth. Then drive slowly to a workshop.",
        visual: () => S.points("Windscreen shatters", [
          { icon: "😌", t: "Remain calm" },
          { icon: "⚠️", t: "Hazard lights on" },
          { icon: "↖️", t: "Slow down and stop at the roadside" },
          { icon: "🧤", t: "Clear the glass with a rag or cloth, never bare hands" },
          { icon: "🐢", t: "Drive slowly to the workshop" },
        ], { gap: 2.2 }) },

      { id: "em-overheat-signs", title: "Spotting an overheating engine",
        text: "An engine can overheat because the radiator is leaking or the fan belt has snapped. The warning signs are an unusually fast idling speed, and the temperature gauge needle climbing into the red.",
        visual: () => S.split(
          tempGauge(1),
          "Overheating", ["Causes: leaking radiator, snapped fan belt", "Sign: very fast idling speed", "Sign: gauge needle in the red"], { start: 1.5, gap: 2.5 }) },

      { id: "em-overheat-do", title: "Dealing with overheating",
        text: "Switch on your hazard lights, slow down, pull over safely and stop. Then wait until the engine has cooled. Only then open the radiator cap and top up with water or coolant. Opening it on a hot engine lets steam gush out, and you could be badly scalded.",
        visual: () => S.compare("Engine overheating", [
          { h: "Do", tone: "good", items: ["Hazard lights on", "Slow down, pull over safely and stop", "Wait for the engine to cool", "Then open the radiator cap and top up water or coolant"] },
          { h: "Never", tone: "bad", items: ["Open the radiator cap on a hot engine: steam gushes out and can scald you"] },
        ], { start: 1, gap: 5 }) },

      { id: "em-fire", title: "Fire",
        text: "A short circuit in the car's electrics can start a fire. Stop quickly at the side of the road. Get all your passengers out in an orderly way and move them as far from the car as possible. Use a fire extinguisher. If you don't have one, or can't put the fire out, call the fire brigade on 995.",
        visual: () => S.split(
          `<rect x="0" y="260" width="320" height="100" fill="#475569"/>
           <path d="M 40 260 L 40 215 Q 50 185 110 180 L 230 180 Q 280 185 290 225 L 290 260 Z" fill="#64748b" stroke="#0f172a" stroke-width="3"/>
           <circle cx="90" cy="262" r="22" fill="#1f2937"/><circle cx="240" cy="262" r="22" fill="#1f2937"/>
           <g transform="translate(250 180) scale(1.6)"><g${A("pop@0.5+0.5 pulse@1+30")}>${flames()}</g></g>
           <g${A("fade@3+0.5")}><rect x="70" y="40" width="180" height="70" rx="12" fill="#dc2626"/>
           ${T(160, 70, "Fire brigade", 18, "#fff")}${T(160, 100, "995", 30, "#fff")}</g>`,
          "Vehicle fire", ["Stop quickly at the roadside", "Get everyone out in an orderly way", "Move them far from the vehicle", "Use a fire extinguisher", "Can't put it out? Call 995"], { start: 1.5, gap: 2.4 }) },

      { id: "em-accelerator", title: "Stuck accelerator",
        text: "If the accelerator pedal sticks down, try to lift it with the toe of your shoe, keeping your eyes on the road the whole time. If that doesn't free it, turn on the hazard lights, steer safely to the side, stop, and switch off the ignition.",
        visual: () => S.split(
          `<rect x="60" y="80" width="200" height="240" rx="14" fill="#1f2937"/>
           <rect x="170" y="150" width="56" height="120" rx="8" fill="#64748b" stroke="#0f172a" stroke-width="3"/>
           ${T(198, 300, "Accelerator", 14, "#e2e8f0")}
           <g transform="translate(150 290)"><g${A("fade@1+0.4")}>
             <path d="M -90 -20 L 30 -20 Q 60 -20 60 0 L 60 6 L -90 6 Z" fill="#a16207" stroke="#0f172a" stroke-width="2"/></g></g>
           <path d="M 200 280 L 200 210" stroke="#22c55e" stroke-width="6"${A("draw@2+1")}/>
           <polygon points="188,214 200,194 212,214" fill="#22c55e"${A("fade@2.9+0.2")}/>
           ${T(160, 50, "Toe under the pedal, lift", 17, "#0f172a", "fade@2+0.5")}`,
          "Pedal stuck down", ["Lift it with the toe of your shoe", "Keep your eyes on the road", "Still stuck? Hazard lights, move to the side", "Stop and switch off the ignition"], { start: 3, gap: 2.4 }) },

      { id: "em-brakes", title: "Foot-brake failure",
        text: "If your foot brake fails, turn on the hazard lights and steer safely towards the side of the road. Apply the handbrake. Change down quickly to a lower gear, ideally second, and release the clutch so the engine helps to slow you. Then switch off the engine.",
        visual: () => S.points("Brakes have failed", [
          { icon: "⚠️", t: "Hazard lights on; head safely for the side" },
          { icon: "🅿️", t: "Apply the handbrake" },
          { icon: "2️⃣", t: "Change down quickly, preferably to 2nd gear" },
          { icon: "🦶", t: "Release the clutch: let the engine brake" },
          { icon: "🔑", t: "Switch off the engine" },
        ], { gap: 2.5 }) },

      { id: "em-wheel", title: "Loose wheel",
        text: "A loose wheel makes the car wander from side to side, with a lot of noise from that wheel, and the steering becomes hard to control. Slow down, signal, and stop at a safe spot at the side of the road. Tighten the wheel before you drive on.",
        dur: 16,
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("lw-me", "M -40 150 C 30 135 70 165 120 150 C 170 135 210 165 260 150 C 310 135 350 160 400 150 C 440 142 460 110 520 105") +
          S.mover("lw-me", S.car("#2563eb", { indicate: "left" }), "move@0.5+9") +
          S.label(220, 60, "Wanders, noisy, hard to steer", { a: "fade@1+0.5 out@6+0.4", bg: "#b91c1c", size: 15 }) +
          S.label(240, 60, "Slow down, signal, stop safely", { a: "fade@6.3+0.5", bg: "#15803d", size: 15 }) +
          S.label(320, 300, "Tighten the wheel before going on", { a: "fade@10+0.5", size: 15 })) },

      { id: "em-blowout", title: "Tyre blow-out",
        text: "When a tyre blows out, the car pulls strongly towards the side of the burst tyre, and a front tyre pulls harder than a rear one. Grip the steering wheel firmly and steer against the pull to hold your course. Brake gently and progressively, and stop at the side of the road.",
        dur: 18,
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("bo-a", "M -40 150 L 260 150") +
          S.mover("bo-a", S.car("#2563eb"), "move@0.5+3 show@0+3.6") +
          S.at(278, 140, burst(), "pop@3.4+0.3 out@5+0.5") +
          S.route("bo-pull", "M 260 150 C 290 150 300 138 330 128") +
          S.mover("bo-pull", S.car("#2563eb"), "move@3.6+1.6 show@3.6+1.7") +
          `<path d="M 300 150 Q 320 120 345 100" stroke="#dc2626" stroke-width="4" fill="none" stroke-dasharray="8 6"${A("draw@3.8+1")}/>` +
          S.route("bo-fix", "M 330 128 C 360 120 380 140 420 145 L 480 142 C 520 140 540 130 580 128") +
          S.mover("bo-fix", S.car("#2563eb", { brake: true }), "move@5.3+7 show@5.3+99") +
          S.label(320, 40, "Bang! Pulled towards the burst tyre", { a: "fade@3.6+0.4 out@7+0.4", bg: "#b91c1c", size: 15 }) +
          S.label(320, 40, "Firm grip, steer against the pull", { a: "fade@7.2+0.4", bg: "#15803d", size: 15 }) +
          S.label(320, 300, "Brake gently, then stop at the side", { a: "fade@10+0.5", size: 15 }) +
          S.label(320, 340, "Front tyre burst pulls harder than rear", { a: "fade@13+0.5", bg: "#92400e", size: 14 })) },

      { id: "acc-factors", title: "What causes accidents",
        text: "Three factors contribute to accidents: road users, the environment, and the vehicle. Road users cause most of them, mainly through errors of judgement, especially by children and the elderly, and through driving without due care and attention.",
        visual: () => S.compare("Three accident factors", [
          { h: "🧍 Road users", tone: "bad", items: ["Cause most accidents", "Errors of judgement, especially by children and the elderly", "Driving without due care and attention"] },
          { h: "🌧️ Environment", tone: "info", items: ["Road and surroundings"] },
          { h: "🚗 Vehicle", tone: "info", items: ["The machine itself"] },
        ], { start: 1, gap: 2.5 }) },

      { id: "acc-habits", title: "Good habits from day one",
        text: "Motorcyclists are the most vulnerable vehicle users, so take extra care when you're driving close to them. Build careful, attentive habits right from the start, and keep working on your judgement of speed and distance every time you drive.",
        visual: () => S.points("Prevent accidents", [
          { icon: "🏍️", t: "Motorcyclists are the most vulnerable: extra care near them" },
          { icon: "👀", t: "Drive carefully and attentively, from day one" },
          { icon: "📏", t: "Keep improving your judgement of speed and distance" },
        ], { gap: 2.6 }) },

      { id: "acc-stop", title: "If you're in an accident",
        text: "If you're involved in an accident, you must stop, whether or not anyone is hurt. Switch on your hazard lights straight away to warn other road users.",
        visual: () => S.fact("STOP", "Always stop after an accident", "Injury or not. Turn on your hazard lights to warn others.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "acc-no-injury", title: "Accident with no injury",
        text: "If no one is hurt, the drivers should quickly and safely move their cars to the roadside so they don't endanger other traffic. Settle the matter between yourselves. If you can't agree, both of you inform your insurance companies. You don't need to report it to the police.",
        dur: 18,
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.at(250, 150, hazardCar("#64748b", "blink@1+999")) +
          S.route("ni-me", "M -40 150 L 200 150") +
          S.mover("ni-me", hazardCar("#2563eb", "blink@1+999"), "move@0+0.8") +
          S.at(226, 140, burst("#facc15"), "pop@0.8+0.3 out@2+0.4") +
          S.route("ni-a", "M 250 150 C 300 150 320 112 380 108") +
          S.mover("ni-a", hazardCar("#64748b", "blink@0+999"), "move@4+2.5 show@4+99") +
          S.route("ni-b", "M 200 150 C 240 150 250 112 300 108") +
          S.mover("ni-b", hazardCar("#2563eb", "blink@0+999"), "move@4.5+2.5 show@4.5+99") +
          S.label(320, 300, "No injury: move to the roadside", { a: "fade@3+0.5 out@8.5+0.4", size: 15 }) +
          S.label(320, 300, "Settle it privately, or tell your insurers", { a: "fade@8.8+0.5", bg: "#15803d", size: 15 }) +
          S.label(320, 340, "No police report needed", { a: "fade@12+0.5", bg: "#1e3a8a", size: 14 })) },

      { id: "acc-injury", title: "Accident with injury",
        text: "If someone is hurt, ask passers-by to help warn other road users. Call the police and an ambulance. Don't move your vehicle without a police officer's say-so, unless you need to take an injured person to hospital, free someone who's trapped, prevent a fire, or reduce a serious traffic hazard. Then inform your insurance company.",
        visual: () => S.compare("Someone is injured", [
          { h: "Do", tone: "good", items: ["Get passers-by to warn other traffic", "Call the police and an ambulance", "Inform your insurance company"] },
          { h: "Don't move your vehicle without police authority…", tone: "bad", items: ["…unless taking the injured to hospital", "…or freeing a trapped person", "…or preventing a fire, or reducing a serious traffic hazard"] },
        ], { start: 1, gap: 6 }) },

      { id: "ch13-recap", title: "Recap",
        text: "To recap: stay in control, warn others and pull over. On an expressway, get behind the guardrail and put the triangle 20 metres or more behind. Never open a hot radiator cap. Fire brigade: 995. Failed brakes: handbrake and change down to second. Blow-out: steer against the pull. After any accident, stop.",
        say: "To recap: stay in control, warn others and pull over. On an expressway, get behind the guardrail and put the triangle 20 metres or more behind. Never open a hot radiator cap. Fire brigade: 9 9 5. Failed brakes: handbrake and change down to second. Blow-out: steer against the pull. After any accident, stop.",
        visual: () => S.points("Remember", [
          { icon: "🎯", t: "Control first; horn, headlights, hazards; pull over" },
          { icon: "🔺", t: "Expressway breakdown: behind the guardrail; triangle 20 m+ behind" },
          { icon: "🌡️", t: "Overheating: wait to cool before opening the radiator cap" },
          { icon: "🔥", t: "Fire: everyone out and away; extinguisher or call 995" },
          { icon: "🛑", t: "Brake failure: handbrake, change down to 2nd, engine off" },
          { icon: "💥", t: "Blow-out: grip firmly, steer against the pull, brake gently" },
        ], { gap: 2.4 }) },
    ],

    checkpoints: [
      { after: "ch13-recap",
        q: "Your foot brake fails while driving. Which action is part of the handbook's advice?",
        o: ["Pump the accelerator to slow the engine", "Switch off the engine first, then steer to the side", "Apply the handbrake and change down quickly to a lower gear, preferably 2nd", "Shift into neutral and coast to a stop"], a: 2,
        e: "With hazard lights on and heading for the side, apply the handbrake, change down (ideally to 2nd) and release the clutch to use engine braking, then switch off the engine.",
        ref: "FTT p.106" },
    ],

    cards: [
      { f: "Most important thing when a breakdown happens while driving", b: "Keep control of the vehicle. Then warn others (horn, headlights, hazard lights) and move to the side when safe.", ref: "FTT p.103" },
      { f: "Broken down on the expressway: where should passengers wait?", b: "Behind the guardrail, clear of the carriageway, until the rescue vehicle arrives.", ref: "FTT p.103" },
      { f: "How far behind your car should the breakdown triangle go?", b: "20 metres or more.", ref: "FTT p.103" },
      { f: "Bonnet flies up while driving", b: "Stay calm, brake smoothly and progressively, stop at the side and close it.", ref: "FTT p.103" },
      { f: "How to avoid a shattered windscreen", b: "Don't follow closely behind lorries carrying loads or gravel; stay further back on stony roads.", ref: "FTT p.104" },
      { f: "Clearing glass from a shattered windscreen", b: "Use a rag or cloth, never bare hands. Then drive slowly to a workshop.", ref: "FTT p.104" },
      { f: "Two causes of engine overheating", b: "A leaking radiator or a snapped fan belt.", ref: "FTT p.104" },
      { f: "Two signs of an overheated engine", b: "Very fast idling speed, and the temperature gauge in the red.", ref: "FTT p.104" },
      { f: "Fire brigade phone number", b: "995.", ref: "FTT p.105" },
      { f: "Accelerator pedal stuck", b: "Lift it with your shoe's toe, eyes on the road. If it won't free: hazards, move to the side, stop, ignition off.", ref: "FTT p.105" },
      { f: "Brake failure: which gear?", b: "Change down quickly, preferably to 2nd, and release the clutch for engine braking.", ref: "FTT p.106" },
      { f: "Tyre blow-out: which way does the car pull?", b: "Towards the burst tyre, more strongly for a front tyre. Steer against the pull.", ref: "FTT p.106" },
      { f: "Three factors in traffic accidents", b: "Road users, the environment and the vehicle. Road users cause most.", ref: "FTT p.107" },
      { f: "Accident with no injury: report to the police?", b: "Not necessary. Move aside, settle privately, or inform your insurers.", ref: "FTT p.107" },
    ],

    questions: [
      { q: "Your car breaks down on an expressway and you've moved onto the shoulder. Where should you and your passengers wait for help?",
        o: ["Inside the car with seat belts on", "On the shoulder beside the car", "Behind the vehicle impact guardrail", "On the expressway, waving to warn traffic"], a: 2,
        e: "Stand behind the guardrail, well clear of the carriageway, until the rescue vehicle arrives.", ref: "FTT p.103", see: "em-xw-breakdown" },
      { q: "How far behind your broken-down vehicle should you place the breakdown warning triangle?",
        o: ["At least 5 metres", "At least 20 metres", "Exactly 10 metres", "Right next to the rear bumper"], a: 1,
        e: "Place the equilateral triangle 20 m or more behind the vehicle to warn approaching drivers.", ref: "FTT p.103", see: "em-triangle" },
      { q: "A breakdown happens suddenly while you're driving. What is the most important consideration?",
        o: ["Retaining control of the vehicle", "Calling your insurance company", "Finding the cause of the problem", "Getting to a workshop quickly"], a: 0,
        e: "Keeping control comes first; then warn others and move to the side when it's safe.", ref: "FTT p.103", see: "em-first" },
      { q: "Your bonnet suddenly flies up and blocks your view at speed. What should you do?",
        o: ["Brake as hard as you can", "Stay calm and slow down by braking smoothly and progressively", "Speed up so the wind pushes it back down", "Swerve onto the road shoulder"], a: 1,
        e: "Remain calm and brake smoothly, then stop at the side of the road to close the bonnet properly.", ref: "FTT p.103", see: "em-bonnet" },
      { q: "How should you remove broken glass after your windscreen shatters?",
        o: ["With your bare hands, carefully", "By driving fast so the wind blows it away", "Leave it and drive normally to a workshop", "Use a rag or a cloth"], a: 3,
        e: "Don't use bare hands. Clear the glass with a rag or cloth, then drive slowly to a workshop.", ref: "FTT p.104", see: "em-windscreen-do" },
      { q: "To reduce the risk of a shattered windscreen, you should…",
        o: ["Keep well back from lorries carrying loads or gravel", "Always use the windscreen wipers", "Drive close behind lorries so stones pass overhead", "Switch on the demister"], a: 0,
        e: "Stones and loose loads from lorries are a common cause, so don't follow them closely, and stay further back on stony roads.", ref: "FTT p.104", see: "em-windscreen-cause" },
      { q: "Which is a sign that your engine is overheating?",
        o: ["The fuel gauge drops quickly", "The engine idles very slowly", "The temperature gauge moves into the red section", "The headlights become dim"], a: 2,
        e: "An overheated engine idles very fast and the temperature indicator moves into the red.", ref: "FTT p.104", see: "em-overheat-signs" },
      { q: "Your engine has overheated and you've stopped safely. When should you open the radiator cap?",
        o: ["Straight away, to let the heat out", "After the engine has cooled down", "While the engine is still running", "Never; only a mechanic may open it"], a: 1,
        e: "Opening it on a hot engine lets steam gush out and can scald you. Wait for it to cool, then top up with water or coolant.", ref: "FTT p.104", see: "em-overheat-do" },
      { q: "Which of these could cause an engine to overheat?",
        o: ["A flat battery", "A blocked air-conditioning vent", "A loose wheel nut", "A snapped fan belt"], a: 3,
        e: "The handbook names a leaking radiator or a snapped fan belt as causes of overheating.", ref: "FTT p.104", see: "em-overheat-signs" },
      { q: "Your car catches fire and you can't put it out. Which number should you call?",
        o: ["995", "999", "1800", "911"], a: 0,
        e: "Call the fire brigade on 995 if you have no extinguisher or can't put the fire out.", ref: "FTT p.105", see: "em-fire" },
      { q: "What is the first thing to try if the accelerator pedal gets stuck?",
        o: ["Switch off the ignition immediately", "Pull the handbrake hard", "Lift the pedal with the toe of your shoe while watching the road", "Look down and free it with your hand"], a: 2,
        e: "Try to lift it with your toe without taking your attention off the road. If that fails, hazards on, move to the side, stop and switch off.", ref: "FTT p.105", see: "em-accelerator" },
      { q: "If your foot brake fails, which gear should you preferably change down to?",
        o: ["Reverse", "4th gear", "Neutral", "2nd gear"], a: 3,
        e: "Change down quickly, preferably to 2nd, and release the clutch so engine braking slows you.", ref: "FTT p.106", see: "em-brakes" },
      { q: "Your car starts wandering from side to side with a loud noise from one wheel, and steering feels difficult. What is the likely problem?",
        o: ["A stuck accelerator", "A loose wheel", "An overheated engine", "A loose bonnet"], a: 1,
        e: "Those are the signs of a loose wheel. Slow down, signal, stop safely and tighten it before carrying on.", ref: "FTT p.106", see: "em-wheel" },
      { q: "A front tyre blows out. How should you react?",
        o: ["Grip the wheel firmly, steer against the pull and brake gently", "Brake hard immediately", "Let the car drift towards the burst tyre", "Accelerate to keep the car stable"], a: 0,
        e: "The car pulls towards the burst tyre (more so at the front). Steer against it, then brake gently and progressively and stop at the side.", ref: "FTT p.106", see: "em-blowout" },
      { q: "You're in a minor collision and nobody is injured. Which of these is correct?",
        o: ["Leave the cars where they are until the police arrive", "You must report it to the police within 24 hours", "Move the vehicles safely to the roadside and try to settle it between yourselves", "Drive off if the damage is small"], a: 2,
        e: "With no injury, move to the side, settle privately or inform your insurers. A police report isn't necessary. You must still stop.", ref: "FTT p.107", see: "acc-no-injury" },
      { q: "After an accident in which someone is injured, when may you move your vehicle without a police officer's authority?",
        o: ["When it blocks your view of the scene", "When you need to convey the injured person to hospital", "When you want to inspect the damage", "When the other driver agrees"], a: 1,
        e: "Without police authority you may move it only to take the injured to hospital, free a trapped person, prevent a fire or reduce a serious traffic hazard.", ref: "FTT p.107", see: "acc-injury" },
    ],
  });
})();
