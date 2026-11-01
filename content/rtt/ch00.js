(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---------- local drawing helpers ----------
  const FONT = `font-family="ui-sans-serif,system-ui,sans-serif"`;
  const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 16}" font-weight="${o.weight || 700}" fill="${o.fill || "#0f172a"}"
      text-anchor="${o.anchor || "middle"}" ${FONT}${A(o.a)}>${SGDT.esc(str)}</text>`;

  // Probation plate: yellow square with an orange triangle (drawn about 0,0, ~100 units)
  const pPlate = (s = 1) => `<g transform="scale(${s})">
    <rect x="-50" y="-50" width="100" height="100" rx="4" fill="#facc15" stroke="#0f172a" stroke-width="2"/>
    <polygon points="0,-38 40,42 -40,42" fill="#f97316"/></g>`;

  // Simple side-view motorcycle silhouette facing right (about 0,0, ~160 wide)
  const bikeSide = (col = "#7c3aed") => `
    <circle cx="-52" cy="22" r="24" fill="#1f2937"/><circle cx="-52" cy="22" r="11" fill="#94a3b8"/>
    <circle cx="56" cy="22" r="24" fill="#1f2937"/><circle cx="56" cy="22" r="11" fill="#94a3b8"/>
    <path d="M-52 22 L-20 -6 L30 -6 L56 22" stroke="#334155" stroke-width="6" fill="none"/>
    <path d="M-34 -14 Q-6 -36 26 -18 L30 -6 L-24 -6 Z" fill="${col}" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="-62" y="-20" width="34" height="9" rx="4" fill="#111827"/>
    <line x1="56" y1="22" x2="40" y2="-30" stroke="#334155" stroke-width="5"/>
    <line x1="34" y1="-32" x2="48" y2="-32" stroke="#111827" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="50" cy="-16" rx="6" ry="8" fill="#fef9c3" stroke="#0f172a"/>
    <rect x="-74" y="-12" width="8" height="8" rx="2" fill="#ef4444" stroke="#0f172a"/>`;

  // A rounded box with a heading and lines of text (licence ladder rung)
  const rung = (x, y, w, h, col, title, l1, l2, a) => `<g${A(a)}>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${col}" stroke="#0f172a" stroke-width="1.5"/>
    ${T(x + 18, y + 30, title, { anchor: "start", size: 22, weight: 900, fill: "#fff" })}
    ${T(x + 18, y + 54, l1, { anchor: "start", size: 15, fill: "#fff" })}
    ${T(x + 18, y + 74, l2, { anchor: "start", size: 15, fill: "#fff" })}</g>`;

  // Step box for flow diagrams
  const step = (x, y, w, txt, sub, col, a) => `<g${A(a)}>
    <rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="68" rx="12" fill="${col}" stroke="#0f172a" stroke-width="1.5"/>
    ${T(x, y - 4, txt, { size: 18, weight: 900, fill: "#fff" })}
    ${sub ? T(x, y + 18, sub, { size: 12, fill: "#f1f5f9" }) : ""}</g>`;
  const arrowR = (x1, x2, y, a) => `<g${A(a)}><line x1="${x1}" y1="${y}" x2="${x2 - 10}" y2="${y}" stroke="#0f172a" stroke-width="4"/>
    <polygon points="${x2},${y} ${x2 - 14},${y - 8} ${x2 - 14},${y + 8}" fill="#0f172a"/></g>`;

  SGDT.addChapter("rtt", {
    n: 0,
    title: "Introduction, licences & learning to ride",
    pages: "3–5",
    summary: "Why riding needs extra care, the perception–judgement–reaction chain, motorcycle licence classes, probation for new riders, the theory and practical tests, the PDL and learning systematically.",
    targetMin: 4,
    scenes: [
      { id: "intro", title: "Welcome to riding theory",
        text: "Welcome to Riding Theory. First: what being a rider really means, which licence you need, and how the tests work.",
        visual: () => S.title("Chapter 0 · Introduction", "Introduction, licences & learning to ride", "Rider responsibility, licence classes, probation, tests and your provisional licence.") },

      { id: "responsibility", title: "Fun, with responsibility",
        text: "Riding is fun at any age, but on the road you're responsible for yourself and must show care for everyone else. A motorcycle also puts you at more risk from other road users than other vehicles do.",
        visual: () => S.split(
          `<g transform="translate(160 190) scale(1.4)"${A("pop@0.4+0.6")}>${bikeSide()}</g>
           ${T(160, 80, "More fun…", { size: 24, fill: "#7c3aed", a: "fade@1+0.5" })}
           ${T(160, 300, "…and more exposed", { size: 22, fill: "#b91c1c", a: "fade@3+0.5" })}`,
          "Being a rider means", ["Accepting responsibility for yourself", "Showing care and consideration to all road users", "Accepting that you're at greater risk than in other vehicles"], { start: 1.5, gap: 2.5 }) },

      { id: "awareness", title: "Total awareness",
        text: "Safe riding needs total awareness of what others are doing, and the ability to communicate with them. The right attitude makes the road safer for everyone.",
        visual: () => S.points("A safe rider…", [
          { icon: "👀", t: "Is fully aware of what other road users are doing" },
          { icon: "💬", t: "“Communicates” with them: signals, position, eye contact" },
          { icon: "🙂", t: "Brings the right attitude, making the road safer for everyone" },
        ], { gap: 2.4 }) },

      { id: "habits", title: "Learn it right first time",
        text: "Build the right qualities and techniques while you're learning. Mistakes you keep repeating turn into habits, and habits are hard to correct.",
        visual: () => S.fact("Mistakes → habits", "Get it right from the start", "Repeated mistakes become habits that are hard to correct later.", { bg: "bg-violet-50", color: "text-violet-600" }) },

      { id: "why-risky", title: "Why riders get hurt",
        text: "Why more risk? Riding needs more skill and control than driving a car. You're harder to see, and with no outer shell, you're more easily injured in a crash.",
        visual: () => S.points("Compared with driving a car, a rider…", [
          { icon: "🎯", t: "Needs greater skill and control" },
          { icon: "🫥", t: "Is less visible to other road users" },
          { icon: "🩹", t: "Has no outer shell, so is more prone to injury" },
        ], { gap: 2.6 }) },

      { id: "chain", title: "Perception, judgement, reaction",
        text: "Riding is a chain: perception, judgement, reaction. Most accidents come from poor perception and poor judgement. Observe well, decide well, and most accidents can be avoided.",
        dur: 13,
        visual: () => S.svg(
          T(320, 50, "Riding is a chain process", { size: 24, weight: 900 }) +
          step(120, 170, 170, "Perception", "planning & observation", "#0ea5e9", "pop@1+0.5") +
          arrowR(208, 232, 170, "fade@2+0.4") +
          step(320, 170, 170, "Judgement", "analysis & decisions", "#f59e0b", "pop@2.5+0.5") +
          arrowR(408, 432, 170, "fade@3.5+0.4") +
          step(520, 170, 170, "Reaction", "what you actually do", "#16a34a", "pop@4+0.5") +
          `<rect x="30" y="122" width="390" height="96" rx="16" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 6"${A("fade@7+0.5 pulse@7.5+5")}/>` +
          S.label(225, 270, "Most accidents start here: poor perception & judgement", { a: "fade@7.5+0.5", bg: "#b91c1c", size: 15 }) +
          S.label(320, 320, "Anticipate and react properly → most accidents avoided", { a: "fade@11+0.5", bg: "#15803d", size: 15 }), "#f8fafc") },

      { id: "classes", title: "Motorcycle licence classes",
        text: "Three classes. Class 2B: petrol below 200 cc, or electric below 15 kilowatts. Class 2A: 200 to 400 cc, or 15 to 25 kilowatts. Class 2: above 400 cc, or above 25 kilowatts.",
        say: "Three classes. Class 2B: petrol below 200 c c, or electric below 15 kilowatts. Class 2A: 200 to 400 c c, or 15 to 25 kilowatts. Class 2: above 400 c c, or above 25 kilowatts.",
        dur: 14,
        visual: () => S.svg(
          T(320, 40, "Licence class by engine size or motor power", { size: 20, weight: 900 }) +
          rung(40, 240, 560, 84, "#7c3aed", "Class 2B  (you start here)", "Petrol: below 200 cc", "Electric: below 15 kW", "slide@1+0.5") +
          rung(40, 148, 560, 84, "#2563eb", "Class 2A", "Petrol: 200 cc to 400 cc", "Electric: 15 kW to 25 kW", "slide@4.5+0.5") +
          rung(40, 56, 560, 84, "#0f766e", "Class 2", "Petrol: above 400 cc", "Electric: above 25 kW", "slide@8.5+0.5"), "#f8fafc") },

      { id: "progression", title: "Moving up the classes",
        text: "For 2B, pass the BTT, the RTT and the 2B practical. For 2A, hold 2B for at least a year, then pass the 2A practical. For Class 2, hold 2A for at least a year, then pass the Class 2 practical.",
        visual: () => S.compare("How you get each licence", [
          { h: "Class 2B", tone: "info", items: ["Pass the BTT", "Pass the RTT", "Pass the Class 2B practical test"] },
          { h: "Class 2A", tone: "info", items: ["Hold a valid 2B licence for at least 1 year", "Pass the Class 2A practical test"] },
          { h: "Class 2", tone: "info", items: ["Hold a valid 2A licence for at least 1 year", "Pass the Class 2 practical test"] },
        ], { gap: 2.5 }) },

      { id: "probation", title: "New riders are on probation",
        text: "With a new class of licence, you're on probation for one year from the date it's granted. New Class 2B riders must show a probation plate at the front and rear.",
        visual: () => S.split(
          `<g transform="translate(160 150)"${A("pop@0.5+0.6")}>${pPlate(1.5)}</g>
           ${T(160, 280, "Probation plate", { size: 22, weight: 900, a: "fade@1.2+0.5" })}
           ${T(160, 308, "for the first year", { size: 16, fill: "#475569", a: "fade@1.5+0.5" })}`,
          "Probation", ["Lasts 1 year from the date the licence is granted", "Applies to new Class 2B, 3/3A and 3C/3CA licence holders", "Plate shown at the front and rear when riding"], { start: 2, gap: 2.4 }) },

      { id: "plate-position", title: "Where the plate goes",
        text: "On a Class 2B motorcycle, the probation plate goes directly above or below the headlamp at the front, and directly above or below the licence plate at the rear.",
        dur: 11,
        visual: () => S.svg(
          `<g transform="translate(320 220) scale(2.2)">${bikeSide("#0ea5e9")}</g>` +
          `<rect x="146" y="185" width="22" height="16" fill="#fff" stroke="#0f172a"/>` +
          S.at(436, 158, pPlate(0.2), "pop@1.5+0.5 pulse@2+3") +
          S.at(157, 165, pPlate(0.2), "pop@5+0.5 pulse@5.5+3") +
          S.label(470, 100, "Front: directly above or below the headlamp", { a: "fade@1.8+0.5", size: 14 }) +
          S.label(190, 330, "Rear: directly above or below the licence plate", { a: "fade@5.3+0.5", size: 14 }), "#f1f5f9") },

      { id: "plate-penalties", title: "Probation: what can go wrong",
        text: "First time without the plate: a fine. Two or more such offences during probation: licence revoked. And 13 demerit points within the first year also gets it revoked.",
        visual: () => S.compare("During your probation year", [
          { h: "1st time no plate", tone: "info", items: ["You pay a fine"] },
          { h: "2 or more no-plate offences", tone: "bad", items: ["New licence revoked"] },
          { h: "13 demerit points within the year", tone: "bad", items: ["New licence revoked"] },
        ], { gap: 2.2 }) },

      { id: "test-path", title: "The path to your licence",
        text: "Pass the BTT first, then the RTT, then the practical. After passing the RTT, you have one year to pass the practical. Miss that and you must pass the RTT again.",
        dur: 14,
        visual: () => S.svg(
          step(110, 150, 160, "BTT", "rules, signs, safety", "#0ea5e9", "pop@0.8+0.5") +
          arrowR(194, 226, 150, "fade@1.6+0.3") +
          step(320, 150, 170, "RTT", "riding safety & technique", "#7c3aed", "pop@3.5+0.5") +
          arrowR(409, 441, 150, "fade@5+0.3") +
          step(530, 150, 170, "Practical", "circuit + roads", "#16a34a", "pop@5.5+0.5") +
          `<path d="M330 205 Q430 260 520 205" stroke="#f59e0b" stroke-width="4" fill="none" stroke-dasharray="6 6"${A("draw@8+1.2")}/>` +
          S.label(425, 268, "Pass the practical within 1 year of the RTT", { a: "fade@8.5+0.5", size: 15, bg: "#b45309" }) +
          S.label(425, 318, "…or retake the RTT first", { a: "fade@10.5+0.5", size: 15, bg: "#b91c1c" }), "#f8fafc") },

      { id: "appointment", title: "Booking the practical test",
        text: "Book the practical in advance and pay the fee; the receipt shows date, time and centre. On the day, hand in your valid PDL and show your original IC or work pass. No photocopies or photos.",
        visual: () => S.points("On test day, bring…", [
          { icon: "🧾", t: "Your receipt: shows date, time and test centre" },
          { icon: "🪪", t: "Your valid provisional driving licence (hand it in at reception)" },
          { icon: "🆔", t: "Original IC, or original work permit / S-Pass / employment pass" },
          { icon: "🚫", t: "No photocopies or photo images" },
        ], { gap: 2.4 }) },

      { id: "practical", title: "The practical riding test",
        text: "A Traffic Police examiner tests you in two parts: skills on a circuit, then riding on the roads. A serious mistake fails you at once; smaller ones cost 2 to 10 penalty points each.",
        visual: () => S.compare("Practical riding test", [
          { h: "Part 1: circuit", tone: "info", items: ["Tests your riding skills"] },
          { h: "Part 2: roads", tone: "info", items: ["Tests safe interaction with others", "Tests obeying traffic rules"] },
          { h: "Scoring", tone: "bad", items: ["Serious mistake: immediate fail", "Other mistakes: 2–10 penalty points each", "Exceed the set total: fail"] },
        ], { gap: 2.2 }) },

      { id: "practical-more", title: "After the test, and helmets",
        text: "Pass or fail, you get the test report to learn from. And for identification, you may not wear a full-face helmet in the practical test.",
        visual: () => S.fact("No full-face helmet", "During the practical riding test", "So the examiner can identify you. Whatever the result, you get the test report to learn from.", { bg: "bg-sky-50", color: "text-sky-600" }) },

      { id: "eligibility", title: "Who may book a test",
        text: "To book or sit any test: no more than 12 demerit points; not suspended, disqualified, or within a year of revocation; not under police investigation; and not two or more probation-plate offences.",
        visual: () => S.points("To book or take a test you must NOT…", [
          { icon: "🔢", t: "Have more than 12 demerit points (13 or more: you can't sit, even if booked)" },
          { icon: "⛔", t: "Be suspended, disqualified by a court, or within 1 year of revocation" },
          { icon: "🚓", t: "Be under police investigation" },
          { icon: "🔶", t: "Have 2+ offences of not showing a probation plate on another new licence" },
        ], { gap: 2.6 }) },

      { id: "pdl", title: "Provisional Driving Licence",
        text: "After the BTT, apply for a Provisional Driving Licence to learn on the roads with school instructors. It's valid for 2 years and can be renewed every 2 years.",
        visual: () => S.fact("2 years", "PDL validity", "Apply after passing the BTT. Renewable every 2 years. Lets you learn on the road with driving school instructors.", { bg: "bg-emerald-50", color: "text-emerald-600" }) },

      { id: "pdl-eligibility", title: "PDL: eyesight & other requirements",
        text: "For a PDL: a BTT pass and under 13 demerit points. From 25 metres, you must read six white-on-black characters like a number plate, glasses allowed, and tell red, amber and green apart.",
        dur: 15,
        visual: () => S.svg(
          `<line x1="80" y1="250" x2="520" y2="250" stroke="#334155" stroke-width="3" stroke-dasharray="10 8"${A("draw@3+1.5")}/>` +
          S.label(300, 285, "25 metres", { a: "fade@4+0.5", size: 18 }) +
          S.at(70, 220, `<circle r="18" fill="#fde68a" stroke="#0f172a"/><rect x="-14" y="-6" width="28" height="7" rx="3" fill="#0f172a"/>`, "pop@1+0.4") +
          S.at(560, 120, `<rect x="-62" y="-20" width="124" height="40" rx="4" fill="#111"/><text y="11" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Arial">FB 123A</text>`, "pop@5+0.5") +
          S.label(560, 72, "6 letters & figures, white on black", { a: "fade@5.5+0.5", size: 13 }) +
          S.at(560, 230, `<rect x="-18" y="-50" width="36" height="100" rx="8" fill="#1f2937"/><circle cy="-30" r="11" fill="#ef4444"/><circle r="11" fill="#f59e0b"/><circle cy="30" r="11" fill="#22c55e"/>`, "pop@9+0.5") +
          S.label(440, 330, "Tell red, amber and green apart", { a: "fade@9.5+0.5", size: 14 }) +
          S.label(150, 40, "Also: passed BTT, under 13 demerit points", { a: "fade@0.5+0.5", size: 14, bg: "#334155" }), "#f8fafc") },

      { id: "systematic", title: "Learn systematically",
        text: "Everyone learns at their own pace, so follow a planned, step-by-step approach. New riders crash mainly through lack of experience and judgement. Practise regularly: there are no short cuts.",
        visual: () => S.points("Systematic learning", [
          { icon: "🐢", t: "Progress differs from person to person" },
          { icon: "🗺️", t: "Follow a planned, step-by-step approach" },
          { icon: "⚠️", t: "New riders crash mainly from lack of experience and judgement" },
          { icon: "🔁", t: "Practise regularly and consistently: no short cuts" },
        ], { gap: 2.4 }) },

      { id: "recap", title: "Recap",
        text: "Recap: perception, judgement, reaction. 2B is below 200 cc. One year of probation, plate front and rear. Practical within a year of the RTT. PDL lasts two years.",
        visual: () => S.points("Recap", [
          { icon: "🔗", t: "Perception → judgement → reaction" },
          { icon: "🏍️", t: "2B: below 200 cc / 15 kW" },
          { icon: "🔶", t: "Probation: 1 year, plate front and rear" },
          { icon: "📅", t: "Practical within 1 year of passing RTT" },
          { icon: "🪪", t: "PDL valid 2 years, renewable" },
        ], { gap: 1.6 }) },
    ],
    checkpoints: [
      { after: "recap",
        q: "You passed the RTT, but more than a year has gone by without passing the practical riding test. What now?",
        o: ["You can keep booking the practical test as normal", "You must retake and pass the RTT before booking another practical test", "You must retake the BTT and the RTT", "You must apply for a new PDL only"], a: 1,
        e: "An RTT pass only lets you take the practical riding test within one year. After that, you must pass the RTT again first.",
        ref: "RTT p.4" },
    ],
    cards: [
      { f: "The riding chain process", b: "Perception → judgement → reaction. Most accidents come from poor perception and judgement.", ref: "RTT p.3" },
      { f: "Why riders are at greater risk than car drivers", b: "Riding needs more skill and control; riders are less visible and have no outer shell for protection.", ref: "RTT p.3" },
      { f: "Class 2B motorcycle", b: "Petrol below 200 cc, or electric below 15 kW.", ref: "RTT p.3" },
      { f: "Class 2A motorcycle", b: "Petrol 200–400 cc, or electric 15–25 kW. Needs a 2B licence held for at least 1 year.", ref: "RTT p.3" },
      { f: "Class 2 motorcycle", b: "Petrol above 400 cc, or electric above 25 kW. Needs a 2A licence held for at least 1 year.", ref: "RTT p.3" },
      { f: "How long is the probation period?", b: "One year from the date the new licence is granted.", ref: "RTT p.3" },
      { f: "Where does the probation plate go on a 2B motorcycle?", b: "Directly above or below the headlamp, and directly above or below the rear licence plate.", ref: "RTT p.4" },
      { f: "Probation: when is the licence revoked?", b: "2 or more offences of not showing the plate, or 13 demerit points within the first year.", ref: "RTT p.4" },
      { f: "Time limit after passing the RTT", b: "Pass the practical riding test within 1 year, or retake the RTT.", ref: "RTT p.4" },
      { f: "Practical test scoring", b: "Serious mistake = immediate fail. Other mistakes: 2–10 penalty points each.", ref: "RTT p.5" },
      { f: "Helmet rule in the practical test", b: "No full-face helmet, so you can be identified.", ref: "RTT p.5" },
      { f: "PDL validity", b: "2 years from the date of grant; renewable every 2 years.", ref: "RTT p.5" },
      { f: "PDL eyesight test", b: "Read 6 white-on-black letters/figures at 25 m; tell red, amber and green apart at 25 m.", ref: "RTT p.5" },
    ],
    questions: [
      { q: "Which petrol motorcycle may a Class 2B licence holder ride?",
        o: ["One below 200 cc", "One between 200 cc and 400 cc", "One above 400 cc", "Any motorcycle up to 500 cc"], a: 0,
        e: "Class 2B covers petrol motorcycles below 200 cc (or electric ones below 15 kW). Larger bikes need 2A or Class 2.",
        ref: "RTT p.3", see: "classes" },
      { q: "What must you have before you can take the Class 2A practical test?",
        o: ["A PDL held for 2 years", "A Class 3 driving licence", "A valid Class 2B licence held for at least one year", "A pass in the Final Theory Test"], a: 2,
        e: "To move up to Class 2A you must have held a valid Class 2B licence for at least a year and then pass the 2A practical test.",
        ref: "RTT p.3", see: "progression" },
      { q: "According to the handbook, most accidents happen because of poor…",
        o: ["weather and road surfaces", "vehicle maintenance", "road design", "perception and judgement by the rider"], a: 3,
        e: "Riding is a chain of perception, judgement and reaction, and most accidents stem from poor perception and poor judgement.",
        ref: "RTT p.3", see: "chain" },
      { q: "A newly licensed Class 2B rider collects 13 demerit points within a year of getting the licence. What happens?",
        o: ["A warning letter is issued", "The new licence is revoked", "The probation period is extended by 6 months", "Nothing, as long as the plate is displayed"], a: 1,
        e: "A new rider who accumulates 13 demerit points within a year of obtaining the licence has it revoked.",
        ref: "RTT p.4", see: "plate-penalties" },
      { q: "Where should the probation plate be displayed at the front of a Class 2B motorcycle?",
        o: ["On the fuel tank", "On the rider's helmet", "Directly above or below the headlamp", "On the left mirror"], a: 2,
        e: "At the front it goes directly above or below the headlamp; at the rear, directly above or below the licence plate.",
        ref: "RTT p.4", see: "plate-position" },
      { q: "During the practical riding test, what happens if you make a less serious mistake?",
        o: ["You get between 2 and 10 penalty points for it", "You fail the test immediately", "The examiner ignores it", "You must restart the circuit"], a: 0,
        e: "Serious mistakes fail you at once; less serious ones add 2 to 10 penalty points each, and going over the set total means a fail.",
        ref: "RTT p.5", see: "practical" },
      { q: "For how long is a Provisional Driving Licence (PDL) valid from the date it is granted?",
        o: ["6 months", "1 year", "3 years", "2 years"], a: 3,
        e: "A PDL is valid for 2 years from the date of grant and can be renewed every 2 years after that.",
        ref: "RTT p.5", see: "pdl" },
      { q: "Which is one of the eyesight requirements for a PDL?",
        o: ["Reading a number plate at 50 metres", "Distinguishing red, amber and green from 25 metres", "Seeing without glasses at all times", "Reading road signs at night from 100 metres"], a: 1,
        e: "You must be able to tell red, amber and green apart from 25 metres, and read a 6-character white-on-black plate at 25 metres (with glasses if you wear them).",
        ref: "RTT p.5", see: "pdl-eligibility" },
    ],
  });
})();
