# Working on Mishwar

Welcome. This page gets you from zero to your first pull request.

## 1. Get set up (15 minutes)

1. Accept the GitHub invitation if you got one. The repo is public, so you can read it either way.
2. Clone it and run the basics:

   ```bash
   git clone https://github.com/HasanAkel/taxi-os.git && cd taxi-os
   npm test                    # 21 fare-engine tests, about 1 second
   open prototype/index.html   # or double-click; Windows: start prototype\index.html
   ```

3. Click through a full trip in the prototype: accept the booking, start the meter, stop it, pay on the rider screen, scan the QR code. Then switch to **CarPlay view**.
4. Read, in this order:
   - [README](README.md) (5 min)
   - [docs/PITCH.md](docs/PITCH.md) (10 min)
   - [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (5 min)
   - the parts of [docs/RESEARCH.md](docs/RESEARCH.md) for your workstream

## 2. Pick a workstream

Each workstream has one owner who reviews its pull requests. See [docs/ROADMAP.md](docs/ROADMAP.md) for scope and the first 30 days.

1. Product, research and partnerships (Salim)
2. iOS and CarPlay
3. Android head unit and rider screen
4. Meter and fare engine
5. Cloud and fleet console
6. Design, research ops and localization

## 3. How we work

- **Issues first.** Every task is a GitHub issue with a workstream label. Comment "taking this" before you start.
- **Branches:** `ws<number>/<short-name>`, for example `ws4/sharjah-tariff`.
- **Pull requests:** small, one topic, with a line on how you tested. Get one review from the workstream owner. `main` must always pass `npm test` and `npm run e2e`.
- **Commits:** imperative and short, for example "Add Sharjah tariff with sources".
- **Facts need sources.** Any fare, rule or market number in code or docs links to where it came from, with a date. If unsure, write it as an open question.
- **No real personal data** in the repo: no rider names, phone numbers, plates or permits. Use fictional data.

## 4. Useful commands

| Command | What it does |
| --- | --- |
| `npm test` | Fare-engine unit tests |
| `npm run e2e` | Playwright run-through of the prototype (needs `npm install --no-save playwright@1.49.1 && npx playwright install chromium`) |
| `npm run e2e -- --shots` | The same, and refreshes `docs/screens/` |
| `npm run build` | Builds `dist/mishwar-prototype.html`, a single offline file |

## 5. Adding a tariff (good first task)

1. Find the regulator's published fare table and save the link.
2. Add the tariff to `packages/fare-engine/src/tariffs.js`, with `sources` and `assumptions`.
3. Add tests to `packages/fare-engine/test/fare-engine.test.js`, including every time-band boundary.
4. Run `npm test`, then open a pull request.
