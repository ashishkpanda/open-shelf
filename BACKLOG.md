# Backlog

Open items for Open Shelf. Tick an item (`[x]`) or delete it in the same pull request that resolves it.

## SG Driving Theory: fact-checks against the handbooks

These figures and drawings were read from small charts or ambiguous wording during the build. Check each one against the PDF in `handbooks/` (git-ignored, local only). Page numbers are the handbook's **printed** page numbers.

### BTT (`sg-driving-theory/content/btt/`)
- [ ] **Stopping distances, p.61:** chart values 20 km/h = 10 m … 100 km/h = 110 m (ch09).
- [ ] **Bend-radius speed table, p.69:** 100 m: 50 safe / 70 dangerous, down to 10 m: 15 / 25 (ch10).
- [ ] **Police signals (b), (d), (e), (f), pp. 47–48:** arm positions were worked out from photos (ch06).
- [ ] **Road hogging:** "below 15 km/h of the limit" was read as more than 15 km/h under the limit; one question depends on this (ch10).
- [ ] **Alcohol limit (80 mg / 100 ml):** tested in both ch08 and ch10. Consider keeping only one.
- [ ] **TTD red band, EMAS:** "125% more than normal" wording (ch04).
- [ ] **Sign drawings to eyeball:**
  - steep up/down slope direction, p.17;
  - Y-junction, merging traffic and staggered junction, p.15;
  - dangerous-goods tunnel sign: slash or no slash? (ch04).

### FTT (`sg-driving-theory/content/ftt/`)
- [ ] **Bend speed chart, p.80:** 10 m → 15/25 … 100 m → 50/70 km/h; one question tests the 30 m row (ch09).
- [ ] **Gear speed chart, p.29:** 4th gear read as about 50–65 km/h (ch04). p.8 says 4th is "40 km/h and upwards" (ch01).
- [ ] **Learner restricted hours, p.110:** "weekdays … or a Sunday" is ambiguous; Sundays are left out of all questions (ch00).
- [ ] **Light switch positions, p.17:** described as "position 1 / position 2" because the symbols were lost from the extracted text (ch02).
- [ ] **One-way road figure (g)–(i), p.51:** lane positions of cars A/B/C are untested and only roughly drawn (ch05).

### RTT (`sg-driving-theory/content/rtt/`)
- [ ] **Test format:** 50 questions / 45 to pass / 50 minutes is **assumed**; no official source was found. Update `content/rtt/meta.js` if it differs.
- [ ] **Gear speed ranges:** p.28 and p.34 disagree. ch05 uses the p.34 table; ch04 deliberately avoids the numbers.
- [ ] **Safety cushion, p.76:** the text says a 4-second rule, then 3 seconds; the picture says 2 seconds. It's taught without a number (ch10).
- [ ] **Heavy rain, p.69:** "first 10 minutes" vs "avoid the first 15 minutes"; 15 is tested (ch10).
- [ ] **Emergency brake course:** 30–35 km/h in the diagram vs 30 km/h in the stated objective (ch13).

## Site
- [ ] Add a tab icon (`favicon.ico`); the live site currently returns 404 for it.
- [ ] `sg-driving-theory/PLAN.md` is the original build plan and partly out of date (it mentions `content/btt.js` and BTT-only scope). Refresh or archive it.
- [ ] Optional: upgrade the Render plan to avoid the 30–60 s wake-up after about 15 minutes idle (free tier).

## Repo housekeeping
- [ ] Delete the merged `initial-commit` branch on GitHub.
