# Mishwar: a taxi OS for UAE taxis

One screen and one brain for the whole taxi: meter view, bookings, maps hand-off, driver identity, payments, e-receipts and safety. *Mishwar* (مشوار) means "a ride" in Gulf Arabic. It is a working name.

**Live prototype:** https://hasanakel.github.io/taxi-os/ · **Pitch:** [deck (PDF)](docs/Mishwar-pitch-deck.pdf) and [text](docs/PITCH.md) · **Research:** [docs/RESEARCH.md](docs/RESEARCH.md)

![Head unit with a new booking, beside the rider screen](docs/screens/overview-desktop.png)

## The idea, after research

The original idea was an OS that plugs into Apple CarPlay and ships from the factory. Research changed the delivery, not the goal:

- **CarPlay can't be the OS.** It runs from the driver's iPhone. It only shows Apple's templates, can't draw a map in a driving-task app, and can't refresh data more than once every 10 seconds. So CarPlay is one driver screen, not the whole system.
- **The meter is regulated.** A taximeter must be certified and sealed (OIML R21; Abu Dhabi verifies every meter). Mishwar reads a certified meter and never sets the fare.
- **The "factory install" is an in-dash Android head unit fitted at upfit.** That's when the meter, roof sign and cameras go in anyway.
- **The market is real but has incumbents.** Dubai's 14,476 taxis ran 120.1 million trips in 2025. Dubai Taxi Company already builds meter, e-hail, cameras and translation into its new Kia PV5 taxis. Our first customers are the franchise operators and the smaller emirates.

The full reasoning and sources are in [docs/RESEARCH.md](docs/RESEARCH.md).

## What is in this repo

| Path | What it is | Status |
| --- | --- | --- |
| [`prototype/`](prototype/) | Clickable prototype: in-dash head unit, CarPlay view, rider screen, e-receipt | Working, tested |
| [`packages/fare-engine/`](packages/fare-engine/) | Taximeter logic: RTA and ITC tariffs, waiting time (OIML R21 S/D), minimum fares, Salik, audit trail | Working, 21 unit tests |
| [`tests/e2e/`](tests/e2e/) | Playwright run-through of the whole prototype, with layout and overflow checks | 50+ checks passing |
| [`ios/`](ios/) | Swift scaffold for the iPhone + CarPlay driving-task app (XcodeGen) | Not yet compiled, needs Xcode |
| [`android/`](android/) | Plan for the in-dash Android head unit app | Plan only |
| [`docs/`](docs/) | Pitch, research, architecture, regulation, roadmap, screenshots | Living docs |
| `dist/mishwar-prototype.html` | The prototype as one file you can open offline or email | Built by `npm run build` |

## Quick start

Needs Node 18 or newer.

```bash
git clone https://github.com/HasanAkel/taxi-os.git
cd taxi-os
npm test                 # fare engine unit tests
open prototype/index.html  # or double-click it; no server needed
```

Run the browser tests (installs Playwright's Chromium the first time):

```bash
npm install --no-save playwright@1.49.1 && npx playwright install chromium
npm run e2e              # add -- --shots to refresh docs/screens/
npm run build            # writes dist/mishwar-prototype.html
```

In the prototype, click **Accept** on the booking or tick **Autoplay**. Switch to **CarPlay view** to see the same trip under Apple's rules. Switch the rider screen to Arabic at its top right.

## How the prototype works

- One simulation drives three screens. The car follows a schematic route from JBR to Dubai Mall: 23.8 km with stop-and-go traffic and two Salik gates.
- Fares come from `packages/fare-engine`. Dubai start fares follow the RTA's published table: street hail AED 5 or 5.50, app bookings AED 9, 10 or 13 by time band, airport AED 20 or 25. The per-km rate (AED 2.14) is a demo value, because the RTA resets it monthly with fuel prices.
- Waiting is charged below the cross-over speed (about 14 km/h), as OIML R21's single-application method defines it.
- Every meter action is written to an append-only audit trail.
- The e-receipt QR code opens [`prototype/receipt.html`](prototype/receipt.html) with the trip encoded in the link. Nothing is stored on a server.

All people, plates, operators and booking partners in the prototype are fictional.

## Working on it

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. It covers the six workstreams, how we branch and review, and the first tasks. Open questions and tasks live in [GitHub Issues](https://github.com/HasanAkel/taxi-os/issues).

## License

No license yet: all rights reserved by the team until we choose one together.
