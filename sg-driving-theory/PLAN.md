# SG Driving Theory – Build Plan (v2)

Agreed 31 Oct 2026. Replaces the v1 handoff plan.

## Goal

A personal study site for the Singapore theory tests, shared with friends and family by URL. For each theory the learner follows one flow:

**Pick a theory → Lessons → Flashcards → Practice tests → Results (score, pass confidence, weak sections linking back to lessons)**

Built theory by theory: **BTT first**, then FTT, then RTT on the same pattern.

## Ground rules

- **Facts from the handbook, everything else original.** The handbooks are the source of truth for rules, numbers and limits only. All wording, explanations, examples, scenes, sign drawings and questions are written from scratch. No copied text, no extracted images.
- Handbook PDFs live in `handbooks/` locally and are git-ignored. They never get committed or pushed.
- Every question and flashcard carries a handbook page reference (e.g. `BTT p.52`) for fact-checking.
- Each page links learners to the official handbooks on the police.gov.sg site.

## Tech

- Static site: HTML + Tailwind (pinned CDN) + vanilla JS. No build step.
- Hash routing so every view is linkable, e.g. `#/btt/lesson/7`, `#/btt/test/2`, `#/btt/results`.
- Progress saved in `localStorage` (per browser, per person).
- `?debug=1` shows a scene/time readout for tuning timings.

## 1. Theory selector

A dropdown on the start screen: Basic Theory (BTT) / Final Theory (FTT) / Riding Theory (RTT). FTT and RTT show "coming soon" until built. Changing theory switches the whole flow. Each theory keeps its own saved progress.

## 2. Lessons – the "video" (in-browser lesson player)

Not an MP4. Each lesson is a sequence of animated **scenes** (SVG/CSS drawings plus captions), played on a timeline that behaves like a video:

- Play/pause, scrub bar, ±10 s, playback speed, fullscreen (the player box, so overlays stay visible).
- **Narration is optional:** a 🔊 toggle, off by default, using the browser's built-in speech (Web Speech API). With audio on, each scene waits for its narration to finish.
- **Chapter list (accordion)** beside the player: title, duration, summary. Click to jump. The current chapter is highlighted, with ✓ once its checkpoint quiz is answered.
- **Checkpoint quizzes** at the end of each chapter pause playback with an overlay. Green/red feedback, unlimited retries, explanation shown once correct, then Continue.
  - Quizzes fire only when playback reaches them, not when you jump past them. Skipped ones stay unanswered in the chapter list.
- Animation: CSS/SVG by default. The Motion library (motion.dev, pinned CDN) only if a scene needs it.

### Lesson depth

**Full depth, about 90 minutes of lessons for BTT** (excluding quiz pauses). That means complete coverage with worked examples: animated junction, roundabout, overtaking and following-distance scenarios. Practice tests are separate from the lesson time and taken whenever the learner is ready. A playback speed control (1.25× / 1.5×) shortens the time.

### BTT chapters (tested content = handbook Part B, pp. 9–79)

| # | Chapter | Handbook pages | Target length |
|---|---|---|---|
| 0 | Getting your licence: classes, PDL, probation, DIPS *(background only, not in tests)* | 3–8 | ~5 min |
| 1 | Mandatory & prohibitory signs | 9–13 | ~6 min |
| 2 | Warning signs | 14–18 | ~7 min |
| 3 | Regulatory, information, crossing, tunnel, cycle & directional signs | 19–28 | ~8 min |
| 4 | EMAS, facility signs & vehicle markings | 29–34 | ~6 min |
| 5 | Road markings & arrows | 35–43 | ~9 min |
| 6 | Traffic lights, police & hand signals | 44–49 | ~6 min |
| 7 | Keep-left, lanes, overtaking, speed limits, give-way, roundabouts | 50–53 | ~8 min |
| 8 | Expressways, yellow boxes, U-turns, parking, seat belts, lights, alcohol, phones | 54–59 | ~8 min |
| 9 | Code of conduct: following & stopping distance, reversing, pedestrians, emergency vehicles | 60–64 | ~8 min |
| 10 | Defensive driving, junction technique, roadworthiness | 65–70 | ~7 min |
| 11 | Parts & controls of a car | 71–72 | ~3 min |
| 12 | Work zones, Friendly Streets, School & Silver Zones, tunnels | 73–77 | ~6 min |
| 13 | Autonomous vehicles & electric motorcycles | 78–79 | ~3 min |
| | **Total** | | **~90 min** |

Longer chapters (≥ 7 min) get a mid-chapter checkpoint as well as the end-of-chapter one.

Traffic signs are redrawn as original SVGs following Singapore's standard shapes and colours.

## 3. Flashcards

- About 150 per theory, tagged by chapter.
- Flip card (tap/click/space). Mark "Got it" / "Again", and "Again" cards come back sooner in the session.
- Filter by chapter, or "weak chapters only" (from results).

## 4. Practice tests

- **4 fixed tests per theory**, each in the real format: 50 multiple-choice questions, pass mark 45/50 (90%). *(Format to verify against official sources before release.)*
- Questions spread across chapters in proportion to the handbook. No question repeats across the 4 tests, so BTT needs about 200 test questions plus about 50 checkpoint questions.
- **Timer optional:** a toggle before starting, 50 minutes when on. It auto-submits at 0.
- Questions can be flagged and revisited before submitting.
- Review screen afterwards: each question with your answer, the correct answer, an explanation and a "Review this in the lesson" link.

## 5. Results & pass confidence

- Score for each test taken, plus best and latest.
- **Pass confidence (an estimate, labelled as such):**
  - Per-question accuracy `p` is taken from all test answers, with recent attempts weighted more.
  - Confidence = P(score ≥ 45 of 50) with score ~ Binomial(50, p), shown as a %, plus a band (Not ready / Getting there / Likely / Very likely).
  - Shown as "low data" until at least 2 tests are done.
- **Sections to practise:** chapters with accuracy below 90%, worst first. Each gets links to:
  - the lesson chapter (`#/btt/lesson/N`), which jumps straight to it;
  - that chapter's flashcards.

## File structure

```
index.html            app shell, Tailwind CDN, router outlet
style.css             extras Tailwind CDN can't do
js/app.js             router, theory selector, progress store
js/player.js          lesson timeline engine, narration, checkpoint overlay
js/flashcards.js
js/tests.js           test runner, timer, review, scoring, confidence
js/scenes/*.js        reusable scene + SVG sign drawing helpers
content/btt.js        chapters, scenes, checkpoints, flashcards, test questions
content/ftt.js, content/rtt.js   (later)
tools/validate.mjs    checks content: answer indexes valid, 50/test, every item tagged + referenced, no duplicates
handbooks/            local PDFs, git-ignored
README.md             running locally, deploying, editing content
```

## How it will be built and checked

1. Extract handbook text locally to fact-check (pypdf in a scratch venv). Render pages to images (PyMuPDF) so sign shapes can be viewed and redrawn.
2. App engine first: router, player, flashcards, tests, results, all running on a few sample items.
3. BTT content chapter by chapter, with `tools/validate.mjs` run after each.
4. Browser testing with Playwright: lesson playback, quiz pause on reach vs jump, fullscreen overlay, test timer and auto-submit, scoring, results links, phone width (≈400 px).
5. Local git commits at milestones. No push until hosting is decided.

## Open decisions

| Decision | Status |
|---|---|
| Hosting | **Open.** Free GitHub Pages needs a public repo, and the site URL is public either way. Options: public repo (content is all original), GitHub Pro for private-repo Pages, or Netlify/Cloudflare Pages from a private repo. |
| Exact test format (questions, pass mark, time) | Assumed 50 / 45 / 50 min; verify. |
| Content writing with subagents | Default: done in this session. Subagents only if requested. |
