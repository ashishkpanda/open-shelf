# SG Driving Theory

A static study site for the Singapore theory tests. For each theory you get:

1. **Lessons**: animated scenes on a video-style player, with optional narration and checkpoint questions.
2. **Flashcards**: by chapter, or only your weak chapters.
3. **Practice tests**: four 50-question tests in the real format (pass mark 45, optional 50-minute timer).
4. **Results**: a pass-confidence estimate, plus the chapters to revise, linking back into the lessons.

**Status:** all three theories are complete.

| Theory | Chapters | Lessons | Flashcards | Test questions |
|---|---|---|---|---|
| BTT (Basic Theory) | 14 | ~93 min | 184 | 200 |
| FTT (Final Theory, car) | 15 | ~93 min | 203 | 200 |
| RTT (Riding Theory, motorcycle) | 14 | ~96 min | 192 | 200 |

The BTT and FTT format (50 questions, 45 to pass, 50 minutes) matches published sources. RTT is assumed to use the same format.

On the lesson progress bar, white dots mark checkpoint quizzes still ahead and green dots mark ones already answered.

All content is original wording and artwork. The official handbooks were used only as a fact source. They are **not** in this repo (`*.pdf` is git-ignored); get them from the [Singapore Police Force](https://www.police.gov.sg).

## Run locally

No build step. From the project folder:

```sh
python3 -m http.server 8765
```

Then open <http://127.0.0.1:8765>. Add `?debug=1` to the URL to see the scene and time readout in the lesson player.

Progress is saved in the browser's `localStorage`, per person and per device.

## Deploy (GitHub Pages)

1. Push to GitHub.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` / root.
3. The site appears at `https://<user>.github.io/<repo>/`.

Free GitHub Pages needs a **public** repo, and the site URL is public either way. For a private repo, use GitHub Pro, or Netlify or Cloudflare Pages.

## Project layout

```
index.html          app shell; loads every script in order
style.css           stage sizing, overlays, flashcard flip
js/core.js          content registry, progress store, helpers
js/scenes.js        clock-driven animator + scene layouts and road drawing helpers
js/signs.js         original SVG traffic-sign shapes
js/player.js        lesson player (timeline, checkpoints, narration, chapter list)
js/flashcards.js
js/tests.js         test runner, review, scoring and pass confidence
js/app.js           router, theory selector, overview and results pages
content/<theory>/   meta.js + one file per chapter (btt, ftt, rtt)
content/README.md   how to write or edit lesson content
tools/validate.mjs  content checker
```

## Editing content

See [`content/README.md`](content/README.md) for the format. After any change, run:

```sh
node tools/validate.mjs btt              # whole theory (btt, ftt or rtt)
node tools/validate.mjs btt --chapter 7  # one chapter
```

The checker confirms that:

- every scene draws without errors;
- each chapter's length is within 20% of its target;
- each chapter has the right number of questions for 4 balanced tests;
- every answer index is valid;
- no question is duplicated;
- every item has a handbook page reference.

Each test's questions are dealt out from the chapters in turn (`SGDT.testQuestions`). To keep the tests at 50 questions, each chapter's question count must stay a multiple of 4, matching `EXPECT` in `tools/validate.mjs`.

## How pass confidence works

Your recent test accuracy (newer attempts weighted more) is used as the chance `p` of getting any one question right. Confidence is P(score ≥ 45 of 50) under Binomial(50, p). It's an estimate, and the results page says so.
