# Open Shelf: notes for Claude

Open Shelf is a tutorial and learning platform: one self-contained static topic per folder (e.g. `sg-driving-theory/`), with a landing page at the root `index.html`. It is hosted on Render as a static site from `main` (no build command, publish directory `.`): https://open-shelf-bdjm.onrender.com/

## At the start of every session
Read `BACKLOG.md` and briefly remind the user of the open items: a one-line summary per section, not the full list. Offer to pick one up.

## Git workflow (user's rules)
- Never commit or push directly to `main`. Branch off an up-to-date `main`, push the branch, and give the user the pull-request link (`https://github.com/ashishkpanda/open-shelf/compare/main...<branch>`). The user merges pull requests on GitHub.
- Ask the user before running any git command.
- `gh` is not installed.

## Boundaries
- Work only inside this folder.
- `handbooks/` holds the official PDFs, and `.work/` holds extracted text, renders and dev tools. Both are git-ignored and must never be committed or served.
- Topic content must be original wording and artwork. The handbooks are a fact source only.

## Handy commands
- Validate content: `node sg-driving-theory/tools/validate.mjs btt|ftt|rtt [--chapter N]`
- Local server (no cache, blocks private folders): `python3 .work/serve.py 8765` (add `0.0.0.0` to reach it from phones on the Wi-Fi)
- View a handbook page: `.work/venv/bin/python -I .work/render.py BTT|FTT|RTT <printed pages>`, then open `.work/pages/`
- Content format: `sg-driving-theory/content/README.md`
