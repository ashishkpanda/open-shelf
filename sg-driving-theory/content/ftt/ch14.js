(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, size, fill, spec, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="${anchor}" ${FONT}${A(spec)}>${SGDT.esc(str)}</text>`;
  // Traffic light head (vertical). Shows green until `r`, amber briefly, then red.
  const lightHead = (x, y, r) => `<g transform="translate(${x} ${y})">
    <rect x="-12" y="-36" width="24" height="72" rx="5" fill="#111827"/>
    <circle cy="-22" r="8" fill="#450a0a"/><circle cy="-22" r="8" fill="#ef4444"${A(`fade@${r}+0.2`)}/>
    <circle cy="0" r="8" fill="#422006"/><circle cy="0" r="8" fill="#f59e0b"${A(`show@${r - 1.2}+1.2`)}/>
    <circle cy="22" r="8" fill="#052e16"/><circle cy="22" r="8" fill="#22c55e"${A(`out@${r - 1.2}+0.1`)}/></g>`;
  // Roadside enforcement camera on a pole (traffic orange), lens facing left
  const camera = () => `<rect x="-3" y="0" width="6" height="60" fill="#64748b"/>
    <rect x="-22" y="-16" width="34" height="20" rx="3" fill="#f97316" stroke="#0f172a" stroke-width="1.5"/>
    <circle cx="-22" cy="-6" r="5" fill="#0f172a"/>`;
  // Camera flash
  const flash = () => `<circle r="26" fill="#fef9c3" opacity=".9"/><circle r="12" fill="#fff"/>`;
  // Simple open pick-up (top view, pointing right) with side railings
  const pickup = (color = "#0d9488", rails = true) => `
    <rect x="-40" y="-13" width="50" height="26" rx="2" fill="#e5e7eb" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="10" y="-13" width="30" height="26" rx="4" fill="${color}" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="26" y="-10" width="7" height="20" fill="#bfdbfe"/>
    ${rails ? `<line x1="-40" y1="-13" x2="10" y2="-13" stroke="#0f172a" stroke-width="4"/><line x1="-40" y1="13" x2="10" y2="13" stroke="#0f172a" stroke-width="4"/>` : ""}`;

  SGDT.addChapter("ftt", {
    n: 14,
    title: "Maintenance, light goods vehicles, red-light cameras & courtesy",
    pages: "111–115",
    summary: "Daily, weekly and periodic vehicle checks; pick-up and panel-van safety; red-light and speed cameras with their penalties; and courteous driving.",
    targetMin: 5,
    scenes: [
      { id: "ch14-title", title: "Maintenance, cameras & courtesy",
        text: "This last chapter covers looking after your car, the special risks of pick-ups and panel vans, enforcement cameras and their penalties, and the courteous habits that make roads safer for everyone.",
        visual: () => S.title("Chapter 14 · Beyond the basics", "Maintenance, cameras & courtesy", "Daily, weekly and periodic checks; light goods vehicles; red-light and speed cameras; gracious driving.") },

      { id: "mt-daily-outside", title: "Daily checks: walk round the car",
        text: "Before each drive, take a few minutes. Make sure both number plates, front and rear, are clean and readable; driving without them is an offence. Look for a punctured tyre. Check that the front and rear windscreens are clean, and look underneath for oil or water leaks.",
        visual: () => S.points("Daily: outside the car", [
          { icon: "🔢", t: "Front and rear number plates clean and readable" },
          { icon: "🛞", t: "Any punctured tyre?" },
          { icon: "🪟", t: "Front and rear windscreens clean" },
          { icon: "💧", t: "Look under the car for oil or water leaks" },
        ], { gap: 2.4 }) },

      { id: "mt-daily-lights", title: "Daily checks: lights",
        text: "Make sure every light works. It's an offence to drive if any headlamp, rear lamp, stop lamp, reversing lamp, number plate lamp, direction indicator or reflector isn't working.",
        visual: () => S.compare("All must work: it's an offence otherwise", [
          { h: "Front & sides", tone: "info", items: ["Headlamps", "Direction indicators"] },
          { h: "Rear", tone: "info", items: ["Rear lamps", "Stop (brake) lamps", "Reversing lamps", "Number plate lamps", "Reflectors"] },
        ], { start: 1, gap: 2.5 }) },

      { id: "mt-daily-inside", title: "Daily checks: from the driver's seat",
        text: "Turn the key to ON and check that all the warning lights and gauges work. After starting, move off slowly and listen for strange noises or vibration. Test the foot brake: the car shouldn't pull left or right. The steering shouldn't feel unusually heavy.",
        visual: () => S.points("Daily: from the seat", [
          { icon: "🔑", t: "Key to ON: warning lights and gauges working" },
          { icon: "👂", t: "Move off slowly: strange noises or vibrations?" },
          { icon: "🛑", t: "Test the brakes: no pull to the left or right" },
          { icon: "🎯", t: "Steering shouldn't feel exceptionally heavy" },
        ], { gap: 2.5 }) },

      { id: "mt-weekly", title: "Weekly checks",
        text: "Weekly, check the coolant level with the radiator cap tight, the washer liquid, engine oil, brake fluid, battery terminals and battery water, and every tyre's pressure, spare included. Keep a spare tyre, a jack and handle, and a wheel-nut wrench in the boot.",
        visual: () => S.compare("Weekly checks", [
          { h: "🔧 Fluids & battery", tone: "info", items: ["Radiator coolant level; cap tightly closed", "Windscreen washer liquid", "Engine oil", "Brake fluid", "Battery terminals tight; battery water level"] },
          { h: "🛞 Tyres & tools", tone: "info", items: ["Air pressure in all tyres, including the spare", "In the boot: spare tyre, jack and handle, wheel-nut wrench"] },
        ], { start: 1, gap: 6 }) },

      { id: "mt-periodic", title: "Periodic servicing",
        text: "At the intervals your manufacturer recommends, take the car to an authorised service station to check, service or replace the engine oil, oil filter, gear-box oil, air cleaner, chassis, ignition system, suspension and brake linings.",
        visual: () => S.points("At manufacturer's intervals", [
          { icon: "🛢️", t: "Engine oil, oil filter, gear-box oil" },
          { icon: "🌬️", t: "Air cleaner" },
          { icon: "⚡", t: "Ignition system" },
          { icon: "🚙", t: "Chassis and suspension" },
          { icon: "🛑", t: "Brake linings" },
        ], { gap: 2 }) },

      { id: "lgv-speed", title: "Pick-ups and panel vans: speed",
        text: "Pick-ups and panel vans feature in a large share of accidents. One big reason is excessive speed. Without a load they can go faster, and their steering and braking can respond differently, so careless handling can end in a skid or a crash.",
        dur: 16,
        visual: () => S.grass(
          `<path d="M -20 150 L 260 150 A 120 120 0 0 1 380 270 L 380 400" stroke="#475569" stroke-width="80" fill="none"/>` +
          S.route("lg-bad", "M -40 150 L 260 150 C 330 150 380 160 430 150 L 520 120") +
          S.mover("lg-bad", pickup("#dc2626", false), "move@0.5+4.5") +
          S.cross(470, 110, "pop@5+0.4") +
          S.label(470, 60, "Unladen + too fast = skid", { a: "fade@5+0.4", bg: "#b91c1c", size: 15 }) +
          S.route("lg-ok", "M -40 150 L 260 150 A 120 120 0 0 1 380 270 L 380 420") +
          S.mover("lg-ok", pickup("#0d9488", false), "move@7+6 show@6.8+99") +
          S.label(180, 300, "Slow down: it handles differently", { a: "fade@8+0.5", bg: "#15803d", size: 15 })) },

      { id: "lgv-passengers", title: "Carrying passengers safely",
        text: "Passengers carried on a pick-up must be properly seated. People standing in the back make the vehicle unstable and unbalanced, especially when turning or going round bends. And if you stop suddenly, they could be thrown out.",
        visual: () => S.compare("Passengers on a pick-up", [
          { h: "Must", tone: "good", items: ["Be properly seated"] },
          { h: "Standing passengers…", tone: "bad", items: ["Make the vehicle unstable and unbalanced, especially on turns and bends", "Can be thrown out in a sudden stop"] },
        ], { start: 1, gap: 3 }) },

      { id: "lgv-devices", title: "Required safety devices",
        text: "By law, owners of pick-ups and panel vans must fit two safety devices. A speed warning device sounds an alert when the vehicle goes over its speed limit. And pick-ups must have railings on both sides to secure the goods.",
        visual: () => S.split(
          `<g transform="translate(160 140) scale(3)">${pickup("#0d9488", false)}</g>
           <g${A("draw@2+1")}><line x1="40" y1="101" x2="190" y2="101" stroke="#f59e0b" stroke-width="8"/></g>
           <g${A("draw@2.5+1")}><line x1="40" y1="179" x2="190" y2="179" stroke="#f59e0b" stroke-width="8"/></g>
           ${T(115, 82, "Railings", 16, "#92400e", "fade@3+0.4")}
           <g${A("pop@5+0.4 pulse@5.5+4")}><circle cx="160" cy="280" r="34" fill="#fde68a" stroke="#0f172a" stroke-width="2"/>
           ${T(160, 290, "🔊", 30, "#0f172a")}</g>
           ${T(160, 336, "Speed warning device", 16, "#0f172a", "fade@5.3+0.4")}`,
          "Pick-ups & panel vans", ["Speed warning device: sounds when the speed limit is exceeded", "Pick-ups: railings on both sides to secure goods"], { start: 2, gap: 3 }) },

      { id: "cam-red", title: "Red-light cameras",
        text: "Beating a red light endangers everyone. To deter and catch offenders, 240 digital red-light cameras have been installed across the island. Junctions without them are covered by Traffic Police mobile enforcement.",
        dur: 14,
        visual: () => S.grass(
          S.roadH(180, 90, { centre: false }) +
          `<line x1="420" y1="135" x2="420" y2="225" stroke="#fff" stroke-width="6"/>` +
          lightHead(450, 95, 3) +
          S.at(560, 80, camera()) +
          S.route("rc-me", "M -40 180 L 760 180") +
          S.mover("rc-me", S.car("#dc2626"), "move@1+6") +
          S.at(538, 74, flash(), "show@4.2+0.4") +
          S.label(220, 60, "Red: running it is caught on camera", { a: "fade@4.4+0.5", bg: "#b91c1c", size: 15 }) +
          S.label(320, 300, "240 digital red-light cameras island-wide", { a: "fade@7.5+0.5", size: 15 })) },

      { id: "cam-red-penalty", title: "Red-light penalties",
        text: "Beat a red light and you face 12 demerit points and a fine of 200 to 230 dollars, depending on the vehicle. If you're charged in court, a first offence can mean a 1,000 dollar fine or 3 months' jail. A repeat offence can mean 2,000 dollars or 6 months.",
        visual: () => S.compare("Beating a red light", [
          { h: "Usual penalty", tone: "bad", items: ["12 demerit points", "$200–$230 fine (depends on vehicle type)"] },
          { h: "Charged in court", tone: "bad", items: ["1st offence: $1,000 fine or 3 months' jail", "2nd or later: $2,000 fine or 6 months' jail"] },
        ], { start: 1, gap: 5 }) },

      { id: "cam-speed", title: "Speed cameras",
        text: "Speeders are caught by fixed speed cameras, mobile laser cameras, orange mobile speed cameras and patrol officers. Speeding brings a 130 to 200 dollar fine and 4 to 24 demerit points, and you may be prosecuted in court.",
        visual: () => S.fact("$130–$200", "Speeding fine, plus 4–24 demerit points", "Fixed cameras, mobile laser and mobile speed cameras, and patrol officers. You may also be prosecuted in court.", { bg: "bg-orange-50", color: "text-orange-600" }) },

      { id: "cam-appeal", title: "Appeals",
        text: "Appeals against traffic offences can only be made online, through the Traffic Police e-Appeals portal. They're considered only for extenuating circumstances, such as a medical emergency, backed by documents. Repeated appeals without new evidence won't be considered.",
        visual: () => S.points("Appealing an offence", [
          { icon: "💻", t: "Online only: TP's e-Appeals Portal" },
          { icon: "🏥", t: "Only for extenuating circumstances, e.g. a medical emergency" },
          { icon: "📄", t: "Must include supporting documentary proof" },
          { icon: "🔁", t: "Repeat appeals without fresh evidence aren't considered" },
        ], { gap: 2.4 }) },

      { id: "cr-along", title: "Courtesy: signals and horn",
        text: "Keep pace with traffic so you don't hold others up. Yield when you can, and say thanks when others yield. Signal early and cancel signals after use. Use the horn only to warn of danger, never in anger or to demand right of way.",
        visual: () => S.compare("Gracious driving", [
          { h: "Do", tone: "good", items: ["Keep pace with the traffic around you", "Give way when you can; say thanks when given way", "Signal early; cancel signals after use", "Horn only to warn of danger"] },
          { h: "Don't", tone: "bad", items: ["Use the horn in anger or frustration", "Horn to demand right of way or push through crowds"] },
        ], { start: 1, gap: 5 }) },

      { id: "cr-lanes", title: "Courtesy: lanes and overtaking",
        text: "Keep left and leave other lanes for faster traffic. Stay within your lane: don't straddle, weave or cut in. Overtake only when you really must and nobody is passing you. When someone overtakes you, slow down and keep left. Speeding up to block them is unsafe and ungracious.",
        visual: () => S.points("Lanes & overtaking", [
          { icon: "⬅️", t: "Keep left; leave other lanes for faster traffic" },
          { icon: "🛣️", t: "Stay in your lane: no straddling, weaving or cutting in" },
          { icon: "🔀", t: "Get into the correct lane early at junctions" },
          { icon: "🚗", t: "Overtake only when necessary, and no one is passing you" },
          { icon: "🐢", t: "Being overtaken? Slow down and keep left; never speed up" },
        ], { gap: 2.4 }) },

      { id: "cr-queue-gap", title: "Leave a gap at side roads",
        text: "In a traffic queue, stay in line; jumping the queue only makes the jam worse. Leave a gap across the mouth of a side road. That lets oncoming vehicles turn right into it, and lets traffic come out of it.",
        dur: 16,
        visual: () => S.grass(
          S.roadH(200, 120) + S.roadV(320, 60, { y0: 0, y1: 140, centre: false }) +
          [70, 140, 210, 430, 500, 570].map(x => S.at(x, 170, S.car(x < 300 ? "#2563eb" : "#64748b", { brake: true }))).join("") +
          `<rect x="262" y="142" width="116" height="56" fill="none" stroke="#22c55e" stroke-width="4" stroke-dasharray="8 6"${A("fade@1.5+0.5 out@12+0.5")}/>` +
          S.route("qg-turn", "M 700 230 L 360 230 Q 305 230 305 170 L 305 -40") +
          S.mover("qg-turn", S.car("#7c3aed", { indicate: "right" }), "move@3+6") +
          S.label(180, 330, "Gap kept clear at the side road", { a: "fade@2+0.5", bg: "#15803d", size: 15 }) +
          S.label(470, 40, "Oncoming car can turn right", { a: "fade@6+0.5", size: 15 })) },

      { id: "cr-following", title: "Courtesy: following and stopping",
        text: "Keep a safe following distance; tailgating is harassment and dangerous. Flashing headlights or blasting the horn at slower drivers is rude. Stop or park close to the road edge where you won't inconvenience anyone, park straight in the centre of a lot, and wait your turn for a space.",
        visual: () => S.compare("Following, stopping & parking", [
          { h: "Do", tone: "good", items: ["Keep a safe following distance", "Stop or park close to the road edge", "Park parallel to, and centred in, the lot", "Wait your turn for a parking lot"] },
          { h: "Don't", tone: "bad", items: ["Tailgate", "Flash lights or blast the horn at slower drivers", "Wait in shade far back from a junction", "Jump the queue for a parking lot"] },
        ], { start: 1, gap: 5 }) },

      { id: "cr-people", title: "Courtesy: pedestrians and cyclists",
        text: "Give pedestrians and cyclists plenty of room, as they may change direction suddenly. Leave at least 1.5 metres when passing a cyclist, where practicable. Don't sound the horn close to pedestrians, don't stop on a pedestrian crossing, and slow down on wet roads so you don't splash them.",
        dur: 17,
        visual: () => S.grass(
          S.roadH(180, 120) +
          S.route("cp-bike", "M 200 136 L 480 136") +
          S.mover("cp-bike", S.bike("#0d9488"), "move@0.5+12") +
          S.route("cp-me", "M -60 140 L 140 140 C 200 140 210 168 260 168 L 470 168 C 530 168 540 140 600 140 L 720 140") +
          S.mover("cp-me", S.car("#2563eb", { indicate: "right" }), "move@1+11") +
          `<g${A("fade@5+0.5 out@11+0.5")}><line x1="330" y1="138" x2="330" y2="160" stroke="#facc15" stroke-width="4"/>
            <line x1="322" y1="138" x2="338" y2="138" stroke="#facc15" stroke-width="3"/><line x1="322" y1="160" x2="338" y2="160" stroke="#facc15" stroke-width="3"/></g>` +
          S.label(320, 60, "At least 1.5 m when passing a cyclist", { a: "fade@4.5+0.5", bg: "#15803d", size: 15 }) +
          S.label(320, 300, "No horn near pedestrians · don't splash them", { a: "fade@9+0.5", size: 14 })) },

      { id: "ch14-recap", title: "Recap",
        text: "To recap: check plates, tyres, lights and leaks daily, fluids and tyre pressures weekly, and service at the manufacturer's intervals. Pick-ups need seated passengers, railings and a speed warning device. Running a red light means 12 demerit points. Leave 1.5 metres for cyclists, and drive with patience.",
        visual: () => S.points("Remember", [
          { icon: "🙏", t: "Be patient; apologise and forgive" },
          { icon: "📅", t: "Daily: plates, tyres, lights, windscreens, leaks, gauges, brakes" },
          { icon: "🔧", t: "Weekly: coolant, washer, oil, battery, brake fluid, tyre pressure" },
          { icon: "🛻", t: "Pick-ups: passengers seated; railings; speed warning device" },
          { icon: "📸", t: "Red light: 12 demerit points + $200–$230 fine" },
          { icon: "🚴", t: "At least 1.5 m when passing cyclists" },
        ], { gap: 2.3 }) },
    ],

    checkpoints: [
      { after: "ch14-recap",
        q: "How many demerit points does a motorist get for beating a red light?",
        o: ["4", "6", "12", "24"], a: 2,
        e: "Beating a red light carries 12 demerit points and a $200–$230 fine depending on the vehicle type.",
        ref: "FTT p.113" },
    ],

    cards: [
      { f: "Number plates: daily check", b: "Clean and readable, one in front and one at the rear. Driving without them is an offence.", ref: "FTT p.111" },
      { f: "Which lights must work, or it's an offence to drive?", b: "Headlamps, rear lamps, stop lamps, reversing lamps, number plate lamps, direction indicators and reflectors.", ref: "FTT p.111" },
      { f: "Daily brake test after moving off", b: "Brakes should work and the car shouldn't pull left or right.", ref: "FTT p.111" },
      { f: "Tools to keep in the boot", b: "A spare tyre, a jack and handle, and a wheel-nut wrench.", ref: "FTT p.111" },
      { f: "Weekly radiator check", b: "Coolant at the correct level and the radiator cap tightly closed.", ref: "FTT p.111" },
      { f: "Where should periodic servicing be done?", b: "At an authorised service station, at the manufacturer's recommended intervals.", ref: "FTT p.111" },
      { f: "Two main causes of pick-up and panel-van accidents", b: "Excessive speed, and carrying passengers dangerously.", ref: "FTT p.112" },
      { f: "Two safety devices required on pick-ups/panel vans", b: "A speed warning device, and (pick-ups) railings on both sides.", ref: "FTT p.112" },
      { f: "Number of digital red-light cameras island-wide", b: "240.", ref: "FTT p.113" },
      { f: "Red-light offence charged in court: first offence", b: "$1,000 fine or 3 months' jail (second or later: $2,000 or 6 months).", ref: "FTT p.113" },
      { f: "Speeding penalty", b: "$130–$200 fine and 4–24 demerit points; may be prosecuted.", ref: "FTT p.113" },
      { f: "How do you appeal a traffic offence?", b: "Online only, via TP's e-Appeals Portal, for extenuating circumstances with documentary proof.", ref: "FTT p.113" },
      { f: "When should you use the horn?", b: "Only to warn others of danger, never in anger or to demand right of way.", ref: "FTT p.114" },
      { f: "Minimum gap when passing a cyclist", b: "1.5 m, where practicable.", ref: "FTT p.115" },
    ],

    questions: [
      { q: "During your daily check you find one of the stop lamps isn't working. What does the handbook say?",
        o: ["It's fine as long as the other one works", "It's an offence to drive the vehicle with it not working", "You only need to fix it before night driving", "It only matters on expressways"], a: 1,
        e: "Driving with any headlamp, rear lamp, stop lamp, reversing lamp, number plate lamp, indicator or reflector not working is an offence.", ref: "FTT p.111", see: "mt-daily-lights" },
      { q: "Which of these is part of the handbook's weekly vehicle checks?",
        o: ["Checking the air pressure of all tyres, including the spare", "Replacing the brake linings", "Changing the gear-box oil", "Servicing the ignition system"], a: 0,
        e: "Tyre pressures (spare included) are a weekly check; linings, gear-box oil and ignition are periodic service items.", ref: "FTT p.111", see: "mt-weekly" },
      { q: "Unladen pick-ups and panel vans are often involved in accidents mainly because…",
        o: ["They are too heavy to steer", "Their lights are too dim", "They travel at excessive speed, and their steering and braking can respond differently", "They are not allowed on expressways"], a: 2,
        e: "Without a load they can go faster, and handling changes, so careless driving can lead to skids or accidents.", ref: "FTT p.112", see: "lgv-speed" },
      { q: "What does the speed warning device fitted to a pick-up do?",
        o: ["Limits the engine so it can't exceed the speed limit", "Records the speed for the Traffic Police", "Flashes the hazard lights to warn others", "Sounds to warn the driver that the speed limit has been exceeded"], a: 3,
        e: "It gives off a sound when the vehicle's speed has been exceeded, warning the driver to slow down.", ref: "FTT p.112", see: "lgv-devices" },
      { q: "A motorist is charged in court for beating a red light for the first time. What penalty can apply?",
        o: ["$500 fine or 1 month's jail", "$2,000 fine or 6 months' jail", "$1,000 fine or 3 months' jail", "Only demerit points"], a: 2,
        e: "First offence in court: $1,000 or 3 months. A second or later offence: $2,000 or 6 months.", ref: "FTT p.113", see: "cam-red-penalty" },
      { q: "What fine and demerit points can a motorist receive for a speeding offence?",
        o: ["$130 to $200 and 4 to 24 demerit points", "$200 to $230 and 12 demerit points", "$1,000 and 24 demerit points", "$50 and 2 demerit points"], a: 0,
        e: "Speeding brings a $130–$200 fine and 4–24 demerit points, and the motorist may also be prosecuted.", ref: "FTT p.113", see: "cam-speed" },
      { q: "You're stuck in a traffic queue next to a side road. What is the courteous thing to do?",
        o: ["Close up the gap so no one can cut in", "Leave a gap at the side road so vehicles can turn in and come out", "Use the side road to jump the queue", "Sound the horn to keep the queue moving"], a: 1,
        e: "Leaving the junction clear lets oncoming traffic turn right into the side road and lets vehicles in it get out.", ref: "FTT p.114", see: "cr-queue-gap" },
      { q: "Where practicable, what minimum distance should you leave when passing a cyclist?",
        o: ["0.5 m", "1 m", "2 m", "1.5 m"], a: 3,
        e: "Leave at least 1.5 m, just as you would when passing another vehicle.", ref: "FTT p.115", see: "cr-people" },
    ],
  });
})();
