(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, size, fill, spec, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="${anchor}" ${FONT}${A(spec)}>${SGDT.esc(str)}</text>`;
  // pulsing highlight ring centred on x,y
  const ring = (x, y, r, spec) => S.at(x, y, `<circle r="${r}" fill="none" stroke="#f59e0b" stroke-width="4"/>`, spec);
  // traffic light head (vertical), lit colour chosen by layering
  const lightHead = (x, y, g = 6) => `<g transform="translate(${x} ${y})">
    <rect x="-12" y="-36" width="24" height="72" rx="5" fill="#111827"/>
    <circle cy="-22" r="8" fill="#ef4444"${A(`out@${g}+0.2`)}/><circle cy="-22" r="8" fill="#450a0a"${A(`fade@${g}+0.2`)}/>
    <circle cy="0" r="8" fill="#422006"/>
    <circle cy="22" r="8" fill="#052e16"/><circle cy="22" r="8" fill="#22c55e"${A(`fade@${g}+0.2`)}/></g>`;

  // Handbook diagram (BTT p.69): turning radius → appropriate / dangerous speed
  const CURVE = [[100, 50, 70], [50, 40, 50], [40, 35, 45], [30, 30, 40], [20, 25, 35], [10, 15, 25]];
  const curveTable = () => {
    let g = T(140, 50, "Turning radius", 18, "#334155") + T(340, 50, "Appropriate", 18, "#15803d") + T(520, 50, "Dangerous", 18, "#b91c1c") +
      `<line x1="40" y1="64" x2="600" y2="64" stroke="#cbd5e1" stroke-width="2"/>`;
    CURVE.forEach(([r, ok, bad], i) => {
      const y = 100 + i * 42, t = (1 + i * 1.3).toFixed(1);
      g += `<g${A(`slide@${t}+0.5`)}>${T(140, y, `${r} m`, 22, "#0f172a")}
        <rect x="280" y="${y - 24}" width="120" height="34" rx="8" fill="#dcfce7"/>${T(340, y, `${ok} km/h`, 20, "#15803d")}
        <rect x="460" y="${y - 24}" width="120" height="34" rx="8" fill="#fee2e2"/>${T(520, y, `${bad} km/h`, 20, "#b91c1c")}</g>`;
    });
    return S.svg(g, "#ffffff");
  };

  SGDT.addChapter("btt", {
    n: 10,
    title: "Defensive driving, junction technique & roadworthiness",
    pages: "65–70",
    summary: "Driving defensively in adverse driver, weather, light, road and traffic conditions; stopping and moving off at traffic lights; and keeping your vehicle roadworthy.",
    targetMin: 7,
    scenes: [
      { id: "ch10-title", title: "Defensive driving",
        text: "Controlling the car is only half the job. A good driver reads what's going on, predicts what might happen next, and acts without hesitating, especially when conditions are against them.",
        visual: () => S.title("Chapter 10 · Safe driving technique", "Defensive driving & roadworthiness", "Interpret, anticipate, act, then stop and move off well at junctions and keep your car fit for the road.") },

      { id: "adverse-five", title: "Five adverse conditions",
        text: "The handbook groups difficult conditions into five kinds: your own condition as a driver, the weather, the light, the road, and the traffic. Let's go through each one.",
        visual: () => S.points("Adverse conditions", [
          { icon: "🧠", t: "Driver conditions" },
          { icon: "🌧️", t: "Weather conditions" },
          { icon: "💡", t: "Light conditions" },
          { icon: "🛣️", t: "Road conditions" },
          { icon: "🚗", t: "Traffic conditions" },
        ], { gap: 1.5 }) },

      { id: "eyes-80", title: "Your eyes do most of the work",
        text: "About eighty percent of what you take in while driving comes through your eyes. So don't stare at one thing. Move your eyes every two seconds or so, and glance at your mirrors every five to ten seconds.",
        visual: () => S.fact("80%", "of driving information comes through your eyes", "Keep your eyes moving about every 2 seconds, and check the mirrors every 5–10 seconds.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "field-of-vision", title: "Speed narrows your view",
        text: "The faster you go, the narrower your field of vision becomes. Things at the sides, like a child near the kerb, become easier to miss. That's another reason to keep your eyes moving.",
        dur: 11,
        visual: () => S.split(
          `<polygon points="160,300 0,30 320,30" fill="#38bdf8" opacity=".35"${A("fade@0.5+0.5 out@4+0.6")}/>
           <polygon points="160,300 115,0 205,0" fill="#f59e0b" opacity=".45"${A("fade@4+0.6")}/>
           <g transform="translate(160 320) rotate(-90) scale(1.6)">${S.car("#2563eb")}</g>
           ${T(160, 160, "Slower: wide view", 18, "#0369a1", "show@0.8+3.2")}
           ${T(160, 160, "Faster: narrow view", 18, "#92400e", "fade@4.4+0.5")}`,
          "Field of vision", ["Higher speed = narrower view", "Hazards at the sides are easier to miss", "Keep scanning; don't fix your gaze"], { start: 5, gap: 1.6 }) },

      { id: "driver-condition", title: "Your physical and mental state",
        text: "Your vision, health and state of mind all affect your driving. If you feel tired, giddy or unwell, don't drive. Anger, worry and stress cut your concentration and can lead to rash driving. On medication, ask your doctor whether it affects driving.",
        visual: () => S.compare("Driver conditions", [
          { h: "🤒 Body", tone: "info", items: ["Vision", "Physical health", "Tired, giddy or unwell? Don't drive"] },
          { h: "😤 Mind", tone: "bad", items: ["Anger, worry and stress reduce concentration", "They can lead to rash or careless driving"] },
          { h: "💊 Alcohol & drugs", tone: "bad", items: ["Slow your judgement and reactions", "Check medicines with your doctor"] },
        ], { start: 1, gap: 3 }) },

      { id: "alcohol-limit", title: "Alcohol",
        text: "Driving under the influence of alcohol is an offence. A driver suspected of drinking will have to take a breath test. With a blood alcohol concentration above 80 milligrams per 100 millilitres, you're presumed unable to control your vehicle properly.",
        visual: () => S.fact("80 mg / 100 ml", "Blood alcohol limit", "Above this, you're presumed incapable of proper control. Safest of all: don't drink and drive.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "weather-rules", title: "Bad weather basics",
        text: "Rain, floods and strong winds make it harder to see and be seen. Slow down, and never drive faster than the distance you can clearly see. Put on your headlights, use the demister, and speed up the wipers in heavy rain. If you can't see, pull over with hazard lights on and wait.",
        visual: () => S.points("In bad weather", [
          { icon: "🐢", t: "Reduce speed; don't out-drive what you can see" },
          { icon: "💡", t: "Headlights on: see and be seen" },
          { icon: "🌫️", t: "Demister on to clear the windscreen" },
          { icon: "🌧️", t: "Faster wiper speed in heavy rain" },
          { icon: "⚠️", t: "Can't see? Stop at the side with hazard lights on" },
        ], { gap: 2.4 }) },

      { id: "wet-stopping", title: "Wet roads double stopping distance",
        text: "On a wet road there's less grip between tyres and road, so stopping distance becomes roughly twice what it is on a dry road. Stamping on the brake can lock the wheels and make you skid or spin.",
        dur: 13,
        visual: () => S.svg(
          T(60, 120, "Dry", 22, "#0f172a", "fade@0.5+0.4", "start") +
          `<line x1="130" y1="112" x2="320" y2="112" stroke="#22c55e" stroke-width="34"${A("draw@1+1.2")}/>` +
          T(60, 210, "Wet", 22, "#0f172a", "fade@2.5+0.4", "start") +
          `<line x1="130" y1="202" x2="510" y2="202" stroke="#3b82f6" stroke-width="34"${A("draw@3+2.2")}/>` +
          T(560, 210, "≈ 2×", 26, "#1d4ed8", "pop@5.4+0.4") +
          S.label(320, 300, "Less grip → about twice the distance", { a: "fade@6+0.5", size: 18 }), "#ffffff") },

      { id: "locked-wheels", title: "If the wheels lock",
        text: "If you lock the wheels by accident, release the brake pedal straight away, then brake on and off, again and again, until you stop. Better still, drive slower on wet roads so it doesn't happen.",
        visual: () => S.compare("Wheels locked on a wet road?", [
          { h: "Do", tone: "good", items: ["Release the brake pedal quickly", "Brake on–off (intermittently) until you stop", "Drive slower on wet roads in the first place"] },
          { h: "Don't", tone: "bad", items: ["Keep stamping hard on the brake", "Keep the wheels locked: the car will skid or spin"] },
        ], { start: 1, gap: 3 }) },

      { id: "aquaplaning", title: "Aquaplaning",
        text: "In rain, a thin film of water covers the road. As speed rises, water builds up under the tyres until the car glides on top of it. That's aquaplaning: you lose steering and braking. Slow down with on-off braking until you regain control.",
        visual: () => S.split(
          `<rect x="0" y="262" width="320" height="98" fill="#475569"/>
           <rect x="0" y="252" width="320" height="10" fill="#60a5fa"/>
           <polygon points="150,262 300,262 300,252 200,252" fill="#2563eb"${A("fade@2+0.8")}/>
           <g${A("fade@0.3+0.4")}><circle cx="140" cy="190" r="60" fill="#1f2937"/><circle cx="140" cy="190" r="28" fill="#9ca3af"/><circle cx="140" cy="190" r="8" fill="#1f2937"/></g>
           <path d="M300 230 L215 230" stroke="#0f172a" stroke-width="3"${A("draw@1+1")}/>
           <polygon points="215,224 203,230 215,236" fill="#0f172a"${A("fade@1.8+0.2")}/>
           ${T(260, 220, "Speed", 14, "#0f172a", "fade@1+0.4")}
           ${T(160, 315, "Water wedge lifts the tyre", 15, "#fff", "fade@2.6+0.5")}`,
          "Aquaplaning", ["Tyres ride on a layer of water", "Steering and braking stop working well", "Faster = harder to control", "Slow down with on–off braking"], { start: 3, gap: 2 }) },

      { id: "floods-wind", title: "Floods and strong winds",
        text: "If a flooded road is passable, go through in a lower gear. Afterwards your brakes won't work well: pump the pedal until they come back, or press the brake gently with your left foot while accelerating. At night flood depth is hard to judge, so if in doubt, take another route. On open highways, slow down in strong winds.",
        visual: () => S.points("Floods and wind", [
          { icon: "⚙️", t: "Passable flood: use a lower gear" },
          { icon: "🦶", t: "Then pump the brake pedal until braking returns" },
          { icon: "↔️", t: "Or press the brake gently with the left foot while accelerating" },
          { icon: "🌙", t: "Night flood depth can fool you: if unsure, go another way" },
          { icon: "💨", t: "Strong winds on open highways: slow down" },
        ], { gap: 2.6 }) },

      { id: "glare", title: "Too much light",
        text: "Too much or too little light makes it harder to see. Sun glare, or light bouncing off a puddle, can dazzle you. When it's very bright, wear sunglasses or lower the sun visor.",
        visual: () => S.fact("😎", "Bright sun or glare", "Wear sunglasses or pull down the sun visor.", { bg: "bg-yellow-50", color: "text-yellow-500" }) },

      { id: "night-driving", title: "Night driving",
        text: "Switch your headlights on from 7 pm to 7 am, and drive slower than you would in daylight. If an oncoming car's lights dazzle you, look towards the left and follow the road edge. If you're blinded, slow down and stop at the side.",
        dur: 15,
        visual: () => S.svg(
          S.roadH(180, 120) +
          `<polygon points="122,140 122,160 640,105 640,195" fill="#fde68a" opacity=".25"/>` +
          S.at(100, 150, S.car("#2563eb")) +
          `<polygon points="478,200 478,220 60,170 60,250" fill="#fef9c3" opacity=".55"${A("fade@2+0.6")}/>` +
          S.at(500, 210, S.car("#f8fafc"), "fade@2+0.6", 180) +
          `<path d="M150 150 Q 200 115 290 118" stroke="#22c55e" stroke-width="4" fill="none" stroke-dasharray="8 6"${A("draw@5+1.2")}/>` +
          `<line x1="0" y1="122" x2="640" y2="122" stroke="#facc15" stroke-width="4"${A("fade@5.5+0.5 pulse@6+4")}/>` +
          S.label(320, 40, "Headlights on: 7 pm – 7 am", { a: "fade@0.5+0.4", size: 18 }) +
          S.label(470, 290, "Dazzled?", { a: "fade@2.5+0.4", bg: "#b91c1c" }) +
          S.label(240, 80, "Look left, follow the road edge", { a: "fade@6+0.5", bg: "#15803d" }), "#0f172a") },

      { id: "dip-beam", title: "Dip your headlights",
        text: "Dip your headlights when you meet oncoming traffic. Also dip them when you're right behind another vehicle, or your beam bounces off their mirror and dazzles the driver.",
        dur: 13,
        visual: () => S.svg(
          S.roadH(180, 120) +
          `<polygon points="122,140 122,160 640,95 640,205" fill="#fde68a" opacity=".35"${A("out@3.6+0.5")}/>` +
          `<polygon points="122,140 122,160 300,135 300,175" fill="#fde68a" opacity=".45"${A("fade@3.6+0.5")}/>` +
          S.at(100, 150, S.car("#2563eb")) +
          S.route("db-on", "M 700 210 L -60 210") +
          S.mover("db-on", S.car("#f8fafc"), "move@1+7") +
          S.label(320, 40, "High beam", { a: "show@0.3+3.3", bg: "#92400e" }) +
          S.label(320, 40, "Oncoming car: dip!", { a: "fade@3.6+0.4", bg: "#15803d" }) +
          S.label(320, 320, "Dip too when close behind another car", { a: "fade@8+0.5" }), "#0f172a") },

      { id: "high-beam", title: "High beam and its range",
        text: "On a bend with poor visibility, a flash of high beam alerts other road users that you're coming. Don't out-drive your headlights either: an average high beam reaches only about 100 metres.",
        visual: () => S.fact("≈ 100 m", "Average high-beam range", "Drive so you can stop within what your lights show. Use high beam at blind bends to warn others.", { bg: "bg-slate-100", color: "text-slate-700" }) },

      { id: "road-conditions", title: "Reading the road",
        text: "Adjust your speed to the road itself: how wide it is, what the surface is like, its shape, and any hazards ahead. On sand or pebbles, the car can slide sideways, so avoid hard acceleration, hard braking and sharp steering. Drive slowly on uneven roads, and slower still past big potholes.",
        visual: () => S.points("Road conditions", [
          { icon: "↔️", t: "Width of the road" },
          { icon: "🪨", t: "Surface: sand or pebbles risk side-slipping" },
          { icon: "〰️", t: "Contour: bends, hills, dips" },
          { icon: "🕳️", t: "Uneven road: slow down; big potholes: slower still" },
          { icon: "⚠️", t: "Possible hazards ahead" },
        ], { gap: 2.4 }) },

      { id: "rear-skid", title: "Correcting a rear-wheel skid",
        text: "If the back of the car slides sideways, take your foot off the accelerator immediately. Don't touch the brakes while correcting it. Steer in the same direction the rear is skidding.",
        visual: () => S.split(
          `<g transform="translate(160 170) rotate(-80) scale(2)">${S.car("#2563eb")}</g>
           <path d="M175 220 Q 230 240 250 290" stroke="#dc2626" stroke-width="5" fill="none"${A("draw@1+1")}/>
           <polygon points="240,288 258,300 258,278" fill="#dc2626"${A("fade@1.9+0.2")}/>
           ${T(250, 325, "Rear slides right", 15, "#b91c1c", "fade@2+0.5")}
           <path d="M165 110 Q 210 80 260 90" stroke="#16a34a" stroke-width="5" fill="none"${A("draw@3.5+1")}/>
           <polygon points="256,80 274,92 254,100" fill="#16a34a"${A("fade@4.4+0.2")}/>
           ${T(230, 60, "Steer right", 15, "#15803d", "fade@4.5+0.5")}`,
          "Rear skid", ["Foot off the accelerator at once", "Never brake while correcting", "Steer in the direction of the skid"], { start: 2.5, gap: 2 }) },

      { id: "centrifugal", title: "Centrifugal force on bends",
        text: "Take a bend too fast and a force called centrifugal force pushes the car outwards, off its path. The faster you go, or the sharper the bend, the stronger the push. So slow down before a bend.",
        dur: 14,
        visual: () => S.grass(
          `<path d="M 80 380 L 80 230 A 170 170 0 0 1 250 60 L 680 60" stroke="#475569" stroke-width="80" fill="none"/>` +
          S.route("cf-ok", "M 80 380 L 80 230 A 170 170 0 0 1 250 60 L 680 60") +
          S.route("cf-bad", "M 80 380 L 80 230 Q 80 120 120 40 L 140 -40") +
          S.mover("cf-ok", S.car("#16a34a"), "move@0.5+5 show@0+6.2") +
          S.mover("cf-bad", S.car("#dc2626"), "move@6.5+3 show@6.3+99") +
          S.label(400, 180, "Slow: follows the bend", { a: "show@1+5.2", bg: "#15803d" }) +
          S.label(400, 180, "Too fast: pushed outwards", { a: "fade@7+0.4", bg: "#b91c1c" }) +
          S.cross(200, 120, "pop@9+0.4") +
          S.label(400, 290, "Faster or sharper = bigger push", { a: "fade@10+0.5" })) },

      { id: "curve-speeds", title: "Safe speeds for each bend",
        text: "The handbook gives a guide. On a bend with a 100 metre radius, 50 kilometres per hour is appropriate and 70 is dangerous. As the bend gets tighter, the safe speed drops, down to 15 for a 10 metre radius, where 25 is already dangerous.",
        dur: 16,
        visual: curveTable },

      { id: "traffic-conditions", title: "Traffic conditions",
        text: "Traffic changes with the time, place and situation. Try to move with the flow so you don't disrupt it. Urban traffic is slow and heavy, suburban is lighter and faster, rural is generally light. Overseas, many countries such as most of Europe drive left-hand-drive cars, so read up first.",
        visual: () => S.compare("Drive with the flow", [
          { h: "🏙️ Urban", tone: "info", items: ["Slow, heavy traffic"] },
          { h: "🏘️ Suburban", tone: "info", items: ["Faster, lighter traffic"] },
          { h: "🌾 Rural", tone: "info", items: ["Generally light traffic"] },
        ], { start: 1, gap: 2 }) },

      { id: "hazard-spot", title: "Spot the hazards",
        text: "Let's practise reading the road. A bus has stopped ahead: someone could step out from behind it. A cyclist needs plenty of room. A car is waiting to pull out of a side road. A defensive driver sees all three early and slows down.",
        dur: 16,
        visual: () => S.grass(
          S.roadH(180, 120) + S.roadV(570, 60, { y0: 0, y1: 120, centre: false }) +
          S.at(380, 136, S.bus()) +
          S.at(436, 132, S.walker("#db2777"), "pop@2+0.4") +
          S.at(505, 150, S.bike("#0d9488")) +
          S.at(570, 92, S.car("#64748b", { indicate: "right" }), "", 90) +
          S.route("hz-me", "M -40 150 L 250 150") +
          S.mover("hz-me", S.car("#2563eb"), "move@0.5+11") +
          ring(436, 132, 22, "fade@2+0.3 pulse@2.3+12") +
          ring(505, 150, 22, "fade@5+0.3 pulse@5.3+9") +
          ring(570, 92, 26, "fade@8+0.3 pulse@8.3+6") +
          S.label(400, 260, "1 · Someone may step out from behind the bus", { a: "show@2+3", size: 15 }) +
          S.label(400, 260, "2 · Cyclist: give plenty of room", { a: "show@5+3", size: 15 }) +
          S.label(400, 260, "3 · Car may pull out of the side road", { a: "show@8+3", size: 15 }) +
          S.label(320, 320, "Interpret · Anticipate · Act", { a: "fade@11+0.5", bg: "#15803d", size: 18 })) },

      { id: "lights-stop", title: "Stopping at traffic lights",
        text: "At a red light, stop close to and before the stop line, in the centre of your lane, leaving a two-metre gap behind the vehicle in front. Then apply the handbrake and stay alert while you wait.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(180, 90, { centre: false }) +
          `<line x1="470" y1="135" x2="470" y2="225" stroke="#fff" stroke-width="6"/>` +
          lightHead(500, 95, 30) +
          S.at(440, 180, S.car("#64748b", { brake: true })) +
          S.route("ls-me", "M -40 180 L 370 180") +
          S.mover("ls-me", S.car("#2563eb"), "move@0.5+3.5 show@0+99") +
          `<g${A("fade@4.3+0.4")}><line x1="392" y1="212" x2="418" y2="212" stroke="#0f172a" stroke-width="3"/>
            <line x1="392" y1="204" x2="392" y2="220" stroke="#0f172a" stroke-width="3"/><line x1="418" y1="204" x2="418" y2="220" stroke="#0f172a" stroke-width="3"/>
            ${T(405, 245, "2 m", 18, "#0f172a")}</g>` +
          S.label(240, 60, "Handbrake on · stay alert", { a: "fade@6+0.5", bg: "#15803d" }) +
          S.label(320, 310, "Centre of lane, close to (not over) the line", { a: "fade@8+0.5", size: 15 })) },

      { id: "lights-stop-donts", title: "While waiting at the lights",
        text: "Don't stop past the line or far behind it, and don't leave less than two metres. While waiting, don't read, sip drinks, fiddle with the audio, use the phone or rev the engine. Don't inch forward, wait in shade far from the junction, let passengers on or off, or stop suddenly.",
        visual: () => S.compare("At the lights, don't…", [
          { h: "Where you stop", tone: "bad", items: ["Beyond, or too far from, the stop line", "Less than 2 m behind the car in front", "Under shade far from the junction", "Suddenly"] },
          { h: "While waiting", tone: "bad", items: ["Read, sip drinks, adjust the audio or use the phone", "Rev the engine", "Inch forward", "Let passengers get in or out"] },
        ], { start: 1, gap: 4 }) },

      { id: "lights-go", title: "Moving off at the lights",
        text: "Move only on green. Look right and left for approaching traffic and watch for pedestrians crossing in front. Wait two seconds after the car ahead moves before you go, and give way to anyone beating the lights. Go only where your lane arrow points.",
        dur: 16,
        visual: () => S.grass(
          S.roadH(180, 90, { centre: false }) +
          `<line x1="470" y1="135" x2="470" y2="225" stroke="#fff" stroke-width="6"/>` +
          lightHead(500, 95) +
          S.route("lg-front", "M 440 180 L 760 180") +
          S.mover("lg-front", S.car("#64748b"), "move@6.4+3") +
          S.route("lg-me", "M 370 180 L 760 180") +
          S.mover("lg-me", S.car("#2563eb"), "move@8.6+3.5") +
          S.label(240, 60, "Red: wait", { a: "show@0.5+5.5", bg: "#b91c1c" }) +
          S.label(240, 60, "Green: look right and left", { a: "fade@6+0.3 out@8.4+0.3", bg: "#15803d" }) +
          S.label(320, 300, "one…", { a: "show@6.6+1", size: 20 }) +
          S.label(320, 300, "two…", { a: "show@7.6+1", size: 20 }) +
          S.label(320, 300, "Now move off smoothly", { a: "fade@8.6+0.4", bg: "#15803d" })) },

      { id: "lights-go-donts", title: "Moving off: don'ts",
        text: "Don't creep off before the lights change, even if the road looks empty. Don't accelerate harshly, change your direction, overtake slow vehicles, or weave past people still crossing.",
        visual: () => S.compare("Moving off: don't…", [
          { h: "Too soon", tone: "bad", items: ["Go before the lights change, even with no traffic", "Move before it's safe"] },
          { h: "Too pushy", tone: "bad", items: ["Accelerate harshly", "Change your direction of travel", "Overtake slow vehicles ahead", "Weave past pedestrians crossing"] },
        ], { start: 1, gap: 3 }) },

      { id: "tyres", title: "Roadworthiness: tyres",
        text: "Keep your car roadworthy; it prevents accidents. Keep tyres at the correct pressure, and replace them once the tread is less than 1.6 millimetres deep. Bald tyres skid under hard braking, on wet or dry roads.",
        visual: () => S.fact("1.6 mm", "Minimum tyre tread depth", "Below this, replace the tyre. Keep the pressure correct too: smooth tyres skid when you brake hard.") },

      { id: "car-checks", title: "Other regular checks",
        text: "Have the brakes checked regularly; a brake fluid leak can mean a serious fault. Watch for steering vibration, looseness or bad alignment. Check all lights, indicators and the horn. Keep the engine oil topped up using the dipstick, and keep the wipers in good shape.",
        visual: () => S.points("Check regularly", [
          { icon: "🛑", t: "Brakes: brake fluid leaks signal trouble" },
          { icon: "🎯", t: "Steering: vibration, looseness, wheel alignment" },
          { icon: "💡", t: "Lights, direction indicators and horn" },
          { icon: "🛢️", t: "Engine oil: check with the dipstick, change periodically" },
          { icon: "🌧️", t: "Windscreen wipers in good condition" },
        ], { gap: 2.4 }) },

      { id: "coolant", title: "Radiator coolant",
        text: "Check the coolant level regularly; it should sit between the high and low marks on the reservoir. Only check when the engine is cool. Hot coolant is under pressure, and opening the cap could spray you with boiling liquid.",
        visual: () => S.compare("Radiator coolant", [
          { h: "Do", tone: "good", items: ["Check the level regularly", "Keep it between the 'high' and 'low' marks", "Wait for the engine to cool first"] },
          { h: "Don't", tone: "bad", items: ["Open the radiator cap while hot: pressurised, boiling coolant"] },
        ], { start: 1, gap: 3 }) },

      { id: "ch10-recap", title: "Recap",
        text: "To recap: watch for the five adverse conditions. Remember wet roads double your stopping distance, headlights go on from 7 pm to 7 am, and you should slow down before bends. Leave two metres at the lights and wait two seconds before moving off. Replace tyres below 1.6 millimetres.",
        visual: () => S.points("Remember", [
          { icon: "🧠", t: "Driver, weather, light, road, traffic conditions" },
          { icon: "🌧️", t: "Wet road ≈ 2× stopping distance; aquaplaning = on–off braking" },
          { icon: "🌙", t: "Headlights 7 pm – 7 am; dip for oncoming and close-behind" },
          { icon: "🚦", t: "2 m gap when stopped; wait 2 s before moving off" },
          { icon: "🛞", t: "Tread under 1.6 mm? Replace the tyre" },
        ], { gap: 2.3 }) },
    ],

    checkpoints: [
      { after: "curve-speeds",
        q: "Why should you slow down before going round a bend?",
        o: ["Centrifugal force pushes the car outwards, more so at higher speed or on sharper bends", "Your headlights don't reach around bends", "Engine power drops on a curve", "Other drivers expect you to"], a: 0,
        e: "At speed, centrifugal force pushes the vehicle off its path. Faster speeds and tighter bends make it worse, so reduce speed first.",
        ref: "BTT p.69" },
      { after: "ch10-recap",
        q: "The car in front of you moves off when the lights turn green. When should you move off?",
        o: ["At the same moment as the car in front", "About 2 seconds after it moves off, once it's safe", "Only after it has cleared the junction completely", "As soon as the amber light shows"], a: 1,
        e: "Wait about 2 seconds after the vehicle in front moves, checking right, left and for pedestrians, before you go.",
        ref: "BTT p.70" },
    ],

    cards: [
      { f: "The five adverse conditions", b: "Driver, weather, light, road and traffic conditions.", ref: "BTT p.65" },
      { f: "How much driving information comes through your eyes?", b: "About 80%. Keep your eyes moving every 2 seconds or so; mirrors every 5–10 seconds.", ref: "BTT p.65" },
      { f: "Blood alcohol level at which you're presumed unable to drive properly", b: "Above 80 mg per 100 ml of blood.", ref: "BTT p.65" },
      { f: "Stopping distance on a wet road", b: "About twice that on a dry road (less tyre grip).", ref: "BTT p.65" },
      { f: "Wheels lock on a wet road. What do you do?", b: "Release the brake quickly, then brake on–off until you stop.", ref: "BTT p.65" },
      { f: "What is aquaplaning?", b: "Water builds up under the tyres at speed and the car glides on it, losing steering and braking. Slow down with on–off braking.", ref: "BTT p.66" },
      { f: "Two ways to dry your brakes after a flood", b: "Pump the brake pedal repeatedly, or press the brake gently with your left foot while accelerating.", ref: "BTT p.66" },
      { f: "Headlight hours", b: "Switch them on from 7 pm to 7 am.", ref: "BTT p.67" },
      { f: "Dazzled by oncoming headlights?", b: "Look to the left and use the road edge as a guide. If blinded, slow down and stop at the side.", ref: "BTT p.67" },
      { f: "When should you dip your headlights?", b: "When facing oncoming traffic, and when right behind another vehicle.", ref: "BTT p.67" },
      { f: "Average high-beam range", b: "About 100 m. Don't out-drive it.", ref: "BTT p.68" },
      { f: "Rear of the car skids sideways", b: "Foot off the accelerator, no brakes, steer in the direction of the skid.", ref: "BTT p.68" },
      { f: "Gap to leave when stopped at traffic lights", b: "2 m behind the vehicle in front.", ref: "BTT p.70" },
      { f: "Minimum tyre tread depth", b: "1.6 mm. Replace the tyre below this.", ref: "BTT p.70" },
    ],

    questions: [
      { q: "Driver, weather, light and road conditions are four of the five adverse conditions in defensive driving. What is the fifth?",
        o: ["Parking conditions", "Traffic conditions", "Licence conditions", "Fuel conditions"], a: 1,
        e: "The five are driver, weather, light, road and traffic conditions.", ref: "BTT p.65", see: "adverse-five" },
      { q: "Roughly what share of the information you take in while driving comes through your eyes?",
        o: ["50%", "65%", "80%", "95%"], a: 2,
        e: "About 80% comes through your eyes, so keep them moving and use them well.", ref: "BTT p.65", see: "eyes-80" },
      { q: "As your speed increases, your field of vision…",
        o: ["Becomes wider", "Becomes narrower", "Stays exactly the same", "Only changes at night"], a: 1,
        e: "The faster you travel, the narrower your field of vision, so hazards at the sides are easier to miss.", ref: "BTT p.65", see: "field-of-vision" },
      { q: "Above what blood alcohol concentration is a driver presumed incapable of properly controlling a vehicle?",
        o: ["35 mg per 100 ml", "50 mg per 100 ml", "100 mg per 100 ml", "80 mg per 100 ml"], a: 3,
        e: "A BAC exceeding 80 mg per 100 ml of blood means you're presumed unable to control the vehicle properly.", ref: "BTT p.65", see: "alcohol-limit" },
      { q: "Compared with a dry road, the stopping distance on a wet road is about…",
        o: ["Twice as long", "The same", "Half as long", "Ten percent longer"], a: 0,
        e: "There's less friction between tyres and a wet surface, so stopping distance roughly doubles.", ref: "BTT p.65", see: "wet-stopping" },
      { q: "You accidentally lock the wheels while braking on a wet road. What should you do?",
        o: ["Press the brake even harder", "Pull the handbrake", "Release the brake quickly, then brake on and off until you stop", "Turn the steering wheel sharply"], a: 2,
        e: "Locked wheels skid. Releasing then using intermittent (on–off) braking lets the tyres grip again.", ref: "BTT p.65", see: "locked-wheels" },
      { q: "What is aquaplaning?",
        o: ["Water builds up under the tyres so the vehicle glides on the road surface", "Driving through a flood in a low gear", "Using the wipers at high speed", "Mist forming on the inside of the windscreen"], a: 0,
        e: "At speed on a wet road, water gets under the tyres and the car glides, losing steering and braking control.", ref: "BTT p.66", see: "aquaplaning" },
      { q: "You come to a flooded road that vehicles can still pass through. How should you drive through it?",
        o: ["In a high gear at speed", "In neutral, coasting", "With the handbrake partly on", "In a lower gear"], a: 3,
        e: "Use a lower gear to get through passable flood water, then dry your brakes afterwards.", ref: "BTT p.66", see: "floods-wind" },
      { q: "The headlights of an oncoming vehicle are dazzling you. What should you do?",
        o: ["Flash your high beam back at it", "Look towards the left and use the road edge to guide you", "Stare at the lights until your eyes adjust", "Speed up to pass it quickly"], a: 1,
        e: "Looking left avoids the glare while the road edge keeps you on course. If blinded, slow down and stop at the side.", ref: "BTT p.67", see: "night-driving" },
      { q: "During which hours should your headlights be switched on?",
        o: ["7 pm to 7 am", "6 pm to 6 am", "8 pm to 6 am", "Only after midnight"], a: 0,
        e: "Switch on your headlights from 7 pm to 7 am, and drive slower than in the day.", ref: "BTT p.67", see: "night-driving" },
      { q: "About how far does an average headlight on high beam reach?",
        o: ["30 m", "50 m", "200 m", "100 m"], a: 3,
        e: "Around 100 m, so don't drive faster than lets you stop within that range.", ref: "BTT p.68", see: "high-beam" },
      { q: "The rear of your car starts to skid sideways. What should you do?",
        o: ["Brake firmly and steer away from the skid", "Accelerate hard to pull out of it", "Take your foot off the accelerator, don't brake, and steer in the direction of the skid", "Pull the handbrake"], a: 2,
        e: "Braking makes a skid worse. Lift off the accelerator and steer the same way the rear is sliding.", ref: "BTT p.68", see: "rear-skid" },
      { q: "According to the handbook's guide, what is an appropriate speed for a bend with a turning radius of 100 m?",
        o: ["70 km/h", "50 km/h", "25 km/h", "90 km/h"], a: 1,
        e: "For a 100 m radius, about 50 km/h is appropriate; 70 km/h is shown as dangerous.", ref: "BTT p.69", see: "curve-speeds" },
      { q: "When you stop at a red light behind another vehicle, what gap should you leave?",
        o: ["About half a metre", "As close as possible", "One car-length of at least 5 m", "2 metres"], a: 3,
        e: "Leave a 2 m safety gap; stopping closer than that is listed as a don't.", ref: "BTT p.70", see: "lights-stop" },
      { q: "Below what tread depth should a tyre be replaced?",
        o: ["3.0 mm", "2.5 mm", "1.6 mm", "0.5 mm"], a: 2,
        e: "Tyres with less than 1.6 mm of tread should be replaced; smooth tyres skid under hard braking.", ref: "BTT p.70", see: "tyres" },
      { q: "When is it safe to check the coolant by opening the radiator cap?",
        o: ["Only when the engine is cool", "Straight after a long drive", "While the engine is running", "Any time, as long as you use gloves"], a: 0,
        e: "Hot coolant is under high pressure and can spray boiling liquid. Let the engine cool first.", ref: "BTT p.70", see: "coolant" },
    ],
  });
})();
