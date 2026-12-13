# Architecture

Mishwar reads a certified meter and shows its data on three kinds of screen, backed by a fleet cloud. It never computes the legal fare in production: the sealed meter does.

```mermaid
flowchart LR
  subgraph Car["In the taxi"]
    M["Certified meter module<br/>(partner, sealed)"]
    H["Mishwar head unit<br/>Android, fitted at upfit"]
    C["CarPlay companion<br/>driver's iPhone"]
    R["Rider screen + payment terminal"]
  end
  subgraph Cloud["Mishwar cloud"]
    T["Trip and meter records<br/>append-only"]
    D["Dispatch connectors<br/>operator, partner apps"]
    P["Payments via acquirer"]
    O["Fleet console"]
    G["Regulator feeds<br/>RTA, ITC, SRTA"]
  end
  X["Maps apps<br/>Apple Maps, Google Maps, Waze"]
  M -- "state + fare (read-only)" --> H
  M -- "state + fare (read-only)" --> C
  H --> R
  H <--> T
  C <--> T
  D --> H
  D --> C
  R --> P
  T --> O
  T --> G
  H -- "hand-off" --> X
  C -- "hand-off" --> X
```

## Components

| Component | Responsibility | First implementation |
| --- | --- | --- |
| Meter module | Legal fare, sealed and verified; OIML R21 states For Hire, Hired, Stopped | Partner device; we read it over Bluetooth LE or the vendor's cloud API |
| Head unit app | The driver OS: meter view, map, job inbox, shift, driver card, SOS | Android head unit app (Kotlin); the web prototype is the UX reference |
| CarPlay companion | Driving-task templates; 10-second refresh; hand-off to Maps | `ios/` Swift scaffold |
| Rider screen | Driver identity, live fare, route, tolls, pay, QR e-receipt, English and Arabic | Second display on the head unit, or a rear tablet |
| Trip records | Append-only log of meter events per trip; signed; exportable | Postgres with an append-only table, or an event store |
| Dispatch connectors | One inbox: operator dispatch first, partner apps as APIs allow | Adapter per source |
| Payments | Card, Apple Pay and Nol through a licensed acquirer; never store card data | Acquirer SDK on the rider terminal |
| Fleet console | Live map, trips, compliance, exports for the regulator | Web app |

## Rules the design follows

1. **The meter decides.** Our software shows the fare and records it. It does not change it. The prototype's fare engine exists to simulate and to cross-check meter data.
2. **Append-only records.** Meter events get sequence numbers and are never edited or removed (OIML R21: "records may not be overwritten").
3. **CarPlay within Apple's rules.** Templates only, no custom map, data refreshed at most every 10 seconds, 2 to 3 templates deep, nothing to set up in the car.
4. **Hands-free first.** Big targets of 64 px or more, one tap per step, voice later. Phone use while driving costs AED 800 and 4 black points.
5. **Privacy by design.** Under Federal Decree-Law 45 of 2021: rider data only with consent or a legal basis, cameras and location retained for set periods, hosting in the UAE.
6. **Silent safety.** SOS never changes the rider screen.

## The fare engine (`packages/fare-engine`)

- `createMeter(tariff)` returns a meter with `hire`, `tick`, `addToll`, `addSurcharge`, `stop`, `pay`, `clear`, `snapshot` and `events`.
- Money is integer fils. Time bands are calendar-day bands in UAE time (UTC+4).
- Waiting uses OIML R21 single application (S): time is charged below the cross-over speed and distance above it. Double application (D) is available.
- Tariffs are data (`src/tariffs.js`) with sources and written assumptions. Add an emirate by adding a tariff and its tests.
