(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const bk = (color = "#7c3aed") => `<g transform="scale(1.5)">${S.bike(color)}</g>`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" font-weight="800" fill="${o.fill || "#0f172a"}" text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${SGDT.esc(str)}</text>`;
  // a course lane drawn along a path: kerbs + tarmac
  const track = (d, w = 60) => `<path d="${d}" fill="none" stroke="#e2e8f0" stroke-width="${w + 8}" stroke-linejoin="round" stroke-linecap="butt"/>
    <path d="${d}" fill="none" stroke="#64748b" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="butt"/>`;
  // timing line across the track at x,y (vertical line of length len)
  const timeLine = (x, y, len, label, spec) => `<g${A(spec)}><line x1="${x}" y1="${y - len / 2}" x2="${x}" y2="${y + len / 2}" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/>
    <text x="${x}" y="${y - len / 2 - 8}" font-size="13" font-weight="800" fill="#0f172a" text-anchor="middle" ${FONT}>${SGDT.esc(label)}</text></g>`;
  const pylon = (x, y) => `<g transform="translate(${x} ${y})"><circle r="10" fill="#f97316" stroke="#7c2d12" stroke-width="2"/><circle r="4" fill="#fff"/></g>`;
  // camera pole (side view)
  const camPole = (x, y, color = "#f97316") => `<g transform="translate(${x} ${y})">
    <rect x="-5" y="-150" width="10" height="150" fill="${color}"/>
    ${[0, 1, 2, 3].map(i => `<rect x="-5" y="${-40 - i * 30}" width="10" height="10" fill="#fff"/>`).join("")}
    <rect x="-26" y="-190" width="52" height="40" rx="4" fill="${color}" stroke="#7c2d12" stroke-width="2"/>
    <circle cx="0" cy="-170" r="11" fill="#0f172a"/><circle cx="0" cy="-170" r="5" fill="#38bdf8"/>
    <rect x="-18" y="-4" width="36" height="8" fill="#94a3b8"/></g>`;

  SGDT.addChapter("rtt", {
    n: 13,
    title: "Circuit courses & traffic cameras",
    pages: "91–100",
    summary: "The circuit tests (S course, crank course, pylon slalom, narrow plank, slope and emergency brake) with their time and distance targets, then red-light and speed cameras, penalties, appeals, courteous riding and the mobile phone rule.",
    targetMin: 5,
    scenes: [
      { id: "ch13-title", title: "Circuit courses & traffic cameras",
        text: "In this last chapter we ride through the circuit courses you'll meet in training and testing, then look at traffic cameras, penalties, courtesy on the road and the rule on using your phone.",
        visual: () => S.title("Chapter 13 · Circuit & enforcement", "Circuit courses & traffic cameras", "S course, crank, slalom, plank, slope, emergency brake, then cameras, courtesy and phones.") },

      { id: "s-course", title: "The S course",
        text: "The S course teaches you the bike's limits in speed and control, with the right posture, in tight space. The target is to get through safely in under eleven seconds. Timing starts and stops as your front wheel crosses the lines.",
        dur: 15,
        visual: () => S.svg(
          track("M 20 300 L 150 300 C 270 300 270 180 330 180 C 390 180 390 60 510 60 L 620 60") +
          timeLine(190, 300, 70, "timing starts", "fade@0.5+0.4") + timeLine(470, 60, 70, "timing stops", "fade@0.5+0.4") +
          S.route("sc", "M 20 300 L 150 300 C 270 300 270 180 330 180 C 390 180 390 60 510 60 L 620 60") +
          S.mover("sc", bk("#7c3aed"), "move@1+8") +
          S.label(500, 250, "Under 11 seconds", { a: "pop@2+0.5", size: 22, bg: "#b45309" }) +
          S.label(150, 120, "Lean with the bike · look ahead", { a: "fade@5+0.5", size: 14 }), "#bbf7d0") },

      { id: "s-course-steps", title: "Riding the S course",
        text: "Signal and check before moving off. Release the clutch fully, build speed and change to second gear. Before each turn, ease the throttle and use the foot brake to control speed; hold a steady throttle through the curve. Grip the tank, relax your upper body, look ahead, lean with the bike, and slow down for cross traffic at the exit.",
        visual: () => S.points("S course technique", [
          { icon: "👀", t: "Signal and check safety before moving off" },
          { icon: "⚙️", t: "Clutch fully released, speed up, change to 2nd gear" },
          { icon: "🦶", t: "Ease throttle + foot brake to control speed into turns" },
          { icon: "➰", t: "Steady throttle through the curves" },
          { icon: "🦵", t: "Grip the tank, relax your upper body, lean with the bike" },
          { icon: "🛑", t: "Slow down and look for cross traffic before exiting" },
        ], { gap: 2.4 }) },

      { id: "crank", title: "The crank course",
        text: "The crank course is a series of sharp right-angle turns, and the target is under six seconds. Keep to the left before the next right turn and move closer to the right before a left turn, using the foot brake to control speed. Focus on your path: staring at an obstacle draws you towards it.",
        dur: 18,
        visual: () => S.svg(
          track("M 20 290 L 200 290 L 200 170 L 400 170 L 400 60 L 620 60", 64) +
          timeLine(110, 290, 74, "start", "fade@0.4+0.4") + timeLine(520, 60, 74, "stop", "fade@0.4+0.4") +
          S.route("cr", "M 20 300 L 175 300 Q 188 300 188 287 L 188 190 Q 188 162 216 162 L 375 162 Q 410 162 410 127 L 410 82 Q 410 50 442 50 L 620 50") +
          S.mover("cr", bk("#7c3aed"), "move@1+9") +
          S.label(500, 250, "Under 6 seconds", { a: "pop@2+0.5", size: 22, bg: "#b45309" }) +
          S.label(140, 110, "Look at your path, not the kerb", { a: "fade@5+0.5", size: 14 }), "#bbf7d0") },

      { id: "mistakes-posture", title: "Common mistakes and posture",
        text: "Enter both courses at the right speed. Too fast and you'll force the turns with the handlebar and wobble; too slow and the engine knocks or stalls. Don't look down, or you'll hit the kerb: keep shifting your eyes to the next turning point. Lean the bike more on the S course entry and exit and in the crank, and knee-grip the tank.",
        visual: () => S.compare("Get it right", [
          { h: "Common mistakes", items: ["Too fast: forcing the turn with the handlebar, wobbling", "Too slow: engine knocks or stalls", "Looking down: awkward turns, hitting the kerb"], tone: "bad" },
          { h: "Correct technique", items: ["Look to the next turning point", "S course: lean the bike more entering and exiting; lean with it inside", "Crank: lean the bike more", "Knee-grip the tank at low speed"], tone: "good" },
        ]) },

      { id: "slalom", title: "Pylon slalom",
        text: "The pylon slalom trains you to swerve round hazards in an emergency. Weave through without touching a pylon in under six seconds. Timing starts with your front wheel and stops with your rear wheel. Decelerate slightly with the rear brake without fully closing the throttle, lean more and look at the next pylon, then straighten up and accelerate slightly.",
        dur: 24,
        visual: () => S.svg(
          `<rect x="0" y="100" width="640" height="160" fill="#64748b"/>` +
          [150, 250, 350, 450, 550].map(x => pylon(x, 180)).join("") +
          timeLine(70, 180, 150, "front wheel starts", "fade@0.4+0.4") + timeLine(610, 180, 150, "rear wheel stops", "fade@0.4+0.4") +
          S.route("sl", "M 10 180 C 90 180 100 130 150 130 C 200 130 200 230 250 230 C 300 230 300 130 350 130 C 400 130 400 230 450 230 C 500 230 500 130 550 130 C 590 130 600 180 640 180", "#f8fafc") +
          S.mover("sl", bk("#7c3aed"), "move@1+8") +
          S.label(320, 40, "Under 6 seconds, no pylons hit", { a: "pop@1.5+0.5", size: 18, bg: "#b45309" }) +
          S.label(140, 300, "1 Slow slightly (rear brake)", { a: "fade@10+0.4", size: 13 }) +
          S.label(330, 300, "2 Lean more, eye the next pylon", { a: "fade@12+0.4", size: 13 }) +
          S.label(520, 300, "3 Upright, accelerate", { a: "fade@14+0.4", size: 13 }), "#e2e8f0") },

      { id: "plank", title: "Narrow plank",
        text: "The narrow plank is about holding a straight line at very low speed, and here slower is better: you must take six seconds or more. Look forward to a point beyond the plank, not down. Keep some throttle with half-clutch, and control speed with the rear brake while gripping the tank with your knees.",
        dur: 20,
        visual: () => S.svg(
          `<rect x="0" y="140" width="640" height="80" fill="#64748b"/>
           <rect x="170" y="171" width="300" height="18" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>` +
          S.route("pl", "M 40 180 L 170 180 L 470 180 L 600 180") +
          S.mover("pl", bk("#7c3aed"), "move@0.5+13") +
          S.label(320, 60, "6 seconds or more", { a: "pop@1+0.5", size: 22, bg: "#b45309" }) +
          T(170, 250, "time starts: front wheel up", { a: "fade@2+0.4", size: 13 }) +
          T(470, 250, "time stops: rear wheel down", { a: "fade@2+0.4", size: 13 }) +
          S.label(320, 310, "Eyes on a point past the plank · half-clutch · rear brake", { a: "fade@5+0.5", size: 14 }), "#e2e8f0") },

      { id: "slope", title: "Stopping and moving off on a slope",
        text: "On a slope, the goal is to move off without rolling back or stalling. Uphill, open the throttle a bit more and press harder on the brakes to hold the bike. To move off, hold the brake pedal, select first, keep about two to three thousand rpm, find the biting point, signal, then release the brake as you ease out the clutch. Don't hold the biting point too long.",
        visual: () => S.points("Hill start", [
          { icon: "🦶", t: "Foot on the brake pedal, clutch in, select 1st gear" },
          { icon: "📈", t: "Throttle a bit more than on the flat: about 2,000–3,000 rpm" },
          { icon: "⚙️", t: "Clutch out to the biting point and hold it" },
          { icon: "👀", t: "Mirror, right blind spot, right signal" },
          { icon: "➡️", t: "Release the brake pedal, more throttle, clutch fully out" },
          { icon: "🔁", t: "Stalled? Brake pedal at once, neutral, restart" },
        ], { gap: 2.4 }) },

      { id: "emergency-brake", title: "Emergency brake course",
        text: "The emergency brake test teaches you to stop in the shortest safe distance. Check the right blind spot, accelerate through the gears into third, at about thirty to thirty-five kilometres an hour. At the line, close the throttle and apply both brakes. Lower your left leg and pull in the clutch just before stopping. Goal: stop within eleven metres from thirty kilometres an hour on a wet surface.",
        dur: 26,
        visual: () => S.svg(
          `<rect x="0" y="140" width="640" height="80" fill="#64748b"/>
           <rect x="40" y="225" width="120" height="14" fill="#0ea5e9"/><rect x="160" y="225" width="120" height="14" fill="#22c55e"/>
           <rect x="280" y="225" width="140" height="14" fill="#f59e0b"/><rect x="420" y="225" width="180" height="14" fill="#dc2626"/>
           <line x1="420" y1="140" x2="420" y2="220" stroke="#fff" stroke-width="4"/><line x1="600" y1="140" x2="600" y2="220" stroke="#dc2626" stroke-width="5"/>` +
          T(100, 262, "1st", { size: 14 }) + T(220, 262, "2nd", { size: 14 }) + T(350, 262, "3rd · 30–35 km/h", { size: 14 }) +
          T(510, 262, "brake: within 11 m", { size: 14, fill: "#b91c1c" }) +
          S.route("eb", "M 40 180 L 420 180") + S.route("eb2", "M 420 180 L 585 180") +
          S.mover("eb", bk("#7c3aed"), "move@1+6 show@0+7") +
          S.mover("eb2", bk("#7c3aed") + `<rect x="-24" y="-3" width="4" height="6" fill="#ef4444"/>`, "move@7+3 show@7+99") +
          S.label(320, 60, "Close throttle · both brakes", { a: "fade@7+0.4", size: 16, bg: "#b91c1c" }) +
          S.label(320, 310, "Left leg down + clutch in just before stopping", { a: "fade@10+0.5", size: 15 }) +
          S.label(320, 345, "Wet surface · 30 km/h · stop within 11 m", { a: "fade@12+0.5", size: 14, bg: "#b45309" }), "#e2e8f0") },

      { id: "red-light-cameras", title: "Red light cameras",
        text: "Traffic Police use highly visible cameras to deter offences. As of June 2015, 240 digital red light cameras watched junctions island-wide, with mobile enforcement at others. Beating a red light means 12 demerit points and a fine of 400 to 500 dollars. In court: up to 1,000 dollars or 3 months' jail for a first offence; 2,000 dollars or 6 months after that.",
        visual: () => S.split(camPole(160, 330),
          "Beating a red light", ["240 red light cameras island-wide (June 2015)", "12 demerit points", "$400–$500 fine, depending on vehicle", "In court, 1st offence: $1,000 or 3 months' jail", "2nd or later: $2,000 or 6 months' jail"], { start: 1.2, gap: 2.4, bg: "#e0f2fe" }) },

      { id: "speed-cameras", title: "Speed cameras",
        text: "Speeding is caught by fixed digital speed cameras, mobile laser cameras and patrol officers. The penalty is a fine of 150 to 400 dollars and 4 to 24 demerit points, and you may be prosecuted. Mobile speed cameras, painted the same traffic orange, can be moved quickly and cheaply to wherever speeding is a problem. Obey the rules all the time, not just near cameras.",
        visual: () => S.split(camPole(110, 330) + camPole(230, 330, "#ea580c"),
          "Speeding", ["Fixed digital cameras, mobile laser cameras, patrols", "$150–$400 fine", "4 to 24 demerit points; possible prosecution", "Mobile speed cameras: traffic orange, quickly redeployed"], { start: 1.2, gap: 2.4, bg: "#e0f2fe" }) },

      { id: "appeals", title: "Appeals",
        text: "Appeals against traffic offences can only be made online, through the Traffic Police e-Appeals Portal. They're only considered for extenuating circumstances, like a medical emergency, backed by documents. Repeat appeals without new evidence won't be looked at.",
        visual: () => S.points("Appealing an offence", [
          { icon: "💻", t: "Online only, via the TP e-Appeals Portal" },
          { icon: "🏥", t: "Only for extenuating circumstances, e.g. a medical emergency" },
          { icon: "📎", t: "Must include supporting documents" },
          { icon: "🔁", t: "Repeat appeals without fresh evidence are not considered" },
        ], { gap: 2.4 }) },

      { id: "courtesy", title: "Courteous riding",
        text: "Be a gracious rider. Signal at least three seconds ahead and cancel afterwards. Use the horn only to warn of danger. Keep within your lane, don't weave or jump queues, and leave gaps at side roads. Slow down and keep left when overtaken. Park parallel in the centre of the lot, on firm level ground, and use the steering lock.",
        visual: () => S.points("Courtesy on two wheels", [
          { icon: "↪️", t: "Signal ≥ 3 s ahead; cancel after use" },
          { icon: "📯", t: "Horn only to warn of danger, never in anger" },
          { icon: "🛣️", t: "Stay in lane: no straddling, weaving or queue-jumping" },
          { icon: "⬅️", t: "Being overtaken? Slow down and keep left" },
          { icon: "🅿️", t: "Park parallel, centred in the lot; use the steering lock" },
        ], { gap: 2.4 }) },

      { id: "mobile-phone", title: "Phones while riding",
        text: "It's an offence to use a mobile device while riding. You commit it if you hold the device in at least one hand, use any of its functions, and the vehicle is moving. Hands-free is fine if you're not holding the device. The penalty is a fine up to 1,000 dollars, up to 6 months' jail, or both, and likely disqualification.",
        visual: () => S.compare("Mobile device offence", [
          { h: "Offence if ALL three apply", items: ["At least one hand holds the device", "You use any of its functions", "The vehicle is moving"], tone: "bad" },
          { h: "Penalty", items: ["Fine up to $1,000 and/or up to 6 months' jail", "Licence likely disqualified", "Hands-free OK if you're not holding the device"], tone: "info" },
        ]) },

      { id: "ch13-recap", title: "Recap",
        text: "To recap the targets: S course under eleven seconds, crank and slalom under six, narrow plank six seconds or more, and stop within eleven metres from thirty on a wet surface. Beating a red light costs 12 demerit points.",
        visual: () => S.points("Remember", [
          { icon: "➰", t: "S course: under 11 s" },
          { icon: "⤵️", t: "Crank course and pylon slalom: under 6 s" },
          { icon: "🪵", t: "Narrow plank: 6 s or more" },
          { icon: "🛑", t: "Emergency brake: within 11 m from 30 km/h, wet" },
          { icon: "📸", t: "Red light: 12 points, $400–$500 · Speeding: 4–24 points, $150–$400" },
        ], { gap: 2 }) },
    ],

    checkpoints: [
      { after: "ch13-recap",
        q: "What is the target time for the narrow plank course?",
        o: ["Under 6 seconds", "6 seconds or more", "Under 11 seconds", "Exactly 10 seconds"], a: 1,
        e: "Unlike the other courses, the plank tests slow control: you must take 6 seconds or more to ride across.",
        ref: "RTT p.95" },
    ],

    cards: [
      { f: "S course target time", b: "Under 11 seconds.", ref: "RTT p.91" },
      { f: "Crank course target time", b: "Under 6 seconds.", ref: "RTT p.92" },
      { f: "Entering the S or crank course too fast / too slow?", b: "Too fast: forcing the turn with the handlebar, wobbling. Too slow: engine knocks or stalls.", ref: "RTT p.92" },
      { f: "Where should you look in the S and crank courses?", b: "Keep moving your eyes to the next turning point; don't look down.", ref: "RTT p.92" },
      { f: "Pylon slalom target", b: "Under 6 seconds without hitting a pylon (front wheel starts timing, rear wheel stops it).", ref: "RTT p.94" },
      { f: "Narrow plank target", b: "6 seconds or more.", ref: "RTT p.95" },
      { f: "Engine speed when moving off on a slope", b: "About 2,000 to 3,000 rpm.", ref: "RTT p.96" },
      { f: "Engine stalls moving off on a slope", b: "Step on the brake pedal quickly, shift to neutral, restart and repeat.", ref: "RTT p.96" },
      { f: "Emergency brake course objective", b: "Stop within 11 m from 30 km/h on a wet surface.", ref: "RTT p.97" },
      { f: "Penalty for beating a red light", b: "12 demerit points and a $400–$500 fine (depends on vehicle).", ref: "RTT p.98" },
      { f: "Penalty for speeding", b: "$150–$400 fine and 4 to 24 demerit points; may be prosecuted.", ref: "RTT p.98" },
      { f: "How do you appeal a traffic offence?", b: "Online only via the TP e-Appeals Portal, for extenuating circumstances with documentary proof.", ref: "RTT p.98" },
      { f: "Phone offence: the 3 conditions", b: "Holding it in at least one hand + using any function + vehicle in motion.", ref: "RTT p.100" },
    ],

    questions: [
      { q: "Within what time should you complete the S course?",
        o: ["Less than 6 seconds", "Less than 8 seconds", "Less than 11 seconds", "6 seconds or more"], a: 2,
        e: "The S course must be negotiated safely in under 11 seconds.", ref: "RTT p.91", see: "s-course" },
      { q: "On the crank course, what happens if you stare at an obstacle you want to avoid?",
        o: ["You tend to steer towards it", "You'll stop in time", "You'll ride straighter", "Nothing, it helps your balance"], a: 0,
        e: "Focus on your path. Staring at an obstacle makes you head towards it.", ref: "RTT p.92", see: "crank" },
      { q: "A learner enters the S course too fast. What is the likely result?",
        o: ["The engine stalls", "The bike turns smoothly", "Timing doesn't start", "They force the turn with the handlebar and the bike wobbles"], a: 3,
        e: "Too much speed makes riders force the turn with the handlebar, so the bike turns awkwardly and wobbles. Too slow leads to knocking or stalling.", ref: "RTT p.92", see: "mistakes-posture" },
      { q: "How is the pylon slalom timed?",
        o: ["From the rear wheel at the start to the front wheel at the finish", "Timing starts when the front wheel crosses the start line and stops when the rear wheel crosses the finish", "Only the middle section is timed", "From engine start to engine stop"], a: 1,
        e: "Front wheel over the start line begins timing; rear wheel over the finish line ends it. The target is under 6 seconds.", ref: "RTT p.94", see: "slalom" },
      { q: "On the narrow plank, where should you look?",
        o: ["At your front wheel", "At the edge of the plank", "Forward, at a point beyond the end of the plank", "At the instructor"], a: 2,
        e: "Looking down upsets your balance. Keep your eyes on a point past the end of the plank.", ref: "RTT p.95", see: "plank" },
      { q: "What is the objective of the emergency brake course?",
        o: ["Stop within 11 metres from 30 km/h on a wet surface", "Stop within 20 metres from 50 km/h on a dry surface", "Stop within 6 seconds from any speed", "Stop using only the rear brake"], a: 0,
        e: "You must stop within 11 m at 30 km/h on a wet surface, using both brakes with correct posture and technique.", ref: "RTT p.97", see: "emergency-brake" },
      { q: "A motorist beats a red light and is not charged in court. What is the penalty?",
        o: ["4 demerit points and a $150 fine", "6 demerit points and a $200 fine", "24 demerit points and a $1,000 fine", "12 demerit points and a $400–$500 fine"], a: 3,
        e: "Beating a red light carries 12 demerit points and a $400 to $500 fine, depending on vehicle type. Court charges carry heavier penalties.", ref: "RTT p.98", see: "red-light-cameras" },
      { q: "When is a rider committing the offence of using a mobile device?",
        o: ["Whenever a phone is switched on in a pocket", "When holding the device in a hand, using any function, while the vehicle is moving", "When using a wireless headset without holding the phone", "When checking the phone while parked in a car park"], a: 1,
        e: "All three conditions must apply: device held in at least one hand, a function in use, and the vehicle in motion. Hands-free use without holding the device is acceptable.", ref: "RTT p.100", see: "mobile-phone" },
    ],
  });
})();
