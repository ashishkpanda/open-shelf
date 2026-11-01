# Writing lesson content

Each chapter is one file, `content/<theory>/chNN.js`, loaded by `index.html` after `meta.js`.
Check your work with `node tools/validate.mjs btt --chapter N` (and without `--chapter` for totals).

Theories: `btt`, `ftt`, `rtt`. Each chapter calls `SGDT.addChapter("<theory>", {...})` and refs use that handbook's prefix: `"BTT p.52"`, `"FTT p.14"`, `"RTT p.43"`.

## Ground rules

1. **Facts come from the handbook; words and pictures are ours.** Never copy sentences from the handbook. Rephrase completely, in plain friendly English, as a tutor talking to a learner. No images are taken from the PDFs. Signs and scenes are drawn with our SVG helpers.
2. Every checkpoint, card and question has `ref: "BTT p.NN"` (or FTT/RTT) using the handbook's **printed** page number (shown in the page header or footer). In the extracted text, `===== PAGE k =====` is PDF page k, and for all three handbooks the **printed page is k − 1**.
3. Only test what the handbook actually says. If a fact isn't in the handbook, don't put it in a question.
4. Singapore drives on the **left**. Roundabouts go clockwise. Give way to traffic from the right at roundabouts.

## Chapter shape

```js
(() => {
  const S = SGDT.S, sign = SGDT.sign, A = S.A;
  SGDT.addChapter("btt", {
    n: 7,
    title: "Lanes, overtaking, speed & give-way",
    pages: "50–53",
    summary: "Keeping left, choosing lanes, overtaking safely, speed limits and who gives way.",
    targetMin: 8,                         // planned lesson length in minutes
    scenes: [ /* see below */ ],
    checkpoints: [ /* in-lesson quizzes, see below */ ],
    cards: [ /* flashcards */ ],
    questions: [ /* practice-test bank */ ],
  });
})();
```

### Scenes (the "video")

```js
{
  id: "speed-default",                       // unique within the chapter, kebab-case
  title: "Default speed limit",              // shown in the chapter's section list
  text: "Unless a sign says otherwise, the speed limit on Singapore roads is 50 km/h. ...",
                                             // subtitle AND narration; spoken aloud when audio is on
  say: "optional alternative wording for text-to-speech (e.g. 'kilometres per hour')",
  dur: 9,                                    // optional seconds; default = time to read `text` (~150 wpm)
  visual: () => S.fact("50 km/h", "Default speed limit", "Unless signs show a different limit"),
}
```

- `visual` is a **function returning an HTML/SVG string**. Prefer the layouts below.
- Length: ~150 spoken words per minute. Hit `targetMin` within ±20%: the checker warns otherwise.
- Aim for 1 idea per scene, 15–45 words of `text`. A lesson is a sequence of many short scenes.
- Start each chapter with an `S.title(...)` scene and end with a short recap scene (`S.points`).
- When a scene has long animations, set `dur` so the animation finishes before the scene ends.

### Layouts (all in `js/scenes.js` and `js/signs.js`)

| Helper | Use |
|---|---|
| `S.title(kicker, title, sub)` | chapter opener |
| `S.points(heading, items, {start, gap})` | bullet list revealed one by one; items are strings or `{t, icon}` (icon = emoji) |
| `S.fact(value, label, note, {bg, color})` | one big number/fact |
| `S.compare(heading, [{h, items, tone:"good"/"bad"/"info"}])` | do/don't or side-by-side |
| `S.split(svgInner, heading, items)` | 320×360 SVG drawing on the left, bullets on the right |
| `S.signCard(signSvg, name, meaning, tip, {kicker})` | one sign, big |
| `S.signGrid(heading, [{svg, label, sub}], {cols, start, gap})` | several signs popping in |
| `S.grass(inner)` / `S.svg(inner, bg)` | 640×360 top-down road scene |

Road-scene pieces (640×360 coordinates): `S.roadH(y, width, {x0,x1,solid,centre})`, `S.roadV(x, width, {...})`,
`S.car(color, {indicate:"left"/"right", brake})`, `S.bus()`, `S.lorry()`, `S.bike()`, `S.walker()`,
`S.route(id, d, showColour?)` (motion path), `S.mover(pathId, vehicleSvg, "move@0+4")`,
`S.at(x, y, svg, anim, rotationDeg)`, `S.label(x, y, text, {a, bg})`, `S.tick(x,y,anim)`, `S.cross(x,y,anim)`, `S.text(x,y,str,{size,a})`.
Vehicles are drawn pointing **right** (+x) around 0,0, and `S.at(..., rot)` rotates them (90 = pointing down).
Route ids must be unique within a scene.

Signs (drawn about 0,0, ~100 units): `sign.mandatory(glyph)`, `sign.prohibit(glyph)`, `sign.prohibitSlash(glyph)`,
`sign.noEntry()`, `sign.stop()`, `sign.giveWay()`, `sign.warning(glyph)`, `sign.panel(w,h,bg,glyph,border)`, `sign.square(bg,glyph)`.
Glyph helpers: `sign.txt(str,{size,y,fill})`, `sign.arrow(deg,{fill,scale})`, `sign.bendArrow("left"/"right")`. Colours: `sign.C`.
Draw any other glyph yourself as SVG paths in your chapter file (define small helper functions at the top). Keep them simple, recognisable and original.

### Animation

Add `data-a="type@start+duration ..."` to any element (helpers accept it as their `a`/`spec` argument; `S.A(spec)` writes the attribute).
Times are seconds from scene start. Types: `fade`, `out`, `pop`, `slide`, `show`, `blink`, `pulse`, `move` (needs `data-path`), `draw` (stroke draws itself).
The player drives these from its own clock, so seeking and speed changes just work. Don't use CSS animations.

**Lane orientation (keep LEFT):** on a horizontal road, traffic travelling right (east) uses the **upper** half (y above the centre line), and traffic travelling left uses the lower half. On a vertical road, traffic travelling up (north) uses the **left** half.

Example scene, an eastbound car overtaking on the right (towards the centre line) then returning left:

```js
{ id: "overtake-demo", title: "Overtaking on the right", dur: 10,
  text: "Overtake on the right. Check mirrors, signal, pass with plenty of room, then signal left and move back once you can see the overtaken car in your mirror.",
  visual: () => S.grass(
    S.roadH(180, 120) +
    S.route("ov", "M -40 150 L 200 150 C 260 150 260 210 320 210 L 430 210 C 490 210 490 150 560 150 L 700 150") +
    S.at(300, 150, S.lorry(), "") +
    S.mover("ov", S.car("#2563eb", { indicate: "right" }), "move@0.5+7") +
    S.label(320, 60, "Pass with a safe gap", { a: "fade@3+0.5" })) }
```

### Checkpoints (pause the lesson for a question)

```js
{ after: "speed-default",                   // fires when playback reaches the END of this scene
  q: "What is the speed limit on a road with no speed-limit sign?",
  o: ["40 km/h", "50 km/h", "60 km/h", "70 km/h"], a: 1,
  e: "Without a sign showing otherwise, the general limit is 50 km/h.",
  ref: "BTT p.52" }
```

One at the end of every chapter. Chapters with `targetMin >= 7` also get one in the middle.

### Flashcards

`{ f: "Default speed limit?", b: "50 km/h unless signs show otherwise.", ref: "BTT p.52" }`. Short. About 10–14 per chapter.
For sign cards, `f` may be an SVG string. Wrap the sign like `S.cardSign(sign.warning(...))`, then `b` is the meaning.

### Practice-test questions

`{ q, o: [4 options], a: correctIndex, e: explanation, ref: "BTT p.NN", see: "scene-id" (optional deep link) }`

- Exactly the number of questions the checker expects for your chapter (multiples of 4).
- 4 plausible options, one clearly correct per the handbook. No "all/none of the above" (options get shuffled).
- Vary which index is correct.
- Sign questions may include a picture: add `img: sign.warning(...)` (SVG string drawn about 0,0) and ask "What does this sign mean?".
- Don't reuse checkpoint questions verbatim; test the same fact a different way.
- `e` explains *why* in one or two sentences, in our own words.
