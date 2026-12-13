# Roadmap

Four phases, each ending at a gate we have to pass before spending on the next.

| Phase | When | Goal | Gate to pass |
| --- | --- | --- | --- |
| 0. Validate | Dec 2026 to Feb 2027 | Talk to 15 drivers and 3 to 5 operators; request Apple's entitlement; apply to Sheraa Startup Dojo | One operator willing to pilot, in writing |
| 1. Pilot-ready MVP | Mar to Jun 2027 | Android head unit app, CarPlay companion, read-only link to one certified meter, rider screen, e-receipts, fleet console v0 | 5 sandbox cars run a full shift with no blocking bug |
| 2. Pilot | Jul to Dec 2027 | 20 to 50 taxis with one operator | Fewer devices per car, fewer driver taps per trip, operator wants to pay |
| 3. Scale | 2028 | More UAE operators; first GCC city | Repeatable install and support cost per taxi |

## Workstreams (one owner each)

| # | Workstream | Scope | Owner |
| --- | --- | --- | --- |
| 1 | Product, research and partnerships | Interviews, operator and regulator meetings, pitch, Sheraa application | Salim |
| 2 | iOS and CarPlay | `ios/`: build in Xcode, CarPlay Simulator, entitlement request | TBD |
| 3 | Android head unit and rider screen | `android/`: driver OS app, second-display rider screen | TBD |
| 4 | Meter and fare engine | `packages/fare-engine`: more emirates, meter vendor protocol, compliance tests | TBD |
| 5 | Cloud and fleet console | Trip records, dispatch connectors, payments partner, console | TBD |
| 6 | Design, research ops and localization | Driver UX tests, Arabic, Urdu, Hindi and Bengali strings, rider screen | TBD |

## First 30 days

- [ ] Kick-off call: pick owners for workstreams 2 to 6
- [ ] Everyone runs the prototype and the tests locally
- [ ] Interview script for drivers and operators (workstream 1 + 6)
- [ ] 15 driver interviews at ranks and on rides
- [ ] Build the iOS scaffold in Xcode and run it in the CarPlay Simulator (workstream 2)
- [ ] Choose a head unit or Android tablet for the sandbox car (workstream 3)
- [ ] List RTA-approved meter vendors and ask one for its data interface (workstream 4)
- [ ] Write the trip-record schema and API sketch (workstream 5)
- [ ] Request Apple's CarPlay driving-task entitlement
- [ ] Sheraa Startup Dojo application draft
