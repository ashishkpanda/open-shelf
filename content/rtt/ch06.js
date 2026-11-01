(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const ME = "#7c3aed";
  // Motorcycle seen from above, pointing right, a little bigger than S.bike(), with optional indicators / brake light.
  const moto = (c = ME, o = {}) => `<g transform="scale(1.4)">${S.bike(c)}
    ${o.indicate ? `<g data-a="blink@0+999"><circle cx="12" cy="${o.indicate === "left" ? -6 : 6}" r="2.6" fill="#f59e0b"/>
      <circle cx="-13" cy="${o.indicate === "left" ? -6 : 6}" r="2.6" fill="#f59e0b"/></g>` : ""}
    ${o.brake ? `<rect x="-16.5" y="-2" width="3" height="4" fill="#ef4444"/>` : ""}</g>`;

  // A vehicle that travels several legs, pausing between them. legs: [{ d, t: [start, duration], v }]
  function trip(id, legs) {
    return legs.map((L, i) => {
      const from = i === 0 ? 0 : L.t[0];
      const to = i < legs.length - 1 ? legs[i + 1].t[0] : 999;
      return S.route(`${id}${i}`, L.d) + S.mover(`${id}${i}`, L.v, `show@${from}+${+(to - from).toFixed(2)} move@${L.t[0]}+${L.t[1]}`);
    }).join("");
  }

  // roadside lamp post (base at x,y)
  const lamp = (x, y) => `<g transform="translate(${x} ${y})">
    <rect x="-3" y="-70" width="6" height="70" fill="#334155"/>
    <path d="M0 -70 Q0 -82 14 -82" stroke="#334155" stroke-width="5" fill="none"/>
    <rect x="10" y="-86" width="16" height="7" rx="3" fill="#fde047" stroke="#334155"/>
    <circle r="6" fill="#334155"/></g>`;
  // traffic light head seen from the side of the road
  const tlight = (x, y, lit = "red") => `<g transform="translate(${x} ${y})">
    <rect x="-3" y="0" width="6" height="40" fill="#334155"/>
    <rect x="-11" y="-46" width="22" height="50" rx="4" fill="#1e293b"/>
    <circle cy="-34" r="6" fill="${lit === "red" ? "#ef4444" : "#475569"}"/>
    <circle cy="-20" r="6" fill="${lit === "amber" ? "#f59e0b" : "#475569"}"/>
    <circle cy="-6" r="6" fill="${lit === "green" ? "#22c55e" : "#475569"}"/></g>`;
  const bang = () => `<polygon points="0,-22 6,-8 22,-10 10,2 18,18 2,10 -10,22 -8,6 -22,0 -8,-6" fill="#f97316" stroke="#b91c1c" stroke-width="2"/>`;
  const hazard = () => `<g transform="scale(.42)">${sign.warning(`<text y="26" text-anchor="middle" font-size="44" font-weight="900" stroke="none">!</text>`)}</g>`;
  const gapMark = (x1, x2, y, txt, spec) => `<g${A(spec)}>
    <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#0f172a" stroke-width="2"/>
    <line x1="${x1}" y1="${y - 6}" x2="${x1}" y2="${y + 6}" stroke="#0f172a" stroke-width="2"/>
    <line x1="${x2}" y1="${y - 6}" x2="${x2}" y2="${y + 6}" stroke="#0f172a" stroke-width="2"/>
    <text x="${(x1 + x2) / 2}" y="${y + 22}" font-size="14" font-weight="800" fill="#0f172a" text-anchor="middle" ${FONT}>${txt}</text></g>`;

  // Instrument panel for the "starting the engine" scene (320x360 split)
  const dash = () => `
    <rect x="30" y="40" width="260" height="150" rx="70" fill="#1e293b"/>
    <circle cx="160" cy="115" r="58" fill="#0f172a" stroke="#64748b" stroke-width="3"/>
    ${[...Array(9)].map((_, i) => { const a = (200 + i * 17.5) * Math.PI / 180; return `<line x1="${(160 + 46 * Math.cos(a)).toFixed(1)}" y1="${(115 + 46 * Math.sin(a)).toFixed(1)}" x2="${(160 + 54 * Math.cos(a)).toFixed(1)}" y2="${(115 + 54 * Math.sin(a)).toFixed(1)}" stroke="#e2e8f0" stroke-width="2"/>`; }).join("")}
    <line x1="160" y1="115" x2="122" y2="140" stroke="#ef4444" stroke-width="3"/>
    <text x="160" y="160" font-size="11" fill="#94a3b8" text-anchor="middle" ${FONT}>x1000 rpm</text>
    <g${A("pop@1+0.5")}><circle cx="62" cy="80" r="14" fill="#22c55e"/><text x="62" y="86" font-size="16" font-weight="900" fill="#fff" text-anchor="middle" ${FONT}>N</text></g>
    <text x="62" y="112" font-size="11" font-weight="700" fill="#bbf7d0" text-anchor="middle" ${FONT}${A("fade@1.4+0.4")}>neutral</text>
    <rect x="86" y="230" width="148" height="70" rx="12" fill="#334155"/>
    <rect x="104" y="244" width="40" height="42" rx="6" fill="#dc2626"/>
    <text x="124" y="270" font-size="11" font-weight="800" fill="#fff" text-anchor="middle" ${FONT}>STOP</text>
    <text x="196" y="262" font-size="13" font-weight="800" fill="#fde68a" ${FONT}${A("fade@3+0.4")}>RUN ✓</text>
    <text x="160" y="330" font-size="14" font-weight="700" fill="#334155" text-anchor="middle" ${FONT}>engine-stop switch</text>`;

  // Clutch lever with positions A (pulled in), B (biting point), C (fully released)
  const clutch = () => {
    const lever = (deg, col, spec) => `<g transform="translate(70 180) rotate(${deg})"${A(spec)}>
      <rect x="0" y="-7" width="200" height="14" rx="7" fill="${col}"/></g>`;
    return `<rect x="20" y="100" width="280" height="26" rx="13" fill="#1f2937"/>
      <rect x="200" y="96" width="100" height="34" rx="12" fill="#111827"/>
      <circle cx="70" cy="180" r="12" fill="#475569"/>
      ${lever(-12, "#64748b", "fade@0.2+0.3")}
      ${lever(6, "#f59e0b", "fade@2+0.4")}
      ${lever(22, "#22c55e", "fade@4.5+0.4")}
      <text x="282" y="150" font-size="18" font-weight="900" fill="#334155" ${FONT}${A("fade@0.6+0.4")}>A</text>
      <text x="282" y="216" font-size="18" font-weight="900" fill="#b45309" ${FONT}${A("fade@2.2+0.4")}>B</text>
      <text x="270" y="275" font-size="18" font-weight="900" fill="#15803d" ${FONT}${A("fade@4.7+0.4")}>C</text>
      <text x="160" y="320" font-size="14" font-weight="700" fill="#334155" text-anchor="middle" ${FONT}>clutch lever (left handlebar)</text>`;
  };

  // RTT p.44 chart: [km/h, reaction m, braking m]
  const SD = [[20, 6, 3], [30, 9, 6], [40, 11, 11], [50, 14, 18], [60, 17, 27], [70, 19, 39], [80, 22, 54], [90, 25, 68], [100, 28, 84]];
  const stopChart = () => {
    const k = 3.9, x0 = 86;
    let g = `<text x="20" y="30" font-size="15" font-weight="700" fill="#334155" ${FONT}>km/h</text>
      <rect x="150" y="17" width="16" height="16" fill="#facc15"/><text x="172" y="30" font-size="15" font-weight="700" fill="#334155" ${FONT}>Reaction</text>
      <text x="252" y="30" font-size="16" font-weight="800" fill="#334155" ${FONT}>+</text>
      <rect x="272" y="17" width="16" height="16" fill="#3b82f6"/><text x="294" y="30" font-size="15" font-weight="700" fill="#334155" ${FONT}>Braking</text>
      <text x="372" y="30" font-size="16" font-weight="800" fill="#334155" ${FONT}>= Stopping distance</text>`;
    SD.forEach(([v, r, b], i) => {
      const y = 62 + i * 33, t = 1 + i * 1.1, xr = x0 + r * k, xb = xr + b * k;
      g += `<text x="58" y="${y + 6}" font-size="16" font-weight="800" fill="#0f172a" text-anchor="end" ${FONT}>${v}</text>
        <line x1="${x0}" y1="${y}" x2="${xr}" y2="${y}" stroke="#facc15" stroke-width="24"${A(`draw@${t.toFixed(1)}+0.5`)}/>
        <line x1="${xr}" y1="${y}" x2="${xb}" y2="${y}" stroke="#3b82f6" stroke-width="24"${A(`draw@${(t + 0.5).toFixed(1)}+0.6`)}/>
        <text x="${(x0 + xr) / 2}" y="${y + 5}" font-size="12" font-weight="800" fill="#713f12" text-anchor="middle" ${FONT}${A(`fade@${(t + 0.4).toFixed(1)}+0.3`)}>${r}</text>
        <text x="${(xr + xb) / 2}" y="${y + 5}" font-size="12" font-weight="800" fill="#fff" text-anchor="middle" ${FONT}${A(`fade@${(t + 1).toFixed(1)}+0.3`)}>${b}</text>
        <text x="${xb + 10}" y="${y + 6}" font-size="16" font-weight="800" fill="#0f172a" ${FONT}${A(`pop@${(t + 1.1).toFixed(1)}+0.4`)}>${r + b} m</text>`;
    });
    return S.svg(g, "#ffffff");
  };

  SGDT.addChapter("rtt", {
    n: 6,
    title: "Moving off, stopping, speed & following distance",
    pages: "39–44",
    summary: "The step-by-step routine for moving off and stopping a motorcycle, parking it securely, the three- and six-second rules, and how reaction and braking distance add up to your stopping distance.",
    targetMin: 6,

    scenes: [
      { id: "intro", title: "Chapter 6",
        text: "In this chapter we'll walk through moving off and stopping your motorcycle the proper way, step by step. Then we'll look at keeping a safe gap, and how far you really need to stop.",
        visual: () => S.title("Chapter 6", "Moving off, stopping & safe gaps", "Starting up · biting point · stopping and parking · three- and six-second rules · stopping distance") },

      { id: "start-engine", title: "Mirrors and starting the engine",
        text: "Sit on the bike first and set the mirrors so you can see clearly behind you. Turn the ignition on and every indicator lamp lights up. Make sure the green N, the neutral lamp, is on, so you're not in gear. Check the red engine-stop switch is at RUN, then press the starter button.",
        visual: () => S.split(dash(),
          "Before you start", ["Seated, adjust both mirrors", "Ignition on: green N means neutral", "Engine-stop switch at RUN", "Press the starter button"], { start: 1.5, gap: 3 }) },

      { id: "signal-feet", title: "Signal, then get ready",
        text: "Once the engine is running, signal right to show you're about to pull away from the kerb. Now put your right foot down and your left foot on its foot rest, ready for the gear pedal. Hold the front brake so the bike can't roll, and check it's safe before you put your foot down.",
        visual: () => S.points("Getting ready to move", [
          { t: "Engine running: signal RIGHT", icon: "➡️" },
          { t: "Right foot down, left foot on the left foot rest", icon: "🦶" },
          { t: "Hold the front brake so the bike can't roll", icon: "✋" },
          { t: "Check it's safe before putting a foot down", icon: "👀" }], { gap: 3 }) },

      { id: "first-gear", title: "Into first gear",
        text: "Pull the clutch lever in and press the gear pedal down. That takes you from neutral into first gear, and the green N light goes out. Then swap feet again: left foot on the ground, right foot back on its foot rest.",
        visual: () => S.compare("Selecting first gear", [
          { h: "Do this", tone: "info", items: ["Pull in the clutch lever", "Press the gear pedal down", "Neutral → first gear"] },
          { h: "You'll see / then", tone: "good", items: ["Green N light goes off", "Left foot down to the ground", "Right foot on the right foot rest"] }], { gap: 3 }) },

      { id: "throttle", title: "Open the throttle",
        text: "Twist the throttle a little and hold the engine at about two to three thousand rpm. If the revs are too low, the engine will stall.",
        say: "Twist the throttle a little and hold the engine at about two thousand to three thousand r p m. If the revs are too low, the engine will stall.",
        visual: () => S.fact("2,000–3,000 rpm", "Hold the engine here as you open the throttle", "Too few revs and the engine will stall.", { bg: "bg-violet-50", color: "text-violet-600" }) },

      { id: "biting-point", title: "Finding the biting point",
        text: "Keep the throttle steady and let the clutch out slowly from A to B. The engine note dips slightly: that's the biting point, or half-clutch. Release the rear brake, then ease the lever out gradually to C.",
        dur: 17,
        visual: () => S.split(clutch(),
          "Biting point", ["A: lever pulled in", "B: revs dip slightly = biting point (half-clutch)", "Release the rear brake", "C: lever fully out, gradually"], { start: 1, gap: 2.4 }) },

      { id: "clutch-care", title: "Go easy on the clutch",
        text: "Two warnings. Let the clutch lever go suddenly and the engine will stall. And riding on half-clutch for a long time wears out the clutch linings faster.",
        visual: () => S.compare("Clutch control", [
          { h: "Sudden release", tone: "bad", items: ["Engine stalls"] },
          { h: "Long spells on half-clutch", tone: "bad", items: ["Clutch linings wear out faster"] }], { gap: 2.5 }) },

      { id: "move-off-demo", title: "Moving off safely", dur: 17,
        text: "Last step: check for safety. Look for anything coming, here a car from behind. Let it pass, then release the brakes, let the clutch out gradually, keep the throttle steady and pull away.",
        visual: () => S.grass(
          S.roadH(190, 130) + `<rect x="0" y="112" width="640" height="14" fill="#94a3b8"/>` +
          S.route("cp", "M-60 158 L700 158") + S.mover("cp", S.car("#f59e0b"), "move@1.5+4.5") +
          trip("mo", [
            { d: "M150 140 L151 140", t: [0, 0.1], v: moto(ME, { indicate: "right", brake: true }) },
            { d: "M151 140 C220 140 240 158 300 158 L700 158", t: [7, 6], v: moto(ME, { indicate: "right" }) }]) +
          S.label(330, 50, "Signal right, look back and ahead", { a: "show@0.5+2.5" }) +
          S.label(330, 50, "Car coming: wait", { a: "show@3+3.2", bg: "#b91c1c" }) +
          S.label(330, 50, "Clear: ease out the clutch, move off", { a: "fade@6.2+0.4", bg: "#15803d" }) +
          S.tick(150, 300, "pop@7+0.4")) },

      { id: "stop-behind", title: "Stopping behind a vehicle", dur: 12,
        text: "When you stop behind a vehicle that's standing still, leave a gap of about one motorcycle length in front of you.",
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.at(470, 150, S.car("#64748b", { brake: true }), "") +
          S.route("sb", "M-40 150 L390 150") + S.mover("sb", moto(ME, { brake: true }), "move@0.5+4.5") +
          gapMark(410, 448, 112, "≈ 1 motorcycle length", "fade@5.3+0.5") +
          S.label(320, 280, "Leave about a motorcycle length", { a: "fade@6+0.5", bg: "#15803d" })) },

      { id: "stop-side", title: "Stopping at the roadside", dur: 25,
        text: "Pulling in at the side of the road? Know your speed and how much room you have. Check ahead, check your mirrors, signal left, and look over your left shoulder for the blind spot. Move left and close the throttle. Brake smoothly with both brakes, pull the clutch fully in just before you stop, and keep braking until you're completely stopped.",
        visual: () => S.grass(
          S.roadH(190, 130) + `<rect x="0" y="112" width="640" height="14" fill="#94a3b8"/>` +
          trip("ss", [
            { d: "M-40 158 L200 158", t: [0.2, 5], v: moto(ME) },
            { d: "M200 158 L260 158", t: [5.2, 3], v: moto(ME, { indicate: "left" }) },
            { d: "M260 158 C320 158 330 140 380 140 L420 140", t: [8.4, 5], v: moto(ME, { indicate: "left" }) },
            { d: "M420 140 L540 140", t: [13.5, 7], v: moto(ME, { indicate: "left", brake: true }) }]) +
          S.label(320, 50, "A  Check ahead   B  Check mirrors", { a: "show@0.3+4.9" }) +
          S.label(320, 50, "C  Signal left   D  Left blind spot", { a: "show@5.2+3.2" }) +
          S.label(320, 50, "E  Move left   F  Close the throttle", { a: "show@8.4+5.1" }) +
          S.label(320, 50, "G  Both brakes, smoothly", { a: "show@13.5+3" }) +
          S.label(320, 50, "H  Clutch in fully just before stopping", { a: "show@16.5+3" }) +
          S.label(320, 50, "I  Keep braking until fully stopped", { a: "fade@19.5+0.4" }) +
          S.tick(540, 290, "pop@20.5+0.4")) },

      { id: "after-stop", title: "Once you've stopped",
        text: "Now settle the bike. Take your right foot off the rear brake pedal and put it down, with your left foot on its peg, checking it's safe first. Tap the gear pedal lightly into neutral. Too hard a tap and you may land in first gear instead.",
        visual: () => S.points("After a complete stop", [
          { t: "Right foot off the rear brake and down to the ground", icon: "🦶" },
          { t: "Left foot on its peg (check it's safe first)", icon: "👀" },
          { t: "Tap the gear pedal LIGHTLY into neutral", icon: "🅽" },
          { t: "Too hard a tap may select first gear", icon: "⚠️" }], { gap: 2.8 }) },

      { id: "dismount", title: "Switching off and getting off",
        text: "Switch the engine off before you get off. With both brakes on, check around you, especially behind for traffic and people. Then, holding the front brake, get off on the left side and put the bike on its main stand or side stand.",
        visual: () => S.points("Leaving the bike", [
          { t: "Switch off the engine before dismounting", icon: "🔑" },
          { t: "Both brakes on; check around and behind you", icon: "👀" },
          { t: "Front brake held, dismount to the LEFT", icon: "⬅️" },
          { t: "Set the main stand or side stand", icon: "🅿️" }], { gap: 2.8 }) },

      { id: "steering-lock", title: "Lock the steering",
        text: "When you park, lock the steering to help stop theft. Turn the handlebar fully to the left, push the key in and turn it to LOCK, wiggling the handlebar if it won't engage. Then take the key out.",
        visual: () => S.split(
          `<circle cx="160" cy="150" r="80" fill="#1e293b"/><circle cx="160" cy="150" r="22" fill="#94a3b8"/>
           <rect x="154" y="100" width="12" height="70" rx="4" fill="#e2e8f0"${A("fade@0.6+0.4")}/>
           <text x="160" y="58" font-size="15" font-weight="800" fill="#334155" text-anchor="middle" ${FONT}>ON</text>
           <text x="252" y="156" font-size="15" font-weight="800" fill="#334155" ${FONT}>OFF</text>
           <text x="160" y="258" font-size="15" font-weight="800" fill="#b91c1c" text-anchor="middle" ${FONT}${A("pulse@4+3")}>LOCK</text>
           <path d="M160 100 A50 50 0 1 0 160 200" stroke="#f59e0b" stroke-width="4" fill="none"${A("draw@3+1.5")}/>
           <text x="160" y="320" font-size="14" font-weight="700" fill="#334155" text-anchor="middle" ${FONT}>ignition switch</text>`,
          "Steering lock", ["Handlebar turned fully LEFT", "Push the key down, turn to LOCK", "Jiggle the bars if it's stiff", "Remove the key"], { start: 1.5, gap: 2.4 }) },

      { id: "three-second", title: "The three-second rule",
        text: "Now, keeping a safe gap. When the vehicle ahead passes a fixed point, like a lamp post, say to yourself: one-thousand-and-one, one-thousand-and-two, one-thousand-and-three. That's three seconds. Reach the post before you finish, and you're too close, so slow down. It works for any vehicle, at any speed, in good weather.",
        visual: () => S.fact("3 seconds", "Minimum gap in good weather", "“One-thousand-and-one, one-thousand-and-two, one-thousand-and-three.” Formerly called the two-second rule.", { bg: "bg-violet-50", color: "text-violet-600" }) },

      { id: "three-second-demo", title: "Counting the gap", dur: 14,
        text: "Watch. The car passes the lamp post and we count. All three phrases are done before the motorcycle reaches the post, so the rider is at a safe following distance.",
        visual: () => S.grass(
          S.roadH(220, 100, { centre: false }) + lamp(350, 166) +
          S.route("ts", "M-60 220 L760 220") +
          S.mover("ts", S.car("#f59e0b"), "move@0.5+8") +
          S.mover("ts", moto(ME), "move@4.2+8") +
          S.label(320, 40, "one-thousand-and-one…", { a: "show@4.5+1", size: 20 }) +
          S.label(320, 40, "one-thousand-and-two…", { a: "show@5.5+1", size: 20 }) +
          S.label(320, 40, "one-thousand-and-three!", { a: "show@6.5+1.3", size: 20 }) +
          S.label(320, 40, "Finished before the bike reached the post", { a: "fade@7.8+0.4", size: 17, bg: "#15803d" }) +
          S.tick(320, 320, "pop@8+0.4")) },

      { id: "six-second", title: "The six-second rule",
        text: "Sometimes three seconds isn't enough. Double it to six seconds when someone is tailgating you, when the driver ahead is tailgating someone else, behind a large or heavy vehicle, in poor conditions like a wet road, at night, in poor visibility or with a heavy load, and when you're physically or mentally worn out.",
        visual: () => S.points("Leave 6 seconds (it used to be 4) when…", [
          { t: "You're being tailgated", icon: "🚗" },
          { t: "The driver ahead is tailgating someone", icon: "🚙" },
          { t: "You're behind a large or heavy vehicle", icon: "🚛" },
          { t: "Wet, slippery road, night, poor visibility, or a heavy load", icon: "🌧️" },
          { t: "You're physically or mentally worn out", icon: "😩" }], { gap: 2.6 }) },

      { id: "big-vehicle", title: "Too close to a big vehicle", dur: 19,
        text: "Stay well back from large vehicles. Ride too close and two things can go wrong. If the lorry stops suddenly, you may run into the back of it. And because it hides the traffic light, you might ride through a red light without realising.",
        visual: () => S.grass(
          S.roadH(180, 120) + tlight(560, 70, "red") +
          S.route("lv", "M200 150 L420 150") + S.mover("lv", `<g transform="scale(1.4)">${S.lorry()}</g>`, "move@0+4") +
          S.route("bk", "M60 150 L330 150") + S.mover("bk", moto(ME), "move@0+4") +
          `<line x1="340" y1="150" x2="560" y2="40" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 5"${A("draw@4.5+1")}/>` +
          S.cross(450, 112, "pop@5.5+0.4") +
          S.label(220, 270, "(a) Risk of a rear-end crash", { a: "fade@6.5+0.5", bg: "#b91c1c" }) +
          S.label(430, 320, "(b) You can't see the light", { a: "fade@9.5+0.5", bg: "#b91c1c" })) },

      { id: "stopping-parts", title: "What stopping distance is made of",
        text: "Stopping distance has two parts. Reaction distance is how far you travel from spotting danger until you get on the brake. The average rider takes about three-quarters of a second. Braking distance is how far you then travel until the bike stops. Both get longer the faster you go.",
        visual: () => S.compare("Stopping distance = reaction + braking", [
          { h: "Reaction distance", tone: "info", items: ["From seeing danger to braking", "Average reaction: ¾ of a second", "Grows with speed"] },
          { h: "Braking distance", tone: "info", items: ["From braking to standing still", "Depends on speed and road surface", "Grows with speed"] }], { gap: 3 }) },

      { id: "stopping-demo", title: "Stopping at 50 km/h", dur: 15,
        text: "At 50 kilometres per hour, you cover about 14 metres before you even start braking, then about 18 more while braking. That's roughly 32 metres in total.",
        say: "At fifty kilometres per hour, you cover about fourteen metres before you even start braking, then about eighteen more while braking. That's roughly thirty-two metres in total.",
        visual: () => S.grass(
          S.roadH(150, 90, { centre: false }) +
          S.at(598, 150, hazard(), "pop@0.6+0.4") +
          S.route("sd", "M60 150 L540 150") +
          S.mover("sd", moto(ME), "move@1+5.5 show@0+3.4") +
          S.mover("sd", moto(ME, { brake: true }), "move@1+5.5 show@3.4+99") +
          `<line x1="60" y1="230" x2="270" y2="230" stroke="#facc15" stroke-width="26"${A("draw@1+2.4")}/>
           <line x1="270" y1="230" x2="540" y2="230" stroke="#3b82f6" stroke-width="26"${A("draw@3.4+3")}/>` +
          S.text(165, 236, "Reaction 14 m", { size: 15, fill: "#713f12", a: "fade@2+0.5" }) +
          S.text(405, 236, "Braking 18 m", { size: 15, fill: "#fff", a: "fade@4.5+0.5" }) +
          S.label(320, 300, "At 50 km/h: about 32 m to stop", { a: "fade@7+0.5", size: 18 })) },

      { id: "stopping-chart", title: "Stopping distance and speed", dur: 22,
        text: "Here are the handbook's rough figures. At 30 km/h you need about 15 metres. At 60, about 44. At 100, about 112 metres: 28 to react and 84 to brake. Notice how braking distance grows much faster than reaction distance.",
        say: "Here are the handbook's rough figures. At thirty kilometres per hour you need about fifteen metres. At sixty, about forty-four. At a hundred, about a hundred and twelve metres: twenty-eight to react and eighty-four to brake. Notice how braking distance grows much faster than reaction distance.",
        visual: stopChart },

      { id: "braking-longer", title: "When braking takes longer",
        text: "Braking distance gets longer on a wet road, with worn tyre treads, and when the motorcycle is fully loaded. On a wet surface it can be double what it is on a good dry road.",
        visual: () => S.split(
          `<rect x="40" y="60" width="240" height="70" rx="10" fill="#475569"/>
           <rect x="40" y="200" width="240" height="70" rx="10" fill="#334155"/>
           <path d="M60 230 q10 -12 20 0 t20 0 M140 250 q10 -12 20 0 t20 0 M210 225 q10 -12 20 0 t20 0" stroke="#7dd3fc" stroke-width="3" fill="none"/>
           <line x1="60" y1="95" x2="160" y2="95" stroke="#3b82f6" stroke-width="18"${A("draw@0.8+0.8")}/>
           <line x1="60" y1="235" x2="260" y2="235" stroke="#3b82f6" stroke-width="18" opacity=".9"${A("draw@1.8+1.4")}/>
           <text x="160" y="50" font-size="16" font-weight="800" fill="#334155" text-anchor="middle" ${FONT}>Dry road</text>
           <text x="160" y="190" font-size="16" font-weight="800" fill="#0369a1" text-anchor="middle" ${FONT}>Wet road</text>
           <text x="160" y="310" font-size="22" font-weight="900" fill="#b91c1c" text-anchor="middle" ${FONT}${A("pop@3.4+0.5")}>up to 2× longer</text>`,
          "Longer braking distance", ["Wet road: may be double", "Worn tyre treads", "Fully loaded motorcycle"], { start: 3, gap: 2.4 }) },

      { id: "recap", title: "Recap",
        text: "Recap. Start in neutral, signal right, find the biting point gently and check before moving off. Stop about a motorcycle length behind others. Keep three seconds behind, six when conditions are worse. And stopping distance is reaction plus braking, about 32 metres at 50 km/h.",
        say: "Recap. Start in neutral, signal right, find the biting point gently and check before moving off. Stop about a motorcycle length behind others. Keep three seconds behind, six when conditions are worse. And stopping distance is reaction plus braking, about thirty-two metres at fifty kilometres per hour.",
        visual: () => S.points("Chapter 6 recap", [
          { t: "Green N, RUN, start, signal right, ease out the clutch", icon: "🏍️" },
          { t: "Stop about one motorcycle length behind", icon: "🛑" },
          { t: "3-second gap; 6 seconds in worse conditions", icon: "⏱️" },
          { t: "Stopping = reaction (¾ s) + braking", icon: "📏" },
          { t: "Wet road: braking distance may double", icon: "🌧️" }], { gap: 2.2 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "Which two parts add up to a motorcycle's stopping distance?",
        o: ["Mirror distance and signal distance", "Reaction distance and braking distance", "Following distance and braking distance", "Reaction distance and skidding distance"], a: 1,
        e: "Stopping distance is the ground covered while you react, plus the ground covered while the brakes bring you to a stop.",
        ref: "RTT p.44" },
    ],

    cards: [
      { f: "Ignition on: how do you know you're not in gear?", b: "The green neutral lamp (N) is lit.", ref: "RTT p.39" },
      { f: "Engine-stop switch position before starting?", b: "RUN.", ref: "RTT p.39" },
      { f: "Engine started at the kerb: which signal?", b: "Signal right to show you're moving off.", ref: "RTT p.39" },
      { f: "Engine speed when opening the throttle to move off?", b: "About 2,000–3,000 rpm. Too low and it stalls.", ref: "RTT p.40" },
      { f: "What is the biting point?", b: "The half-clutch point where the revs dip slightly as the clutch starts to take up drive.", ref: "RTT p.40" },
      { f: "Risks of poor clutch use?", b: "Sudden release stalls the engine; long periods on half-clutch wear the clutch linings faster.", ref: "RTT p.40" },
      { f: "Gap when stopping behind a stationary vehicle?", b: "About one motorcycle length.", ref: "RTT p.41" },
      { f: "Stopping at the roadside: when do you pull the clutch fully in?", b: "Just as the motorcycle is about to stop, then keep braking until it's fully stopped.", ref: "RTT p.41" },
      { f: "Which side do you dismount?", b: "The left, with the front brake applied, then set the main or side stand.", ref: "RTT p.42" },
      { f: "Locking the steering?", b: "Handlebar fully left, push the key down, turn to LOCK, remove the key.", ref: "RTT p.43" },
      { f: "The three-second rule?", b: "Count \"one-thousand-and-one… two… three\" after the vehicle ahead passes a fixed point. Reach it first = too close.", ref: "RTT p.43" },
      { f: "When do you use the six-second rule?", b: "Being tailgated · driver ahead tailgating · behind large/heavy vehicles · adverse conditions or heavy load · when worn out.", ref: "RTT p.43" },
      { f: "Average rider reaction time?", b: "About ¾ of a second.", ref: "RTT p.44" },
      { f: "Stopping distance at 50 km/h?", b: "About 32 m (14 m reaction + 18 m braking).", ref: "RTT p.44" },
    ],

    questions: [
      { q: "You turn the ignition on before starting. What tells you the motorcycle is not in gear?",
        o: ["The red engine-stop switch is lit", "The green neutral (N) lamp is on", "The rev counter reads zero", "The headlight comes on"], a: 1,
        e: "With the ignition on, a lit green N lamp confirms the gearbox is in neutral.", ref: "RTT p.39", see: "start-engine" },
      { q: "Before pressing the starter button, what position should the red engine-stop switch be in?",
        o: ["OFF", "LOCK", "Neutral", "RUN"], a: 3,
        e: "The engine-stop switch must be at RUN, or the engine won't start.", ref: "RTT p.39", see: "start-engine" },
      { q: "Your engine is running and you're ready to pull away from the kerb. What signal do you give?",
        o: ["Right signal", "Left signal", "Hazard lights", "No signal is needed"], a: 0,
        e: "Signal right to show other road users that you intend to move off from the kerbside.", ref: "RTT p.39", see: "signal-feet" },
      { q: "As you open the throttle to move off, roughly what engine speed should you hold?",
        o: ["500–1,000 rpm", "4,000–5,000 rpm", "2,000–3,000 rpm", "As high as possible"], a: 2,
        e: "Keep the engine around 2,000 to 3,000 rpm. If the revs drop too low, the engine stalls.", ref: "RTT p.40", see: "throttle" },
      { q: "While letting the clutch out, you notice the engine revs dip slightly. What have you reached?",
        o: ["Neutral", "The biting point", "Top gear", "The rev limit"], a: 1,
        e: "That slight dip in revs marks the biting point, also called half-clutch.", ref: "RTT p.40", see: "biting-point" },
      { q: "What is the effect of riding on half-clutch for long periods?",
        o: ["The clutch linings wear out faster", "The battery goes flat", "The brakes overheat", "The engine uses less fuel"], a: 0,
        e: "Holding the clutch at half-clutch for a long time makes the clutch linings wear out more quickly.", ref: "RTT p.40", see: "clutch-care" },
      { q: "What happens if you let go of the clutch lever suddenly when moving off?",
        o: ["The bike rolls backwards", "The gears change to neutral", "The front brake locks", "The engine stalls"], a: 3,
        e: "A sudden release of the clutch lever causes the engine to stall.", ref: "RTT p.40", see: "clutch-care" },
      { q: "You are stopping behind a vehicle that is not moving. About how much space should you leave?",
        o: ["About half a metre", "About one motorcycle length", "About five car lengths", "No gap, so others can't cut in"], a: 1,
        e: "Stop roughly one motorcycle length behind the stationary vehicle in front.", ref: "RTT p.41", see: "stop-behind" },
      { q: "When stopping at the side of the road, when should you pull the clutch lever in fully?",
        o: ["Before checking your mirrors", "As soon as you signal left", "As the motorcycle is about to stop", "After you have switched off the engine"], a: 2,
        e: "Pull the clutch fully in just as the bike is about to stop, and keep braking until it comes to a complete stop.", ref: "RTT p.41", see: "stop-side" },
      { q: "Why should you tap the gear pedal only lightly when selecting neutral after stopping?",
        o: ["Pressing hard may select first gear instead", "Pressing hard stalls the engine", "Pressing hard turns off the ignition", "Pressing hard locks the rear wheel"], a: 0,
        e: "Tap it gently: too firm a press can go past neutral into first gear.", ref: "RTT p.42", see: "after-stop" },
      { q: "How should you get off your motorcycle?",
        o: ["To the right, with the engine running", "To the left, with the rear brake released", "To whichever side is nearer the kerb, engine on", "To the left, with the front brake applied, after switching off"], a: 3,
        e: "Switch the engine off first, then dismount to the left while holding the front brake, and set the stand.", ref: "RTT p.42", see: "dismount" },
      { q: "When locking the steering to help prevent theft, which way do you turn the handlebar?",
        o: ["Straight ahead", "Fully to the right", "Fully to the left", "It doesn't matter"], a: 2,
        e: "Turn the handlebar all the way left, push the key down, turn it to LOCK and remove the key.", ref: "RTT p.43", see: "steering-lock" },
      { q: "Using the three-second rule, you reach the lamp post before you finish saying the count. What does this mean?",
        o: ["You're at a safe distance", "You should overtake", "You're following too closely and should slow down", "You should sound your horn"], a: 2,
        e: "If you get to the fixed point before finishing the count, the gap is too small, so ease off.", ref: "RTT p.43", see: "three-second-demo" },
      { q: "In which situation should you increase your following distance to six seconds?",
        o: ["Riding behind a large or heavy vehicle", "Riding on a dry road in daylight", "Riding behind another motorcycle in light traffic", "Riding at less than 40 km/h"], a: 0,
        e: "Large or heavy vehicles are one of the cases where the gap should go up to six seconds.", ref: "RTT p.44", see: "six-second" },
      { q: "About how long does the average rider take to react to an emergency?",
        o: ["¼ of a second", "¾ of a second", "2 seconds", "3 seconds"], a: 1,
        e: "The handbook gives an average reaction time of about three-quarters of a second.", ref: "RTT p.44", see: "stopping-parts" },
      { q: "Compared with a good dry road, how much longer may your braking distance be on a wet road?",
        o: ["About the same", "About 10% longer", "Up to double", "Up to ten times"], a: 2,
        e: "On a wet surface, braking distance can be twice as long as on a dry road.", ref: "RTT p.44", see: "braking-longer" },
    ],
  });
})();
