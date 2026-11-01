(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  // Leader line from a point (px,py) to a label at (lx,ly), fading in at time t
  const tag = (px, py, lx, ly, txt, t, size = 13) =>
    `<g${A(`fade@${t}+0.5`)}><line x1="${px}" y1="${py}" x2="${lx}" y2="${ly}" stroke="#0f172a" stroke-width="2"/>
      <circle cx="${px}" cy="${py}" r="4" fill="#f59e0b" stroke="#0f172a"/></g>` + S.label(lx, ly, txt, { a: `fade@${t}+0.5`, size });

  const wheel = x => `<g transform="translate(${x} -32)"><circle r="32" fill="#111"/><circle r="20" fill="#cbd5e1"/><circle r="5" fill="#334155"/></g>`;
  // Side view of a motorcycle facing RIGHT, wheels resting on y=0, about 230 wide.
  // o.stand: "main" (main stand down, bike lifted 8 units), "side" (side stand down), or nothing (stands up)
  const sideBike = (o = {}) => {
    const c = o.color || "#dc2626";
    const stand = o.stand === "main"
      ? `<path d="M-24 -40 L-32 8 M-12 -40 L-20 8" stroke="#111" stroke-width="5" stroke-linecap="round"/>`
      : o.stand === "side" ? `<path d="M-4 -38 L-34 -2" stroke="#111" stroke-width="4" stroke-linecap="round"/>`
        : `<path d="M-22 -40 L-62 -38" stroke="#111" stroke-width="5" stroke-linecap="round"/>`;
    return `<g>
      <path d="M-8 -38 L-98 -50" stroke="#9ca3af" stroke-width="8" stroke-linecap="round"/>
      <path d="M-75 -32 L-8 -48" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
      <path d="M-75 -32 L-62 -82" stroke="#334155" stroke-width="5"/>
      ${wheel(-75)}${wheel(75)}
      <path d="M75 -32 L52 -112" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/>
      <rect x="-28" y="-74" width="52" height="38" rx="6" fill="#475569" stroke="#0f172a"/>
      <path d="M-100 -80 Q-96 -91 -70 -89 L-8 -87 L-8 -76 L-92 -74 Z" fill="#111"/>
      <path d="M-10 -84 Q0 -108 40 -104 Q56 -100 58 -86 L-10 -76 Z" fill="${c}" stroke="#0f172a"/>
      <path d="M-100 -80 L-114 -70" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="66" cy="-98" r="9" fill="#fef08a" stroke="#0f172a"/>
      <path d="M52 -112 L38 -124" stroke="#111" stroke-width="6" stroke-linecap="round"/>
      <path d="M50 -114 L56 -140" stroke="#334155" stroke-width="2.5"/><ellipse cx="57" cy="-144" rx="7" ry="5" fill="#94a3b8" stroke="#0f172a"/>
      <rect x="-22" y="-44" width="16" height="5" rx="2" fill="#111"/>
      ${stand}</g>`;
  };
  // A seated rider in a good posture, to overlay on sideBike()
  const rider = (jacket = "#1d4ed8") => `
    <path d="M18 -94 L-12 -46" stroke="#1f2937" stroke-width="12" stroke-linecap="round"/>
    <path d="M-40 -94 L18 -94" stroke="#1f2937" stroke-width="16" stroke-linecap="round"/>
    <path d="M-16 -46 L-2 -42" stroke="#111" stroke-width="9" stroke-linecap="round"/>
    <path d="M-38 -98 L-4 -150" stroke="${jacket}" stroke-width="24" stroke-linecap="round"/>
    <path d="M-2 -148 L18 -120 L38 -122" stroke="${jacket}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="39" cy="-122" r="6" fill="#111"/>
    <circle cx="8" cy="-172" r="16" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
    <path d="M12 -178 L24 -178 L24 -166 L14 -166 Z" fill="#334155"/>
    <path d="M2 -157 L10 -152" stroke="#0f172a" stroke-width="2.5"/>`;
  // A person standing beside the bike (side view), feet on y=0, hand reaching to (hx,hy)
  const person = (hx = 30, hy = -95, o = {}) => `<g>
    <path d="M-8 0 L0 -52 L8 0" stroke="#1f2937" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M0 -52 L${o.lean || 0} -104" stroke="${o.jacket || "#1d4ed8"}" stroke-width="18" stroke-linecap="round"/>
    <path d="M${o.lean || 0} -98 L${hx} ${hy}" stroke="${o.jacket || "#1d4ed8"}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="${(o.lean || 0) + 2}" cy="-120" r="13" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
    <path d="M${(o.lean || 0) + 5} -125 L${(o.lean || 0) + 15} -125 L${(o.lean || 0) + 15} -115 L${(o.lean || 0) + 7} -115 Z" fill="#334155"/></g>`;
  const ground = (y, w = 640) => `<rect x="0" y="${y}" width="${w}" height="${360 - y}" fill="#94a3b8"/><line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#475569" stroke-width="2"/>`;
  const arrow = (x1, y1, x2, y2, spec, col = "#dc2626") => {
    const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return `<g${A(spec)}><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>
      <polygon points="0,-11 18,0 0,11" fill="${col}" transform="translate(${x2} ${y2}) rotate(${ang.toFixed(1)})"/></g>`;
  };
  // Round mirror showing the road behind with the tip of the rider's shoulder at the lower edge
  const mirror = () => `
    <g transform="translate(160 170)">
      <path d="M0 110 L0 150" stroke="#334155" stroke-width="10"/>
      <ellipse rx="125" ry="100" fill="#0f172a"/>
      <clipPath id="mclip"><ellipse rx="115" ry="90"/></clipPath>
      <g clip-path="url(#mclip)">
        <rect x="-130" y="-100" width="260" height="200" fill="#bae6fd"/>
        <path d="M-130 10 H130 V100 H-130 Z" fill="#86efac"/>
        <path d="M-30 10 L30 10 L120 100 L-120 100 Z" fill="#475569"/>
        <path d="M0 14 V100" stroke="#f8fafc" stroke-width="3" stroke-dasharray="10 8"/>
        <g transform="translate(14 30) scale(.5)">${'<rect x="-22" y="-14" width="44" height="28" rx="6" fill="#2563eb" stroke="#0f172a"/><rect x="-16" y="-10" width="32" height="10" fill="#bfdbfe"/>'}</g>
        <ellipse cx="-95" cy="105" rx="70" ry="38" fill="#1d4ed8"${A("pulse@3+4")}/>
      </g>
      <ellipse rx="115" ry="90" fill="none" stroke="#e2e8f0" stroke-width="3"/>
    </g>`;
  // Tyre cross-section with tread depth gauge
  const tread = () => `
    <g transform="translate(160 190)">
      <rect x="-120" y="-30" width="240" height="70" rx="20" fill="#1f2937"/>
      ${[...Array(7)].map((_, i) => `<rect x="${-105 + i * 32}" y="-44" width="20" height="16" fill="#1f2937"/>`).join("")}
      <path d="M-120 -44 H120" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 4"${A("fade@1.5+0.5")}/>
      <path d="M-120 -28 H120" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 4"${A("fade@1.5+0.5")}/>
      <text x="0" y="-62" text-anchor="middle" font-size="18" font-weight="800" fill="#b45309" ${FONT}${A("fade@2+0.5")}>tread depth</text>
      <text x="0" y="12" text-anchor="middle" font-size="16" font-weight="700" fill="#e2e8f0" ${FONT}>tyre</text>
    </g>`;

  SGDT.addChapter("rtt", {
    n: 3,
    title: "Pre-riding: gear, posture, stands & checks",
    pages: "19–26",
    summary: "Helmets and protective clothing, a good riding posture, getting on and off, using the main and side stands, the checks to do before every ride, and planning your route.",
    targetMin: 6,
    scenes: [
      {
        id: "intro", title: "Before you ride",
        text: "Before the engine starts, there's work to do: what to wear, how to sit, getting on and off, using the stands, the checks before every ride, and planning your route.",
        visual: () => S.title("Chapter 3", "Pre-riding: gear, posture, stands & checks", "Dress for the fall, sit right, check the machine, plan the trip."),
      },
      {
        id: "why-gear", title: "Why protective gear matters",
        text: "Crashes happen in a split second, and on a motorcycle you're exposed. Most rider injuries are to the chest, where the vital organs are, and to the arms and legs. So always wear full protective clothing: comfortable, not restrictive, bright, and tear-resistant.",
        visual: () => S.points("You are the crumple zone", [
          { t: "Accidents happen in a split second, with little time to react", icon: "⚡" },
          { t: "A motorcycle offers far less protection than a car", icon: "🏍️" },
          { t: "Most injuries: the chest (vital organs), and the upper and lower limbs", icon: "🩹" },
          { t: "Full protective gear, every ride: comfortable, bright, tear-resistant", icon: "🧥" },
        ], { gap: 2.6 }),
      },
      {
        id: "helmet-law", title: "Helmets: the law",
        text: "Under the Road Traffic Act, every rider and pillion must wear an approved safety helmet. Only male Sikhs who wear a turban are exempt. When buying one, look for the approval sticker and a comfortable fit.",
        visual: () => S.fact("Rider + pillion", "Approved helmet: a legal requirement", "Road Traffic Act. Exemption: male Sikhs wearing a turban. Check for the approval sticker.", { bg: "bg-sky-50", color: "text-sky-700" }),
      },
      {
        id: "helmet-fit", title: "Wearing the helmet properly",
        text: "Fasten the strap under your chin. A loose helmet can fly off in a crash, and riding with it unfastened is illegal. To be seen in the dark, wear a white helmet and reflective clothing.",
        visual: () => S.split(
          `<rect width="320" height="360" fill="#e0f2fe"/><rect y="300" width="320" height="60" fill="#94a3b8"/>
           <g transform="translate(160 300) scale(.95)">${sideBike()}${rider()}</g>` +
          tag(168, 133, 90, 40, "White helmet", 1) +
          tag(170, 153, 70, 190, "Chin strap fastened", 2.5),
          "Helmet checklist", ["Approved type, fits comfortably", "Strap fastened under the chin", "Unfastened strap = illegal", "White helmet + reflective clothing at night"]),
      },
      {
        id: "visor", title: "Visors and goggles",
        text: "A visor or goggles shields your eyes from wind, rain and dirt. A dirty or badly scratched one distorts your view and causes glare by day and dazzle at night, so keep it clean and replace it when badly scratched.",
        visual: () => S.compare("Visor or goggles", [
          { h: "Clean and clear", tone: "good", items: ["Protects eyes from wind, rain and dirt", "Gives a clear view of the road"] },
          { h: "Dirty or scratched", tone: "bad", items: ["Distorts your view", "Glare from sunlight", "Dazzle from oncoming lights at night", "Badly scratched? Replace it"] },
        ]),
      },
      {
        id: "clothes-gloves", title: "Clothing and gloves",
        text: "Wear bright clothing so others see you, but avoid baggy or flared trousers, which can interfere with the controls. Gloves give a firm, comfortable grip and protect your hands if you fall.",
        visual: () => S.compare("Arms, legs and hands", [
          { h: "Wear", tone: "good", items: ["Bright long sleeves or a jacket", "Trousers that sit close", "Gloves: firm grip, comfort, protection in a fall"] },
          { h: "Avoid", tone: "bad", items: ["Baggy trousers", "Trousers flared at the bottom: they can interfere with the controls"] },
        ]),
      },
      {
        id: "footwear", title: "Footwear",
        text: "Wear comfortable boots that let you work the foot controls and protect your feet in a fall. No sandals or slippers: they can catch on the gear lever. Avoid laces too, if you can.",
        visual: () => S.compare("On your feet", [
          { h: "Good boots", tone: "good", items: ["Comfortable; easy on the foot controls", "Protect from cold and wet", "Protect your feet in a fall"] },
          { h: "Not on a bike", tone: "bad", items: ["Sandals or slippers: can catch on the gear lever", "Loose laces: can interfere with the foot controls"] },
        ]),
      },
      {
        id: "posture", title: "The correct riding posture",
        text: "Good posture means quicker control, better balance, clearer vision and less fatigue. Look far ahead, not at the front wheel. Relax your shoulders, bend your elbows to about 120 degrees, grip gently, sit close to the tank and grip it lightly with your knees.",
        visual: () => S.svg(
          `<rect width="640" height="300" fill="#e0f2fe"/>` + ground(300) +
          `<g transform="translate(300 300) scale(1.25)">${sideBike()}${rider()}</g>` +
          tag(335, 82, 470, 40, "Look far ahead", 1) +
          tag(290, 120, 140, 50, "Shoulders relaxed", 3) +
          tag(323, 150, 480, 110, "Elbows bent about 120°", 5) +
          tag(349, 147, 520, 170, "Gentle grip", 7) +
          tag(270, 185, 120, 140, "Sit close to the tank", 9) +
          tag(322, 185, 500, 225, "Knees grip tank lightly", 11), "#e0f2fe"),
      },
      {
        id: "feet", title: "Where your feet go",
        text: "Rest the arches of your feet on the footrests, toes pointing ahead, covering the gear lever and brake pedal. You'll react faster when you need to brake.",
        visual: () => S.svg(
          `<rect width="640" height="300" fill="#e0f2fe"/>` + ground(300) +
          `<g transform="translate(300 300) scale(1.25)">${sideBike()}${rider()}</g>` +
          `<circle cx="282" cy="247" r="26" fill="none" stroke="#f59e0b" stroke-width="4"${A("fade@1+0.5 pulse@1.5+5")}/>` +
          S.label(150, 220, "Arches on footrests", { a: "fade@1.5+0.5", size: 14 }) +
          S.label(470, 230, "Toes straight ahead", { a: "fade@3.5+0.5", size: 14 }) +
          S.label(320, 340, "Covering gear lever & brake pedal = faster reaction", { a: "fade@6+0.5", size: 14 }), "#e0f2fe"),
      },
      {
        id: "mounting", title: "Getting on",
        text: "Before you get on, look behind for traffic and other road users. Grip the front brake lever, straighten the handlebar and keep the motorcycle upright.",
        visual: () => S.svg(
          `<rect width="640" height="300" fill="#f1f5f9"/>` + ground(300) +
          `<g transform="translate(330 300)">${sideBike()}</g>` +
          `<g transform="translate(250 300)">${person(105, -118)}</g>` +
          arrow(230, 160, 140, 160, "fade@0.8+0.5") +
          S.label(140, 120, "1. Look behind", { a: "fade@0.8+0.5", size: 15 }) +
          S.label(470, 70, "2. Grip front brake", { a: "fade@4+0.5", size: 15 }) +
          S.label(470, 110, "3. Straighten handlebar", { a: "fade@6+0.5", size: 15 }) +
          S.label(330, 30, "4. Keep it upright, then get on", { a: "fade@8+0.5", size: 15 }), "#f1f5f9"),
      },
      {
        id: "dismounting", title: "Getting off",
        text: "Getting off, your left foot is holding the bike up. Apply both brakes and check behind. Keep the front brake on and the bike upright as you step off, or it may fall. Then use the main or side stand.",
        visual: () => S.points("Dismounting, step by step", [
          { t: "Your left foot is supporting the motorcycle", icon: "🦶" },
          { t: "Apply the front and rear brakes", icon: "✋" },
          { t: "Check behind for traffic and other road users", icon: "👀" },
          { t: "Front brake still on, bike upright: get off", icon: "↕️" },
          { t: "Use the main stand or side stand", icon: "🅿️" },
        ], { gap: 2.4 }),
      },
      {
        id: "stands", title: "Main stand vs side stand",
        text: "A main stand carries the bike's weight by itself, makes chain cleaning easy, and fits narrow spaces like a marked parking lot. The side stand is used most because it's quicker and easier: the bike leans on it.",
        visual: () => S.svg(
          `<rect width="640" height="290" fill="#f1f5f9"/>` + ground(290) +
          `<g transform="translate(165 282) scale(.95)">${sideBike({ stand: "main" })}</g>` +
          `<g transform="translate(480 290) rotate(-6) scale(.95)">${sideBike({ stand: "side", color: "#2563eb" })}</g>` +
          `<circle cx="145" cy="270" r="22" fill="none" stroke="#f59e0b" stroke-width="4"${A("fade@1+0.5")}/>` +
          `<circle cx="455" cy="270" r="24" fill="none" stroke="#f59e0b" stroke-width="4"${A("fade@9+0.5")}/>` +
          S.label(165, 40, "Main stand", { a: "fade@0.5+0.5", size: 18 }) +
          S.text(165, 320, "Holds the weight itself", { size: 14, a: "fade@2+0.5" }) +
          S.text(165, 342, "Chain care · narrow spaces", { size: 14, a: "fade@4+0.5" }) +
          S.label(480, 40, "Side stand", { a: "fade@8.5+0.5", size: 18 }) +
          S.text(480, 320, "Quicker, easier, most used", { size: 14, a: "fade@10+0.5" }) +
          S.text(480, 342, "Bike leans on its own weight", { size: 14, a: "fade@12+0.5" }), "#f1f5f9"),
      },
      {
        id: "main-down", title: "Lowering from the main stand",
        text: "To roll off the main stand, stand on the left, both hands on the handlebar, wheel straight. Stay close, back straight, head up, and push forward using your body's momentum. Once it's down, apply the front brake and lean the bike slightly towards you.",
        visual: () => S.svg(
          `<rect width="640" height="300" fill="#f1f5f9"/>` + ground(300) +
          `<g${A("out@6+0.8")}><g transform="translate(300 292)">${sideBike({ stand: "main" })}</g><g transform="translate(250 300)">${person(65, -118, { lean: 6 })}</g></g>` +
          `<g${A("fade@6+0.8")}><g transform="translate(350 300)">${sideBike()}</g><g transform="translate(300 300)">${person(65, -118, { lean: 6 })}</g></g>` +
          arrow(420, 150, 540, 150, "fade@3+0.5 out@6.5+0.5") +
          S.label(480, 115, "Push forward", { a: "fade@3+0.5 out@6.5+0.5", size: 15 }) +
          S.label(150, 50, "Stand on the left · both hands · wheel straight", { a: "fade@0.8+0.5", size: 14 }) +
          S.label(470, 80, "Then: front brake on", { a: "fade@8+0.5", size: 15 }) +
          S.label(470, 120, "Lean bike slightly towards you", { a: "fade@10+0.5", size: 15 }), "#f1f5f9"),
      },
      {
        id: "main-up", title: "Raising onto the main stand",
        text: "To put it on the main stand, hold the left grip with your left hand and straighten the wheel. Press the stand's lever with your right foot until it touches the ground, grip the frame under the seat with your right hand, and pull the bike backwards.",
        visual: () => S.svg(
          `<rect width="640" height="300" fill="#f1f5f9"/>` + ground(300) +
          `<g${A("out@8+0.8")}><g transform="translate(340 300)">${sideBike()}</g><g transform="translate(270 300)">${person(105, -122)}</g></g>` +
          `<g${A("fade@8+0.8")}><g transform="translate(300 292)">${sideBike({ stand: "main" })}</g><g transform="translate(230 300)">${person(105, -122)}</g></g>` +
          `<circle cx="305" cy="280" r="20" fill="none" stroke="#f59e0b" stroke-width="4"${A("fade@3+0.5 out@8+0.5")}/>` +
          S.label(140, 50, "Left hand on left grip", { a: "fade@1+0.5", size: 15 }) +
          S.label(140, 240, "Right foot presses lever", { a: "fade@3.5+0.5", size: 15 }) +
          arrow(230, 150, 130, 150, "fade@7+0.5") +
          S.label(480, 60, "Right hand: frame under seat", { a: "fade@6+0.5", size: 15 }) +
          S.label(480, 100, "Pull backwards onto the stand", { a: "fade@7.5+0.5", size: 15 }), "#f1f5f9"),
      },
      {
        id: "side-release", title: "Releasing the side stand",
        text: "First check around the bike for obstacles. Stand on the left, both hands on the handlebar, and straighten it. Lift the bike upright, hold the front brake, then guide the side stand up towards the rear with your right foot.",
        visual: () => S.split(
          `<rect width="320" height="300" fill="#f1f5f9"/><rect y="300" width="320" height="60" fill="#94a3b8"/>
           <g transform="translate(170 300) scale(.95)">${sideBike({ stand: "side" })}</g>` +
          `<circle cx="146" cy="285" r="22" fill="none" stroke="#f59e0b" stroke-width="4"${A("pulse@9+4")}/>` +
          arrow(140, 330, 70, 330, "fade@9+0.5"),
          "Side stand up", ["Check around the bike for obstacles", "Stand on the left; both hands; straighten handlebar", "Lift upright, front brake on", "Right foot guides the stand to the rear"], { gap: 2.6 }),
      },
      {
        id: "side-set", title: "Parking on the side stand",
        text: "To park, hold the handlebar with the front brake on and the bike upright. Push the side stand fully down with your right foot. Slowly lean the bike onto it, turn the handlebar fully left, then release the brake.",
        visual: () => S.split(
          `<rect width="320" height="300" fill="#f1f5f9"/><rect y="300" width="320" height="60" fill="#94a3b8"/>
           <g transform="translate(170 300) rotate(-6) scale(.95)">${sideBike({ stand: "side", color: "#2563eb" })}</g>` +
          `<circle cx="145" cy="285" r="22" fill="none" stroke="#f59e0b" stroke-width="4"${A("pulse@3+4")}/>`,
          "Side stand down", ["Both hands, front brake on, bike upright", "Right foot pushes stand fully down", "Lean the bike slowly onto the stand", "Handlebar fully left, then release the brake"], { gap: 2.8 }),
      },
      {
        id: "checks-why", title: "Pre-riding checks",
        text: "Pre-riding checks take a few minutes and should be done before every ride, to cut the chance of a breakdown or emergency. Your bike's official manual is the best guide.",
        visual: () => S.fact("Every ride", "A few minutes of checks", "Fewer breakdowns and emergencies. The manufacturer's manual is the best source for your bike.", { bg: "bg-emerald-50", color: "text-emerald-600" }),
      },
      {
        id: "checks-list", title: "Fuel, tyres, controls, lights, horn",
        text: "Enough fuel for the trip, fuel valve on. Tyres free of punctures, damage, wear and low pressure. Throttle, clutch and both brakes working. Headlamp, hazard lights, turn signals, tail and brake lamps all on. And a light press of the horn.",
        visual: () => S.points("The quick walk-round", [
          { t: "Fuel: enough for the journey; fuel valve turned on", icon: "⛽" },
          { t: "Tyres: no punctures, damage, under-inflation or worn tread", icon: "🛞" },
          { t: "Controls: throttle, clutch, front and rear brakes", icon: "🎛️" },
          { t: "Lights: headlamp, hazard, turn signals, tail, brake lamp", icon: "💡" },
          { t: "Horn: press lightly to test", icon: "📯" },
        ], { gap: 2.6 }),
      },
      {
        id: "tread", title: "Worn tyres",
        text: "A tyre counts as worn out when its tread depth is less than 1.6 millimetres. Ride on worn tread and you lose grip, so check it before you set off.",
        say: "A tyre counts as worn out when its tread depth is less than one point six millimetres. Ride on worn tread and you lose grip, so check it before you set off.",
        visual: () => S.split(tread(), "Tread depth", ["Less than 1.6 mm = worn out", "Also check for punctures, damage and low pressure"], { bg: "#f8fafc" }),
      },
      {
        id: "oil-chain", title: "Engine oil and chain",
        text: "Engine oil should be between the high and low marks; top up if low. Drive-chain slack should be no more than 20 millimetres. A loose chain can slip off, tangle with the rear wheel and lock it.",
        visual: () => S.fact("≤ 20 mm", "Maximum drive-chain slack", "Engine oil between the high and low marks. A loose chain can slip off, tangle with the rear wheel and lock it.", { bg: "bg-amber-50" }),
      },
      {
        id: "brakes-clutch", title: "Brakes and clutch free play",
        text: "Test both brakes and check the brake fluid level. Free play on the brake lever and pedal should be 15 to 20 millimetres; on the clutch lever, 10 to 20. Wrong clutch free play makes gear changes difficult.",
        visual: () => S.compare("Free play to check", [
          { h: "Front brake lever", tone: "info", items: ["15–20 mm", "Also check brake fluid level"] },
          { h: "Rear brake pedal", tone: "info", items: ["15–20 mm"] },
          { h: "Clutch lever", tone: "good", items: ["10–20 mm", "Wrong free play = hard gear changes"] },
        ]),
      },
      {
        id: "stuck-throttle", title: "If the throttle sticks",
        text: "Here's a scenario. You're riding in traffic and the throttle jams open. Don't panic: pull in the clutch lever straight away, switch off the engine, and brake.",
        visual: () => S.points("Throttle stuck open?", [
          { t: "1. Pull in the clutch lever immediately", icon: "✋" },
          { t: "2. Switch off the engine", icon: "🔌" },
          { t: "3. Apply the brakes", icon: "🛑" },
        ], { gap: 1.8 }),
      },
      {
        id: "mirrors", title: "Setting your mirrors",
        text: "Adjust each mirror until you can just see the tip of your shoulder along its lower edge. Don't adjust them while the bike is on the main stand, because the angle won't match how you sit when riding.",
        visual: () => S.split(mirror(), "Mirror check", ["Tip of your shoulder at the lower edge", "Never adjust while on the main stand"], { bg: "#e2e8f0" }),
      },
      {
        id: "route", title: "Planning your route",
        text: "Plan your route, avoid congested roads and peak hours, and allow plenty of time so you ride calmly. Use radio or smartphone traffic news and electronic signboards to avoid jams.",
        visual: () => S.points("Plan the trip", [
          { t: "Plan your route before setting out", icon: "🗺️" },
          { t: "Avoid congested roads and peak hours", icon: "🚦" },
          { t: "Leave plenty of time: less anxious, more patient", icon: "⏰" },
          { t: "Radio or smartphone traffic news: avoid jams and accidents", icon: "📻" },
          { t: "Check electronic signboards and react to them", icon: "🪧" },
        ], { gap: 2.2 }),
      },
      {
        id: "recap", title: "Recap",
        text: "Recap: approved, fastened helmet for rider and pillion. Bright clothing, gloves and boots. Elbows about 120 degrees, close to the tank. Tread under 1.6 millimetres is worn; chain slack up to 20; brake free play 15 to 20; clutch 10 to 20.",
        visual: () => S.points("Recap", [
          { t: "Approved helmet, strap fastened: rider and pillion", icon: "⛑️" },
          { t: "Bright clothes, gloves, proper boots; no sandals", icon: "🧥" },
          { t: "Look ahead, elbows ~120°, close to the tank, knees grip", icon: "🏍️" },
          { t: "Tread under 1.6 mm = worn · chain slack max 20 mm", icon: "🔧" },
          { t: "Brake free play 15–20 mm · clutch 10–20 mm", icon: "📏" },
        ], { gap: 2.2 }),
      },
    ],
    checkpoints: [
      { after: "recap",
        q: "How much slack should a motorcycle's drive chain have, at most?",
        o: ["5 mm", "10 mm", "20 mm", "40 mm"], a: 2,
        e: "The slack should not be more than 20 mm. A looser chain can come off the drive gear and lock the rear wheel.",
        ref: "RTT p.25" },
    ],
    cards: [
      { f: "Who must wear an approved helmet?", b: "Every rider and pillion (legal requirement under the Road Traffic Act). Male Sikhs wearing a turban are exempt.", ref: "RTT p.19" },
      { f: "Helmet chin strap", b: "Must be properly fastened under the chin. Riding with it unfastened is illegal.", ref: "RTT p.19" },
      { f: "Riding in the dark: helmet and clothing?", b: "A white helmet and reflective clothing.", ref: "RTT p.19" },
      { f: "Visor badly scratched?", b: "Replace it: it distorts your view and causes glare and dazzle.", ref: "RTT p.20" },
      { f: "Why avoid sandals or slippers?", b: "Your feet can get caught by the gear lever, and they protect poorly.", ref: "RTT p.20" },
      { f: "Elbow angle in a good posture", b: "Slightly bent, about 120°, with arms relaxed.", ref: "RTT p.20" },
      { f: "Where do your feet rest?", b: "Arches on the footrests, toes straight ahead, covering the gear lever and brake pedal.", ref: "RTT p.20" },
      { f: "Main stand advantages", b: "Holds the bike's weight itself; easy chain cleaning and lubrication; fits narrow spaces.", ref: "RTT p.22" },
      { f: "After parking on the side stand, turn the handlebar…", b: "All the way to the left, then release the front brake.", ref: "RTT p.24" },
      { f: "Worn-out tyre tread", b: "Tread depth less than 1.6 mm.", ref: "RTT p.25" },
      { f: "Maximum chain slack", b: "20 mm.", ref: "RTT p.25" },
      { f: "Brake lever / pedal free play", b: "15–20 mm.", ref: "RTT p.26" },
      { f: "Clutch lever free play", b: "10–20 mm.", ref: "RTT p.26" },
      { f: "Mirror adjustment", b: "Tip of your shoulder visible at the mirror's lower edge. Don't adjust on the main stand.", ref: "RTT p.26" },
    ],
    questions: [
      { q: "Which statement about safety helmets is correct?",
        o: ["Only the rider needs an approved helmet; the pillion is optional", "Riding with the helmet strap unfastened is illegal", "Any helmet is fine as long as it is comfortable", "The chin strap only needs fastening on expressways"], a: 1,
        e: "Both rider and pillion must wear an approved helmet, and it must be fastened correctly under the chin. A loose strap is illegal and the helmet could come off in a crash.",
        ref: "RTT p.19", see: "helmet-fit" },
      { q: "Where do injured motorcyclists most often suffer their injuries?",
        o: ["The chest, and the arms and legs", "The feet only", "The back of the neck only", "The hands only"], a: 0,
        e: "Most injuries are to the chest area, where the vital organs are, and to the upper and lower limbs.",
        ref: "RTT p.19", see: "why-gear" },
      { q: "Why should you avoid baggy or flared trousers when riding?",
        o: ["They make you less visible", "They can interfere with operating the controls", "They are not allowed by law", "They make the helmet uncomfortable"], a: 1,
        e: "Loose, flared trouser legs can catch on or get in the way of the motorcycle's controls.",
        ref: "RTT p.20", see: "clothes-gloves" },
      { q: "In a correct riding posture, where should your eyes be?",
        o: ["On the front wheel", "On the speedometer", "Far and wide ahead", "On the mirrors most of the time"], a: 2,
        e: "Look far and wide ahead to read the traffic. Looking down at the front wheel upsets your balance.",
        ref: "RTT p.20", see: "posture" },
      { q: "Why should your feet cover the gear lever and brake pedal while riding?",
        o: ["To reduce your reaction time when braking", "To keep your feet warm", "To stop the chain from slipping", "So the side stand can't drop"], a: 0,
        e: "With toes pointing ahead and feet covering the controls, you can brake more quickly.",
        ref: "RTT p.20", see: "feet" },
      { q: "When you dismount, which foot is supporting the motorcycle?",
        o: ["The right foot", "Neither: the side stand supports it", "Both feet equally", "The left foot"], a: 3,
        e: "Your left foot holds the bike up as you get off, so keep the bike upright with the front brake applied, or it may fall.",
        ref: "RTT p.22", see: "dismounting" },
      { q: "What is an advantage of parking on the main stand rather than the side stand?",
        o: ["It is quicker to use", "It lets you fit the bike into a narrow space, such as within parking lot markings", "It makes the bike lean so it can't roll", "It is used to adjust the mirrors"], a: 1,
        e: "The main stand holds the bike upright by itself, which makes chain care easy and lets the bike fit into tight spaces. The side stand is the quicker one.",
        ref: "RTT p.22", see: "stands" },
      { q: "You have just lowered your motorcycle off its main stand. What should you do next?",
        o: ["Apply the front brake and lean the bike slightly towards you", "Release the handlebar and step back", "Push down the side stand with your left foot", "Start the engine immediately"], a: 0,
        e: "Once off the stand, apply the front brake so it can't roll forward, and lean it slightly towards you.",
        ref: "RTT p.23", see: "main-down" },
      { q: "When parking on the side stand, what is the last step after the bike is leaning on the stand?",
        o: ["Turn the handlebar fully right and keep the brake on", "Lift the stand with your right foot", "Turn the handlebar all the way to the left and release the front brake", "Put the bike on the main stand as well"], a: 2,
        e: "Once the side stand is touching the ground, turn the handlebar fully left, then release the front brake.",
        ref: "RTT p.24", see: "side-set" },
      { q: "During your pre-riding check, a tyre's tread is 1.2 mm deep. What does this mean?",
        o: ["The tyre is fine for normal riding", "It only matters on wet roads", "The tyre needs more air", "The tread is worn out"], a: 3,
        e: "Tread depth of less than 1.6 mm counts as worn out.",
        ref: "RTT p.25", see: "tread" },
      { q: "During your checks you find the clutch lever has far too much free play. What problem can this cause?",
        o: ["Changing gears becomes difficult", "The headlamp will flicker", "The chain slack increases", "The front brake will lock"], a: 0,
        e: "Clutch lever free play should be 10–20 mm. Too much or too little makes gear changes difficult. (15–20 mm is the figure for the brakes.)",
        ref: "RTT p.26", see: "brakes-clutch" },
      { q: "How should your mirrors be adjusted?",
        o: ["While the bike is on its main stand, so it is steady", "So that the tip of your shoulder shows at the lower edge of each mirror", "So you can see the whole of your arm", "Pointing at the road surface just behind the bike"], a: 1,
        e: "Set them so the tip of your shoulder is just visible at the lower edge, and don't adjust them on the main stand.",
        ref: "RTT p.26", see: "mirrors" },
    ],
  });
})();
