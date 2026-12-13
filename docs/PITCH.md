# Mishwar pitch

*One screen and one brain for every UAE taxi.* Working name; numbers are sourced in [RESEARCH.md](RESEARCH.md), and anything marked "assumption" still has to be validated.

## 1. The problem

A UAE taxi runs on a stack of separate boxes from separate suppliers:

- a certified meter,
- a dispatch tablet,
- e-hail apps on phones,
- a card terminal,
- a rider screen,
- and, in new models, cameras.

Drivers juggle them through fixed 12-hour shifts, in a country where using a phone while driving costs AED 800 and 4 black points. 648,631 such violations were issued in 2024. Operators buy and maintain every box, and the data sits in silos. Riders want a fare they can follow, the driver's identity, any payment method, a receipt and help across languages.

## 2. The market

| | Dubai | Abu Dhabi | Sharjah |
| --- | --- | --- | --- |
| Taxis | 14,476 (2025) | 6,147+ (Nov 2026) | 4,439 (H1 2026) |
| Volume | 120.1M trips, 209M passengers (2025) | 60M+ passenger journeys (2025) | 12.9M trips (H1 2026) |
| Operators | DTC (45% share) + Kabi, Metro, Arabia, National | ITC-licensed operators | SRTA franchise sector |

- **Money:** Dubai Taxi Company earned AED 2.14 billion from taxis in 2025 at a 45% share. That implies about AED 4.8 billion a year in Dubai taxi fares (our derivation).
- **Trend:** app bookings are 45% of Dubai taxi trips. Fleets are renewing as hybrids and EVs, so new in-dash hardware goes in anyway.
- **Robotaxis** started commercial service in Dubai on 30 March 2026, against a target of 25% of trips autonomous by 2030. Every robotaxi still needs a rider-side OS.

## 3. The solution

Mishwar is an OEM-neutral taxi platform with four parts:

1. **Driver OS** on an in-dash Android head unit fitted at upfit. It shows the live meter, a map, one inbox for every booking source, shift and break timers, the driver's identity and silent SOS.
2. **CarPlay companion** for drivers who bring an iPhone, within Apple's driving-task rules: templates only, maps by hand-off, data refreshed every 10 seconds.
3. **Rider screen.** It shows the driver's identity, the live fare with its rates, the route and tolls. The rider pays on the screen and scans a QR code for the e-receipt, in English or Arabic.
4. **Fleet cloud.** It covers the operator console, dispatch connectors, payments, and data feeds for RTA, ITC or SRTA.

The certified meter stays a partner's sealed module. Mishwar reads it and never sets the fare, which keeps us out of metrology certification in year one.

## 4. Demo

The clickable prototype (https://hasanakel.github.io/taxi-os/) runs a full trip:

1. A booking arrives, and the driver accepts it.
2. The driver goes to pickup and starts the meter.
3. Salik gates are added automatically, and stop-and-go traffic is charged as waiting time.
4. The driver stops the meter, the rider pays by card on the rear screen and scans the e-receipt.

The same trip also runs in a CarPlay view that follows Apple's rules. A tested fare engine sits underneath: Dubai and Abu Dhabi tariffs, OIML R21 waiting logic, minimum fares and an append-only audit trail.

## 5. Why now

- **The incumbent proved the idea.** Dubai Taxi Company's new Kia PV5 taxis put translation, the meter, payments, an e-hail link "so no extra devices are needed" and four cameras into one in-dash system (Oct 2025). The other operators need the same thing without building it themselves.
- **Fleet renewal is underway.** Dubai is 90% hybrid or electric, and Sharjah plans to be fully hybrid by 2027. New head units go in either way.
- **Robotaxis create a new buyer** for rider-side software in the same city.

## 6. Business model (assumptions to validate)

| Revenue line | How | Assumption |
| --- | --- | --- |
| Software | Per taxi per month | AED 150 to 250 |
| Hardware | Head unit + rider screen, sold at a margin or via a partner | Partner-supplied in the pilot |
| Payments | Share of processing fees through an acquirer | To negotiate |
| Rider-screen ads | Revenue share with a media partner | Market exists (4,500 Dubai screens) |

- **Scale check:** 1,000 taxis × AED 200 × 12 = AED 2.4 million a year. All 25,000 taxis in the three emirates at the same price = AED 60 million a year, the ceiling.
- **Budget benchmark:** Dubai's 2018 smart-meter roll-out cost AED 68.8 million for about 10,550 taxis, roughly AED 6,500 per taxi. Operators and regulators do pay for in-car systems.

## 7. Competition

| Player | Strength | Our angle |
| --- | --- | --- |
| RTA meter system and its vendors | Certified, installed fleet-wide | We plug into it instead of replacing it |
| DTC + Kia PV5 | Integrated, well funded | DTC builds its own; we serve everyone else |
| E-hail apps (Hala, Bolt, Uber, Yango) | Demand and driver apps | We merge their feeds into one inbox (needs their APIs) |
| Rider-screen media (Binary Media) | Content and ads | Partner, not rival |
| Software meters abroad (Curb, US) | Certified GPS meter | Proof the model works; not in the UAE |

## 8. Go-to-market

1. **Validate (Dec 2026 to Feb 2027).** Interview 15 drivers and 3 to 5 operators: franchise operators in Dubai, then Sharjah and Ajman. Request Apple's driving-task entitlement. Apply to Sheraa's Startup Dojo, which hosts founders at AUS.
2. **Pilot-ready MVP (Mar to Jun 2027).** Android head unit app, CarPlay companion, a read-only link to one certified meter, rider screen and e-receipts. Run it on 5 sandbox cars.
3. **Pilot (Jul to Dec 2027).** 20 to 50 taxis with one operator. Measure devices per car, driver taps per trip, complaints, payment mix and uptime.
4. **Scale (2028).** Grow in the UAE, then add the first GCC city.

## 9. Risks we take seriously

| Risk | Mitigation |
| --- | --- |
| Apple refuses the driving-task entitlement | The head unit is the core product; CarPlay is optional |
| Meter approval and regulator acceptance | Read a certified meter; never set fares; open the conversation early |
| Incumbents bundle the same features | Be OEM-neutral and cheaper for operators who are not DTC |
| E-hail platforms won't share job feeds | Start with operator dispatch and street hails; add partners one by one |
| Slow government and operator procurement | Pilot through an accelerator or sandbox; keep burn low |
| Heat, uptime, privacy | Automotive-grade hardware rated to 60°C; privacy design under the PDPL |

## 10. Team and asks

Six people, AUS students plus one outside collaborator, across product, iOS/CarPlay, Android head unit, meter and fare engine, cloud, and design and localization. See [CONTRIBUTING.md](../CONTRIBUTING.md).

**Asks:**

- introductions to franchise taxi operators,
- a conversation with RTA, ITC or SRTA innovation teams,
- a certified-meter partner,
- a place in Sheraa's programme or a similar one,
- a small grant for pilot hardware.

## Verdict, for the team

Doable as a student startup up to a funded pilot, and useful, because the device sprawl and the fines are real. It does not work as a CarPlay-only OS. Build the head unit and the platform, and treat CarPlay as a bonus screen.
