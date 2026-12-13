# Taxi OS for UAE taxis: research and feasibility

Prepared for the Mishwar team · 13 December 2026

## Verdict

Build it, but not as a CarPlay OS. CarPlay cannot be factory-installed, cannot run a legal taximeter and only shows Apple's templates. The workable version is a taxi platform: a partner's certified meter, our driver app on an in-dash head unit with CarPlay as a companion, a passenger screen and a fleet cloud. Working name: **Mishwar** ("a ride" in Gulf Arabic).

| Question | Answer |
| --- | --- |
| Is it doable? | Yes for a prototype and a 20 to 50 taxi pilot within 12 months. Production needs three approvals the team does not control: Apple's CarPlay entitlement, meter certification and RTA, ITC or SRTA acceptance. |
| Is it useful? | Yes. Dubai's 14,476 taxis ran 120.1 million trips in 2025, and drivers still juggle a meter, e-hail apps and a card reader. |
| Who buys it first? | Franchise operators and the smaller emirates. Dubai Taxi Company already builds meter, e-hail, payments, cameras and translation into its Kia PV5 taxis. |
| What to build first? | A driver co-pilot that reads an existing certified meter, merges job feeds, hands off to Maps, shows the driver card to the rider and issues e-receipts. |
| Biggest risks? | Apple refusing the entitlement, slow government procurement, and incumbents bundling the same features. |

The core idea, one screen and one brain for the whole taxi, is right. The part to change is the delivery vehicle: CarPlay becomes one of several driver screens, not the operating system.

## The UAE taxi market

Three emirates run about 25,000 taxis, and Dubai is the prize: 14,476 taxis carried 209 million passengers on 120.1 million trips in 2025.

| Emirate | Taxis | Volume | Operators | Notes |
| --- | --- | --- | --- | --- |
| Dubai | 14,476 (2025) | 120.1M trips, 209.02M passengers (2025) | Dubai Taxi Company (6,217 taxis, 45% share), Kabi Taxi, Metro Taxi, Arabia Taxi, National Taxi | 45% of trips booked by e-hail; 90% hybrid or electric ([Dubai Media Office](https://mediaoffice.ae/en/news/2026/march/03-03/dubai-taxi-and-limousine-sectors-record-majo), [DTC](https://www.dubaitaxi.ae/en/post/dtc-delivers-strong-fy-2025-revenue-growth-of-13-yoy-to-aed-2-47-billion---ebitda-increased-12-to-aed-652-million), [The National](https://www.thenationalnews.com/news/uae/2026/03/27/dubais-taxi-drivers-share-their-stories-and-future-dreams)) |
| Abu Dhabi | 6,147+ (Nov 2026) | 60M+ passenger journeys (2025) | ITC-licensed operators incl. Tawasul | 99% hybrid or electric; 18% of bookings via apps ([Gulf News](https://gulfnews.com/uae/abu-dhabi/abu-dhabi-taxis-go-green-as-hybrid-and-electric-fleet-hits-99-1.500732374)) |
| Sharjah | 4,439 (H1 2026) | 12.9M trips in H1 2026 | SRTA franchise sector | 5,686 drivers; Yango 52% and Uber 43% of app trips ([Sharjah24](https://sharjah24.ae/en/Articles/2026/08/17/SRTA-transport-services-benefit-25-7-million-in-first-half-of-2026)) |

- **Money:** DTC earned AED 2.14 billion from taxis in 2025 at a 45% share. That implies roughly AED 4.8 billion a year in Dubai taxi fares (our derivation).
- **Drivers:** about 14,000 across Dubai's five franchises, on fixed 12-hour shifts with up to 120 minutes of breaks.
- **Limousines:** a second, app-only fleet of about 15,000 vehicles ran 41 million trips in Dubai in 2025.
- **Robotaxis:** commercial service started on 30 March 2026 ([Dubai Media Office](https://mediaoffice.ae/en/news/2026/march/30-3/rta-launches-commercial-operations-involving-autonomous-taxis)). By August there were 144 robotaxis, 48 of them active, against a target of 25% of all trips autonomous by 2030 ([Dubai Media Office](https://mediaoffice.ae/en/news/2026/august/19-08/dubai-accelerates-autonomous-mobility-as-robotaxi-hits-4-million-km)). Drivers stay the majority for a decade, and every robotaxi still needs a passenger-side OS.

## What is in a UAE taxi today

A Dubai taxi already holds a connected meter, a card reader, a rider screen and, in new models, cameras. They come from different suppliers and sit on different screens.

| Component | What it does | Since | Source |
| --- | --- | --- | --- |
| RTA smart meter | Makani addresses, automatic Salik charges, 90-minute break and end-of-shift screens, optical sensors that start the meter, speed monitoring. AED 68.8 million for the fleet. | 2018 | [Gulf News](https://gulfnews.com/uae/transport/smart-taxi-meters-with-a-raft-of-new-features-in-dubai-1.2063977) |
| Dashboard meter with navigation | Meter built into the dashboard with navigation software, a driver SOS button, a digital roof sign, rider infotainment and a driver phone app that opens the car and starts the meter. | shown 2022 | [Khaleej Times](https://khaleejtimes.com/uae/smart-meter-digital-roof-sign-dubai-taxis-to-be-digitalised-as-rta-rolls-out-new-features) |
| Payment terminal | Nol card, credit cards, Apple Pay and Samsung Pay by NFC in all 10,800 taxis of the time. | 2019 | [Gulf News](https://gulfnews.com/uae/you-can-now-pay-taxi-fare-by-nol-card-credit-card-as-nfc-technology-in-all-taxis-1.63347307) |
| Rider screen | 4,500 interactive screens with news, games and offers, run by Binary Media with Hala. | 2024 | [Dubai Media Office](https://mediaoffice.ae/en/news/2024/march/19-03/rta-rolls-out-in-car-interactive-screens) |
| E-hail apps | Careem Hala, S'hail, Bolt, Zed and the DTC app take bookings, 45% of Dubai taxi trips. | ongoing | [Gulf News](https://gulfnews.com/uae/transport/rta-revises-dubai-taxi-fares-whats-changing-for-app-users-all-you-must-know-1.500335199) |
| DTC Kia PV5 system | AI translation inside the smart meter and infotainment, fare and payment in one system, a wireless link to Bolt "so no extra devices are needed", four cameras feeding DTC's control centre. | 2025 | [Gulf News](https://gulfnews.com/uae/transport/dubais-new-electric-taxis-let-passengers-talk-to-drivers-in-any-language-1.500307202) |
| Sharjah smart taxi pilot | Sensors, cameras and a mobile data unit that flag phone use, drowsiness and meter manipulation. | 2022 | [Khaleej Times](https://www.khaleejtimes.com/uae/transport/uae-first-of-its-kind-smart-taxi-announced-to-monitor-drivers-reduce-meter-manipulation?amp=1) |

The "little tablet" in the idea is the screen of this RTA-approved, connected system. DTC's Kia PV5 is the closest existing thing to the proposed OS: it proves the demand and shows who the competition is.

## What the market needs

Every group wants fewer devices and more certainty: drivers about earnings and fines, riders about the fare, operators about uptime and cost, regulators about tamper-proof records.

| Who | Needs | Evidence |
| --- | --- | --- |
| Drivers | One screen instead of a meter, apps and phones; hands-free use; earnings against target in a 12-hour shift; break and prayer time; a UI in their own language | Phone use while driving costs AED 800 and 4 black points, and 648,631 violations were issued in 2024 ([Gulf News](https://gulfnews.com/uae/uae-648000-drivers-fined-for-risking-lives-by-using-phones-in-2024-1.500092065)). Drivers come from Uganda, Pakistan, Bangladesh and beyond and value the 2-hour break for prayer ([The National](https://www.thenationalnews.com/news/uae/2026/03/27/dubais-taxi-drivers-share-their-stories-and-future-dreams)) |
| Riders | A fare they can follow, the driver's identity, any payment method, a receipt, help across languages, accessible vehicles | RTA runs People of Determination, family and female taxi types ([RTA](https://www.rta.ae/wps/portal/rta/ae/home/promotion/taxi-fare)); DTC added live translation ([Gulf News](https://gulfnews.com/uae/transport/dubais-new-electric-taxis-let-passengers-talk-to-drivers-in-any-language-1.500307202)) |
| Operators | One device to buy and maintain, e-hail without extra phones, fatigue and safety alerts, clean revenue reconciliation, ad revenue from rider screens | DTC's PV5 removes extra devices; RTA ties trip ratings to its systems and pays over AED 8 million in driver and franchise incentives ([Dubai Media Office](https://www.mediaoffice.ae/en/news/2025/october/06-10/rta-rolls-out-28-initiatives-to-advance-dubai-taxi-services)) |
| Regulators | Certified, tamper-proof meters; trip data; driver hours; safety; privacy | Abu Dhabi verifies every licensed meter and spot-checks 5 to 10% a year ([ITC](https://admobility.gov.ae/en/news/taxi-meter-verification)) |

**Must-haves that follow:** a fare engine per emirate tariff, automatic tolls and surcharges, the driver's identity on the rider side, one job inbox, navigation hand-off, shift and break timers, SOS, e-receipts, a multilingual UI and an audit trail.

## Apple CarPlay: what it can and cannot do

CarPlay can carry a useful driver companion, but it cannot be the taxi's operating system. Apple's [CarPlay Developer Guide](https://Developer.apple.com/carplay/documentation/CarPlay-App-Programming-Guide.pdf) (October 2026) sets the limits below.

| Question | Apple's rule | What it means for us |
| --- | --- | --- |
| Can it be factory-installed? | CarPlay runs from the driver's iPhone; even CarPlay Ultra "relies on the driver's iPhone" ([Apple](https://developer.apple.com/carplay/)) | A factory or upfit install means an in-dash Android head unit; CarPlay serves drivers who bring an iPhone |
| Which app category fits? | "Driving task" apps (iOS 16+) need the `com.apple.developer.carplay-driving-task` entitlement, approved by Apple. "Tasks must actually help with the drive." | Apply early; approval for a professional taxi workflow is not guaranteed |
| Can the app draw a map? | Driving task apps cannot show custom maps or real-time video, and one app cannot combine categories | Navigation goes to Apple Maps, Google Maps or Waze by hand-off |
| Can the meter tick live? | "Do not periodically refresh data items ... more than once every 10 seconds" | The live fare stays on the certified meter and rider screen; CarPlay shows it every 10 seconds |
| How deep can screens go? | 2 templates on iOS 26.3 or earlier, 3 on iOS 26.4 or later; some cars cap lists at 12 items | A tab bar plus one level; the job list is capped at 12 |
| Can drivers set up in the car? | "All CarPlay flows must be possible without interacting with iPhone"; no account setup or detailed settings on CarPlay | Login and settings live on the phone, before driving |
| Is Android easier? | Android Auto and Android Automotive OS support media, messaging, navigation, POI, IoT, weather, video, games and browsers, with no taxi category ([Android](https://developer.android.com/docs/quality-guidelines/car-app-quality?hl=en)) | Phone projection is as tight on Android; an operator-controlled head unit is the open route |

The original goal of installing it from the factory is still reachable: an Android head unit fitted at upfit, the stage where meters, roof signs and cameras go in.

## Regulation and approvals

The meter is the regulated part. Everything else is software that regulators will want to inspect, so in year one Mishwar should read a certified meter rather than replace it.

| Area | What applies | Source |
| --- | --- | --- |
| Taximeter standard | OIML R21 (2007) defines the For Hire, Hired and Stopped states, the single (S) and double (D) tariff methods and the cross-over speed. It requires sealing, separated legal software, and an audit trail where "records may not be overwritten". Installed error limits: 2% on distance, 0.2% on time. | [OIML R21](https://www.nist.gov/system/files/documents/pml/wmd/OIML-R21.pdf) |
| Meter verification | Abu Dhabi verifies every licensed meter: QCC certifies, ADNOC Distribution inspects and labels, then 5 to 10% are spot-checked each year. | [ITC](https://admobility.gov.ae/en/news/taxi-meter-verification) |
| Dubai fare rules | Fare = start fare + km charge + waiting time + Sharjah entry fee + Port Rashid fee + Salik + Darb. Start fares are fixed by time band and booking type, and tolls are billed to the rider. | [RTA](https://www.rta.ae/wps/portal/rta/ae/home/promotion/taxi-fare) |
| Software meters elsewhere | Curb sells its Dash GPS meter as "Weights and Measures-Approved" and NTEP-certified in the US. Washington DC's smartphone meter needs no annual calibration. | [Curb](https://gocurb.com/fleet/digital-meter), [DC DFHV](https://dfhv.dc.gov/node/1135431) |
| Distraction | AED 800 and 4 black points for using a phone while driving. | [Gulf News](https://gulfnews.com/uae/uae-648000-drivers-fined-for-risking-lives-by-using-phones-in-2024-1.500092065) |
| Driver hours | Dubai's meter gives a 90-minute flexible break and blocks hails in the last 45 minutes of a shift. Shifts are a fixed 12 hours. | [Gulf News](https://gulfnews.com/uae/transport/smart-taxi-meters-with-a-raft-of-new-features-in-dubai-1.2063977), [The National](https://www.thenationalnews.com/news/uae/2026/03/27/dubais-taxi-drivers-share-their-stories-and-future-dreams) |
| Personal data | Federal Decree-Law 45 of 2021 bars processing personal data without consent, with exceptions. Dubai Data Law 26 of 2015 also applies. Cameras and location trails need a privacy design from day one. | [u.ae](https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws) |
| Apple | Each CarPlay category needs its own entitlement, reviewed by Apple. | [Apple](https://developer.apple.com/carplay/) |

**Open questions for RTA, ITC and SRTA:**

- [ ] What approval path covers a third-party driver app beside the certified meter?
- [ ] Is there a data interface to read the meter's state and fare?
- [ ] Could a GPS software meter ever be approved, as in the US?
- [ ] What type approval applies to in-car radio hardware?

## Competitors and comparables

The strongest competitor is the incumbent stack itself. The best partners are certified meter makers and the e-hail platforms.

| Player | What it offers | Role for Mishwar |
| --- | --- | --- |
| [RTA smart meter system](https://gulfnews.com/uae/transport/smart-taxi-meters-with-a-raft-of-new-features-in-dubai-1.2063977) | Fleet-wide connected meter with Salik, Makani and shift rules | The system any product must plug into |
| [DTC with Kia PV5](https://gulfnews.com/uae/transport/dubais-new-electric-taxis-let-passengers-talk-to-drivers-in-any-language-1.500307202) | Meter, infotainment, translation, payments, e-hail link and four cameras in one in-dash system | Proof of demand; not a first customer |
| [Hala, S'hail, Bolt, Zed and the DTC app](https://gulfnews.com/uae/transport/rta-revises-dubai-taxi-fares-whats-changing-for-app-users-all-you-must-know-1.500335199); Yango and Uber in [Sharjah](https://sharjah24.ae/en/Articles/2026/08/17/SRTA-transport-services-benefit-25-7-million-in-first-half-of-2026) | Taxi e-hail apps with their own driver apps | Job-feed partners; could ship driver tools themselves |
| [Binary Media](https://mediaoffice.ae/en/news/2024/march/19-03/rta-rolls-out-in-car-interactive-screens) | 4,500 rider screens with content and offers | Ad-revenue partner, or rival for the rear screen |
| [Curb](https://gocurb.com/fleet/digital-meter) (US) | Certified GPS meter on Android or the driver's own phone, plus payments | Proof that a software meter can be certified |
| [MSI MS768](https://acs.msi.com/product/TAXI-Dispatch-Tablet-MS768) and other dispatch tablets | LTE, GNSS with dead reckoning, rated -20 to 60°C | Off-the-shelf hardware to run our software |
| [Apollo Go, WeRide, Pony.ai](https://mediaoffice.ae/en/news/2026/august/19-08/dubai-accelerates-autonomous-mobility-as-robotaxi-hits-4-million-km) | Robotaxis booked through Uber and Apollo Go | A later market for a rider-side OS |

No one offers an OEM-neutral taxi OS tuned to UAE tariffs, tolls and e-hail partners for the franchise operators. That gap is the opening.

## Product definition

Mishwar has three driver-facing surfaces and one rider surface, and it reads the certified meter instead of computing the legal fare. The prototype covers every MVP row below.

| Module | What it does | Surface | Phase |
| --- | --- | --- | --- |
| Meter view | Live fare, distance, time, waiting and tolls from the certified meter; For Hire, Hired and Stopped states | Head unit, CarPlay (10-second refresh), rider screen | MVP (simulated) |
| Tariff engine | Start fares by band and booking type, per-km and waiting charges, minimum fares, Salik; used to simulate and to cross-check meter data | Cloud and prototype | MVP |
| Job inbox | One queue for street hails, operator dispatch and partner apps, with accept and decline | Head unit, CarPlay list and alert | MVP (simulated) |
| Navigation hand-off | One tap opens Apple Maps, Google Maps or Waze at the pickup or drop-off | Head unit, CarPlay | MVP |
| Driver identity | Name, photo, permit number, languages and rating shown to the rider | Rider screen | MVP |
| Payment and e-receipt | Card, Apple Pay, Nol or cash; QR code opens the itemised receipt | Rider screen | MVP (simulated) |
| Shift and breaks | 12-hour shift clock, break allowance, end-of-shift lock, revenue against target | Head unit, CarPlay | MVP |
| Silent SOS | Press and hold to alert the control centre; the rider screen does not change | Head unit | MVP |
| Arabic and English rider screen | Full right-to-left layout | Rider screen | MVP |
| Audit trail | Append-only meter events with sequence numbers | Head unit, cloud | MVP |
| Fleet console | Live map, trips, compliance exports for the regulator | Web | Pilot |
| Real meter link | Read state and fare from one certified meter vendor | Head unit | Pilot |
| Driver languages | Urdu, Hindi, Bengali and more for the driver UI | Head unit | Pilot |
| Live translation | Speech translation between rider and driver | Both | Later |
| Camera and fatigue alerts | Driver-monitoring alerts feed the safety screen | Head unit, cloud | Later |
| Rider-screen media | Content and ads with a media partner | Rider screen | Later |

The prototype is at [hasanakel.github.io/taxi-os](https://hasanakel.github.io/taxi-os/) and its code at [github.com/HasanAkel/taxi-os](https://github.com/HasanAkel/taxi-os).

## Architecture and technology

```mermaid
flowchart LR
  subgraph Taxi["In the taxi"]
    M["Certified meter<br/>partner, sealed<br/>sets the legal fare"]
    H["Head unit (driver OS)<br/>Android, fitted at upfit"]
    C["CarPlay companion<br/>driver's iPhone, 10 s refresh"]
    R["Rider screen<br/>fare, ID, payment, receipt"]
  end
  subgraph Cloud["Mishwar cloud"]
    D["Dispatch connectors<br/>operator, partner apps"]
    T["Trip records<br/>append-only, signed"]
    P["Payments and console<br/>acquirer, operator, regulator feeds"]
  end
  M -- "fare and state, read-only" --> H
  M --> C
  M --> R
  D -- jobs --> H
  C -- events --> T
  R -- payments --> P
```

The meter feeds every driver and rider screen read-only, and the cloud only stores, routes and reports. That split keeps Mishwar outside metrology certification. Navigation hands off to Apple Maps, Google Maps or Waze, and SOS goes to the operator's control centre.

| Part | First implementation |
| --- | --- |
| Head unit app | Kotlin and Jetpack Compose on an Android head unit; rider screen on a second display |
| CarPlay companion | Swift, CarPlay templates, driving-task entitlement (scaffold in the repo, not yet compiled) |
| Fare engine | JavaScript, 21 unit tests; tariffs as data with sources; used to simulate and cross-check meter data |
| Trip records | Postgres with an append-only events table, hosted in the UAE |
| Prototype | Plain HTML, CSS and JavaScript; one simulation drives all three screens; Playwright tests |

## Business model and unit economics

Software per taxi per month is the core line; every price below is an assumption to test in operator interviews.

| Revenue line | How it works | Working assumption |
| --- | --- | --- |
| Software | Per taxi per month, covering driver OS, rider screen and console | AED 150 to 250 |
| Hardware | Head unit and rider screen, sold at a margin or supplied by a partner | Partner-supplied during the pilot |
| Payments | Share of processing fees through a licensed acquirer | To negotiate |
| Rider-screen media | Revenue share with a media partner such as the one running 4,500 Dubai screens | Later phase |

- **Scale check:** 1,000 taxis at AED 200 a month is AED 2.4 million a year. All 25,000 taxis in the three emirates at the same price is AED 60 million a year, the ceiling.
- **Budget benchmark:** Dubai's 2018 smart-meter programme cost AED 68.8 million for about 10,550 taxis, roughly AED 6,500 per taxi ([Gulf News](https://gulfnews.com/uae/transport/smart-taxi-meters-with-a-raft-of-new-features-in-dubai-1.2063977)). Operators and regulators do budget for in-car systems.
- **Fare base:** about AED 4.8 billion a year flows through Dubai taxi meters (derived from DTC's AED 2.14 billion at 45% share). A 1% payment share would be worth about AED 48 million if every fare went through us, which none will.
- **Main cost drivers:** hardware and installation, support per car, the meter partner's fee, payment processing, cloud hosting in the UAE.

## Go-to-market and pilot plan

The route in is one franchise operator and one certified-meter partner, reached through a student accelerator rather than a cold tender.

1. **Validate, Dec 2026 to Feb 2027.** Interview 15 drivers and 3 to 5 operators: Dubai's Kabi, Metro, Arabia and National, then Sharjah and Ajman. Request Apple's driving-task entitlement.
2. **Join an accelerator.** Sheraa's Startup Dojo is a 12-week programme open to students across UAE universities. It offers co-working at AUS, mentors, over AED 3 million in perks and grants for the top three ([Tribune/WAM](https://www.tribuneindia.com/news/world/sheraas-startup-dojo-2025-expands-nationwide-with-record-applications)).
3. **Build the pilot-ready MVP, Mar to Jun 2027.** Android head unit app, CarPlay companion, read-only link to one certified meter, rider screen, e-receipts and fleet console v0. Run it on 5 sandbox cars.
4. **Pilot, Jul to Dec 2027.** 20 to 50 taxis with one operator. Measure devices per car, driver taps per trip, complaints, payment mix and uptime against control cars.
5. **Scale, 2028.** More UAE operators, then the first GCC city.

**Other doors:** RTA's Dubai World Challenge for Self-Driving Transport admits local academic teams and offers USD 1.2 million in prizes ([RTA](https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/opening-registration-for-dubai-world-challenge-for-self-driving-transport-2027)). The 2027 edition's finalists are already chosen, so the rider-side OS for robotaxis is a pitch for the next edition.

## Risks and mitigations

The two risks that could end the project are regulatory: meter approval and Apple's entitlement. The design keeps both off the critical path.

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Apple refuses the driving-task entitlement | Medium | Medium | The head unit is the core product; CarPlay is a bonus screen |
| Regulators won't accept a third-party app beside the meter | Medium | High | Read a certified meter, never set fares, start the conversation in phase 0 |
| DTC or meter vendors bundle the same features | High | Medium | Stay OEM-neutral and cheaper for the operators that are not DTC |
| E-hail platforms won't share job feeds | High | Medium | Start with street hails and operator dispatch; add partners one at a time |
| Slow procurement | High | Medium | Pilot through an accelerator or sandbox; keep costs low |
| Dashboard heat kills hardware | Medium | Medium | Automotive-grade units rated to 60°C, such as MSI's MS768 |
| Privacy breach from cameras or location data | Low | High | Consent, retention limits, UAE hosting under Federal Decree-Law 45 of 2021 |
| Robotaxis shrink the driver market | Low before 2030 | Medium | 25% of trips by 2030 still leaves most trips with drivers; rider-side OS serves robotaxis too |

## Self-review: what testing changed

Testing changed the concept, the code and the layout. 21 fare-engine unit tests and 50+ browser checks now pass, and every number on screen reconciles with the tariff.

**Concept changes after research**

- From "an OS that plugs into CarPlay" to a head-unit OS with CarPlay as one screen. Apple's 10-second refresh rule rules out a live meter on CarPlay, and driving-task apps cannot draw maps.
- From "our own meter" to reading a partner's certified meter. OIML R21 and Abu Dhabi's verification regime make a home-made meter a year-two question at best.
- From "sell to Dubai Taxi" to franchise operators first, since DTC is building its own integrated system.

**Bugs found by testing and fixed**

| Found by | Problem | Fix |
| --- | --- | --- |
| Browser test | The Salik notification covered the Stop meter button | Moved it over the map and made it pass touches through |
| Browser test | CSS overrode the hidden attribute, so an invisible CarPlay layer blocked the SOS button | Global rule that hidden always hides |
| Screenshot review | Stopped screen's Cash received button was cut off | Compact meter card outside a trip; a shorter breakdown |
| Screenshot review | Map labels clipped at the edge or crossing the route | Repositioned labels; gate names set beside the road |
| Screenshot review | Durations like 14:19 read as clock times | Now written as 14m 19s, and in Arabic units on the Arabic screen |
| Screenshot review | Arabic screen showed Latin "km" in reverse order | Arabic units on the Arabic screen |
| Test design | Clipping was only caught by eye | Added an automatic overflow check on every screen and state |

**Checks that now pass**

- Fare totals reconcile: a 23.8 km Marina to Downtown app booking with two Salik gates comes to about AED 70, in line with Gulf News's typical Dh60 to 70 for a similar 20 km trip.
- Start fares match the RTA table in all four test scenarios (AED 9, 13, 13 and 10).
- CarPlay values hold for 10 seconds, then refresh.
- The e-receipt matches the meter, and the receipt page escapes injected HTML.
- The audit trail is append-only.
- The layout works at 390, 820 and 1280 px.

**Not yet verified:** the Swift CarPlay scaffold has not been compiled (no Xcode here), and the per-km rate is a demo value until the RTA's current month is confirmed.

## Roadmap and team workstreams

```mermaid
flowchart LR
  A["0. Validate<br/>Dec 2026 to Feb 2027<br/>15 driver interviews, 3 to 5 operators"] -- "Gate: pilot letter from an operator" --> B["1. Pilot-ready MVP<br/>Mar to Jun 2027<br/>head unit, CarPlay, meter link, 5 cars"]
  B -- "Gate: 5 cars run a full shift" --> C["2. Pilot<br/>Jul to Dec 2027<br/>20 to 50 taxis with one operator"]
  C -- "Gate: operator wants to pay" --> D["3. Scale<br/>2028<br/>more UAE operators, first GCC city"]
```

Phase 0 is running now. Each of the six people owns one workstream, and the first tasks are open as [GitHub issues](https://github.com/HasanAkel/taxi-os/issues).

| Workstream | Scope | Owner |
| --- | --- | --- |
| 1. Product, research and partnerships | Interviews, operator and regulator meetings, pitch, Sheraa application | Salim |
| 2. iOS and CarPlay | Build the Swift scaffold, CarPlay Simulator, entitlement request | To pick at kick-off |
| 3. Android head unit and rider screen | Driver OS app, second-display rider screen, hardware choice | To pick at kick-off |
| 4. Meter and fare engine | Meter vendor interface, Sharjah and Ajman tariffs, Salik rules | To pick at kick-off |
| 5. Cloud and fleet console | Trip records, payments partner, console | To pick at kick-off |
| 6. Design, research ops and localization | Usability tests, Urdu, Hindi, Bengali and Arabic strings | To pick at kick-off |

## Sources

All pages were opened on 13 December 2026.

**Market**

- [Dubai taxi and limousine sectors in 2025](https://mediaoffice.ae/en/news/2026/march/03-03/dubai-taxi-and-limousine-sectors-record-majo), Dubai Media Office, 3 Mar 2026
- [DTC FY2025 results](https://www.dubaitaxi.ae/en/post/dtc-delivers-strong-fy-2025-revenue-growth-of-13-yoy-to-aed-2-47-billion---ebitda-increased-12-to-aed-652-million), Dubai Taxi Company, 23 Feb 2026
- [Dubai's taxi drivers share their stories](https://www.thenationalnews.com/news/uae/2026/03/27/dubais-taxi-drivers-share-their-stories-and-future-dreams), The National, 27 Mar 2026
- [Abu Dhabi taxis go green as hybrid and electric fleet hits 99%](https://gulfnews.com/uae/abu-dhabi/abu-dhabi-taxis-go-green-as-hybrid-and-electric-fleet-hits-99-1.500732374), Gulf News, Nov 2026
- [SRTA transport services in H1 2026](https://sharjah24.ae/en/Articles/2026/08/17/SRTA-transport-services-benefit-25-7-million-in-first-half-of-2026), Sharjah24, 17 Aug 2026
- [Commercial autonomous taxi operations](https://mediaoffice.ae/en/news/2026/march/30-3/rta-launches-commercial-operations-involving-autonomous-taxis), Dubai Media Office, 30 Mar 2026
- [Robotaxi hits 4 million km](https://mediaoffice.ae/en/news/2026/august/19-08/dubai-accelerates-autonomous-mobility-as-robotaxi-hits-4-million-km), Dubai Media Office, 19 Aug 2026
- [25% of trips autonomous by 2030](https://www.khaleejtimes.com/uae/dubai-rta-driverless-rides), Khaleej Times, 6 Jul 2025

**In-taxi technology**

- [Smart taxi meters with new features](https://gulfnews.com/uae/transport/smart-taxi-meters-with-a-raft-of-new-features-in-dubai-1.2063977), Gulf News, 2018
- [Smart meter and digital roof sign](https://khaleejtimes.com/uae/smart-meter-digital-roof-sign-dubai-taxis-to-be-digitalised-as-rta-rolls-out-new-features), Khaleej Times, 14 Oct 2022
- [Nol and credit card payment in all taxis](https://gulfnews.com/uae/you-can-now-pay-taxi-fare-by-nol-card-credit-card-as-nfc-technology-in-all-taxis-1.63347307), Gulf News, 2019
- [In-car interactive screens](https://mediaoffice.ae/en/news/2024/march/19-03/rta-rolls-out-in-car-interactive-screens), Dubai Media Office, 19 Mar 2024
- [DTC's new electric taxis with live translation](https://gulfnews.com/uae/transport/dubais-new-electric-taxis-let-passengers-talk-to-drivers-in-any-language-1.500307202), Gulf News, 14 Oct 2025
- [Sharjah smart taxi pilot](https://www.khaleejtimes.com/uae/transport/uae-first-of-its-kind-smart-taxi-announced-to-monitor-drivers-reduce-meter-manipulation?amp=1), Khaleej Times, 4 Aug 2022
- [RTA's 28 taxi initiatives](https://www.mediaoffice.ae/en/news/2025/october/06-10/rta-rolls-out-28-initiatives-to-advance-dubai-taxi-services), Dubai Media Office, 6 Oct 2025

**Fares and regulation**

- [RTA taxi fares](https://www.rta.ae/wps/portal/rta/ae/home/promotion/taxi-fare), RTA, undated
- [RTA revises Dubai taxi fares for app users](https://gulfnews.com/uae/transport/rta-revises-dubai-taxi-fares-whats-changing-for-app-users-all-you-must-know-1.500335199), Gulf News, 6 Nov 2025
- [New taxi fare structure and peak rates](https://www.khaleejtimes.com/uae/transport/dubai-rta-new-taxi-fare-hike-minimum-charge-peak-hour-rates), Khaleej Times, 5 Nov 2025
- [Abu Dhabi taxi fares](https://admobility.gov.ae/en/taxi-fares), Abu Dhabi Mobility, undated
- [Ajman taxi rate for December 2026](https://www.khaleejtimes.com/uae/transport/ajman-taxi-rate-december-2026-uae-fuel-prices-drop), Khaleej Times, 30 Nov 2026
- [Taxi meter verification service](https://admobility.gov.ae/en/news/taxi-meter-verification), Abu Dhabi Mobility, 7 Oct 2024
- [OIML R21 Taximeters, 2007 edition](https://www.nist.gov/system/files/documents/pml/wmd/OIML-R21.pdf), OIML via NIST
- [648,000 drivers fined for using phones in 2024](https://gulfnews.com/uae/uae-648000-drivers-fined-for-risking-lives-by-using-phones-in-2024-1.500092065), Gulf News, Apr 2025
- [UAE data protection laws](https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws), u.ae

**Platforms and comparables**

- [CarPlay for developers](https://developer.apple.com/carplay/), Apple
- [CarPlay Developer Guide](https://Developer.apple.com/carplay/documentation/CarPlay-App-Programming-Guide.pdf), Apple, Oct 2026
- [Car app quality guidelines](https://developer.android.com/docs/quality-guidelines/car-app-quality?hl=en), Android, Sep 2026
- [Curb digital meter](https://gocurb.com/fleet/digital-meter), Curb
- [Digital taxicab solution features](https://dfhv.dc.gov/node/1135431), DC Department of For-Hire Vehicles
- [MSI MS768 taxi dispatch tablet](https://acs.msi.com/product/TAXI-Dispatch-Tablet-MS768), MSI
- [Sheraa's Startup Dojo 2025](https://www.tribuneindia.com/news/world/sheraas-startup-dojo-2025-expands-nationwide-with-record-applications), Tribune via WAM, 19 Apr 2025
- [Dubai World Challenge for Self-Driving Transport 2027](https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/opening-registration-for-dubai-world-challenge-for-self-driving-transport-2027), RTA, 16 Jun 2026
