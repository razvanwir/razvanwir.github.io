# razvanwir.github.io

My personal portfolio site — dark, gaming-inspired, but built for
employers: who I am, what I've shipped, and what I'm looking for
(a remote L1 IT support role).

**Live:** https://razvanwir.netlify.app

## What's inside

- **Hero** with a typing effect and an honest status line: open to
  remote L1 IT support roles.
- **About** — my path into IT support and the bacalaureat I'm
  preparing for in summer 2027 (Romanian, history, geography).
- **Projects** — [NetSweep](https://github.com/razvanwir/NetSweep),
  [LogLens](https://github.com/razvanwir/LogLens),
  [NetDiag](https://github.com/razvanwir/NetDiag),
  [UpWatch](https://github.com/razvanwir/UpWatch) and
  [GeoQuiz România](https://github.com/razvanwir/GeoQuiz)
  (multiplayer race + global leaderboard, live at
  https://razvanwir-geoquiz.netlify.app) and this portfolio itself.
  Current versions: NetSweep v1.3.2, LogLens/NetDiag/UpWatch v0.1.1,
  200+ automated tests across projects.
- **Skills** — Python, Go, JavaScript, networking, Linux and
  support fundamentals.
- **Gaming** — my [Steam profile](https://steamcommunity.com/id/100deaths)
  (level 65): Counter-Strike 2, Farming Simulator 25, Assetto Corsa.
- **Contact** — [GitHub](https://github.com/razvanwir),
  [Instagram](https://www.instagram.com/razvanwir),
  [Steam](https://steamcommunity.com/id/100deaths) and
  [TikTok](https://www.tiktok.com/@razvanwir).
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
