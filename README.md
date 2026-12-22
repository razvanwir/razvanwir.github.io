# razvanwir.github.io

My personal portfolio site — a terminal, because that's where I live:
`razvan@lab:~$`. Who I am, what I've shipped, and what I'm
looking for (a remote L1 IT support role).

**Live:** https://razvanwir.pages.dev

## What's inside

- **Hero** as a terminal session (`whoami`, `cat status.txt`, `neofetch`) next to
  a poster-size name, plus a status strip: Slănic, Prahova · remote
  L1 target.
- **01 README.md** — my path into IT support and how I work a ticket.
- **02 projects** (`ls -la` table, hover to invert) — [NetSweep](https://github.com/razvanwir/NetSweep),
  [LogLens](https://github.com/razvanwir/LogLens),
  [NetDiag](https://github.com/razvanwir/NetDiag),
  [UpWatch](https://github.com/razvanwir/UpWatch),
  [SysSnap](https://github.com/razvanwir/SysSnap) (C#),
  [pidledger](https://github.com/razvanwir/pidledger),
  [bootdiff](https://github.com/razvanwir/bootdiff),
  [gguffit](https://github.com/razvanwir/gguffit),
  [lockoutsrc](https://github.com/razvanwir/lockoutsrc),
  [gwflip](https://github.com/razvanwir/gwflip) (Go) and
  [GeoQuiz România](https://github.com/razvanwir/GeoQuiz)
  (multiplayer race + global leaderboard, live at
  https://razvanwir-geoquiz.pages.dev).
  Current versions: NetSweep v1.3.4, LogLens/NetDiag/UpWatch v0.1.3,
  SysSnap v0.1.1, pidledger/bootdiff/gguffit/lockoutsrc/gwflip v0.1.0.
- **03 skills.conf** — languages, networking, systems and support
  fundamentals, config-file style.
- A compact Steam strip links my
  [Steam profile](https://steamcommunity.com/id/100deaths) (level 65):
  Counter-Strike 2, Farming Simulator 25, Assetto Corsa.
- **04 contact** — [GitHub](https://github.com/razvanwir),
  [Instagram](https://www.instagram.com/razvanwir),
  [Steam](https://steamcommunity.com/id/100deaths).
- **Christmas edition** — snow, string lights and a Santa hat,
  auto-enabled in December (toggle in the footer).

## Tech

Plain HTML, CSS and JavaScript. No frameworks, no build step, no
external fonts, CDNs or trackers — the whole site works offline and
loads instantly. Animations use `IntersectionObserver` and respect
`prefers-reduced-motion`. Fully responsive, semantic HTML, keyboard
friendly.

## Run locally

```bash
git clone https://github.com/razvanwir/razvanwir.github.io
cd razvanwir.github.io
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` in a browser.

## Deploy

This repository is named `razvanwir.github.io`, so GitHub Pages
serves it automatically from the `main` branch. Push to `main` and
the site updates.

## License

MIT
