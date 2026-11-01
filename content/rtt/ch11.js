(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  // a slightly bigger motorcycle, optional indicator lights (right = +y side when pointing right)
  const bk = (color = "#7c3aed", o = {}) => `<g transform="scale(1.5)">${S.bike(color)}
    ${o.indicate ? `<g${A(o.ind || "blink@0+999")}><circle cx="11" cy="${o.indicate === "left" ? -5 : 5}" r="2.3" fill="#f59e0b"/>
      <circle cx="-11" cy="${o.indicate === "left" ? -5 : 5}" r="2.3" fill="#f59e0b"/></g>` : ""}
    ${o.brake ? `<rect x="-15" y="-2" width="2.5" height="4" fill="#ef4444"/>` : ""}</g>`;
  // car with a letter on the roof
  const carL = (color, letter, o = {}) => S.car(color, o) +
    `<text x="-5" y="5" font-size="13" font-weight="800" fill="#fff" text-anchor="middle" ${FONT}>${letter}</text>`;
  const taxi = (o = {}) => S.car("#facc15", o) + `<rect x="-6" y="-4" width="10" height="8" rx="1" fill="#0f172a"/>`;
  const bang = () => `<polygon points="0,-22 6,-8 22,-10 10,2 18,18 2,10 -10,22 -8,6 -22,0 -8,-6" fill="#f97316" stroke="#b91c1c" stroke-width="2"/>`;
  const ring = (x, y, r, spec) => S.at(x, y, `<circle r="${r}" fill="none" stroke="#f59e0b" stroke-width="4"/>`, spec);
  const lamp = (x, y) => `<g transform="translate(${x} ${y})">
    <rect x="-3" y="-60" width="6" height="60" fill="#334155"/>
    <path d="M0 -60 Q0 -72 14 -72" stroke="#334155" stroke-width="5" fill="none"/>
    <rect x="10" y="-76" width="16" height="7" rx="3" fill="#fde047" stroke="#334155"/>
    <circle r="6" fill="#334155"/></g>`;
  const bush = (x, y) => `<g transform="translate(${x} ${y})"><circle r="16" fill="#15803d"/><circle cx="16" cy="4" r="14" fill="#166534"/><circle cx="-12" cy="6" r="12" fill="#16a34a"/></g>`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" font-weight="800" fill="${o.fill || "#0f172a"}" text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${SGDT.esc(str)}</text>`;

  SGDT.addChapter("rtt", {
    n: 11,
    title: "The six positions of a two-vehicle crash",
    pages: "78–87",
    summary: "The six ways you can collide with another vehicle, why each happens, and the defences: the 2-, 4- and 12-second rules, head-on avoidance, intersection safety (Know, Slow, Show, Go) and overtaking safely in 10 steps.",
    targetMin: 8,
    scenes: [
      { id: "ch11-title", title: "Six positions of a two-vehicle crash",
        text: "Most serious crashes involve just two vehicles. In this chapter we look at the six positions you can collide with another vehicle, why each one happens, and the defensive habits that keep you out of all of them.",
        visual: () => S.title("Chapter 11 · Defensive riding", "The six positions of a two-vehicle crash", "In front, behind, oncoming, from the side, overtaking you, and the one you overtake.") },

      { id: "two-vehicle", title: "Why two-vehicle crashes matter",
        text: "Crashes between two vehicles, whether heavy vehicles, cars or motorcycles, are the largest single group of traffic accidents. They also cause the most deaths and injuries. So learning the six positions, and the defence for each, pays off.",
        visual: () => S.fact("Two vehicles", "The biggest category of accidents", "Collisions between two vehicles (lorries, cars, motorcycles) cause the most deaths and injuries.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "six-positions", title: "The six positions",
        text: "Here they are, with you on the purple motorcycle. You could hit, or be hit by: one, the vehicle in front. Two, the vehicle behind. Three, an oncoming vehicle. Four, a vehicle from the side. Five, a vehicle overtaking you. Six, the vehicle you are overtaking.",
        dur: 20,
        visual: () => S.grass(
          S.roadH(180, 160) + S.roadV(377, 50, { y0: 0, y1: 100, centre: false }) +
          `<rect x="352" y="96" width="50" height="8" fill="#475569"/>` +
          S.at(300, 140, bk("#7c3aed"), "pop@0.3+0.5") +
          S.label(300, 112, "You", { a: "fade@0.6+0.4", size: 13, bg: "#7c3aed" }) +
          S.at(420, 140, carL("#2563eb", "1"), "pop@3+0.5") +
          S.label(440, 112, "1 In front", { a: "fade@3.2+0.4", size: 13 }) +
          S.at(180, 140, carL("#0891b2", "2"), "pop@4.6+0.5") +
          S.label(170, 112, "2 Behind", { a: "fade@4.8+0.4", size: 13 }) +
          S.at(590, 220, carL("#dc2626", "3"), "pop@6.2+0.5", 180) +
          S.label(580, 285, "3 Oncoming", { a: "fade@6.4+0.4", size: 13 }) +
          S.at(388, 50, carL("#ea580c", "4"), "pop@8+0.5", 90) +
          S.label(470, 50, "4 From the side", { a: "fade@8.2+0.4", size: 13 }) +
          S.at(230, 220, carL("#16a34a", "5", { indicate: "left" }), "pop@9.8+0.5") +
          S.label(230, 285, "5 Overtaking you", { a: "fade@10+0.4", size: 13 }) +
          `<path d="M 312 140 C 340 140 340 205 375 205 L 470 205 C 500 205 500 160 520 150" fill="none" stroke="#7c3aed" stroke-width="3" stroke-dasharray="7 6"${A("fade@11.6+0.3 draw@11.6+1.4")}/>` +
          S.label(430, 330, "6 The vehicle you overtake (here: car 1)", { a: "fade@12.4+0.5", size: 13, bg: "#7c3aed" })) },

      { id: "front-reasons", title: "Why the vehicle ahead stops suddenly",
        text: "This crash needs two things: the vehicle ahead stops suddenly, and you are too close. Why the sudden stop? A taxi picks up a passenger or turns on a last-minute instruction. A driver spots a red light camera at amber. A drunk or sleepy driver brakes. Someone cuts in. An animal, person, pothole or litter appears. Or headlights dazzle the driver at night.",
        visual: () => S.points("Sudden stops ahead: typical causes", [
          { icon: "🚕", t: "Taxi stopping for a passenger, or turning on a last-minute instruction" },
          { icon: "🚦", t: "Amber light + a red light camera spotted" },
          { icon: "😴", t: "Drunk or sleepy driver braking" },
          { icon: "↘️", t: "A car or motorcycle cutting in ahead of it" },
          { icon: "🐕", t: "Dashing animal, pedestrian, pothole or litter" },
          { icon: "🔦", t: "Dazzled by oncoming headlights at night" },
        ], { gap: 2.4 }) },

      { id: "front-demo", title: "Too close behind a taxi",
        text: "Watch this. The taxi spots a passenger and stops with no signal and no warning. The rider is right on its tail, so there's no time or space to stop. Never assume the driver ahead will signal and slow down first.",
        dur: 14,
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.at(470, 92, S.walker(), "pop@1.2+0.4") + S.label(520, 66, "Taxi!", { a: "fade@1.4+0.3", size: 13 }) +
          S.route("fd-t", "M 200 145 L 440 145") + S.route("fd-b", "M 40 145 L 404 145") +
          S.mover("fd-t", taxi(), "move@0.5+3.2 show@0+2.8") +
          S.mover("fd-t", taxi({ brake: true }), "move@0.5+3.2 show@2.8+99") +
          S.mover("fd-b", bk("#7c3aed"), "move@0.6+3.4") +
          S.label(320, 40, "Sudden stop, no signal!", { a: "fade@2.8+0.3", bg: "#b91c1c" }) +
          S.at(414, 145, bang(), "pop@4+0.4") +
          S.label(320, 300, "Too close: no time to react", { a: "fade@5+0.5" }) +
          S.cross(320, 336, "pop@5.4+0.4")) },

      { id: "own-fault", title: "When it's your own fault",
        text: "Rear-end crashes can also be your own doing: you're sleepy, tired, sick or distracted; your brakes or tyres can't cope with hard braking; the road is wet; you're too fast for the conditions; or you're simply too close. Hit the back of a vehicle and you usually lose: blame and damage.",
        visual: () => S.split(
          `<g transform="translate(160 150) rotate(-90) scale(2.4)">${S.car("#2563eb", { brake: true })}</g>
           <g transform="translate(160 250) rotate(-90) scale(2.4)">${S.bike("#7c3aed")}</g>
           ${S.at(160, 200, bang(), "pop@1+0.4")}
           <text x="160" y="330" font-size="20" font-weight="900" fill="#b91c1c" text-anchor="middle" ${FONT}${A("fade@1.6+0.5")}>You get the blame</text>`,
          "Your own causes", ["Not alert: sleepy, tired, sick, distracted", "Brakes not working properly", "Tyres losing grip under hard braking", "Wet, slippery road", "Speed too high for the conditions", "Following too closely"], { start: 1.5, gap: 2.4 }) },

      { id: "front-defence", title: "Defence: anticipate and keep a gap",
        text: "Your defence has two parts. First, concentrate and try to predict what the driver ahead will do. Second, keep a safe following distance. That gap is your space cushion: time to react and brake safely. To measure it, riders use the two-second rule.",
        visual: () => S.fact("2 seconds", "The two-second rule", "As the vehicle ahead passes a fixed point, count “one-thousand-and-one, one-thousand-and-two”. Reach the point before you finish? You're too close.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "two-second-demo", title: "Two-second rule in action",
        text: "Car B passes the lamp post and we start counting. One-thousand-and-one, one-thousand-and-two. We finish before the motorcycle reaches the post, so the rider has a safe gap.",
        dur: 12,
        visual: () => S.grass(
          S.roadH(220, 100, { centre: false }) + lamp(350, 166) +
          S.route("ts", "M -60 220 L 760 220") +
          S.mover("ts", carL("#f59e0b", "B"), "move@0.5+8") +
          S.mover("ts", bk("#7c3aed"), "move@3.3+8") +
          S.label(320, 40, "one-thousand-and-one…", { a: "show@4.6+1", size: 20 }) +
          S.label(320, 40, "one-thousand-and-two!", { a: "show@5.6+1.3", size: 20 }) +
          S.label(320, 40, "Count finished before reaching the post", { a: "fade@7+0.4", size: 18, bg: "#15803d" }) +
          S.tick(320, 320, "pop@7.4+0.4")) },

      { id: "two-second-benefits", title: "What the gap gives you",
        text: "The two-second rule works at any speed, and you don't need to know the actual distance in metres. The gap lets you see the traffic well ahead, start braking as early as the driver in front or earlier, brake gently, and have extra time and space to stop. It makes riding calmer, too.",
        visual: () => S.compare("The two-second rule", [
          { h: "Why it's handy", items: ["Works at any speed", "No need to know the distance in metres"], tone: "info" },
          { h: "What the gap gives you", items: ["A view of traffic well ahead", "Brake as soon as, or before, the driver ahead", "Brake gently", "Extra time and space to stop"], tone: "good" },
        ]) },

      { id: "behind", title: "2 · The vehicle behind",
        text: "Now you're in front. The usual cause is a driver behind following too closely, perhaps because you're slow or they're in a hurry. A tailgater is asking to pass. Ignore them or speed up, and they'll stay glued to you, ready to hit you if you brake.",
        visual: () => S.points("Being tailgated", [
          { icon: "🐢", t: "Maybe you're slow, or the driver is in a hurry" },
          { icon: "🙋", t: "Tailgating = “please let me pass”" },
          { icon: "⚠️", t: "Ignore it or speed up and they stay close" },
          { icon: "💥", t: "Brake suddenly and you're likely to be hit" },
        ], { gap: 2.6 }) },

      { id: "four-second-demo", title: "The four-second rule",
        text: "A hurried driver's attention is divided, so give them room. Stretch your gap to the vehicle ahead from two seconds to four. Then you rarely need to brake hard, and neither does the driver behind. You're keeping the two-second rule for both of you.",
        dur: 15,
        visual: () => S.grass(
          S.roadH(180, 100, { centre: false }) +
          S.route("fs-a", "M 300 180 L 590 180") + S.route("fs-b", "M 200 180 L 330 180") + S.route("fs-c", "M 140 180 L 270 180") +
          S.mover("fs-a", carL("#2563eb", "A"), "move@1.5+6") +
          S.mover("fs-b", bk("#7c3aed"), "move@1.5+6") +
          S.mover("fs-c", carL("#dc2626", "T"), "move@1.5+6") +
          S.label(250, 120, "Gap ahead: 2 s", { a: "show@0.3+2.7", size: 16 }) +
          S.label(460, 120, "Gap ahead stretched to 4 s", { a: "fade@6+0.5", size: 16, bg: "#15803d" }) +
          S.label(270, 245, "Tailgater still close behind", { a: "fade@3+0.5", size: 14, bg: "#b91c1c" }) +
          S.label(320, 320, "More room to slow gently = safer for both", { a: "fade@8+0.5", size: 16 }) +
          T(320, 40, "one-thousand-and-one … two … three … four", { a: "fade@8.8+0.5", size: 17 })) },

      { id: "four-second-uses", title: "Other times to use four seconds",
        text: "Use the four-second count when you're being tailgated, and also when the vehicle in front is tailgating its own front vehicle, when you carry a pillion or extra load, and in poor conditions: a wet, slippery road or poor visibility.",
        visual: () => S.points("Count to four when…", [
          { icon: "🚗", t: "Someone is tailgating you" },
          { icon: "🚙", t: "The vehicle ahead is tailgating the one in front of it" },
          { icon: "🧍", t: "You carry a pillion or an extra load" },
          { icon: "🌧️", t: "The road is wet and slippery" },
          { icon: "🌫️", t: "Visibility is poor" },
        ], { gap: 2.2 }) },

      { id: "blind-spot", title: "Blind spot when changing lanes",
        text: "You can also be hit from behind when changing lanes. Even after signalling and checking your mirrors, there's an area on each side the mirrors don't cover: the blind spot. Turn your head and look over your shoulder before every lane change. Here, the head check reveals a car, so the rider waits.",
        dur: 18,
        visual: () => S.grass(
          S.roadH(180, 140, { centreColor: "#f8fafc" }) +
          T(40, 102, "One-way: both lanes go right →", { anchor: "start", size: 13, fill: "#14532d" }) +
          S.route("bs-c", "M -20 215 L 700 215") +
          S.route("bs-b", "M 60 145 L 380 145 C 430 145 430 215 480 215 L 640 215") +
          S.mover("bs-c", S.car("#dc2626"), "move@0.5+7") +
          S.mover("bs-b", bk("#7c3aed", { indicate: "right" }), "move@0.5+8") +
          S.label(320, 40, "Mirrors checked… but a car sits in the blind spot", { a: "show@1+2.4", size: 15, bg: "#b91c1c" }) +
          S.label(320, 40, "Head check over the right shoulder!", { a: "show@3.4+1.6", size: 15 }) +
          S.label(320, 40, "Clear now: change lane", { a: "fade@5+0.4", size: 15, bg: "#15803d" }) +
          S.tick(320, 320, "pop@7+0.4")) },

      { id: "oncoming", title: "3 · The oncoming vehicle",
        text: "A head-on crash happens when an oncoming vehicle crosses the centre line into your path. It's by far the most serious kind for both vehicles and both people. Even if it isn't your fault, you suffer just as much.",
        visual: () => S.fact("Head-on", "The most serious crash of all", "An oncoming vehicle crosses the centre line. Fault doesn't matter: you get hurt just as badly.", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "oncoming-reasons", title: "Why oncoming vehicles cross over",
        text: "Why do they cross over? A sleepy or drunk driver. A faded or flooded centre line. Swerving round an obstacle, glare, loss of control, or a curve taken too fast. Large vehicles swing right to turn left, and right-turners may sit over the line. It can happen anywhere, not just on curves.",
        visual: () => S.points("Tell-tale signs to watch for", [
          { icon: "😴", t: "Sleepy or drunk driver" },
          { icon: "〰️", t: "Faded centre line, or covered by rainwater" },
          { icon: "🚧", t: "Avoiding barriers, litter, parked cars, people or cyclists" },
          { icon: "🔦", t: "Blinded by strong light; loss of control or a skid" },
          { icon: "↪️", t: "Too fast for a curve" },
          { icon: "🚚", t: "Large vehicle swinging right to turn left; right-turner over the line" },
        ], { gap: 2.5 }) },

      { id: "twelve-second", title: "The twelve-second rule",
        text: "To spot trouble early, scan twelve seconds ahead. Pick a point down the road, like an overhead bridge or sign, and count from one-thousand-and-one. If you get there before one-thousand-and-twelve, pick a point further away and try again. With practice you'll know how far twelve seconds is.",
        visual: () => S.split(
          `<rect x="110" y="0" width="100" height="360" fill="#475569"/>
           <line x1="160" y1="0" x2="160" y2="360" stroke="#f8fafc" stroke-width="3" stroke-dasharray="18 14"/>
           <rect x="80" y="40" width="160" height="22" fill="#94a3b8" stroke="#334155" stroke-width="2"${A("pop@0.8+0.5")}/>
           <text x="160" y="32" font-size="14" font-weight="800" fill="#0f172a" text-anchor="middle" ${FONT}${A("fade@1+0.4")}>overhead bridge</text>
           <line x1="135" y1="300" x2="135" y2="70" stroke="#f59e0b" stroke-width="4" stroke-dasharray="8 6"${A("draw@1.6+2.5")}/>
           <g transform="translate(135 320) rotate(-90)">${bk("#7c3aed")}</g>
           <text x="270" y="190" font-size="40" font-weight="900" fill="#d97706" text-anchor="middle" ${FONT}${A("pop@3.5+0.5")}>12 s</text>`,
          "Scan 12 seconds ahead", ["Pick a fixed point far ahead", "Count “one-thousand-and-one…” up to twelve", "Reached it too soon? Pick a point further away", "Spot oncoming problems early and adjust speed and position"], { start: 2, gap: 2.4 }) },

      { id: "head-on-rules", title: "Head-on collision avoidance",
        text: "Four rules for avoiding a head-on crash. One: read the road ahead using the twelve-second scan. Two: react by moving left, away from the centre line. Three: reduce speed at once, ready to stop. Four: if the vehicle still drifts at you, ride off the road. It may save your life.",
        dur: 18,
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.route("ho-b", "M 30 145 L 200 145 C 240 145 250 122 290 122 L 380 122") +
          S.route("ho-c", "M 680 215 L 500 215 C 450 215 430 172 370 170 C 320 168 290 208 230 213 L -60 214") +
          S.mover("ho-b", bk("#7c3aed"), "move@0.5+8") +
          S.mover("ho-c", S.car("#dc2626"), "move@0.5+7") +
          S.label(140, 40, "1 Read the road", { a: "fade@1+0.4", size: 15 }) +
          S.label(320, 40, "2 Move left", { a: "fade@3+0.4", size: 15 }) +
          S.label(500, 40, "3 Slow down", { a: "fade@4.5+0.4", size: 15 }) +
          S.label(320, 300, "4 Last resort: ride off the road", { a: "fade@9+0.5", size: 16, bg: "#b91c1c" }) +
          S.label(320, 336, "Don't crowd the centre line", { a: "fade@11+0.5", size: 14 })) },

      { id: "side", title: "4 · Vehicles from the side",
        text: "Side crashes happen at junctions, roundabouts, merging roads and car park exits. The other driver fails to stop at a stop sign, give way sign or red light, doesn't look properly, speeds, or insists on the right of way. Parked vehicles, hedges and glare from the sun or headlights also stop you seeing each other.",
        visual: () => S.compare("Side collisions", [
          { h: "Where", items: ["Intersections", "Roundabouts", "Where two roads merge", "Car park exits"], tone: "info" },
          { h: "Why", items: ["Not stopping at stop / give way signs or red lights", "Poor lookout", "Speeding", "Insisting on the right of way"], tone: "bad" },
          { h: "Can't see each other", items: ["Parked vehicles, roadside hedges", "Glare: rising or setting sun, headlights"], tone: "info" },
        ], { gap: 1.8 }) },

      { id: "intersections", title: "Uncontrolled and controlled intersections",
        text: "An uncontrolled intersection has no lights, signs or police officer. There, give way to traffic from the right, and turning traffic gives way to traffic going straight. These rules only say who gives way; they never hand you the right of way. At controlled ones, expect drivers to ignore signs and run red lights.",
        visual: () => S.compare("", [
          { h: "Uncontrolled", items: ["No lights, give way or stop signs, or police", "Give way to traffic from the right", "Turning vehicles give way to straight-going ones", "Never assume you have the right of way"], tone: "info" },
          { h: "Controlled", items: ["Lights, give way or stop signs, or police", "Some drivers still ignore them and run red lights", "Go only when it's legal AND safe"], tone: "good" },
        ]) },

      { id: "intersection-demo", title: "Easing off at a side road",
        text: "Ease off the throttle as you pass side roads, as if you had to give way. Here a driver hidden by a hedge rolls past the give way line. Because the rider had already eased off, about eight to ten metres of reaction distance is saved, and the bike stops in time.",
        dur: 13,
        visual: () => S.grass(
          S.roadH(200, 120) + S.roadV(380, 70, { y0: 0, y1: 140, centre: false }) +
          `<line x1="380" y1="138" x2="415" y2="138" stroke="#f8fafc" stroke-width="3" stroke-dasharray="6 5"/>` +
          bush(320, 110) + bush(300, 80) +
          S.route("id-c", "M 397 -30 L 397 162") + S.route("id-b", "M -30 170 L 300 170") +
          S.mover("id-c", S.car("#dc2626"), "move@2+3") +
          S.mover("id-b", bk("#7c3aed", { brake: true }), "move@0.5+5.5") +
          S.label(150, 120, "Ease off near side roads", { a: "fade@0.8+0.4", size: 14 }) +
          S.label(500, 70, "Driver ignores give way!", { a: "fade@3.5+0.3", size: 14, bg: "#b91c1c" }) +
          S.label(320, 300, "8–10 m of reaction distance saved", { a: "fade@6.5+0.5", size: 16, bg: "#15803d" }) +
          S.tick(320, 338, "pop@7+0.4")) },

      { id: "know-slow-show-go", title: "Know, Slow, Show, Go",
        text: "The Intersection Safety Rules mix the Highway Code with common sense. Know your route, the give way rules, the six crash positions and stopping distances. Slow down gradually and expect the unexpected. Show your intention early with lane position and a signal of at least three seconds. Then go with care, giving way to crossing pedestrians when turning.",
        visual: () => S.points("Intersection Safety Rules", [
          { icon: "🧠", t: "KNOW: route, give way rules, the 6 positions, stopping distance" },
          { icon: "🐢", t: "SLOW: approach gradually; a red light can't physically stop a car" },
          { icon: "↪️", t: "SHOW: correct lane early, signal at least 3 s ahead" },
          { icon: "✅", t: "GO: without hesitation, giving way to pedestrians as you turn" },
        ], { gap: 3 }) },

      { id: "overtaking-you", title: "5 · A vehicle overtaking you",
        text: "Overtaking crashes happen when the driver is tired, angry, impatient or drunk, the road is unsuitable for speed, or their view is spoiled by glare or weather. Being sideswiped or forced off the road always leaves you worse off. Ride at the speed of the traffic flow, and if someone still overtakes, slow down or move left to help them.",
        dur: 18,
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.route("oy-c", "M -40 145 L 120 145 C 170 145 170 212 220 212 L 420 212 C 470 212 470 145 520 145 L 700 145") +
          S.route("oy-b", "M 140 145 L 220 145 C 250 145 250 125 280 125 L 420 125") +
          S.mover("oy-c", S.car("#0891b2", { indicate: "right" }), "move@0.5+6") +
          S.mover("oy-b", bk("#7c3aed"), "move@0.5+7") +
          S.label(320, 40, "Car overtaking you", { a: "fade@0.8+0.4", size: 15 }) +
          S.label(320, 290, "Slow down and move left to give room", { a: "fade@2.5+0.5", size: 15, bg: "#15803d" }) +
          S.label(320, 330, "Never speed up when being overtaken", { a: "fade@6+0.5", size: 15 })) },

      { id: "being-overtaken", title: "6 · The vehicle you overtake",
        text: "Overtaking saves little time here: the car you passed usually catches you at the next light. It adds wear, fuel use and stress, and can trigger road rage. It also needs enough distance, which oncoming traffic, terrain hiding the road, or a legal ban can take away.",
        visual: () => S.compare("Think before you overtake", [
          { h: "Little gain", items: ["They catch you at the next lights", "Extra wear and fuel use", "More stress for you"], tone: "info" },
          { h: "Real risks", items: ["Road rage: the driver may race you", "Trapped: head-on, forced off, or hitting them"], tone: "bad" },
          { h: "Distance limited by", items: ["Oncoming vehicles", "Terrain hiding the road ahead", "A legal ban on overtaking"], tone: "info" },
        ], { gap: 1.8 }) },

      { id: "overtake-left", title: "Overtaking on the left",
        text: "As a rule, overtake on the right. You may overtake on the left only when the driver ahead has signalled to turn right, when you are turning left at a junction, or on a one-way street where vehicles can pass on either side.",
        visual: () => S.points("Overtake on the right, except…", [
          { icon: "↱", t: "The vehicle ahead has signalled to turn right" },
          { icon: "↰", t: "You want to turn left at a junction" },
          { icon: "⇉", t: "On a one-way street where passing on either side is allowed" },
        ], { gap: 2.8 }) },

      { id: "twelve-for-overtaking", title: "Why overtaking needs 12 seconds",
        text: "An overtake takes about ten seconds, and you should start from a two-second following distance. So the whole move can take up to twelve seconds. Before overtaking, check that the road is clear for twelve seconds ahead. If there's a hazard, or you can't see that far for oncoming traffic, don't go.",
        visual: () => S.svg(
          T(320, 60, "Overtaking timeline", { size: 22 }) +
          `<line x1="80" y1="170" x2="160" y2="170" stroke="#0ea5e9" stroke-width="40"${A("draw@1+0.8")}/>
           <line x1="160" y1="170" x2="560" y2="170" stroke="#f59e0b" stroke-width="40"${A("draw@2+2")}/>` +
          T(120, 176, "2 s", { a: "fade@1.5+0.3", fill: "#fff", size: 18 }) +
          T(360, 176, "about 10 s to overtake", { a: "fade@3+0.3", size: 18 }) +
          T(120, 220, "following gap", { a: "fade@1.5+0.3", size: 13 }) +
          `<path d="M 80 250 L 80 262 L 560 262 L 560 250" fill="none" stroke="#0f172a" stroke-width="3"${A("fade@4.5+0.4")}/>` +
          T(320, 300, "= up to 12 seconds: scan 12 s ahead before you go", { a: "pop@4.8+0.5", size: 20, fill: "#b45309" }), "#ffffff") },

      { id: "ten-steps-1", title: "Overtaking safely: steps 1–5",
        text: "Steps one to five. Stay back two seconds; closing in hides the road and leaves no time if they brake. Check ahead: no oncoming traffic or hazard within twelve seconds. Check behind with mirrors and a right head check. Signal right for at least three seconds. Then move right, giving the vehicle plenty of room.",
        visual: () => S.points("Overtaking: steps 1–5", [
          { icon: "1️⃣", t: "STAY BACK: keep a 2-second gap" },
          { icon: "2️⃣", t: "CHECK AHEAD: clear road for 12 seconds" },
          { icon: "3️⃣", t: "CHECK BEHIND: mirrors + right blind spot" },
          { icon: "4️⃣", t: "SIGNAL RIGHT: at least 3 seconds" },
          { icon: "5️⃣", t: "MOVE RIGHT: give plenty of room, keep control" },
        ], { gap: 2.4 }) },

      { id: "ten-steps-demo", title: "Overtaking a lorry",
        text: "Here's the whole move. The rider waits two seconds back, signals right, pulls out wide, accelerates past within the speed limit, signals left, and returns only when the lorry's front shows in the mirror.",
        dur: 14,
        visual: () => S.grass(
          S.roadH(180, 140) +
          S.route("tl-l", "M 200 145 L 420 145") +
          S.route("tl-b", "M 20 145 L 120 145 C 170 145 170 212 220 212 L 480 212 C 530 212 530 145 580 145 L 680 145") +
          S.mover("tl-l", S.lorry(), "move@0+10") +
          S.mover("tl-b", `<g${A("show@0+5.6")}>${bk("#7c3aed", { indicate: "right", ind: "show@1+3.4 blink@1+3.4" })}</g><g${A("show@5.6+99")}>${bk("#7c3aed", { indicate: "left", ind: "show@5.6+1.4 blink@5.6+1.4" })}</g>`, "move@2+7") +
          S.label(320, 40, "Stay back · check · signal right", { a: "show@0.5+3", size: 15 }) +
          S.label(320, 40, "Move right and accelerate", { a: "show@3.5+2.5", size: 15 }) +
          S.label(320, 40, "Signal left · return when lorry is in mirror", { a: "fade@6+0.4", size: 15, bg: "#15803d" }) +
          S.label(320, 320, "Then cancel the signal and resume speed", { a: "fade@9.5+0.5", size: 15 })) },

      { id: "ten-steps-2", title: "Overtaking safely: steps 6–10",
        text: "Steps six to ten. Accelerate past quickly, changing down if needed, within the limit. Communicate with a horn tap or light flash if it helps, especially if the vehicle drifts. Signal left. Move left once its front shows in your mirror, after a head check, without cutting in. Cancel the signal and resume speed.",
        visual: () => S.points("Overtaking: steps 6–10", [
          { icon: "6️⃣", t: "ACCELERATE: lower gear if needed; stay within the limit" },
          { icon: "7️⃣", t: "COMMUNICATE: horn tap or headlight flash, if it helps" },
          { icon: "8️⃣", t: "SIGNAL LEFT: show you're returning" },
          { icon: "9️⃣", t: "MOVE LEFT: when its front shows in your mirror; head check" },
          { icon: "🔟", t: "RESUME SPEED: cancel the signal, use the 2-, 4- and 12-second rules" },
        ], { gap: 2.5 }) },

      { id: "ch11-recap", title: "Recap",
        text: "To recap: keep two seconds behind, stretch to four when tailgated or in poor conditions, and scan twelve seconds ahead. Avoid head-ons by reading the road, moving left, slowing, and riding off if you must. At junctions: Know, Slow, Show, Go. And overtake only with twelve clear seconds.",
        visual: () => S.points("Remember", [
          { icon: "⏱️", t: "2 s behind the vehicle ahead; 4 s when tailgated, carrying a pillion or in bad conditions" },
          { icon: "👀", t: "Scan 12 s ahead; check blind spots before lane changes" },
          { icon: "⬅️", t: "Head-on threat: read, move left, slow, ride off if needed" },
          { icon: "🚦", t: "Junctions: Know, Slow, Show, Go" },
          { icon: "↗️", t: "Overtake: ~10 s + 2 s gap = 12 s clear road" },
        ], { gap: 2.3 }) },
    ],

    checkpoints: [
      { after: "head-on-rules",
        q: "An oncoming car starts drifting over the centre line towards you. What should you do first?",
        o: ["Move towards the centre line to block it", "Sound your horn and keep your speed", "Move to the left and reduce speed", "Accelerate to get past it quickly"], a: 2,
        e: "React by moving left, away from the centre line, and slow down at once. That gives the other driver time and space; riding off the road is the last resort.",
        ref: "RTT p.82" },
      { after: "ch11-recap",
        q: "Roughly how long can a whole overtaking manoeuvre take, including the following gap you start from?",
        o: ["About 4 seconds", "About 6 seconds", "About 8 seconds", "About 12 seconds"], a: 3,
        e: "Passing takes about 10 seconds, plus the 2-second following gap you start from: up to 12 seconds. That's why you check 12 seconds of clear road ahead.",
        ref: "RTT p.85" },
    ],

    cards: [
      { f: "The six positions of a two-vehicle crash", b: "In front · behind · oncoming · from the side · a vehicle overtaking you · the vehicle you overtake.", ref: "RTT p.78" },
      { f: "Two main reasons for hitting the vehicle in front", b: "It slows or stops suddenly, and you were following too closely.", ref: "RTT p.78" },
      { f: "The two-second rule", b: "When the vehicle ahead passes a fixed point, count “one-thousand-and-one, one-thousand-and-two”. Reach the point first? Too close.", ref: "RTT p.79" },
      { f: "Two advantages of the two-second rule", b: "Works at any speed; you don't need to know the actual distance.", ref: "RTT p.79" },
      { f: "When is the four-second rule used?", b: "When tailgated, when the vehicle ahead is tailgating, with a pillion or extra load, on wet/slippery roads, in poor visibility.", ref: "RTT p.80" },
      { f: "How do you check your blind spot?", b: "Turn your head and look over your right or left shoulder before changing lanes.", ref: "RTT p.80" },
      { f: "The most serious type of two-vehicle crash", b: "Head-on, with an oncoming vehicle that crosses the centre line.", ref: "RTT p.80" },
      { f: "The twelve-second rule", b: "Scan to a fixed point about 12 seconds ahead (e.g. an overhead bridge or sign) to spot oncoming hazards early.", ref: "RTT p.81" },
      { f: "Head-on collision avoidance: 4 rules", b: "Read the road ahead · react by moving left · reduce speed · ride off the road as a last resort.", ref: "RTT p.82" },
      { f: "Uncontrolled intersection: the two give-way rules", b: "Give way to traffic from the right; turning vehicles give way to straight-going vehicles.", ref: "RTT p.82" },
      { f: "Intersection Safety Rules", b: "KNOW, SLOW, SHOW, GO.", ref: "RTT p.83" },
      { f: "Ease off before passing a side road: how much can it save?", b: "The reaction distance: about 8 to 10 metres.", ref: "RTT p.83" },
      { f: "When may you overtake on the left?", b: "Vehicle ahead signalled right · you're turning left at a junction · one-way street allowing passing on either side.", ref: "RTT p.85" },
      { f: "Overtaking: when do you move back left?", b: "When you can see the front of the overtaken vehicle in your side mirror, after a head check.", ref: "RTT p.87" },
    ],

    questions: [
      { q: "Which group makes up the largest single category of traffic accidents?",
        o: ["Single-vehicle skids", "Crashes involving two vehicles", "Pedestrian accidents", "Crashes involving three or more vehicles"], a: 1,
        e: "Two-vehicle collisions are the biggest group, and they cause the most deaths and injuries.", ref: "RTT p.78", see: "two-vehicle" },
      { q: "You run into the back of the vehicle in front. What is the usual outcome?",
        o: ["The front driver is blamed for braking", "Blame is always shared equally", "You are usually blamed and your vehicle badly damaged", "Nobody is blamed if no one signalled"], a: 2,
        e: "The rider who hits the rear of the vehicle ahead usually loses out: blamed for the crash and left with a badly damaged vehicle.", ref: "RTT p.78", see: "own-fault" },
      { q: "Which is NOT listed as a reason the vehicle in front may stop suddenly?",
        o: ["A taxi stopping to pick up passengers", "A driver noticing a red light camera as the light turns amber", "A driver dazzled by oncoming headlights at night", "A driver checking the fuel gauge"], a: 3,
        e: "The handbook lists taxis picking up passengers, red light cameras at amber, drunk or sleepy drivers, cut-ins, sudden obstacles and night glare. Checking a fuel gauge isn't one of them.", ref: "RTT p.78", see: "front-reasons" },
      { q: "What is one advantage of the two-second rule?",
        o: ["It can be used at any speed", "It only works below 50 km/h", "It tells you the exact gap in metres", "It is only needed at night"], a: 0,
        e: "The rule works at any speed, and you don't need to know the actual following distance.", ref: "RTT p.79", see: "two-second-benefits" },
      { q: "A driver is following you very closely. What is the safest thing to do?",
        o: ["Speed up to get away from the driver", "Brake sharply to warn the driver", "Increase your gap to the vehicle ahead to about 4 seconds", "Ride in the centre of the lane so they can't pass"], a: 2,
        e: "Lengthening your gap ahead from 2 to 4 seconds means you rarely need to brake hard, protecting you and the tailgater.", ref: "RTT p.79", see: "four-second-demo" },
      { q: "In which of these situations should you use the four-second rule?",
        o: ["Only when riding on expressways", "When carrying a pillion passenger", "Only when the road is dry and clear", "When the vehicle ahead is a bicycle"], a: 1,
        e: "Use four seconds when carrying a pillion or extra load, when tailgated, when the vehicle ahead is tailgating, and on wet roads or in poor visibility.", ref: "RTT p.80", see: "four-second-uses" },
      { q: "You've signalled and checked your mirrors before changing lanes. What else should you do?",
        o: ["Turn your head to check the blind spot", "Sound your horn", "Speed up first", "Nothing more is needed"], a: 0,
        e: "Mirrors miss an area on each side. Only a look over your shoulder shows whether a vehicle is in the blind spot.", ref: "RTT p.80", see: "blind-spot" },
      { q: "Where can head-on collisions happen?",
        o: ["Only at sharp curves", "Only on expressways", "Only at night", "Anywhere: straight roads, junctions and curves"], a: 3,
        e: "Most happen at curves, but an oncoming vehicle can cross the centre line anywhere, so keep watching for the warning signs.", ref: "RTT p.81", see: "oncoming-reasons" },
      { q: "When using the 12-second rule, you reach your chosen point before counting to twelve. What should you do?",
        o: ["Speed up so you reach it later", "Choose a point further away and count again", "Count faster next time", "Switch to the 4-second rule"], a: 1,
        e: "Reaching the point early means it's less than 12 seconds away, so pick a point further down the road and try again.", ref: "RTT p.81", see: "twelve-second" },
      { q: "An oncoming vehicle keeps drifting towards you after you've moved left and slowed down. What is the final option?",
        o: ["Move to the right to go around it", "Flash your headlights and hold your line", "Ride off the road", "Stop in the middle of your lane"], a: 2,
        e: "If reading the road, moving left and slowing haven't worked, riding off the road may save your life compared with a head-on crash.", ref: "RTT p.82", see: "head-on-rules" },
      { q: "What is an uncontrolled intersection?",
        o: ["One with no traffic lights, give way or stop signs, or police officer on duty", "One with traffic lights that are not working properly", "One where only buses may turn", "Any junction with a give way sign"], a: 0,
        e: "Without lights, signs or a police officer controlling it, an intersection is uncontrolled, and the two give-way rules apply.", ref: "RTT p.82", see: "intersections" },
      { q: "At an uncontrolled intersection, who should give way?",
        o: ["Straight-going vehicles give way to turning vehicles", "Vehicles from the right give way to those from the left", "The larger vehicle always gives way", "Turning vehicles give way to straight-going vehicles"], a: 3,
        e: "Give way to traffic from the right, and turning traffic gives way to traffic going straight. Neither rule gives anyone the right of way.", ref: "RTT p.82", see: "intersections" },
      { q: "What do the Intersection Safety Rules consist of?",
        o: ["Stop, Look, Listen, Go", "Know, Slow, Show, Go", "Mirror, Signal, Manoeuvre", "Read, React, Reduce, Ride off"], a: 1,
        e: "Know your route, slow for intersections, show your intention, then go with care.", ref: "RTT p.83", see: "know-slow-show-go" },
      { q: "Another vehicle is trying to overtake you. What should you do?",
        o: ["Speed up so it can't cut in front", "Move to the right to block it", "Slow down or move to the left to give it room", "Brake hard to make it pass quickly"], a: 2,
        e: "Make it easy for the overtaking driver by slowing or moving left, so you don't become the victim of a careless overtake.", ref: "RTT p.84", see: "overtaking-you" },
      { q: "In which situation may you overtake on the left?",
        o: ["When the vehicle in front has signalled to turn right", "Whenever the left lane is faster", "When the vehicle ahead is a lorry", "When you are late"], a: 0,
        e: "Overtake on the right as a rule. The left is allowed when the driver ahead has signalled right, when you're turning left at a junction, or on a suitable one-way street.", ref: "RTT p.85", see: "overtake-left" },
      { q: "After overtaking, when should you move back to the left?",
        o: ["As soon as your rear wheel passes its front bumper", "When the overtaken driver flashes headlights", "After you've counted to twelve", "When you can see the front of the overtaken vehicle in your side mirror"], a: 3,
        e: "Wait until its front appears in your side mirror, check your blind spot, then move left without cutting in.", ref: "RTT p.87", see: "ten-steps-2" },
    ],
  });
})();
