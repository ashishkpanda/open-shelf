(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;

  // ---- local drawing helpers ----
  // Probation plate: orange triangle on a yellow square (our own drawing)
  const pPlate = (s = 1) => `<g transform="scale(${s})"><rect x="-20" y="-20" width="40" height="40" fill="#facc15" stroke="#0f172a" stroke-width="1"/>
    <polygon points="0,-16 17,16 -17,16" fill="#f97316"/></g>`;
  // L plate: white square with red L
  const lPlate = (s = 1) => `<g transform="scale(${s})"><rect x="-20" y="-20" width="40" height="40" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
    <path d="M-8 -12 V12 H10" stroke="#d7262e" stroke-width="7" fill="none"/></g>`;
  // A step box in a flow diagram
  const box = (x, y, w, txt, sub, fill, spec) => S.at(x, y, `
    <rect x="${-w / 2}" y="-28" width="${w}" height="56" rx="10" fill="${fill}" stroke="#0f172a" stroke-width="1.5"/>
    <text y="${sub ? -3 : 7}" text-anchor="middle" font-size="19" font-weight="800" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">${SGDT.esc(txt)}</text>
    ${sub ? `<text y="17" text-anchor="middle" font-size="12" font-weight="600" fill="#334155" font-family="ui-sans-serif,system-ui,sans-serif">${SGDT.esc(sub)}</text>` : ""}`, spec);
  const arrowLine = (x1, y1, x2, y2, spec) => `<g${A(spec)}><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#0f172a" stroke-width="3"/>
    <circle cx="${x2}" cy="${y2}" r="5" fill="#0f172a"/></g>`;

  // Rear view of a car with a probation plate on the rear windscreen (top right as seen from outside)
  const carRear = () => `
    <rect x="50" y="150" width="220" height="110" rx="22" fill="#2563eb" stroke="#0f172a" stroke-width="2"/>
    <path d="M85 150 L105 95 H215 L235 150 Z" fill="#1d4ed8" stroke="#0f172a" stroke-width="2"/>
    <path d="M100 145 L115 103 H205 L220 145 Z" fill="#bfdbfe"/>
    <rect x="62" y="170" width="38" height="18" rx="4" fill="#ef4444"/><rect x="220" y="170" width="38" height="18" rx="4" fill="#ef4444"/>
    <rect x="125" y="205" width="70" height="22" rx="3" fill="#111"/><text x="160" y="221" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="Arial">SAB 1234</text>
    <rect x="60" y="258" width="40" height="22" rx="4" fill="#111"/><rect x="220" y="258" width="40" height="22" rx="4" fill="#111"/>
    <g${S.P(196, 118)}${A("pop@1.2+0.6 pulse@2+3")}>${pPlate(0.45)}</g>
    <text x="160" y="320" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">Rear view</text>`;

  SGDT.addChapter("btt", {
    n: 0,
    tested: false,
    title: "Getting your licence",
    pages: "3–8",
    summary: "Background only: licence classes, fitness to drive, the tests, the PDL, probation, demerit points (DIPS) and medical checks.",
    targetMin: 5,
    scenes: [
      {
        id: "intro", title: "Welcome",
        text: "Before the rules of the road, a quick tour of how licensing works in Singapore. Good news: this part is not examined in the Basic Theory Test, but it is really useful to know.",
        visual: () => S.title("Part A · background only", "Getting your licence", "Classes, tests, the PDL, probation and demerit points. Not in the test, but worth knowing."),
      },
      {
        id: "fitness", title: "Fitness to drive",
        text: "To get a licence you must be at least 18 and pass the test of competence. You must be free of mental disorder, epilepsy and sudden fainting or giddy spells, read a number plate from 25 metres, and tell red, amber and green apart at 25 metres.",
        visual: () => S.points("Fit to drive?", [
          { t: "At least 18 years old", icon: "🎂" },
          { t: "Passed the test of competence", icon: "✅" },
          { t: "No mental disorder, epilepsy, or sudden fainting or giddy spells", icon: "🩺" },
          { t: "Read a 6-character number plate at 25 m (glasses allowed)", icon: "👓" },
          { t: "Tell red, amber and green apart at 25 m", icon: "🚦" },
        ], { gap: 2.4 }),
      },
      {
        id: "classes-bikes", title: "Motorcycle classes",
        text: "Motorcycles come in three steps. Class 2B is up to 200 cc, or 15 kilowatts electric, from age 18. Class 2A covers 201 to 400 cc, and Class 2 is above 400 cc. Each step needs one year on the class before it.",
        visual: () => S.svg(
          box(110, 180, 170, "Class 2B", "≤ 200 cc · ≤ 15 kW · age 18+", "#bbf7d0", "pop@0.5+0.5") +
          arrowLine(197, 180, 228, 180, "fade@2.5+0.4") +
          box(320, 180, 170, "Class 2A", "201–400 cc · 15.1–25 kW", "#fde68a", "pop@3+0.5") +
          arrowLine(407, 180, 438, 180, "fade@5.5+0.4") +
          box(530, 180, 170, "Class 2", "> 400 cc · > 25 kW", "#fecaca", "pop@6+0.5") +
          S.label(320, 80, "Each step: hold the previous class for 1 year", { a: "fade@8+0.6" }), "#f8fafc"),
      },
      {
        id: "classes-cars", title: "Car classes",
        text: "Class 3 covers cars up to 3,000 kilograms unladen with up to 7 passengers, plus small goods vehicles. Class 3A is the same but automatic only. Class 3C is for cars only, and 3CA is its automatic version. All need you to be 18.",
        visual: () => S.compare("Car licences (age 18+)", [
          { h: "Class 3 / 3A", tone: "info", items: ["Cars & ambulances up to 3,000 kg unladen, max 7 passengers", "Also light goods vehicles / tractors up to 2,500 kg", "3A = no clutch pedal (auto)"] },
          { h: "Class 3C / 3CA", tone: "good", items: ["Motor cars only, up to 7 passengers", "No goods vehicles", "3CA = auto version of 3C"] },
        ]),
      },
      {
        id: "classes-heavy", title: "Heavy vehicle classes",
        text: "Buses and heavy vehicles need Class 4A, 4 or 5. For these you must be at least 21 and already hold a car licence, and Class 5 needs Class 4 first. A P at the end, like 4P or 5P, means the automatic version.",
        visual: () => S.points("Buses & heavy vehicles (age 21+)", [
          { t: "Class 4A: scheduled buses charging separate fares", icon: "🚌" },
          { t: "Class 4: heavy vehicles over 2,500 kg unladen", icon: "🚚" },
          { t: "Class 5: vehicles over 7,250 kg not built to carry a load", icon: "🏗️" },
          { t: "Need a Class 3 licence first (Class 4 for Class 5)", icon: "🔑" },
          { t: "4AP, 4P, 5P = automatic (no clutch pedal)", icon: "🅿️" },
        ], { gap: 2 }),
      },
      {
        id: "test-path", title: "Which tests you take",
        text: "Everyone starts with the Basic Theory Test. Car learners then take the Final Theory Test and must pass the practical test within two years. Motorcycle learners take the Riding Theory Test, then pass the practical within one year.",
        dur: 16,
        visual: () => S.svg(
          box(100, 180, 140, "BTT", "everyone", "#bae6fd", "pop@0.4+0.5") +
          arrowLine(170, 165, 250, 110, "fade@2.5+0.4") +
          box(320, 100, 130, "FTT", "car learners", "#fde68a", "pop@3+0.5") +
          arrowLine(385, 100, 440, 100, "fade@5+0.4") +
          box(540, 100, 180, "Practical test", "within 2 years", "#bbf7d0", "pop@5.5+0.5") +
          arrowLine(170, 195, 250, 250, "fade@8+0.4") +
          box(320, 260, 130, "RTT", "motorcycle learners", "#fbcfe8", "pop@8.5+0.5") +
          arrowLine(385, 260, 440, 260, "fade@10.5+0.4") +
          box(540, 260, 180, "Practical test", "within 1 year", "#bbf7d0", "pop@11+0.5") +
          S.text(320, 345, "Miss the deadline and you retake the FTT or RTT first.", { size: 15, a: "fade@13+0.6" }), "#f8fafc"),
      },
      {
        id: "booking", title: "Who can book a test",
        text: "You cannot book or sit a test if you have more than 12 demerit points, are under suspension or disqualification, are within a year of having your licence revoked, are under police investigation, or have two or more probation plate offences.",
        visual: () => S.compare("Booking a theory or practical test", [
          { h: "You can't book if you…", tone: "bad", items: ["Have more than 12 demerit points", "Are suspended, disqualified, or within 1 year of revocation", "Are under police investigation", "Have 2+ offences of not showing your probation plate"] },
        ]),
      },
      {
        id: "pdl", title: "Provisional Driving Licence",
        text: "After the BTT, apply for a Provisional Driving Licence, valid two years and renewable. Drive only with your instructor, insured, with two 18 centimetre square L plates front and back.",
        visual: () => S.split(
          `<rect x="40" y="90" width="240" height="160" rx="24" fill="#16a34a" stroke="#0f172a" stroke-width="2"/>
           <rect x="90" y="110" width="140" height="50" rx="8" fill="#bfdbfe"/>
           <g${S.P(160, 210)}${A("pop@1+0.5")}>${lPlate(1.3)}</g>
           <text x="160" y="300" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a" font-family="ui-sans-serif,system-ui,sans-serif">18 cm × 18 cm, front and back</text>`,
          "PDL: learner rules", ["Valid 2 years, renewable every 2 years", "Two 18 cm square L plates", "Third-party insurance for lessons and tests", "Only with your instructor"]),
      },
      {
        id: "validity", title: "How long a licence lasts",
        text: "For Singapore Citizens and Permanent Residents a licence is valid for life. Foreigners holding a Ministry of Manpower work pass get a licence valid for up to five years.",
        visual: () => S.compare("Licence validity", [
          { h: "Citizens & PRs", tone: "good", items: ["Valid for life", "(Medical checks still apply from age 65)"] },
          { h: "Work pass holders", tone: "info", items: ["Valid for up to 5 years", "e.g. Employment Pass, S Pass, Work Permit"] },
        ]),
      },
      {
        id: "probation", title: "New drivers on probation",
        text: "With a new licence you are on probation for one year. New Class 2B, 3, 3A, 3C and 3CA drivers must show the probation plate. On a car it goes at the top right of the front and rear windscreens, as seen from outside.",
        visual: () => S.split(carRear(), "Probation plate", ["1 year of probation for any new licence class", "Top right of front and rear windscreens (seen from outside)", "Motorcycles: above or below the headlamp and rear number plate"]),
      },
      {
        id: "probation-revoke", title: "Losing a probationary licence",
        text: "Not showing the plate gets you a fine, and two or more such offences in the year gets your licence revoked. Collect 13 or more demerit points during probation and it is revoked too. You then wait a year before retaking every test.",
        visual: () => S.fact("13 points", "Revokes a probationary licence", "Retake all theory and practical tests, no earlier than one year after the revocation."),
      },
      {
        id: "dips", title: "Demerit points (DIPS)",
        text: "The Driver Improvement Points System, or DIPS, started on 1 March 1983. Offences carry demerit points. For example: no seat belt is 3 points, failing to give way is 4, running a red light or using a phone while driving is 12.",
        visual: () => S.points("DIPS: some example offences", [
          { t: "Not wearing a seat belt: 3 points", icon: "3️⃣" },
          { t: "Failing to give way at a junction: 4 points", icon: "4️⃣" },
          { t: "Speeding by up to 20 km/h: 6 points", icon: "6️⃣" },
          { t: "Red light, or phone while driving: 12 points", icon: "🔴" },
          { t: "Reckless or dangerous driving: 24 points + court", icon: "⚖️" },
        ], { gap: 2 }),
      },
      {
        id: "suspension", title: "Suspension",
        text: "With no past suspension, 24 or more points within 24 months means a 12-week suspension. After that, just 12 points in 12 months triggers the next one: 24 weeks, then 1 year, 2 years, and 3 years. From one year up, the licence is revoked.",
        visual: () => S.points("Suspension ladder", [
          { t: "1st: 24+ points in 24 months → 12 weeks", icon: "1️⃣" },
          { t: "2nd: 12+ points in 12 months → 24 weeks", icon: "2️⃣" },
          { t: "3rd: 1 year (licence revoked)", icon: "3️⃣" },
          { t: "4th: 2 years (licence revoked)", icon: "4️⃣" },
          { t: "5th onwards: 3 years (licence revoked)", icon: "5️⃣" },
        ], { gap: 2.2 }),
      },
      {
        id: "retraining", title: "Retraining course",
        text: "For a first or second suspension you are offered a retraining course. Pass it and a first suspension drops from 12 weeks to 4, or to just 1 week if no accident was involved. A second drops from 24 weeks to 12. There's no remission from the third.",
        visual: () => S.compare("Pass the retraining course and…", [
          { h: "1st suspension", tone: "good", items: ["12 weeks → 4 weeks", "→ 1 week if none of the offences involved an accident"] },
          { h: "2nd suspension", tone: "info", items: ["24 weeks → 12 weeks"] },
          { h: "3rd and later", tone: "bad", items: ["No course, no remission"] },
        ], { gap: 1.2 }),
      },
      {
        id: "clean-slate", title: "Rewards for good driving",
        text: "Stay free of offences for 12 months and your demerit points are wiped. Stay clean for 24 months after a suspension ends and the suspension record goes too. Three clean years with no insurance claims earns an extra insurance discount.",
        visual: () => S.points("Good behaviour pays", [
          { t: "12 months offence-free → demerit points cleared", icon: "🧽" },
          { t: "24 months clean after a suspension → suspension record cleared", icon: "📄" },
          { t: "3 years clean + no claims → extra insurance discount", icon: "💰" },
        ], { gap: 2.4 }),
      },
      {
        id: "zones-penalty", title: "Zone penalties & appeals",
        text: "Some offences in School Zones, Silver Zones and, from 1 January 2026, Friendly Streets earn 2 extra demerit points and 100 dollars more in fines. Appeals against offences are made only online, through the e-Appeals portal.",
        visual: () => S.fact("+2 points, +$100", "In School & Silver Zones and Friendly Streets", "Applies to offences such as speeding, red lights and failing to give way to pedestrians. Appeals: online only."),
      },
      {
        id: "medical", title: "Medical checks from 65",
        text: "From age 65, motorcycle and car licences need a doctor to certify you fit every 3 years: at 65, 68, 71 and so on. Bus and heavy vehicle licences need a yearly check from 65 to 74, plus a proficiency driving test.",
        visual: () => S.compare("Medical exams from age 65", [
          { h: "Class 2B–2, 3, 3A, 3C, 3CA", tone: "info", items: ["Certified fit every 3 years", "Ages 65, 68, 71, 74…"] },
          { h: "Class 4A, 4AP, 4, 4P, 5, 5P", tone: "info", items: ["Certified fit every year from 65 to 74", "Plus a Proficiency Driving Test"] },
        ]),
      },
      {
        id: "portals", title: "Useful websites",
        text: "You can check a licence's status and demerit points on the Singapore Police Force e-Services. The Road Safety Council and One Motoring have more information, and the Automobile Association handles International Driving Permits.",
        visual: () => S.points("Handy online portals", [
          { t: "Police e-Services: licence status & demerit points", icon: "👮" },
          { t: "Singapore Road Safety Council: road safety info", icon: "🛡️" },
          { t: "One.Motoring (LTA): vehicles & driving", icon: "🚘" },
          { t: "Automobile Association: International Driving Permit", icon: "🌏" },
        ], { gap: 2 }),
      },
      {
        id: "recap", title: "Recap",
        text: "To recap: pass the BTT, get your PDL, and learn with L plates. As a new driver, show the probation plate for a year and stay under 13 points. Keep your record clean and the points disappear.",
        visual: () => S.points("Recap", [
          { t: "BTT first, then FTT or RTT, then the practical", icon: "📝" },
          { t: "PDL lasts 2 years; two 18 cm L plates", icon: "🔰" },
          { t: "1-year probation: plate on, under 13 points", icon: "🔺" },
          { t: "12 clean months clears your demerit points", icon: "✨" },
        ], { gap: 1.8 }),
      },
    ],
    checkpoints: [
      { after: "recap",
        q: "A new driver is still in their one-year probation. How many demerit points would get their new licence revoked?",
        o: ["12 or more", "13 or more", "24 or more", "6 or more"], a: 1,
        e: "During probation the threshold is 13 points. Reach it and the new licence is revoked, with all tests to be retaken after a year.",
        ref: "BTT p.5" },
    ],
    cards: [
      { f: "Minimum age for a Class 3 (car) licence?", b: "18 years old.", ref: "BTT p.3" },
      { f: "Minimum age for Class 4 or 5 (heavy vehicle) licences?", b: "21, and you must already hold a car licence (Class 4 first, for Class 5).", ref: "BTT p.4" },
      { f: "Eyesight test for a licence?", b: "Read a 6-character number plate at 25 m (glasses allowed) and tell red, amber and green apart at 25 m.", ref: "BTT p.3" },
      { f: "Class 3A vs Class 3?", b: "3A is the same range of vehicles but without a clutch pedal (automatic only).", ref: "BTT p.3" },
      { f: "How long is a PDL valid?", b: "2 years from the grant date, renewable every 2 years.", ref: "BTT p.4" },
      { f: "L plate size and position?", b: "Two plates, 18 cm square, one at the front and one at the back.", ref: "BTT p.4" },
      { f: "After passing the FTT, how long do you have to pass the practical test?", b: "2 years (1 year for the RTT and practical riding test).", ref: "BTT p.4" },
      { f: "Probation plate on a car goes…", b: "At the top right of the front and rear windscreens, as seen from outside.", ref: "BTT p.5" },
      { f: "First suspension threshold (no past suspension)?", b: "24 or more demerit points within 24 months: 12-week suspension.", ref: "BTT p.5" },
      { f: "How do you clear your demerit points?", b: "Stay free of scheduled offences for 12 months from your last one.", ref: "BTT p.6" },
      { f: "Extra penalty in School/Silver Zones and Friendly Streets?", b: "+2 demerit points and +$100 fine for applicable offences.", ref: "BTT p.7" },
      { f: "Medical checks for a car licence?", b: "From 65, a doctor must certify you fit every 3 years (65, 68, 71…).", ref: "BTT p.8" },
    ],
    questions: [],
  });
})();
