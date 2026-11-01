(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" font-weight="${o.w || 800}" fill="${o.fill || "#0f172a"}"
    text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${str}</text>`;
  const ring = (x, y, r, spec, col = "#f59e0b") => S.at(x, y, `<circle r="${r}" fill="none" stroke="${col}" stroke-width="4"/>`, spec);
  const hazard = () => `<g transform="scale(.42)">${sign.warning(`<text y="26" text-anchor="middle" font-size="44" font-weight="900" stroke="none">!</text>`)}</g>`;
  // wind gust arrow pointing down
  const gust = (x, y, spec) => `<g${A(spec)}><path d="M${x} ${y} q 12 18 0 36 q -12 18 0 36" stroke="#0ea5e9" stroke-width="5" fill="none" stroke-linecap="round"/>
    <polygon points="${x - 9},${y + 66} ${x + 9},${y + 66} ${x},${y + 82}" fill="#0ea5e9"/></g>`;
  // a little steering wheel turned by `deg`
  const wheel = (deg) => `<g transform="rotate(${deg})"><circle r="22" fill="none" stroke="#0f172a" stroke-width="6"/>
    <circle r="5" fill="#0f172a"/><path d="M-20 0 H20 M0 0 V20" stroke="#0f172a" stroke-width="5"/></g>`;

  // Handbook diagram (FTT p.80): turning radius → appropriate speed / dangerous speed (km/h)
  const BEND = [[10, 15, 25], [20, 25, 35], [30, 30, 40], [40, 35, 45], [50, 40, 50], [100, 50, 70]];
  const bendChart = () => {
    const x0 = 150, k = 5.6;
    let g = T(20, 34, "Turning radius", { anchor: "start", size: 15, fill: "#334155" }) +
      `<rect x="200" y="20" width="16" height="16" fill="#16a34a"/>` + T(222, 34, "Appropriate speed", { anchor: "start", size: 15, fill: "#334155" }) +
      `<rect x="400" y="20" width="16" height="16" fill="#dc2626"/>` + T(422, 34, "Dangerous speed", { anchor: "start", size: 15, fill: "#334155" });
    BEND.forEach(([r, ok, bad], i) => {
      const y = 70 + i * 47, t = 0.8 + i * 1.3;
      g += T(130, y + 12, `${r} m`, { anchor: "end", size: 18 }) +
        `<line x1="${x0}" y1="${y}" x2="${x0 + bad * k}" y2="${y}" stroke="#fecaca" stroke-width="12"${A(`draw@${(t + 0.5).toFixed(1)}+0.6`)}/>
         <line x1="${x0}" y1="${y + 14}" x2="${x0 + ok * k}" y2="${y + 14}" stroke="#16a34a" stroke-width="12"${A(`draw@${t.toFixed(1)}+0.6`)}/>
         <line x1="${x0}" y1="${y}" x2="${x0 + bad * k}" y2="${y}" stroke="#dc2626" stroke-width="12" opacity=".85"${A(`draw@${(t + 0.5).toFixed(1)}+0.6`)}/>` +
        T(x0 + ok * k + 8, y + 19, `${ok} km/h`, { anchor: "start", size: 13, fill: "#14532d", a: `fade@${(t + 0.5).toFixed(1)}+0.3` }) +
        T(x0 + bad * k + 8, y + 5, `${bad} km/h`, { anchor: "start", size: 13, fill: "#991b1b", a: `fade@${(t + 1).toFixed(1)}+0.3` });
    });
    return S.svg(g + T(320, 350, "Sharper bend (smaller radius) → lower safe speed", { size: 15, fill: "#334155", a: "fade@9+0.6" }), "#ffffff");
  };

  SGDT.addChapter("ftt", {
    n: 9,
    title: "Defensive driving technique",
    pages: "75–81",
    summary: "Driving safely in adverse conditions: your own fitness, rain, floods and wind, glare and night driving, road surfaces, skids, bends, and traffic conditions.",
    targetMin: 7,
    scenes: [
      { id: "ch9-title", title: "Defensive driving",
        text: "Being able to handle the car is only half the job. A safe, defensive driver uses all their senses, reads what's going on around them, sees trouble coming, and acts without hesitating, even when conditions are bad.",
        visual: () => S.title("Chapter 9 · Driving in traffic", "Defensive driving technique", "Your own condition, weather, light, the road surface and the traffic around you.") },

      { id: "adverse-five", title: "Five kinds of adverse conditions",
        text: "The handbook groups difficult conditions into five kinds: the driver's own condition, the weather, the light, the road, and the traffic. We'll take them one at a time.",
        visual: () => S.points("Adverse conditions", [
          { icon: "🧍", t: "Driver conditions" },
          { icon: "🌧️", t: "Weather conditions" },
          { icon: "🌗", t: "Light conditions" },
          { icon: "🛣️", t: "Road conditions" },
          { icon: "🚗", t: "Traffic conditions" },
        ], { gap: 1.6 }) },

      { id: "driver-conditions", title: "Driver conditions",
        text: "Start with yourself. Four things about you affect how well you drive: your eyesight, your physical health, your state of mind, and whether you've taken alcohol or drugs.",
        visual: () => S.compare("You are part of the conditions", [
          { h: "👁️ Body", tone: "info", items: ["Your vision", "Your physical health"] },
          { h: "🧠 Mind", tone: "info", items: ["Your mental state", "Alcohol and drugs"] },
        ], { start: 1, gap: 2 }) },

      { id: "eyes", title: "Use your eyes well",
        text: "About eighty percent of what you take in while driving comes through your eyes. So don't stare at any one thing for too long: shift your gaze every two seconds or so, and glance at your mirrors every five to ten seconds.",
        dur: 15,
        visual: () => S.split(
          `<rect width="320" height="360" fill="#7dd3fc"/><rect y="170" width="320" height="190" fill="#86efac"/>
           <polygon points="140,170 180,170 300,360 20,360" fill="#475569"/>
           <line x1="160" y1="175" x2="160" y2="360" stroke="#f8fafc" stroke-width="3" stroke-dasharray="14 12"/>
           <rect x="110" y="18" width="100" height="30" rx="8" fill="#1e293b"/><rect x="116" y="23" width="88" height="20" rx="5" fill="#93c5fd"/>
           ${[[160, 200], [60, 250], [250, 230], [160, 320], [160, 33], [90, 190]].map(([x, y], i) =>
             S.at(x, y, `<circle r="20" fill="#f59e0b" opacity=".35" stroke="#b45309" stroke-width="3"/>`, `show@${(1 + i * 2).toFixed(1)}+2`)).join("")}
           ${T(160, 120, "80%", { size: 48, fill: "#1e3a8a", a: "pop@0.4+0.5 out@1+0.5" })}`,
          "Keep your eyes moving", ["80% of driving information comes through your eyes", "Move your eyes about every 2 seconds", "Check mirrors every 5–10 seconds"], { start: 1.5, gap: 2.5 }) },

      { id: "health-mind", title: "Health and state of mind",
        text: "Feeling tired, giddy or unwell drags down your concentration. If that's you, don't drive. Anger, worry and stress do the same, and they can tip you into rash or careless driving.",
        visual: () => S.compare("Not fit to drive?", [
          { h: "🤒 Body", tone: "bad", items: ["Tired", "Giddy", "Unwell", "→ Don't drive"] },
          { h: "😠 Mind", tone: "bad", items: ["Anger", "Worry", "Stress", "→ Poor concentration, rash or careless driving"] },
        ], { start: 1, gap: 2.5 }) },

      { id: "alcohol-drugs", title: "Alcohol, drugs and medicine",
        text: "Alcohol and some drugs dull your judgement and concentration and slow your reactions. If you're on medication, ask your doctor whether it affects your driving. If it does, don't drive. Driving after drinking is unsafe too.",
        visual: () => S.points("Alcohol and drugs", [
          { icon: "🍺", t: "Affect judgement, concentration and reaction time" },
          { icon: "💊", t: "On medicine? Ask your doctor if it affects driving" },
          { icon: "🚫", t: "If it does, don't drive" },
          { icon: "⚠️", t: "Driving after drinking alcohol is unsafe" },
        ], { gap: 2.2 }) },

      { id: "bac-limit", title: "The legal alcohol limit",
        text: "Driving, or even trying to drive, under the influence of alcohol is an offence. A driver suspected of drinking must take a breath analyser test. Above 80 milligrams of alcohol per 100 millilitres of blood, you're presumed unable to control your vehicle properly.",
        say: "Driving, or even trying to drive, under the influence of alcohol is an offence. A driver suspected of drinking must take a breath analyser test. Above 80 milligrams of alcohol per 100 millilitres of blood, you're presumed unable to control your vehicle properly.",
        visual: () => S.fact("80 mg / 100 ml", "Blood alcohol concentration (BAC)", "Above this, a driver is presumed incapable of proper control. Suspected drink-drivers must take a breath analyser test.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "weather", title: "Bad weather",
        text: "Rain, floods and strong winds all make it harder for you to see, and harder for others to see you. In bad weather: slow down, never drive faster than the distance you can see clearly allows, and switch on your headlights.",
        visual: () => S.points("In bad weather", [
          { icon: "🐢", t: "Slow down so you can manoeuvre safely" },
          { icon: "👁️", t: "Don't out-drive the distance you can see clearly" },
          { icon: "💡", t: "Headlights on: see better and be seen" },
        ], { gap: 2.5 }) },

      { id: "weather-more", title: "More bad-weather habits",
        text: "Turn on the demister to clear a misty windscreen, and run the wipers faster in heavy rain. If you still can't see clearly, move to a safe spot at the roadside, stop with your hazard lights on, and carry on when things improve.",
        visual: () => S.points("Also…", [
          { icon: "🌫️", t: "Demister on to clear mist from the windscreen" },
          { icon: "🌧️", t: "Faster wiper speed in heavy rain" },
          { icon: "⚠️", t: "Can't see? Stop at a safe roadside spot, hazard lights on" },
          { icon: "▶️", t: "Move on when conditions improve" },
        ], { gap: 2.3 }) },

      { id: "wet-stopping", title: "Stopping on a wet road",
        text: "Wet roads give your tyres less grip. Watch two identical cars brake for the same hazard. On the dry road the car stops in time. On the wet road the stopping distance is about twice as long.",
        dur: 14,
        visual: () => S.grass(
          S.roadH(100, 80, { centre: false }) + S.roadH(250, 80, { centre: false }) +
          `<rect x="0" y="210" width="640" height="80" fill="#38bdf8" opacity=".25"/>` +
          [90, 230, 380, 520].map(x => `<ellipse cx="${x}" cy="${262}" rx="34" ry="8" fill="#7dd3fc" opacity=".7"/>`).join("") +
          T(40, 50, "DRY", { anchor: "start", size: 16 }) + T(40, 200, "WET", { anchor: "start", size: 16, fill: "#075985" }) +
          S.route("ws-d", "M 40 100 L 300 100") + S.route("ws-w", "M 40 250 L 540 250") +
          S.mover("ws-d", S.car("#2563eb", { brake: true }), "move@1+4") +
          S.mover("ws-w", S.car("#2563eb", { brake: true }), "move@1+6") +
          `<line x1="60" y1="140" x2="300" y2="140" stroke="#16a34a" stroke-width="8"${A("draw@1+4")}/>
           <line x1="60" y1="300" x2="540" y2="300" stroke="#dc2626" stroke-width="8"${A("draw@1+6")}/>` +
          S.label(180, 162, "Stopping distance", { size: 13, a: "fade@5+0.4" }) +
          S.label(300, 330, "About TWICE as far", { size: 15, bg: "#b91c1c", a: "fade@7.2+0.4" })) },

      { id: "wet-locked", title: "Locked wheels on a wet road",
        text: "On a wet road, stamping hard on the brake can lock the wheels and send the car skidding or spinning. If your wheels lock by accident, release the brake pedal at once, then brake on and off until you stop. Better still, drive slower in the wet.",
        visual: () => S.compare("Wheels locked on a wet road", [
          { h: "❌ Don't", tone: "bad", items: ["Stamp hard on the brake pedal", "Keep the pedal pressed while skidding"] },
          { h: "✅ Do", tone: "good", items: ["Release the brake pedal quickly", "Brake on–off, on–off until you stop", "Drive slower in the wet to begin with"] },
        ], { start: 1, gap: 3 }) },

      { id: "aquaplaning", title: "Aquaplaning",
        text: "In the rain, a thin film of water covers the road. The faster you go, the more water builds up under the tyres, until the car is gliding on water instead of gripping the road. That's aquaplaning, and even good tyres can lose grip.",
        dur: 15,
        visual: () => S.split(
          `<rect y="250" width="320" height="110" fill="#475569"/>
           <rect y="238" width="320" height="12" fill="#38bdf8" opacity=".7"/>
           <g${A("show@0+5")}><circle cx="150" cy="200" r="48" fill="#111827"/><circle cx="150" cy="200" r="22" fill="#9ca3af"/></g>
           <g${A("show@5+99")}><circle cx="150" cy="186" r="48" fill="#111827"/><circle cx="150" cy="186" r="22" fill="#9ca3af"/></g>
           <polygon points="200,238 175,238 196,226 230,236" fill="#0ea5e9"${A("fade@2+1")}/>
           <polygon points="102,234 198,234 210,238 90,238" fill="#0ea5e9"${A("fade@5+0.5")}/>
           <path d="M270 120 H210" stroke="#0f172a" stroke-width="4"${A("fade@1+0.5")}/><polygon points="210,112 194,120 210,128" fill="#0f172a"${A("fade@1+0.5")}/>
           ${T(240, 105, "direction", { size: 13, a: "fade@1+0.5" })}
           ${T(160, 300, "Water wedge builds…", { size: 15, fill: "#f8fafc", a: "show@2+3" })}
           ${T(160, 300, "Tyre lifts onto the water", { size: 15, fill: "#fde047", a: "fade@5+0.5" })}`,
          "Gliding on water", ["A thin water layer covers the road in rain", "More speed = more water under the tyres", "You lose steering control and braking efficiency"], { start: 6, gap: 2.4 }) },

      { id: "aquaplaning-fix", title: "Getting out of aquaplaning",
        text: "Aquaplaning takes away your steering and much of your braking, and the faster you're going the harder it is to control. Slow down by braking intermittently, on and off, until you feel the car grip and respond again.",
        visual: () => S.fact("ON · OFF · ON · OFF", "Brake intermittently to slow down", "Keep going until you regain control. The faster you were going, the harder this becomes.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "floods", title: "Floods and wet brakes",
        text: "If a flooded road is still passable, go through it in a lower gear. Afterwards your brakes won't work well. Pump the pedal repeatedly until they bite again, or press the brake gently with your left foot while keeping your right foot on the accelerator.",
        visual: () => S.split(
          `<rect width="320" height="360" fill="#e0f2fe"/>
           <rect y="210" width="320" height="150" fill="#475569"/>
           <path d="M0 200 Q40 190 80 200 T160 200 T240 200 T320 200 V250 H0 Z" fill="#0ea5e9" opacity=".75"${A("fade@0.4+0.6")}/>
           <g transform="translate(160 205) scale(2.2)">${S.car("#2563eb")}</g>
           ${T(160, 90, "Lower gear", { size: 26, fill: "#075985", a: "pop@1+0.5" })}
           ${T(160, 300, "then dry the brakes", { size: 18, fill: "#f8fafc", a: "fade@3+0.5" })}`,
          "Through a flood", ["Passable flood: use a lower gear", "After: brakes are weak", "Pump the brake pedal until braking returns", "Or: left foot lightly on brake, right foot on accelerator"], { start: 1.5, gap: 2.4 }) },

      { id: "night-floods-wind", title: "Night floods and strong winds",
        text: "At night it's hard to judge how deep flood water is. If you're not sure, take another route. On long open highways, strong side winds can push you into other traffic. Slow down and drive with care. Watch the gust.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(200, 130) +
          gust(200, 40, "fade@3+0.4 out@7+0.5") + gust(300, 30, "fade@3.3+0.4 out@7+0.5") + gust(400, 40, "fade@3.6+0.4 out@7+0.5") +
          S.route("wd", "M -40 168 L 230 168 C 290 168 300 192 350 192 C 400 192 410 168 470 168 L 700 168") +
          S.mover("wd", S.car("#2563eb"), "move@1+9") +
          S.at(330, 232, S.car("#64748b"), "", 180) +
          S.label(320, 330, "Gust pushes you towards the oncoming lane", { size: 15, bg: "#b91c1c", a: "fade@4.5+0.4 out@8+0.4" }) +
          S.label(320, 330, "Slow down, drive cautiously", { size: 16, bg: "#15803d", a: "fade@8.5+0.4" })) },

      { id: "glare", title: "Too much light",
        text: "Light problems work both ways. Too little light makes it hard to see, and too much is just as bad: sun glare, or light bouncing off objects or puddles, can dazzle or even blind you for a moment. In bright conditions, wear sunglasses or lower the sun visor.",
        visual: () => S.points("Glare", [
          { icon: "☀️", t: "Sun glare can dazzle you" },
          { icon: "💧", t: "So can light reflected off objects or puddles" },
          { icon: "🕶️", t: "Wear sunglasses…" },
          { icon: "🔽", t: "…or lower the sun visor" },
        ], { gap: 2.2 }) },

      { id: "night-hours", title: "Headlights at night",
        text: "Switch on your headlights from 7 in the evening to 7 in the morning. At night you can't see as far, so drive more slowly than you would in daylight.",
        say: "Switch on your headlights from 7 p.m. to 7 a.m. At night you can't see as far, so drive more slowly than you would in daylight.",
        visual: () => S.fact("7 pm – 7 am", "Headlights on", "And drive slower than you would during the day.", { bg: "bg-indigo-50", color: "text-indigo-600" }) },

      { id: "dazzle", title: "Dazzled by oncoming lights",
        text: "If an oncoming car's headlights dazzle you, look away to your left and use the left edge of the road to guide you. If the glare is so bad you can't see, slow down and stop at the side of the road.",
        dur: 14,
        visual: () => S.svg(
          S.roadH(180, 130) + `<line x1="0" y1="118" x2="640" y2="118" stroke="#fde047" stroke-width="4"/>` +
          `<rect x="0" y="112" width="640" height="12" fill="#fde047" opacity=".5"${A("fade@3+0.4 pulse@3.4+5")}/>` +
          S.route("dz-o", "M 700 212 L -60 212") +
          S.mover("dz-o", `<polygon points="22,-8 220,-50 220,50 22,8" fill="#fef08a" opacity=".55"/>` + S.car("#94a3b8"), "move@0.5+9") +
          S.route("dz-me", "M 60 150 L 250 150 L 280 147") +
          S.mover("dz-me", S.car("#2563eb", { brake: true }), "move@0.5+7") +
          S.label(320, 40, "Look LEFT, follow the road edge", { size: 16, bg: "#15803d", a: "fade@3+0.4" }) +
          S.label(320, 320, "Still blinded? Slow down and stop at the side", { size: 15, a: "fade@7+0.4" }), "#0f172a") },

      { id: "dip", title: "When to dip your headlights",
        text: "Dip your headlights whenever you're facing oncoming traffic. Also dip them when you're right behind another vehicle. Otherwise your high beam bounces off their rear-view mirror straight into the driver's eyes.",
        dur: 13,
        visual: () => S.svg(
          S.roadH(180, 130) +
          S.at(470, 150, S.car("#94a3b8")) +
          S.at(470, 150, `<circle cx="6" cy="0" r="16" fill="#fde047" opacity=".8"/>`, "show@1+3.5") +
          S.at(300, 150, `<polygon points="22,-8 300,-48 300,48 22,8" fill="#fef08a" opacity=".55"/>` + S.car("#2563eb"), "show@0+4.5") +
          S.at(300, 150, `<polygon points="22,-8 130,-22 130,22 22,8" fill="#fef08a" opacity=".55"/>` + S.car("#2563eb"), "show@4.5+99") +
          S.label(470, 90, "Glare in their mirror!", { size: 15, bg: "#b91c1c", a: "show@1+3.5" }) +
          S.label(320, 300, "Dipped: no glare for the driver ahead", { size: 16, bg: "#15803d", a: "fade@5+0.4" }), "#0f172a") },

      { id: "high-beam", title: "High beam: when it helps",
        text: "High beam has its uses. At a bend where you can't see far, switching to high beam warns other road users that you're coming. And remember an average high beam reaches about 100 metres, so don't drive faster than you can stop within your lights.",
        visual: () => S.fact("≈ 100 m", "Reach of an average high beam", "Don't out-drive your headlights. At poor-visibility bends, high beam warns others you're coming.", { bg: "bg-yellow-50", color: "text-yellow-600" }) },

      { id: "road-conditions", title: "Reading the road",
        text: "A good driver reads the road and sets the speed to suit it: how wide it is, what the surface is like, how it curves and climbs, and what hazards might lie ahead.",
        visual: () => S.points("Adjust your speed to the road's…", [
          { icon: "↔️", t: "Width" },
          { icon: "🪨", t: "Surface" },
          { icon: "〰️", t: "Contour: bends, slopes" },
          { icon: "⚠️", t: "Possible hazards ahead" },
        ], { gap: 1.8 }) },

      { id: "sandy-uneven", title: "Sand, gravel and potholes",
        text: "Sand or loose pebbles make the car likely to slide sideways, so avoid hard acceleration, hard braking and sudden sharp steering. On uneven roads drive slowly, and if there are big potholes, slow down even more.",
        visual: () => S.compare("Poor surfaces", [
          { h: "🏖️ Sandy or pebbled", tone: "bad", items: ["Greater risk of side-slipping", "No hard accelerating", "No hard braking", "No sudden, sharp steering"] },
          { h: "🕳️ Uneven, potholes", tone: "info", items: ["Uneven surface: drive slowly", "Large potholes: slow down further and proceed slowly"] },
        ], { start: 1, gap: 3 }) },

      { id: "rear-skid", title: "When the rear skids",
        text: "If the back of the car slides sideways, take your foot off the accelerator straight away. Don't touch the brakes while you correct it. Steer in the direction of the skid, the same way the rear is sliding, and the car straightens up.",
        dur: 16,
        visual: () => S.grass(
          S.roadH(180, 130, { centre: false }) +
          S.at(110, 165, S.car("#2563eb"), "show@0+1.5") +
          S.at(250, 168, S.car("#2563eb"), "show@1.5+3", -28) +
          S.at(370, 170, S.car("#2563eb"), "show@4.5+2.5", -10) +
          S.at(500, 165, S.car("#2563eb"), "show@7+99") +
          `<path d="M226 186 l -12 26" stroke="#dc2626" stroke-width="5"${A("show@1.5+3")}/><polygon points="206,208 220,224 226,206" fill="#dc2626"${A("show@1.5+3")}/>` +
          S.label(250, 260, "Rear slides right", { size: 14, bg: "#b91c1c", a: "show@1.5+3" }) +
          S.label(320, 40, "1  Foot off the accelerator · no brakes", { size: 15, a: "fade@2.5+0.4" }) +
          S.label(320, 76, "2  Steer the way the rear is sliding", { size: 15, a: "fade@4.5+0.4" }) +
          S.at(370, 290, wheel(0), "show@4.5+1") + S.at(370, 290, wheel(40), "show@5.5+1.5") +
          S.tick(500, 230, "pop@7.4+0.4")) },

      { id: "centrifugal", title: "Bends and centrifugal force",
        text: "Take a bend too fast and the car gets pushed outwards, off the line you wanted. That push is called centrifugal force. The faster you go, or the sharper the bend, the stronger it is. Watch the slow car follow the curve while the fast one runs wide.",
        dur: 17,
        visual: () => S.grass(
          `<path d="M -20 300 L 200 300 Q 420 300 420 80 L 420 -20" stroke="#475569" stroke-width="100" fill="none"/>
           <path d="M -20 300 L 200 300 Q 420 300 420 80 L 420 -20" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16" fill="none"/>` +
          S.route("cf-ok", "M -40 276 L 200 276 Q 396 276 396 80 L 396 -40") +
          S.route("cf-bad", "M -40 276 L 200 276 Q 360 276 470 170 L 520 120") +
          S.mover("cf-ok", S.car("#16a34a"), "move@0.5+5") +
          S.mover("cf-bad", S.car("#dc2626"), "move@7+3.2") +
          S.label(150, 200, "Slow: follows the bend", { size: 15, bg: "#15803d", a: "fade@3+0.4 out@6.5+0.3" }) +
          S.label(560, 300, "Too fast: pushed out", { size: 15, bg: "#b91c1c", a: "fade@9.5+0.4" }) +
          S.cross(520, 120, "pop@10.2+0.4") +
          S.label(180, 40, "Slow down BEFORE the bend", { size: 16, a: "fade@11+0.5" })) },

      { id: "bend-chart", title: "Safe speeds on bends",
        text: "The handbook's diagram links bend size to speed. On a tight bend of 10 metres radius, about 15 kilometres per hour is right, while 25 is dangerous. On a 30 metre bend it's 30 versus 40. On a wide 100 metre curve, 50 is right and 70 is dangerous.",
        say: "The handbook's diagram links bend size to speed. On a tight bend of 10 metres radius, about 15 kilometres per hour is right, while 25 is dangerous. On a 30 metre bend it's 30 versus 40. On a wide 100 metre curve, 50 is right and 70 is dangerous.",
        dur: 20,
        visual: bendChart },

      { id: "traffic-conditions", title: "Traffic conditions",
        text: "Traffic changes with the time, the place and the situation. Try to drive with the flow so you don't disrupt it. In town, traffic is slow and heavy. In the suburbs it's faster and lighter. In rural areas it's generally light. Wherever you are, stay careful and alert.",
        visual: () => S.compare("Match your speed to the area", [
          { h: "🏙️ Urban", tone: "info", items: ["Slow", "Heavy traffic"] },
          { h: "🏘️ Suburban", tone: "info", items: ["Faster", "Lighter traffic"] },
          { h: "🌾 Rural", tone: "info", items: ["Generally light traffic"] },
        ], { start: 1.5, gap: 2 }) },

      { id: "overseas", title: "Driving overseas",
        text: "Planning to drive abroad? Most countries in Europe use left-hand drive cars, with the steering wheel on the other side from ours. The Automobile Association of Singapore's website has more overseas driving tips. Being prepared helps you drive with confidence.",
        visual: () => S.split(
          `<rect width="320" height="360" fill="#f1f5f9"/>
           <g transform="translate(90 180)"><rect x="-50" y="-80" width="100" height="160" rx="22" fill="#2563eb" stroke="#0f172a" stroke-width="3"/>
             <rect x="-38" y="-48" width="76" height="34" rx="6" fill="#bfdbfe"/>
             <circle cx="18" cy="10" r="14" fill="none" stroke="#0f172a" stroke-width="5"/></g>
           ${T(90, 290, "Singapore", { size: 16 })}${T(90, 312, "wheel on the right", { size: 13, w: 600 })}
           <g transform="translate(230 180)"${A("pop@1.5+0.5")}><rect x="-50" y="-80" width="100" height="160" rx="22" fill="#16a34a" stroke="#0f172a" stroke-width="3"/>
             <rect x="-38" y="-48" width="76" height="34" rx="6" fill="#bfdbfe"/>
             <circle cx="-18" cy="10" r="14" fill="none" stroke="#0f172a" stroke-width="5"/></g>
           ${T(230, 290, "Most of Europe", { size: 16, a: "fade@1.8+0.4" })}${T(230, 312, "left-hand drive", { size: 13, w: 600, a: "fade@1.8+0.4" })}`,
          "Before you drive abroad", ["Most European countries are left-hand drive", "Steering wheel on the other side", "See the AA Singapore website for tips"], { start: 2.5, gap: 2.2 }) },

      { id: "ch9-recap", title: "Recap",
        text: "To recap: don't drive if you're unwell, upset or have been drinking. In rain, slow down, and expect to need about twice the stopping distance. Brake on and off if you aquaplane or lock the wheels. Lights on from 7 to 7, dip for others, and slow down before every bend.",
        visual: () => S.points("Remember", [
          { icon: "🧍", t: "Unfit, upset, drunk or medicated? Don't drive (BAC limit 80 mg/100 ml)" },
          { icon: "🌧️", t: "Wet road: about 2× the stopping distance" },
          { icon: "🦶", t: "Aquaplaning or locked wheels: on–off braking" },
          { icon: "💡", t: "Lights 7 pm–7 am; dip for oncoming and close-ahead cars" },
          { icon: "↪️", t: "Rear skid: off the accelerator, no brakes, steer into the skid" },
          { icon: "🐢", t: "Slow down before bends: sharper bend, lower speed" },
        ], { gap: 2 }) },
    ],

    checkpoints: [
      { after: "aquaplaning-fix",
        q: "Compared with a dry road, roughly how far does a car need to stop on a wet road?",
        o: ["About the same distance", "About 10% further", "About twice as far", "About five times as far"], a: 2,
        e: "With less friction between the tyres and the wet surface, stopping distance increases to about double that on a dry road.",
        ref: "FTT p.76" },
      { after: "ch9-recap",
        q: "Why should you slow down before going round a bend?",
        o: ["To save fuel", "Because centrifugal force pushes the car outwards, more so at higher speed or on sharper bends", "Because the road is always narrower at bends", "So the car behind can overtake you"], a: 1,
        e: "Centrifugal force pushes a car away from its intended path through a bend. Higher speed and sharper curves make the push stronger.",
        ref: "FTT p.80" },
    ],

    cards: [
      { f: "The five types of adverse conditions", b: "Driver, weather, light, road and traffic conditions.", ref: "FTT p.75" },
      { f: "Share of driving information that comes through your eyes", b: "About 80%. Keep your eyes moving about every 2 seconds; mirrors every 5–10 seconds.", ref: "FTT p.75" },
      { f: "BAC level above which a driver is presumed unable to control the vehicle", b: "80 mg of alcohol per 100 ml of blood.", ref: "FTT p.75" },
      { f: "On medication and not sure if you can drive?", b: "Check with your doctor. If it affects your driving, don't drive.", ref: "FTT p.75" },
      { f: "Stopping distance on a wet road", b: "About twice that on a dry road (less tyre friction).", ref: "FTT p.76" },
      { f: "Wheels lock on a wet road. What now?", b: "Release the brake pedal quickly, then brake on–off until you stop.", ref: "FTT p.76" },
      { f: "What is aquaplaning?", b: "Water builds up under the tyres at speed and the car glides on the water, losing steering and braking.", ref: "FTT p.77" },
      { f: "Two ways to dry wet brakes", b: "Pump the brake pedal repeatedly, or press the brake gently with your left foot while pressing the accelerator with your right.", ref: "FTT p.77" },
      { f: "Gear for a passable flooded road?", b: "A lower gear.", ref: "FTT p.77" },
      { f: "Headlight hours", b: "7 pm to 7 am.", ref: "FTT p.78" },
      { f: "Dazzled by oncoming headlights?", b: "Look to your left and follow the road edge. If blinded, slow down and stop at the side.", ref: "FTT p.78" },
      { f: "Average reach of high beam", b: "About 100 m. Don't out-drive it.", ref: "FTT p.79" },
      { f: "Rear of the car skids sideways", b: "Foot off the accelerator, no brakes, steer in the direction of the skid.", ref: "FTT p.79" },
      { f: "Bend radius 100 m: appropriate vs dangerous speed (handbook diagram)", b: "About 50 km/h appropriate; 70 km/h dangerous.", ref: "FTT p.80" },
    ],

    questions: [
      { q: "About how much of the information a driver takes in comes through the eyes?",
        o: ["30%", "50%", "80%", "95%"], a: 2,
        e: "Roughly 80% of what you perceive while driving is visual, so using your eyes well is vital.", ref: "FTT p.75", see: "eyes" },
      { q: "To avoid fixing your gaze on one object, how often should you move your eyes?",
        o: ["About every 2 seconds", "About every 10 seconds", "About every 30 seconds", "Only when something moves"], a: 0,
        e: "Shift your gaze every two seconds or so, and glance at the mirrors every five to ten seconds.", ref: "FTT p.75", see: "eyes" },
      { q: "Above what blood alcohol concentration is a driver presumed unable to control a vehicle properly?",
        o: ["20 mg per 100 ml of blood", "50 mg per 100 ml of blood", "100 mg per 100 ml of blood", "80 mg per 100 ml of blood"], a: 3,
        e: "A BAC exceeding 80 mg of alcohol per 100 ml of blood creates that presumption.", ref: "FTT p.75", see: "bac-limit" },
      { q: "Your doctor has prescribed new medicine. What should you do before driving?",
        o: ["Drive only at night", "Check with your doctor whether it affects your driving, and don't drive if it does", "Take half the dose", "Drive slowly with hazard lights on"], a: 1,
        e: "Some medicines affect judgement and reactions. Check with your doctor; if it affects you, don't drive.", ref: "FTT p.75", see: "alcohol-drugs" },
      { q: "Why does stopping distance increase on a wet road?",
        o: ["The brakes get cooler", "There is less friction between the tyres and the road", "The engine produces less power", "Visibility is always lower"], a: 1,
        e: "Water reduces grip between tyre and road, so the car takes about twice as far to stop.", ref: "FTT p.76", see: "wet-stopping" },
      { q: "You brake hard on a wet road and the wheels lock. What should you do?",
        o: ["Keep the pedal pressed down firmly", "Pull the handbrake", "Steer sharply to one side", "Release the brake pedal quickly, then brake on and off"], a: 3,
        e: "Locked wheels cause skids or spins. Let off the pedal and use intermittent braking until you stop.", ref: "FTT p.76", see: "wet-locked" },
      { q: "What is aquaplaning?",
        o: ["Tyres gliding on a layer of water instead of gripping the road", "Water entering the engine air intake", "The windscreen misting up in heavy rain", "Brakes overheating on a long descent"], a: 0,
        e: "At speed, water builds up under the tyres and the car rides on it, losing steering and braking.", ref: "FTT p.77", see: "aquaplaning" },
      { q: "Your car starts aquaplaning. How should you slow down?",
        o: ["Brake hard and hold the pedal", "Accelerate to push through the water", "Brake intermittently, on and off, until you regain control", "Switch off the engine"], a: 2,
        e: "Gentle on–off braking lets you lose speed while the tyres regain contact and control returns.", ref: "FTT p.77", see: "aquaplaning-fix" },
      { q: "Besides pumping the brake pedal, how can you dry your brakes after driving through water?",
        o: ["Drive fast for a short distance", "Gently press the brake with your left foot while pressing the accelerator with your right", "Pull the handbrake on and off", "Leave the car parked in the sun"], a: 1,
        e: "Light braking against the accelerator generates heat that dries the brakes.", ref: "FTT p.77", see: "floods" },
      { q: "At night you come to flood water and can't tell how deep it is. What is the best action?",
        o: ["Take an alternative route", "Drive through quickly in a high gear", "Follow closely behind a larger vehicle", "Switch to high beam and continue"], a: 0,
        e: "Flood depth is deceptive at night. If you're in doubt, avoid it and go another way.", ref: "FTT p.77", see: "night-floods-wind" },
      { q: "During which hours must you switch on your headlights?",
        o: ["6 pm to 6 am", "8 pm to 6 am", "Only when the street lights are off", "7 pm to 7 am"], a: 3,
        e: "Headlights go on from 7 pm to 7 am, and you should drive slower than in daytime.", ref: "FTT p.78", see: "night-hours" },
      { q: "An oncoming vehicle's headlights are dazzling you. What should you do?",
        o: ["Flash your high beam back", "Look straight into the lights", "Look to your left and use the road edge as a guide", "Speed up to pass it quickly"], a: 2,
        e: "Looking left avoids the glare and the road edge keeps you on course. If blinded, slow down and stop at the side.", ref: "FTT p.78", see: "dazzle" },
      { q: "Why should you dip your headlights when you are right behind another vehicle?",
        o: ["Your beam would reflect off their rear-view mirror and dazzle the driver", "High beam uses too much battery power", "It is only required on expressways", "So you can see their brake lights more clearly"], a: 0,
        e: "A high beam close behind shines into the mirror of the car in front and dazzles its driver.", ref: "FTT p.78", see: "dip" },
      { q: "About how far does an average high beam light the road ahead?",
        o: ["30 m", "100 m", "250 m", "500 m"], a: 1,
        e: "About 100 metres, so don't drive faster than you can stop within that range.", ref: "FTT p.79", see: "high-beam" },
      { q: "The rear of your car starts to skid sideways. What should you do?",
        o: ["Brake hard immediately", "Accelerate to pull out of it", "Steer the opposite way to the skid while braking", "Take your foot off the accelerator, don't brake, and steer in the direction of the skid"], a: 3,
        e: "Easing off and steering into the skid lets the tyres regain grip; braking during the correction makes it worse.", ref: "FTT p.79", see: "rear-skid" },
      { q: "According to the handbook's bend diagram, what is the appropriate speed for a bend with a 30 m turning radius?",
        o: ["15 km/h", "50 km/h", "30 km/h", "40 km/h"], a: 2,
        e: "For a 30 m radius the diagram shows about 30 km/h as appropriate and 40 km/h as dangerous.", ref: "FTT p.80", see: "bend-chart" },
    ],
  });
})();
