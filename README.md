# Open Shelf

A tutorial and learning platform for all kinds of subjects. Each topic lives in its own folder and is self-contained (no build step).

**Live site: https://open-shelf-bdjm.onrender.com/** (hosted on Render's free tier; the first load after a while idle can take up to a minute.)

| Topic | Folder | What it is |
|---|---|---|
| SG Driving Theory | [`sg-driving-theory/`](sg-driving-theory/) | Lessons, flashcards and practice tests for Singapore's BTT, FTT and RTT |

The root `index.html` is a landing page that links to each topic.

## Run locally

```sh
python3 -m http.server 8765
```

Then open <http://127.0.0.1:8765>.

## Deploy (Render static site)

- **Branch:** `main`
- **Build command:** leave empty
- **Publish directory:** `.`

Every push to `main` redeploys.

## Adding a topic

1. Create a sibling folder next to `sg-driving-theory/` with its own `index.html`.
2. Add a card for it in the root `index.html`.
