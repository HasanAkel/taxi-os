# Regulation and approvals

The meter is the regulated part, so in year one Mishwar reads a certified meter instead of replacing it. Sources are in [RESEARCH.md](RESEARCH.md).

| Area | What applies | What we do |
| --- | --- | --- |
| Taximeter standard | OIML R21 (2007): For Hire, Hired and Stopped states; single (S) and double (D) tariff methods; sealing; separated legal software; audit trail where "records may not be overwritten"; installed error limits of 2% on distance and 0.2% on time | Read a certified meter; mirror its states; keep an append-only log |
| Meter verification | Abu Dhabi verifies every licensed meter: QCC certifies, ADNOC Distribution inspects and labels, then 5 to 10% are spot-checked each year | Never touch the meter's seal or settings |
| Dubai fares | Fare = start fare + km charge + waiting time + Sharjah entry fee + Port Rashid fee + Salik + Darb. Start fares are fixed by time band and booking type; tolls are billed to the rider | Encode tariffs as data with sources; confirm with RTA |
| Distraction | AED 800 and 4 black points for phone use while driving | One tap per step; CarPlay templates; no typing while moving |
| Driver hours | Dubai's meter gives a 90-minute flexible break and blocks hails in the last 45 minutes of a shift; shifts are a fixed 12 hours | Shift timer, break tracking, end-of-shift lock |
| Personal data | Federal Decree-Law 45 of 2021: no processing without consent, with exceptions; Dubai Data Law 26 of 2015 | Consent and retention rules; UAE hosting; minimal rider data |
| Apple CarPlay | Driving-task entitlement, reviewed by Apple | Apply early; the head unit does not depend on it |

## Open questions for RTA, ITC and SRTA

- [ ] What approval path covers a third-party driver app beside the certified meter?
- [ ] Is there a data interface to read the meter's state and fare?
- [ ] Could a GPS software meter ever be approved, as Curb's is in the US?
- [ ] What type approval applies to in-car radio hardware?
- [ ] How should Salik be billed in taxis: a flat AED 4 per gate, or Salik's variable time-of-day rates?
- [ ] What is the Sharjah entry fee for Dubai taxis?
