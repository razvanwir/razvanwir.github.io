# razvan@lab — portfolio

My personal portfolio site, built as a terminal workbench:
`razvan@lab:~$`. Who I am, what I've shipped, and what I'm looking
for — my first entry-level role in remote IT support or game
testing / QA (for games, Bucharest works too).

**Live:** https://razvanwir.pages.dev (Cloudflare Pages)

## What's inside

- **Hero** — name, what I build, what I'm looking for, CV /
  projects / GitHub / GeoQuiz buttons, next to an animated
  terminal session (`whoami`, `neofetch`, `ls projects/`, a tour
  through every project).
  Based in Slănic, Prahova.
- **01 what I do** — IT support tools and game testing/design: how
  I learn, how I work through a problem, how I write a bug report.
- **02 projects** (three highlights first, then the full table) —
  [NetSweep](https://github.com/razvanwir/NetSweep) 1.4.1,
  [NetDiag](https://github.com/razvanwir/NetDiag),
  [LogLens](https://github.com/razvanwir/LogLens),
  [UpWatch](https://github.com/razvanwir/UpWatch) (Go) and
  [SysSnap](https://github.com/razvanwir/SysSnap) (C#) 0.2.1,
  [pidledger](https://github.com/razvanwir/pidledger),
  [bootdiff](https://github.com/razvanwir/bootdiff),
  [gguffit](https://github.com/razvanwir/gguffit),
  [lockoutsrc](https://github.com/razvanwir/lockoutsrc) and
  [gwflip](https://github.com/razvanwir/gwflip) (Go) 0.3.1, and
  [GeoQuiz România](https://github.com/razvanwir/GeoQuiz) 1.6.0 —
  a web-only browser game, nothing to install; multiplayer race
  and global leaderboard, live at
  https://razvanwir-geoquiz.pages.dev.
- **03 qa-game** — the game I built, test and tune, with real
  bug reports from my own projects (GeoQuiz, NetSweep, lockoutsrc,
  bootdiff): steps, expected vs actual, root cause, fix, retest.
- **04 contact** — email first:
  [justrazvan94@gmail.com](mailto:justrazvan94@gmail.com).
  GitHub and the GeoQuiz play link are buttons in the hero; Instagram is in the contact panel.
- **Christmas edition** — snow, string lights, a Santa hat and a
  New Year countdown in December (toggle in the footer).

## Tech

Plain HTML, CSS and JavaScript. No frameworks, no build step, no
external fonts, CDNs or trackers. Animations respect
`prefers-reduced-motion`. Fully responsive, semantic HTML,
keyboard friendly, with `404.html`, security headers (`_headers`),
Open Graph tags and a public CV at `/cv.pdf`.

## Run locally

```bash
git clone https://github.com/razvanwir/razvanwir.github.io
cd razvanwir.github.io
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` in a browser.

## Deploy

The live site runs on **Cloudflare Pages** (project `razvanwir`,
see `wrangler.toml`), not GitHub Pages — the repository name is
just a leftover. Deploy from this folder with Wrangler:

```bash
npx wrangler pages deploy . --project-name razvanwir
```

## License

MIT
