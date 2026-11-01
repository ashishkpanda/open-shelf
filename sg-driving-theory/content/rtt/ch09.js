(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, size, fill, spec, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="${anchor}" ${FONT}${A(spec)}>${SGDT.esc(str)}</text>`;
  // side-view motorcycle with rider, pointing right, wheels resting on y = 0
  const sideBike = (color = "#7c3aed") => `
    <circle cx="-17" cy="-8" r="8" fill="#1f2937"/><circle cx="17" cy="-8" r="8" fill="#1f2937"/>
    <circle cx="-17" cy="-8" r="3" fill="#94a3b8"/><circle cx="17" cy="-8" r="3" fill="#94a3b8"/>
    <path d="M-17 -8 L-6 -18 L12 -18 L17 -8" stroke="#334155" stroke-width="3" fill="none"/>
    <rect x="-8" y="-24" width="20" height="8" rx="3" fill="${color}" stroke="#0f172a"/>
    <path d="M-2 -24 L2 -40" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="4" cy="-46" r="7" fill="${color}" stroke="#0f172a"/>
    <path d="M2 -36 L14 -26" stroke="#0f172a" stroke-width="3"/>`;
  // top-down bike with a flashing indicator (vehicle points right: left side = -y)
  const bikeInd = (color, side) => S.bike(color) +
    `<g data-a="blink@0+999"><circle cx="14" cy="${side === "left" ? -6 : 6}" r="3" fill="#f59e0b"/><circle cx="-14" cy="${side === "left" ? -6 : 6}" r="3" fill="#f59e0b"/></g>`;
  const bikeHaz = (color) => S.bike(color) +
    `<g data-a="blink@0+999"><circle cx="14" cy="-6" r="3" fill="#f59e0b"/><circle cx="14" cy="6" r="3" fill="#f59e0b"/><circle cx="-14" cy="-6" r="3" fill="#f59e0b"/><circle cx="-14" cy="6" r="3" fill="#f59e0b"/></g>`;
  // red warning triangle (breakdown sign) as seen from above
  const triangle = () => `<polygon points="0,-10 9,7 -9,7" fill="none" stroke="#dc2626" stroke-width="3" stroke-linejoin="round"/>`;
  // rear view of a rider leaning through a bend (ground contact at 0,0)
  const posture = (bikeDeg, bodyDeg) => `
    <g transform="rotate(${bikeDeg})">
      <rect x="-9" y="-112" width="18" height="112" rx="8" fill="#1f2937"/>
      <rect x="-16" y="-80" width="32" height="26" rx="8" fill="#7c3aed" stroke="#0f172a"/>
      <line x1="-34" y1="-104" x2="34" y2="-104" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
    </g>
    <g transform="rotate(${bodyDeg})">
      <path d="M0 -76 L0 -150" stroke="#0f172a" stroke-width="20" stroke-linecap="round"/>
      <circle cy="-172" r="17" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>
    </g>`;
  // a dashed lean-angle guide line from the ground
  const guide = (deg, color) => `<line x1="0" y1="0" x2="0" y2="-200" stroke="${color}" stroke-width="2" stroke-dasharray="6 5" transform="rotate(${deg})"/>`;
  // three-lane eastbound carriageway; lanes centred at y = 135 (left), 185, 235 (right-outermost)
  const carriageway = () => `
    <rect x="0" y="92" width="640" height="18" fill="#64748b"/>
    <rect x="0" y="110" width="640" height="150" fill="#475569"/>
    <line x1="0" y1="110" x2="640" y2="110" stroke="#f8fafc" stroke-width="3"/>
    <line x1="0" y1="160" x2="640" y2="160" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>
    <line x1="0" y1="210" x2="640" y2="210" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16"/>
    <line x1="0" y1="258" x2="640" y2="258" stroke="#facc15" stroke-width="3"/>
    <rect x="0" y="262" width="640" height="10" fill="#94a3b8"/>`;

  SGDT.addChapter("rtt", {
    n: 9,
    title: "Slopes, weather, cornering & expressways",
    pages: "61–67",
    summary: "Gears and speed on hills, riding in glare, darkness, rain, floods and wind, leaning and lining up for bends, and the rules for joining, using and leaving expressways.",
    targetMin: 7,
    scenes: [
      { id: "rtt9-title", title: "Riding conditions",
        text: "Hills, rain, bends and expressways each ask something different of a rider. Let's work through how to handle each one safely.",
        visual: () => S.title("Chapter 9 · Riding under various conditions", "Slopes, weather, cornering & expressways", "Pick the right gear and speed, ride to the weather, lean properly through bends, and know the expressway rules.") },

      // ---------- slopes ----------
      { id: "uphill", title: "Riding up a slope",
        text: "Coming up to a slope, build a little more speed than you'd use on flat road. If the bike starts slowing on the climb, quickly change to a lower gear and accelerate.",
        visual: () => S.svg(
          `<polygon points="0,300 220,300 520,140 640,140 640,360 0,360" fill="#86efac"/>` +
          `<path d="M0 300 L220 300 L520 140 L640 140" stroke="#475569" stroke-width="10" fill="none"/>` +
          S.route("up1", "M -40 295 L 220 295 L 520 135 L 700 135") +
          S.mover("up1", sideBike(), "move@0.5+9") +
          S.label(140, 240, "Build up speed first", { a: "fade@1+0.5 out@5+0.5", bg: "#15803d" }) +
          S.label(330, 160, "Slowing? Lower gear + throttle", { a: "fade@5.5+0.5", bg: "#92400e" }), "#e0f2fe") },

      { id: "steep-crest", title: "Steep hills and the crest",
        text: "On a steep hill, change from third to second gear before the climb, and don't follow too closely. Near the top you can't see over the crest, so keep left and go carefully.",
        visual: () => S.svg(
          `<polygon points="0,320 120,320 320,110 400,100 600,320 640,320 640,360 0,360" fill="#86efac"/>` +
          `<path d="M0 320 L120 320 L320 110 Q360 96 400 100 L600 320 L640 320" stroke="#475569" stroke-width="10" fill="none"/>` +
          T(70, 290, "3rd → 2nd", 20, "#1e3a8a", "pop@1+0.5") +
          S.route("cr1", "M -40 315 L 120 315 L 300 125") +
          S.mover("cr1", sideBike(), "move@1.5+6") +
          S.at(470, 160, sideBike("#dc2626"), "fade@7+0.5", 228) +
          `<path d="M310 100 L 520 40" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"${A("draw@7.5+1")}/>` +
          T(470, 40, "Hidden from view", 18, "#b91c1c", "fade@8.5+0.5") +
          S.label(260, 230, "Near the top: keep left, go carefully", { a: "fade@9.5+0.5" }), "#e0f2fe") },

      { id: "downhill-gears", title: "Riding down a slope",
        text: "Pick your gear before you start down a slope. On a gentle downhill, third or second gear is right. On a steep downhill, use second or first gear.",
        visual: () => S.svg(
          `<polygon points="0,120 300,220 300,360 0,360" fill="#86efac"/>` +
          `<path d="M0 120 L300 220" stroke="#475569" stroke-width="10"/>` +
          `<polygon points="340,70 620,300 620,360 340,360" fill="#86efac"/>` +
          `<path d="M340 70 L620 300" stroke="#475569" stroke-width="10"/>` +
          `<line x1="320" y1="20" x2="320" y2="360" stroke="#94a3b8" stroke-width="2"/>` +
          S.route("dg1", "M -10 112 L 300 215") + S.mover("dg1", sideBike(), "move@1+5") +
          S.route("dg2", "M 335 62 L 620 296") + S.mover("dg2", sideBike("#0ea5e9"), "move@3+5") +
          T(160, 60, "Gentle slope", 22, "#0f172a", "fade@0.5+0.4") +
          T(160, 300, "3rd or 2nd gear", 24, "#15803d", "pop@2+0.5") +
          T(480, 45, "Steep slope", 22, "#0f172a", "fade@2.5+0.4") +
          T(450, 330, "2nd or 1st gear", 24, "#b91c1c", "pop@4+0.5"), "#e0f2fe") },

      { id: "engine-brake", title: "Let the engine do the braking",
        text: "On a long descent, use engine braking rather than the foot brake. Holding the foot brake overheats it and makes it fade, so use it only when needed. Keep a bigger gap going downhill, and remember the vehicle going uphill has the right of way.",
        visual: () => S.compare("Long downhill", [
          { h: "Do", tone: "good", items: ["Engine-brake in a low gear", "Foot brake only when needed", "Leave a bigger following distance", "Give way to vehicles coming uphill"] },
          { h: "Don't", tone: "bad", items: ["Ride the foot brake all the way down", "The brakes overheat and 'fade'"] },
        ], { start: 1, gap: 4 }) },

      // ---------- light ----------
      { id: "glare-headlight", title: "Glare and the headlight law",
        text: "Strong sun, or light reflected off water, can dazzle you, so wear sunglasses or lower your visor. By law, your headlight must be on day and night. If it isn't working, don't ride, even in daylight.",
        visual: () => S.points("Light and visibility", [
          { icon: "😎", t: "Very bright? Sunglasses or lower the sun visor" },
          { icon: "💡", t: "Headlight on by law, day AND night" },
          { icon: "🚫", t: "Headlight broken? Don't ride, even in the daytime" },
        ], { gap: 3 }) },

      { id: "dazzled", title: "Dazzled by oncoming lights",
        text: "Dazzled by oncoming headlights? Look to the left, away from the glare, and follow the edge of the road. If you're blinded, slow down and stop at the side until you can see again.",
        visual: () => S.svg(
          S.roadH(180, 120) +
          `<line x1="0" y1="122" x2="640" y2="122" stroke="#f8fafc" stroke-width="3"/>` +
          `<polygon points="114,145 114,155 640,110 640,190" fill="#fde68a" opacity=".25"/>` +
          S.at(100, 150, S.bike()) +
          `<polygon points="478,200 478,220 60,165 60,255" fill="#fef9c3" opacity=".55"${A("fade@1.5+0.6")}/>` +
          S.at(500, 210, S.car("#f8fafc"), "fade@1.5+0.6", 180) +
          S.label(470, 300, "Glare!", { a: "fade@2+0.4", bg: "#b91c1c" }) +
          `<line x1="0" y1="122" x2="640" y2="122" stroke="#facc15" stroke-width="5"${A("fade@4+0.5 pulse@4.5+4")}/>` +
          S.label(260, 70, "Look left, follow the road edge", { a: "fade@4.5+0.5", bg: "#15803d" }) +
          S.label(320, 340, "Still blinded? Slow down and stop at the side", { a: "fade@8+0.5", size: 15 }), "#0f172a") },

      { id: "dip-or-high", title: "Dipped or high beam?",
        text: "Keep your headlight dipped in daylight so you're seen, and at night when facing oncoming traffic. Use high beam on poorly lit roads. Dip when following another vehicle, or your beam dazzles its driver through the mirror. Being overtaken at night? Dip once they pass.",
        visual: () => S.compare("Which beam?", [
          { h: "Dipped", tone: "info", items: ["In daylight, so you're seen", "Facing oncoming traffic at night", "Following behind another vehicle", "As soon as an overtaking vehicle passes you"] },
          { h: "High beam", tone: "good", items: ["On poorly lit roads", "Approaching bends with poor visibility, to warn others"] },
        ], { start: 1, gap: 5 }) },

      { id: "headlight-range", title: "Don't out-ride your headlight",
        text: "An average high beam reaches only about 100 metres. Ride at a speed that lets you stop within the distance your light shows.",
        visual: () => S.svg(
          S.roadH(180, 120) +
          `<polygon points="94,145 94,155 470,110 470,190" fill="#fde68a" opacity=".35"${A("fade@0.5+0.6")}/>` +
          S.at(80, 150, S.bike()) +
          `<rect x="470" y="120" width="170" height="120" fill="#7f1d1d" opacity=".45"${A("fade@3+0.6")}/>` +
          `<line x1="94" y1="270" x2="470" y2="270" stroke="#f8fafc" stroke-width="3"${A("draw@1.5+1")}/>` +
          T(282, 300, "≈ 100 m of high beam", 20, "#f8fafc", "fade@2+0.5") +
          T(555, 300, "Danger area", 18, "#fca5a5", "fade@3.4+0.5") +
          S.label(320, 50, "Stop within what you can see", { a: "fade@5+0.5", bg: "#15803d" }), "#0f172a") },

      // ---------- rain ----------
      { id: "rain-stopping", title: "Rain doubles your stopping distance",
        text: "Three things to remember in the rain. With less grip, you need about twice the usual distance to stop. Braking too hard locks the wheels and you'll skid. And riding soaked and cold can break your concentration.",
        visual: () => S.svg(
          T(40, 110, "Dry", 22, "#0f172a", "fade@0.5+0.4", "start") +
          `<line x1="120" y1="102" x2="310" y2="102" stroke="#22c55e" stroke-width="34"${A("draw@1+1.2")}/>` +
          T(40, 190, "Wet", 22, "#0f172a", "fade@2.5+0.4", "start") +
          `<line x1="120" y1="182" x2="500" y2="182" stroke="#3b82f6" stroke-width="34"${A("draw@3+2")}/>` +
          T(560, 190, "≈ 2×", 26, "#1d4ed8", "pop@5.2+0.4") +
          S.label(180, 270, "Brake gently", { a: "fade@7+0.5", bg: "#92400e" }) +
          S.label(450, 270, "Cold & wet = less focus", { a: "fade@11+0.5", bg: "#1e3a8a" }), "#ffffff") },

      { id: "rain-skid", title: "If you skid in the wet",
        text: "If the motorcycle does skid, steer in the same direction as the skid. Once the tyres grip again, bring the bike back upright and straight.",
        visual: () => S.split(
          `<rect x="110" y="0" width="100" height="360" fill="#475569"/>
           <g transform="translate(160 200) rotate(-75) scale(2.2)">${S.bike()}</g>
           <path d="M150 260 Q 200 270 230 300" stroke="#dc2626" stroke-width="5" fill="none"${A("draw@1+1")}/>
           ${T(240, 330, "Rear slides right", 15, "#b91c1c", "fade@1.8+0.5")}
           <path d="M165 120 Q 210 90 250 95" stroke="#16a34a" stroke-width="5" fill="none"${A("draw@3+1")}/>
           ${T(240, 70, "Steer right", 15, "#15803d", "fade@3.8+0.5")}`,
          "Skidding", ["Steer the same way as the skid", "Grip back? Straighten the bike up"], { start: 3, gap: 2.5 }) },

      { id: "aquaplaning", title: "Aquaplaning",
        text: "In rain, water builds up under the tyres as your speed rises. With too much water, the tyre loses grip and the bike glides along the surface: that's aquaplaning. Even good tyres can't prevent it. Slow down with on-and-off braking to regain traction.",
        visual: () => S.split(
          `<rect x="0" y="262" width="320" height="98" fill="#475569"/>
           <rect x="0" y="252" width="320" height="10" fill="#60a5fa"/>
           <polygon points="140,262 310,262 310,250 190,250" fill="#2563eb"${A("fade@2+0.8")}/>
           <g${A("fade@0.3+0.4")}><circle cx="120" cy="196" r="54" fill="#1f2937"/><circle cx="120" cy="196" r="20" fill="#9ca3af"/></g>
           <path d="M300 220 L205 220" stroke="#0f172a" stroke-width="3"${A("draw@1+1")}/>
           <polygon points="205,214 193,220 205,226" fill="#0f172a"${A("fade@1.8+0.2")}/>
           ${T(255, 210, "Speed", 14, "#0f172a", "fade@1+0.4")}
           ${T(160, 315, "Water lifts the tyre", 16, "#fff", "fade@2.6+0.5")}`,
          "Aquaplaning", ["More speed = more water under the tyre", "Tyre glides; grip is lost", "Even good tyres can't prevent it", "Slow down with ON–OFF braking"], { start: 3, gap: 2.2 }) },

      { id: "floods", title: "Floods and poor visibility",
        text: "Avoid floods if you can. If you can't, use a lower gear, keep the throttle even and control your speed with half clutch. Afterwards, don't speed up: brake on and off at short intervals to dry the brakes, then pick up speed.",
        visual: () => S.points("Floods", [
          { icon: "↩️", t: "Avoid flooded roads whenever you can" },
          { icon: "⚙️", t: "Must cross? Lower gear, even throttle, half clutch" },
          { icon: "🐢", t: "After the flood: don't speed up yet" },
          { icon: "🔁", t: "Brake ON–OFF at short intervals to dry the brakes" },
          { icon: "✅", t: "Brakes working again? Then pick up speed" },
        ], { gap: 2.6 }) },

      { id: "poor-vis-wind", title: "Can't see, or strong wind",
        text: "In poor visibility, keep your headlight and tail lamp on. If you can't see clearly, stop at the roadside with hazard lights on, if your bike has them. In strong wind, slow down, use a lower gear and grip the handlebar firmly with both hands.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("wd1", "M -40 150 L 120 150 Q 160 150 200 162 Q 240 172 280 160 L 700 150") +
          S.mover("wd1", S.bike(), "move@2+10") +
          [0, 1, 2].map(i => `<g${A(`fade@${3 + i * 0.4}+0.4 out@8+0.6`)}>
            <path d="M${150 + i * 70} 40 L${170 + i * 70} 95" stroke="#0ea5e9" stroke-width="5" stroke-linecap="round"/>
            <polygon points="${163 + i * 70},90 ${178 + i * 70},104 ${180 + i * 70},84" fill="#0ea5e9"/></g>`).join("") +
          S.label(320, 30, "Gust pushes you sideways!", { a: "fade@3+0.5 out@8+0.5", bg: "#b91c1c" }) +
          S.label(320, 300, "Slow down · lower gear · both hands firm", { a: "fade@9+0.5", bg: "#15803d" })) },

      // ---------- cornering ----------
      { id: "centrifugal", title: "Centrifugal force in a bend",
        text: "Going into a bend, centrifugal force tries to push the motorcycle outwards. Slow down and take the bend at a suitable speed. Speed up in the bend and the push gets stronger, making it hard to hold your line.",
        visual: () => S.grass(
          `<path d="M -20 120 L 300 120 A 160 160 0 0 1 460 280 L 460 400" stroke="#475569" stroke-width="110" fill="none"/>` +
          `<path d="M -20 120 L 300 120 A 160 160 0 0 1 460 280 L 460 400" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 16" fill="none"/>` +
          S.route("cf-ok", "M -20 95 L 300 95 A 185 185 0 0 1 485 280 L 485 400") +
          S.route("cf-bad", "M -20 95 L 300 95 Q 420 95 540 150 L 680 210") +
          S.mover("cf-ok", S.bike("#16a34a"), "move@0.5+5 show@0+6") +
          S.mover("cf-bad", S.bike("#dc2626"), "move@6.5+3.5 show@6.2+99") +
          S.label(220, 250, "Right speed: holds the line", { a: "show@1+5", bg: "#15803d" }) +
          S.label(220, 250, "Too fast: pushed outwards", { a: "fade@7+0.4", bg: "#b91c1c" }) +
          S.cross(580, 170, "pop@9.5+0.4")) },

      { id: "postures", title: "Three cornering postures",
        text: "There are three postures for bends. Lean with, for gentle bends: lean at the same angle as the bike, gripping the tank with your knees and thighs. Lean out, for sharp, slow corners: your body stays more upright than the bike. Lean in, for fast bends: lean further than the bike. Always keep your head upright.",
        visual: () => S.svg(
          [[110, 20, 20, "Lean with", "gentle bends", "#15803d", 1],
           [320, 26, 2, "Lean out", "sharp, low speed", "#1d4ed8", 6],
           [530, 18, 34, "Lean in", "bends at high speed", "#b91c1c", 11]].map(([x, b, r, h, sub, c, t]) =>
            `<g${A(`fade@${t}+0.6`)}><g transform="translate(${x} 300)">${guide(0, "#94a3b8")}${posture(b, r)}</g>
              ${T(x, 330, h, 20, c)}${T(x, 352, sub, 14, "#334155")}</g>`).join("") +
          `<line x1="0" y1="300" x2="640" y2="300" stroke="#475569" stroke-width="4"/>` +
          S.label(320, 30, "Head upright · right foot firm on the footrest", { a: "fade@16+0.5", size: 15 }), "#f1f5f9") },

      { id: "bend-procedure", title: "Taking a bend, step by step",
        text: "Before a bend: slow down, judge the curve, change to a suitable gear and look along your path. In the bend: correct posture, steady speed, no brake or clutch, eyes ahead. Coming out: pick up speed, look towards the exit and sit normally again.",
        visual: () => S.compare("Negotiating a bend", [
          { h: "1 · Before", tone: "info", items: ["Slow down", "Judge the curve", "Change to a suitable gear", "Look along your path"] },
          { h: "2 · In the bend", tone: "good", items: ["Correct posture", "Steady speed", "No brake, no clutch", "Eyes on your path"] },
          { h: "3 · Exit", tone: "info", items: ["Pick up speed", "Look towards the exit", "Normal posture again"] },
        ], { start: 1, gap: 5 }) },

      { id: "bend-line", title: "Where to ride in a bend",
        text: "Adjust your position too. On a right-hand bend, stay close to the left so you can see further round it. On a left-hand bend, keep near the centre line.",
        visual: () => S.grass(
          `<path d="M 110 380 L 110 230 Q 110 120 220 120 L 330 120" stroke="#475569" stroke-width="100" fill="none"/>` +
          `<path d="M 110 380 L 110 230 Q 110 120 220 120 L 330 120" stroke="#f8fafc" stroke-width="3" stroke-dasharray="18 14" fill="none"/>` +
          S.route("bl-r", "M 75 380 L 75 230 Q 75 85 220 85 L 330 85", "#16a34a") +
          S.mover("bl-r", S.bike(), "move@1+4.5") +
          `<rect x="330" y="0" width="10" height="360" fill="#f1f5f9"/>` +
          `<path d="M 540 380 L 540 230 Q 540 130 440 130 L 340 130" stroke="#475569" stroke-width="100" fill="none"/>` +
          `<path d="M 540 380 L 540 230 Q 540 130 440 130 L 340 130" stroke="#f8fafc" stroke-width="3" stroke-dasharray="18 14" fill="none"/>` +
          S.route("bl-l", "M 527 380 L 527 230 Q 527 143 440 143 L 345 143", "#16a34a") +
          S.mover("bl-l", S.bike("#0ea5e9"), "move@5.5+4.5") +
          S.label(170, 330, "Right-hand bend: keep left", { a: "fade@1.5+0.5", size: 14 }) +
          S.label(470, 330, "Left-hand bend: near centre line", { a: "fade@6+0.5", size: 14 })) },

      // ---------- expressways ----------
      { id: "expressway-why", title: "Expressways",
        text: "Expressways carry faster, smoother traffic than ordinary roads, so you must react earlier and quicker. Stay focused the whole time.",
        visual: () => S.fact("Faster flow", "Expressways need earlier, quicker reactions", "Concentrate and stay alert every moment you're on one.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "expressway-banned", title: "Who can't use expressways",
        text: "Some vehicles are banned from expressways to keep traffic flowing. For riders, that includes motorcycles with side-cars, electric-motor motorcycles and e-bikes. Bicycles, trishaws, learner drivers and slow machines like road rollers and forklifts are banned too.",
        visual: () => S.compare("Not allowed on expressways (examples)", [
          { h: "🏍️ Two- and three-wheelers", tone: "bad", items: ["Motorcycles with side-cars", "Electric-motor motorcycles", "E-bikes and bicycles", "Tricycles, trishaws, invalid carriages"] },
          { h: "🚧 Others", tone: "bad", items: ["Learner drivers", "3-wheeled vans, low trailers", "Road rollers, mobile cranes, forklifts, excavators", "Concrete trucks, tractors, bulldozers and more"] },
        ], { start: 1, gap: 4 }) },

      { id: "joining", title: "Joining the expressway",
        text: "Signal once you're on the slip road. Then use the acceleration lane to build up to the speed of the expressway traffic, so you can merge smoothly into the flow.",
        visual: () => S.grass(
          carriageway() +
          `<polygon points="0,52 420,52 520,110 0,110" fill="#475569"/>` +
          `<line x1="0" y1="110" x2="420" y2="110" stroke="#f8fafc" stroke-width="3" stroke-dasharray="8 8"/>` +
          S.route("jn-car", "M -60 135 L 700 135") +
          S.mover("jn-car", S.car("#2563eb"), "move@0+5") +
          S.route("jn-bike", "M -30 80 L 300 80 C 380 80 400 135 470 135 L 700 135") +
          S.mover("jn-bike", bikeInd("#7c3aed", "right"), "move@1+9") +
          S.label(160, 30, "Signal on the slip road", { a: "fade@1+0.5", size: 15 }) +
          S.label(320, 320, "Match speed in the acceleration lane, then merge", { a: "fade@4+0.5", size: 15 })) },

      { id: "expressway-speed", title: "Speed on the expressway",
        text: "Ride at a steady speed near the limit, keeping a safe gap. Most expressways are 80 or 90 km/h; the KPE is 70 or 80. Check your speedometer regularly, don't race or weave, and don't stop to stare at an accident across the road.",
        say: "Ride at a steady speed near the limit, keeping a safe gap. Most expressways are 80 or 90 kilometres per hour; the K P E is 70 or 80. Check your speedometer regularly, don't race or weave, and don't stop to stare at an accident across the road.",
        visual: () => S.signGrid("Expressway speed limits", [
          { svg: sign.prohibit(sign.txt("80", { size: 40, y: 14 })), label: "Most expressways", sub: "80 km/h" },
          { svg: sign.prohibit(sign.txt("90", { size: 40, y: 14 })), label: "Most expressways", sub: "90 km/h" },
          { svg: sign.prohibit(sign.txt("70", { size: 40, y: 14 })), label: "KPE", sub: "70 or 80 km/h" },
        ], { cols: 3, gap: 1.5 }) },

      { id: "lanes", title: "Lane discipline",
        text: "The right-most lane is for overtaking and emergency vehicles. Pass within the speed limit, then move back in as soon as it's safe. Slower vehicles keep left: hogging the middle lanes holds everyone up and invites dangerous overtaking on the left.",
        visual: () => S.grass(
          carriageway() +
          S.route("ln-lorry", "M 120 135 L 420 135") +
          S.mover("ln-lorry", S.lorry(), "move@0+14") +
          S.route("ln-bike", "M -30 135 L 100 135 C 160 135 160 235 220 235 L 400 235 C 460 235 460 135 520 135 L 700 135") +
          S.mover("ln-bike", S.bike(), "move@1+11") +
          S.label(320, 300, "Right lane: overtaking & emergency vehicles", { a: "fade@2+0.5", size: 15 }) +
          S.label(500, 60, "Then back in", { a: "fade@8+0.5", bg: "#15803d" }) +
          S.label(140, 60, "Slower traffic keeps left", { a: "fade@12+0.5", size: 15 })) },

      { id: "shoulder", title: "The road shoulder",
        text: "Never stop or park on the expressway, shoulder included, except after a breakdown or accident. Riding along the shoulder is an offence that brings a fine and demerit points. And don't drop off or pick up passengers.",
        visual: () => S.compare("Expressway shoulder", [
          { h: "Allowed", tone: "good", items: ["Stopping after a breakdown", "Stopping after an accident"] },
          { h: "Not allowed", tone: "bad", items: ["Riding along it: fine + demerit points", "Stopping or parking for any other reason", "Dropping off or picking up a pillion"] },
        ], { start: 1, gap: 4 }) },

      { id: "leaving", title: "Leaving the expressway",
        text: "Plan your exit early. Signal left and move into the left lane. Once on the deceleration lane, slow to a speed that suits the road you're joining. Missed your exit? Never reverse. Just carry on to the next one.",
        visual: () => S.points("Leaving", [
          { icon: "🗺️", t: "Plan the exit early" },
          { icon: "⬅️", t: "Signal left; move into the left lane" },
          { icon: "🐢", t: "Slow down on the deceleration lane" },
          { icon: "⛔", t: "Missed it? Don't reverse; take the next exit" },
        ], { gap: 2.3 }) },

      { id: "breakdown", title: "Breaking down on the expressway",
        text: "If your bike breaks down, switch on the hazard lights and move off the carriageway onto the shoulder if you can. Don't step into the traffic lanes. You and your pillion wait behind the guardrail. Place a warning triangle at least 20 metres behind the bike, and get it towed away quickly.",
        visual: () => S.grass(
          `<rect x="0" y="40" width="640" height="10" fill="#cbd5e1"/>` +
          `<line x1="0" y1="45" x2="640" y2="45" stroke="#64748b" stroke-width="3"/>` +
          carriageway().replace('y="92" width="640" height="18"', 'y="50" width="640" height="60"') +
          S.route("bd-bike", "M -30 135 L 260 135 C 320 135 330 80 400 80") +
          S.mover("bd-bike", bikeHaz("#7c3aed"), "move@0.5+4") +
          S.route("bd-car", "M -60 185 L 700 185") + S.mover("bd-car", S.car("#2563eb"), "move@5+5") +
          S.at(415, 24, S.walker(), "fade@6+0.5") + S.at(395, 24, S.walker("#0ea5e9"), "fade@6.4+0.5") +
          S.label(405, 330, "Rider + pillion behind the guardrail", { a: "fade@7+0.5", size: 15 }) +
          S.at(200, 80, triangle(), "pop@10+0.5") +
          `<g${A("fade@10.5+0.5")}><line x1="210" y1="66" x2="385" y2="66" stroke="#0f172a" stroke-width="2"/>
            <line x1="210" y1="60" x2="210" y2="72" stroke="#0f172a" stroke-width="2"/><line x1="385" y1="60" x2="385" y2="72" stroke="#0f172a" stroke-width="2"/></g>` +
          S.label(300, 290, "Triangle: 20 m or more behind", { a: "fade@11+0.5", bg: "#b91c1c" })) },

      { id: "rtt9-recap", title: "Recap",
        text: "To recap: build speed before a climb, and use low gears with engine braking downhill. Headlight on, day and night. Allow double the stopping distance in rain. Slow before bends and lean correctly. On expressways, merge at matching speed, keep left, and put the triangle at least 20 metres behind.",
        visual: () => S.points("Remember", [
          { icon: "⛰️", t: "Uphill: build speed, change down; downhill: low gear + engine brake" },
          { icon: "💡", t: "Headlight on day and night; high beam ≈ 100 m" },
          { icon: "🌧️", t: "Wet: ≈ 2× stopping distance; aquaplaning = ON–OFF braking" },
          { icon: "↪️", t: "Slow before the bend; lean with / out / in" },
          { icon: "🛣️", t: "Most expressways 80/90 km/h; triangle ≥ 20 m behind" },
        ], { gap: 2.4 }) },
    ],

    checkpoints: [
      { after: "aquaplaning",
        q: "Your motorcycle starts gliding on a film of water in heavy rain. What should you do?",
        o: ["Brake hard to stop as quickly as possible", "Accelerate to push through the water", "Reduce speed with on-and-off braking until grip returns", "Pull the clutch in and coast"], a: 2,
        e: "That's aquaplaning. Reducing speed with intermittent (on-off) braking lets the tyres regain traction. Hard braking would lock the wheels.",
        ref: "RTT p.64" },
      { after: "rtt9-recap",
        q: "When may you use the right-most lane of an expressway?",
        o: ["Only to overtake, returning to an inner lane once it's safe", "Whenever traffic in it is moving faster", "Whenever you're riding at the speed limit", "Never, as it's reserved for emergency vehicles"], a: 0,
        e: "The right-most lane is meant for overtaking and emergency vehicles. Use it to pass, keep within the limit, then move back in.",
        ref: "RTT p.67" },
    ],

    cards: [
      { f: "Approaching a slope: what speed?", b: "A little higher than on flat road. If you lose speed climbing, change down quickly and accelerate.", ref: "RTT p.61" },
      { f: "Steep hill ahead: which gear change?", b: "Shift from 3rd to 2nd before you start going up.", ref: "RTT p.61" },
      { f: "Gears for going downhill", b: "Gentle slope: 3rd or 2nd. Steep slope: 2nd or 1st.", ref: "RTT p.61" },
      { f: "Why use engine braking on a long descent?", b: "Using the foot brake for a long time overheats it and makes it 'fade'.", ref: "RTT p.62" },
      { f: "Who has right of way on a slope?", b: "The vehicle going uphill. Keep a bigger following gap when riding downhill.", ref: "RTT p.62" },
      { f: "When must a motorcycle's headlight be on?", b: "Always, day and night. Don't ride if it isn't working.", ref: "RTT p.62" },
      { f: "Average range of a high beam", b: "About 100 metres. Don't out-ride it.", ref: "RTT p.63" },
      { f: "Three things to remember in the rain", b: "Allow about twice the stopping distance; don't brake too hard; being wet and cold hurts concentration.", ref: "RTT p.63" },
      { f: "After riding through a flood", b: "Don't speed up. Brake on and off at short intervals to dry the brakes first.", ref: "RTT p.64" },
      { f: "Riding in strong wind", b: "Slow down, use a lower gear, hold the handlebar firmly with both hands.", ref: "RTT p.64" },
      { f: "Lean with / Lean out / Lean in", b: "Gentle bends / sharp corners at low speed / bends at high speed.", ref: "RTT p.65" },
      { f: "Where to ride in a bend", b: "Right-hand bend: keep close to the left. Left-hand bend: keep near the centre line.", ref: "RTT p.65" },
      { f: "Expressway speed limits", b: "Mostly 80 or 90 km/h. KPE: 70 or 80 km/h.", ref: "RTT p.66" },
      { f: "Breakdown on the expressway: where does the triangle go?", b: "20 metres or more behind your vehicle. Wait behind the guardrail.", ref: "RTT p.67" },
    ],

    questions: [
      { q: "As you approach an upward slope on your motorcycle, what should you do?",
        o: ["Ease off so you don't overspeed at the top", "Speed up to a little more than your flat-road speed", "Shift into neutral and coast up", "Ride closer to the vehicle in front to save fuel"], a: 1,
        e: "Carrying a bit more speed than on flat road helps you climb. If you start losing speed, change down and accelerate.", ref: "RTT p.61", see: "uphill" },
      { q: "The hill ahead is steep. When should you change from 3rd to 2nd gear?",
        o: ["Halfway up the hill", "Only at the top", "Before you start going up", "You should stay in 3rd gear"], a: 2,
        e: "On a steep hill, change down to 2nd before the climb begins.", ref: "RTT p.61", see: "steep-crest" },
      { q: "Which gear does the handbook recommend for a steep downhill slope?",
        o: ["2nd or 1st", "3rd or 2nd", "4th or 3rd", "Top gear with the clutch held in"], a: 0,
        e: "Steep downhill: 2nd or 1st. Gentle downhill: 3rd or 2nd.", ref: "RTT p.61", see: "downhill-gears" },
      { q: "Why is engine braking better than the foot brake for a long downhill ride?",
        o: ["The foot brake only works at low speed", "Engine braking saves fuel on the way down", "The foot brake can overheat and fade if used for a long time", "Engine braking is required by law on all slopes"], a: 2,
        e: "Prolonged use of the foot brake overheats it and its effectiveness fades, so use it only when needed.", ref: "RTT p.62", see: "engine-brake" },
      { q: "On a slope, which vehicle has the right of way?",
        o: ["The one going downhill", "The larger vehicle", "The one that arrives first", "The one going uphill"], a: 3,
        e: "The ascending vehicle has the right of way. Riding downhill, also keep a bigger following distance.", ref: "RTT p.62", see: "engine-brake" },
      { q: "When must you have your motorcycle headlight switched on?",
        o: ["Only from 7 pm to 7 am", "At all times, day or night", "Only in rain or poor visibility", "Only on expressways"], a: 1,
        e: "It's a legal requirement for motorcycles to ride with the headlight on whether it's day or night.", ref: "RTT p.62", see: "glare-headlight" },
      { q: "You are riding at night close behind a car. Why should your headlight be dipped?",
        o: ["To save battery power", "Your high beam would reflect off the car's mirror and dazzle its driver", "High beam is not allowed in Singapore", "So that you can see the car's brake lights"], a: 1,
        e: "A high beam bounces off the mirrors of the vehicle in front and dazzles its driver, so dip it when following.", ref: "RTT p.63", see: "dip-or-high" },
      { q: "Compared with a dry road, roughly how far does a motorcycle need to stop in the rain?",
        o: ["About the same distance", "About half as far", "About three times as far", "About twice as far"], a: 3,
        e: "There is less friction between tyre and road when wet, so you need about twice the normal distance to stop.", ref: "RTT p.63", see: "rain-stopping" },
      { q: "You have just ridden through a flooded stretch of road. What should you do next?",
        o: ["Speed up quickly to dry the bike", "Brake on and off at short intervals to dry the brakes before picking up speed", "Stop and wait for the engine to cool", "Ride with the clutch half pressed for the next few kilometres"], a: 1,
        e: "Wet brakes don't work well. Brake intermittently to dry them, and only pick up speed once they're effective again.", ref: "RTT p.64", see: "floods" },
      { q: "What should you do when riding in strong winds?",
        o: ["Slow down, use a lower gear and hold the handlebar firmly with both hands", "Ride faster to get through the wind sooner", "Move to the right-most lane", "Ride with one hand so you can shield your face"], a: 0,
        e: "Slowing, dropping a gear and gripping firmly stops gusts pushing you into other vehicles' paths.", ref: "RTT p.64", see: "poor-vis-wind" },
      { q: "Which cornering posture is meant for taking a bend at high speed?",
        o: ["Lean with", "Lean out", "Lean in", "Sitting bolt upright"], a: 2,
        e: "Lean in, where your body leans more than the bike, is for bends at high speed. Lean out is for sharp, slow corners.", ref: "RTT p.65", see: "postures" },
      { q: "While you are actually riding through a bend, what should you avoid?",
        o: ["Looking ahead along your path", "Applying the brake or the clutch", "Keeping a steady speed", "Adopting a cornering posture"], a: 1,
        e: "In the bend, keep a steady speed and don't use the brake or clutch. Do your slowing down before you enter.", ref: "RTT p.65", see: "bend-procedure" },
      { q: "On a right-hand bend, where should you position your motorcycle?",
        o: ["Close to the left, to see further round the bend", "Right on the centre line", "In the middle of the lane", "Over the centre line to straighten the curve"], a: 0,
        e: "Keeping close to the left on a right-hand bend widens your view. On a left-hand bend, keep near the centre line.", ref: "RTT p.65", see: "bend-line" },
      { q: "Which of these motorcycles is NOT allowed on an expressway?",
        o: ["A motorcycle carrying a pillion rider", "A motorcycle with a side-car", "A motorcycle above 400 cc", "A motorcycle with a top box"], a: 1,
        e: "Motorcycles with side-cars, and motorcycles propelled by electric motors, are on the list of vehicles banned from expressways.", ref: "RTT p.66", see: "expressway-banned" },
      { q: "What is the speed limit on the KPE?",
        o: ["90 or 100 km/h", "60 km/h", "50 or 60 km/h", "70 or 80 km/h"], a: 3,
        e: "Most expressways are 80 or 90 km/h, but the KPE is 70 or 80 km/h.", ref: "RTT p.66", see: "expressway-speed" },
      { q: "Your motorcycle breaks down on the expressway. How far behind it should you place the warning triangle?",
        o: ["5 metres", "10 metres", "20 metres or more", "Directly beside the motorcycle"], a: 2,
        e: "Put the breakdown triangle at least 20 metres behind the vehicle to warn approaching drivers, and wait behind the guardrail.", ref: "RTT p.67", see: "breakdown" },
    ],
  });
})();
