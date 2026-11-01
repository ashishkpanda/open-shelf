// FTT Chapter 0: Introduction, the driving test & learner restrictions (FTT printed pp. 4, 108–110)
(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const ME = "#2563eb";
  const LINE = "#f8fafc";

  // A rounded box with a big emoji-free label, used for the perception → judgement → reaction chain
  const stepBox = (x, y, title, sub, fill, spec) => `<g${S.P(x, y)}${A(spec)}>
    <rect x="-82" y="-48" width="164" height="96" rx="14" fill="${fill}" stroke="#0f172a" stroke-width="2"/>
    <text y="-6" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" ${FONT}>${title}</text>
    <text y="20" text-anchor="middle" font-size="13" font-weight="600" fill="#f1f5f9" ${FONT}>${sub}</text></g>`;
  const arrowR = (x1, x2, y, spec) => `<g${A(spec)}><line x1="${x1}" y1="${y}" x2="${x2 - 10}" y2="${y}" stroke="#0f172a" stroke-width="5"/>
    <polygon points="${x2},${y} ${x2 - 14},${y - 9} ${x2 - 14},${y + 9}" fill="#0f172a"/></g>`;

  // Simple eye (perception), used as a glyph
  const eye = () => `<path d="M-22 0 Q0 -18 22 0 Q0 18 -22 0 Z" fill="#fff" stroke="#0f172a" stroke-width="2"/><circle r="7" fill="#0f172a"/>`;

  // Small document card (for the test-day paperwork)
  const doc = (x, y, label, color, spec) => `<g${S.P(x, y)}${A(spec)}>
    <rect x="-54" y="-36" width="108" height="72" rx="6" fill="#fff" stroke="#0f172a" stroke-width="2"/>
    <rect x="-54" y="-36" width="108" height="16" rx="6" fill="${color}"/>
    <line x1="-42" y1="-4" x2="42" y2="-4" stroke="#cbd5e1" stroke-width="4"/>
    <line x1="-42" y1="8" x2="30" y2="8" stroke="#cbd5e1" stroke-width="4"/>
    <text y="56" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a" ${FONT}>${label}</text></g>`;

  // A plain red "L" learner plate
  const lPlate = () => `<rect x="-30" y="-30" width="60" height="60" rx="4" fill="#fff" stroke="#0f172a" stroke-width="2"/>
    <path d="M-12 -18 V16 H14" stroke="#dc2626" stroke-width="10" fill="none"/>`;

  // Checklist row (practical test scoring)
  const row = (y, txt, pts, color, spec) => `<g${A(spec)}>
    <rect x="300" y="${y - 18}" width="300" height="34" rx="6" fill="#fff" stroke="#cbd5e1"/>
    <text x="314" y="${y + 5}" font-size="15" font-weight="600" fill="#0f172a" ${FONT}>${txt}</text>
    <text x="588" y="${y + 5}" text-anchor="end" font-size="15" font-weight="800" fill="${color}" ${FONT}>${pts}</text></g>`;

  // Schematic (not to scale) of the restricted central area
  const zone = () => `
    <rect width="640" height="360" fill="#e0f2fe"/>
    <path d="M0 40 H640 V285 Q560 300 480 290 Q400 310 320 300 Q240 315 160 300 Q80 290 0 300 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
    <path d="M130 302 L120 250 L150 200 L200 170 L225 120 L260 90 L330 80 L430 82 L500 95 L520 150 L540 210 L555 292"
      fill="none" stroke="#dc2626" stroke-width="7" stroke-linejoin="round"${A("draw@0.8+4")}/>
    <path d="M130 302 L120 250 L150 200 L200 170 L225 120 L260 90 L330 80 L430 82 L500 95 L520 150 L540 210 L555 292 Q440 312 320 302 Q220 312 130 302 Z"
      fill="#dc2626" opacity="0.14"${A("fade@4.6+0.8")}/>
    ${S.text(330, 220, "No learner drivers", { size: 22, weight: 800, fill: "#991b1b", a: "fade@5+0.6" })}
    ${S.text(330, 246, "inside this boundary", { size: 16, fill: "#991b1b", a: "fade@5.2+0.6" })}
    ${S.text(320, 336, "Sea", { size: 16, fill: "#0369a1" })}
    ${S.label(95, 225, "Alexandra Rd", { size: 13, a: "fade@1.2+0.5" })}
    ${S.label(170, 140, "Holland / Napier Rd", { size: 13, a: "fade@2+0.5" })}
    ${S.label(300, 58, "Thomson · Braddell · Bartley", { size: 13, a: "fade@3+0.5" })}
    ${S.label(575, 130, "Paya Lebar", { size: 13, a: "fade@3.8+0.5" })}
    ${S.label(565, 250, "Tanjong Katong", { size: 13, a: "fade@4.3+0.5" })}
    ${S.text(320, 24, "Simplified sketch, not to scale", { size: 13, weight: 600, fill: "#475569" })}`;

  SGDT.addChapter("ftt", {
    n: 0,
    title: "Introduction, the driving test & learner restrictions",
    pages: "4, 108–110",
    summary: "What makes a safe driver, why accidents happen, how to learn systematically, booking and taking the practical driving test, and where and when learner drivers may not drive.",
    targetMin: 4,

    scenes: [
      { id: "intro", title: "Final Theory of Driving",
        text: "Welcome to the Final Theory course. Before we get to the car itself, let's look at what makes a safe driver, how the practical driving test works, and the places learner drivers are not allowed to go.",
        visual: () => S.title("Final Theory · Introduction", "The safe driver & the driving test", "Good driving attitude · how accidents happen · the practical test · learner restrictions") },

      { id: "safe-driver", title: "The safe driver",
        text: "Being good at handling the car is only part of it. A truly good driver is above all a safe one: patient, considerate and courteous, and someone who feels responsible for the safety of everyone else on the road.",
        visual: () => S.points("A good driver is…", [
          { t: "Skilful at handling the vehicle", icon: "🚗" },
          { t: "But above all, SAFE", icon: "🛡️" },
          { t: "Patient, considerate and courteous", icon: "🤝" },
          { t: "Responsible for other road users' safety", icon: "👨‍👩‍👧" }], { gap: 2.2 }) },

      { id: "awareness", title: "Concentrate, anticipate, react",
        text: "A safe driver also concentrates, anticipates what might happen and reacts in the right way. Stay aware of what everyone around you is doing, and communicate with them clearly. The right attitude makes the road safer and more pleasant for pedestrians and drivers alike.",
        visual: () => S.grass(
          S.roadH(180, 120) + S.roadV(470, 100, { y0: 240, centre: false }) +
          S.at(560, 260, S.walker(), "fade@1+0.5") +
          S.route("aw", "M-40 150 L380 150") +
          S.mover("aw", S.car(ME, { indicate: "left" }), "move@0.5+6") +
          S.label(200, 60, "Watch what others are doing", { a: "fade@1.5+0.5" }) +
          S.label(200, 300, "Signal so others know your plan", { a: "fade@4+0.5", bg: "#15803d" })) },

      { id: "habits", title: "Start with good habits",
        text: "The early stage of learning matters most. Build the right qualities and techniques from day one, because mistakes that you keep repeating turn into habits, and bad habits are very hard to unlearn later.",
        visual: () => S.compare("Learn it right the first time", [
          { h: "Do", tone: "good", items: ["Build the right attitude early", "Practise the correct technique", "Fix mistakes straight away"] },
          { h: "Avoid", tone: "bad", items: ["Repeating the same mistake", "Letting errors become habits", "Habits are hard to correct later"] }]) },

      { id: "accidents", title: "Why accidents matter",
        text: "Road accidents bring suffering, hardship and death. Handled wrongly, a car can be a deadly machine, so always drive aware of the danger it poses to life and limb.",
        visual: () => S.fact("Lethal", "A car handled wrongly can kill", "Accidents cause suffering, hardship and loss of life", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "chain", title: "Perception, judgement, reaction", dur: 17,
        text: "Driving is a chain of three steps: perception, judgement and reaction. Most accidents come from poor perception and poor judgement. So plan and observe well, analyse each situation correctly, make the right decision, and many accidents can be easily avoided.",
        visual: () => S.svg(
          S.text(320, 50, "Driving is a chain process", { size: 26, weight: 800, a: "slide@0.2+0.5" }) +
          stepBox(120, 170, "Perception", "plan & observe", "#2563eb", "pop@1+0.5") +
          arrowR(205, 235, 170, "fade@2.5+0.4") +
          stepBox(320, 170, "Judgement", "analyse & decide", "#7c3aed", "pop@3+0.5") +
          arrowR(405, 435, 170, "fade@4.5+0.4") +
          stepBox(520, 170, "Reaction", "act correctly", "#15803d", "pop@5+0.5") +
          S.at(120, 95, `<g transform="scale(0.9)">${eye()}</g>`, "fade@1.4+0.4") +
          `<g${A("fade@8+0.6")}><rect x="40" y="250" width="380" height="70" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
            <text x="230" y="280" text-anchor="middle" font-size="16" font-weight="800" fill="#991b1b" ${FONT}>Most accidents start here:</text>
            <text x="230" y="304" text-anchor="middle" font-size="15" font-weight="600" fill="#991b1b" ${FONT}>poor perception &amp; poor judgement</text></g>` +
          `<path d="M120 245 V222 M320 245 V222" stroke="#dc2626" stroke-width="4"${A("fade@8+0.6")}/>`, "#ffffff") },

      { id: "systematic", title: "Systematic learning",
        text: "Everyone learns at a different speed, so the number of lessons you need varies a lot. Take a planned approach: find a competent instructor who builds each lesson around your progress, and practise regularly. There are no short cuts.",
        visual: () => S.points("Learn systematically", [
          { t: "Learning speed differs from person to person", icon: "⏱️" },
          { t: "Use a competent instructor who plans each lesson for you", icon: "🧑‍🏫" },
          { t: "Practise regularly and keep at it", icon: "🔁" },
          { t: "There are no short cuts", icon: "🚫" }], { gap: 2.3 }) },

      { id: "appointment", title: "Booking your test", dur: 16,
        text: "You book the driving test in advance and pay a fee. Your receipt shows the date, time and test centre. On test day, hand four things to the reception counter: your provisional licence, the test vehicle's insurance certificate, your Final Theory certificate, and the fee receipt. All must be valid.",
        visual: () => S.svg(
          S.text(320, 46, "Hand these in on test day", { size: 24, weight: 800, a: "slide@0.2+0.5" }) +
          doc(110, 160, "Provisional licence", "#2563eb", "pop@3+0.5") +
          doc(250, 160, "Vehicle insurance", "#15803d", "pop@5+0.5") +
          doc(390, 160, "Final Theory certificate", "#7c3aed", "pop@7.5+0.5") +
          doc(530, 160, "Test fee receipt", "#ea580c", "pop@10+0.5") +
          S.label(320, 300, "All must be valid", { a: "fade@11.5+0.5", bg: "#b91c1c" }), "#ffffff") },

      { id: "id-demerit", title: "ID and demerit points",
        text: "Bring your Identity Card too, or your passport if you're a foreigner. And watch your record: with 13 or more demerit points you can't book the test, and even if you've already booked, you won't be allowed to take it.",
        visual: () => S.fact("13+", "Demerit points = no driving test", "You can't book it, and you can't sit for it even if already booked. Bring your IC (or passport for foreigners).", { bg: "bg-rose-50", color: "text-rose-600" }) },

      { id: "two-parts", title: "The practical test: two parts",
        text: "The practical test comes in two parts. First, your driving skills are tested on a driving circuit. Second, out on public roads, the examiner checks how safely you interact with other road users and how well you follow the traffic rules.",
        visual: () => S.compare("The practical driving test", [
          { h: "Part 1: Circuit", tone: "info", items: ["Tests your driving skills", "Conducted on a driving circuit"] },
          { h: "Part 2: Road", tone: "good", items: ["Interacting safely with other road users", "Obeying traffic rules and regulations", "Conducted on public roads"] }], { gap: 3 }) },

      { id: "scoring", title: "How you're marked", dur: 18,
        text: "The examiner marks you on a tablet or checklist listing every possible error. A serious mistake means an immediate fail. Lesser mistakes earn 2 to 10 penalty points each, and going over the set limit also means a fail. Pass or fail, you get the report afterwards so you can learn from it.",
        visual: () => S.svg(
          `<g${A("fade@0.3+0.5")}><rect x="60" y="50" width="200" height="270" rx="16" fill="#1e293b"/>
            <rect x="74" y="66" width="172" height="232" rx="6" fill="#f8fafc"/>
            <text x="160" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a" ${FONT}>Test checklist</text>
            ${[0, 1, 2, 3, 4].map(i => `<rect x="88" y="${118 + i * 34}" width="16" height="16" rx="3" fill="none" stroke="#64748b" stroke-width="2"/>
              <line x1="114" y1="${126 + i * 34}" x2="226" y2="${126 + i * 34}" stroke="#cbd5e1" stroke-width="5"/>`).join("")}</g>` +
          row(90, "Serious mistake", "FAIL at once", "#dc2626", "slide@4+0.5") +
          row(140, "Less serious mistake", "2–10 pts each", "#ea580c", "slide@7+0.5") +
          row(190, "Points over the limit", "FAIL", "#dc2626", "slide@10+0.5") +
          row(240, "After the test", "Report is yours", "#15803d", "slide@13+0.5"), "#e2e8f0") },

      { id: "restricted-parks", title: "Places learners can never drive", dur: 19,
        text: "Learner drivers are banned at all times from certain recreation parks and from all public car parks. These include the Botanic Gardens, East Coast Park, Fort Canning Park, Labrador Park, Mount Faber, Pasir Ris and Sembawang Parks, the reservoir parks such as MacRitchie, Kranji, Seletar, Upper and Lower Peirce, Jurong Bird Park, and the grounds of all government hospitals.",
        visual: () => S.compare("Learner drivers: not allowed at any time", [
          { h: "Parks & gardens", tone: "bad", items: ["Botanic Gardens", "East Coast Park", "Fort Canning Park", "Labrador Park", "Mount Faber Scenic Park", "Pasir Ris Park", "Sembawang Park", "Jurong Bird Park"] },
          { h: "Reservoirs & others", tone: "bad", items: ["MacRitchie Reservoir Park", "Kranji Reservoir Park", "Seletar Reservoir Park", "Upper & Lower Peirce Reservoir Parks", "Grounds of all Government Hospitals", "All public car parks"] }], { gap: 5 }) },

      { id: "prohibited-area", title: "The central prohibited area", dur: 15,
        text: "There is also a prohibited area covering the city centre. Its boundary runs from the coast up Alexandra Road, round through roads such as Holland, Napier, Tanglin, Thomson, Braddell, Bartley and Paya Lebar, and back down Tanjong Katong Road to the sea.",
        visual: () => S.svg(zone(), "#e0f2fe") },

      { id: "time-restrictions", title: "Restricted times", dur: 16,
        text: "Some areas are closed to learners only at busy times. On weekdays that are not public holidays: 7.30 to 9.30 in the morning, 12.30 to 2 in the afternoon, and 4 to 7 in the evening. On a Saturday that isn't a public holiday: 7.30 to 9.30 am and 12 noon to 2 pm.",
        say: "Some areas are closed to learners only at busy times. On weekdays that are not public holidays: seven thirty to nine thirty in the morning, twelve thirty to two in the afternoon, and four to seven in the evening. On a Saturday that isn't a public holiday: seven thirty to nine thirty a m, and twelve noon to two p m.",
        visual: () => S.compare("Learners not allowed in these areas during…", [
          { h: "Weekdays (not public holidays)", tone: "info", items: ["7.30 am – 9.30 am", "12.30 pm – 2.00 pm", "4.00 pm – 7.00 pm"] },
          { h: "Saturday (not a public holiday)", tone: "info", items: ["7.30 am – 9.30 am", "12 noon – 2.00 pm"] }], { gap: 4 }) },

      { id: "recap", title: "Recap",
        text: "To recap: be safe, not just skilful. Perception, judgement and reaction form a chain. Bring four valid documents and your ID on test day, and don't build up 13 demerit points. And keep out of the places and times where learners aren't allowed.",
        visual: () => S.split(
          S.at(160, 130, `<g transform="scale(1.6)">${lPlate()}</g>`, "pop@0.4+0.6") +
          S.text(160, 250, "Learner driver", { size: 22, weight: 800, a: "fade@1+0.5" }),
          "Chapter recap", [
            "Safe first, skilful second",
            "Perception → judgement → reaction",
            "4 valid documents + IC/passport",
            "13+ demerit points: no test",
            "Serious mistake = immediate fail",
            "Know the no-go parks, area and times"], { start: 1, gap: 1.8 }) },
    ],

    checkpoints: [
      { after: "recap",
        q: "On the day of your practical driving test, which of these do you NOT need to hand in at the reception counter?",
        o: ["Your valid provisional driving licence", "Your valid Final Theory certificate", "Your Basic Theory test booking receipt", "The valid insurance certificate of the test vehicle"], a: 2,
        e: "The four items are the provisional licence, the test vehicle's insurance certificate, the Final Theory certificate and the driving test fee receipt. A BTT booking receipt isn't one of them.",
        ref: "FTT p.108" },
    ],

    cards: [
      { f: "Besides skill, what qualities make a good driver?", b: "Being safe: patient, considerate, courteous and responsible for others' safety.", ref: "FTT p.4" },
      { f: "Driving is a chain process of…", b: "Perception, judgement and reaction.", ref: "FTT p.4" },
      { f: "Most accidents are due to…", b: "Poor perception and poor judgement by drivers.", ref: "FTT p.4" },
      { f: "Why get it right early as a learner?", b: "Repeated mistakes become habits that are hard to correct.", ref: "FTT p.4" },
      { f: "Four documents to hand in on test day?", b: "Provisional licence, test vehicle insurance certificate, Final Theory certificate, test fee receipt (all valid).", ref: "FTT p.108" },
      { f: "What ID must you bring to the test?", b: "Your Identity Card, or your passport if you're a foreigner.", ref: "FTT p.108" },
      { f: "Demerit points that bar you from the driving test?", b: "13 or more: you can't book it, or sit it even if already booked.", ref: "FTT p.108" },
      { f: "The two parts of the practical test?", b: "Driving skills on a circuit, then safe interaction and rule-following on the roads.", ref: "FTT p.108" },
      { f: "Penalty points for a less serious mistake?", b: "2 to 10 points each. A serious mistake is an immediate fail.", ref: "FTT p.108" },
      { f: "Do you get the test report if you fail?", b: "Yes. Pass or fail, you receive it to learn from your mistakes.", ref: "FTT p.108" },
      { f: "Name some places learners may never drive.", b: "E.g. Botanic Gardens, East Coast Park, MacRitchie Reservoir Park, government hospital grounds, all public car parks.", ref: "FTT p.109" },
      { f: "Weekday restricted times for learners?", b: "7.30–9.30 am, 12.30–2.00 pm, 4.00–7.00 pm (not on public holidays).", ref: "FTT p.110" },
      { f: "Saturday restricted times for learners?", b: "7.30–9.30 am and 12 noon–2.00 pm (if not a public holiday).", ref: "FTT p.110" },
    ],

    questions: [
      { q: "According to the handbook, most traffic accidents are caused by drivers' poor…",
        o: ["Vehicle maintenance and tyre care", "Perception and judgement", "Knowledge of road signs", "Parking skills"], a: 1,
        e: "Driving is a chain of perception, judgement and reaction, and most accidents come from poor perception and poor judgement.", ref: "FTT p.4", see: "chain" },
      { q: "Which three stages make up the 'chain process' of driving?",
        o: ["Signal, mirror, manoeuvre", "Look, listen, go", "Perception, judgement, reaction", "Brake, clutch, gear"], a: 2,
        e: "The handbook describes driving as perception, then judgement, then reaction.", ref: "FTT p.4", see: "chain" },
      { q: "You have 13 demerit points and have already registered for your driving test. What happens?",
        o: ["You can take the test but must pass with zero penalty points", "You may take the test only once", "Nothing; the points only matter after you get your licence", "You will not be allowed to sit for the test"], a: 3,
        e: "With 13 or more demerit points you can't book the test, and even a registered candidate is not allowed to sit for it.", ref: "FTT p.108", see: "id-demerit" },
      { q: "During the practical test, what happens if you make a serious mistake?",
        o: ["You fail the test immediately", "You lose 2 penalty points", "The examiner gives you a warning", "You must repeat only the circuit part"], a: 0,
        e: "Serious mistakes mean an immediate fail. Lesser mistakes earn 2 to 10 penalty points each.", ref: "FTT p.108", see: "scoring" },
      { q: "How many penalty points can a single less serious mistake attract in the driving test?",
        o: ["1 to 5", "5 to 15", "2 to 10", "Always 10"], a: 2,
        e: "Each less serious mistake carries between 2 and 10 penalty points; exceeding the set total means failing.", ref: "FTT p.108", see: "scoring" },
      { q: "Where is the second part of the practical driving test conducted?",
        o: ["On public roads", "On the driving circuit", "In a classroom", "In a public car park"], a: 0,
        e: "Part one tests skills on the circuit; part two tests safe interaction with road users and rule-following on the roads.", ref: "FTT p.108", see: "two-parts" },
      { q: "A learner driver wants to practise in a public car park. Is this allowed?",
        o: ["Yes, outside peak hours", "Yes, with an instructor beside them", "No, learner drivers are not allowed in public car parks at any time", "Only on Sundays"], a: 2,
        e: "Public car parks are on the list of places learner drivers may not enter at any time.", ref: "FTT p.109", see: "restricted-parks" },
      { q: "On a Saturday that is not a public holiday, during which of these times are learners barred from the restricted areas?",
        o: ["4.00 pm – 7.00 pm", "12 noon – 2.00 pm", "9.30 am – 12 noon", "2.00 pm – 4.00 pm"], a: 1,
        e: "On such Saturdays the restricted times are 7.30–9.30 am and 12 noon–2.00 pm. The 4–7 pm window applies on weekdays.", ref: "FTT p.110", see: "time-restrictions" },
    ],
  });
})();
