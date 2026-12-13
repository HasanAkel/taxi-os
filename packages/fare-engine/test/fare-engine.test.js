'use strict';
// Run with: node --test packages/fare-engine/test/
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../src/fare-engine.js');
const { DUBAI_RTA, ABU_DHABI_ITC } = require('../src/tariffs.js');

// UAE local time (UTC+4). 13 Dec 2026 is a Sunday, so 14 Dec is a Monday.
const uae = (local) => new Date(local + ':00+04:00');
const MON = '2026-12-14';
const THU = '2026-12-17';
const FRI = '2026-12-18';
const SAT = '2026-12-19';
const SUN = '2026-12-20';

/** Drive the meter in 1-second ticks at a constant speed. */
function drive(meter, startMs, seconds, speedKmh) {
  let t = startMs;
  const perSecondM = (speedKmh * 1000) / 3600;
  for (let i = 0; i < seconds; i++) {
    t += 1000;
    meter.tick(t, perSecondM);
  }
  return t;
}

test('street-hail start fare switches at 06:00 and 22:00', () => {
  const at = (hhmm) => F.resolveStartFare(DUBAI_RTA, 'street', uae(`${MON}T${hhmm}`)).fils;
  assert.equal(at('05:59'), 550);
  assert.equal(at('06:00'), 500);
  assert.equal(at('21:59'), 500);
  assert.equal(at('22:00'), 550);
  assert.equal(at('00:00'), 550);
});

test('app-booking start fares follow the RTA weekday, Friday and weekend bands', () => {
  const at = (day, hhmm) => F.resolveStartFare(DUBAI_RTA, 'ehail', uae(`${day}T${hhmm}`)).fils;
  // Monday to Thursday
  assert.equal(at(MON, '05:59'), 1000);
  assert.equal(at(MON, '07:59'), 900);
  assert.equal(at(MON, '08:00'), 1300);
  assert.equal(at(MON, '09:59'), 1300);
  assert.equal(at(MON, '10:00'), 900);
  assert.equal(at(MON, '16:00'), 1300);
  assert.equal(at(MON, '20:00'), 900);
  assert.equal(at(THU, '22:30'), 1000);
  // Friday: evening peak runs to midnight
  assert.equal(at(FRI, '15:59'), 900);
  assert.equal(at(FRI, '22:30'), 1300);
  assert.equal(at(FRI, '03:00'), 1000);
  // Weekend
  assert.equal(at(SAT, '10:00'), 900);
  assert.equal(at(SAT, '16:00'), 1300);
  assert.equal(at(SUN, '02:00'), 1000);
});

test('airport start fare depends on the vehicle', () => {
  const t = uae(`${MON}T14:00`);
  assert.equal(F.resolveStartFare(DUBAI_RTA, 'airport', t).fils, 2000);
  assert.equal(F.resolveStartFare(DUBAI_RTA, 'airport', t, 'standard').fils, 2000);
  assert.equal(F.resolveStartFare(DUBAI_RTA, 'airport', t, 'van').fils, 2500);
});

test('unknown booking type is rejected', () => {
  assert.throws(() => F.resolveStartFare(DUBAI_RTA, 'helicopter', uae(`${MON}T14:00`)), /no start fares/);
});

test('cross-over speed is time tariff over distance tariff (OIML R21 2.3.1.2)', () => {
  // AED 0.50/min = AED 30/h; AED 30 / AED 2.14 per km = 14.02 km/h
  assert.ok(Math.abs(F.crossoverKmh(DUBAI_RTA) - 14.0187) < 0.001);
});

test('single application charges distance when fast and time when slow', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  let t = drive(m, t0, 60, 60); // 1 km at 60 km/h
  let s = m.snapshot(t);
  assert.equal(s.chargedDistanceM, 1000);
  assert.equal(s.distanceFils, 214);
  assert.equal(s.waitingSec, 0);
  t = drive(m, t, 120, 0); // 2 minutes stopped at a light
  s = m.snapshot(t);
  assert.equal(s.waitingSec, 120);
  assert.equal(s.waitingFils, 100);
  assert.equal(s.meterFils, 500 + 214 + 100);
  t = drive(m, t, 60, 10); // crawling below the cross-over speed: time, not distance
  s = m.snapshot(t);
  assert.equal(s.waitingSec, 180);
  assert.equal(s.chargedDistanceM, 1000);
  assert.equal(s.distanceM, 1167);
});

test('double application charges time and distance together', () => {
  const tariffD = Object.assign({}, DUBAI_RTA, { id: 'dubai-D', application: 'D' });
  const m = F.createMeter(tariffD);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  const t = drive(m, t0, 60, 60);
  const s = m.snapshot(t);
  assert.equal(s.distanceFils, 214);
  assert.equal(s.waitingFils, 50);
});

test('minimum fare applies at stop, not while the meter runs', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  const t = drive(m, t0, 60, 30); // 0.5 km
  const running = m.snapshot(t);
  assert.equal(running.meterFils, 500 + 107);
  assert.equal(running.totalFils, 607);
  const stopped = m.stop(t);
  assert.equal(stopped.minimumApplied, true);
  assert.equal(stopped.fareFils, 1200);
  assert.equal(stopped.totalFils, 1200);
});

test('app bookings use the AED 13 minimum', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'ehail' });
  const t = drive(m, t0, 30, 40);
  assert.equal(m.stop(t).fareFils, 1300);
});

test('tolls are added on top of the minimum fare', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  const t = drive(m, t0, 30, 40);
  m.addToll(t, { system: 'salik', gate: 'Al Barsha' });
  const s = m.stop(t);
  assert.equal(s.fareFils, 1200);
  assert.equal(s.extrasFils, 400);
  assert.equal(s.totalFils, 1600);
  assert.equal(s.extras[0].label, 'Salik · Al Barsha');
});

test('worked example: 20 km app booking, 5 minutes stopped, one Salik gate = AED 58.30', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:05`).getTime();
  m.hire(t0, { bookingType: 'ehail' }); // AED 9 off-peak start
  let t = drive(m, t0, 600, 60); // 10 km
  t = drive(m, t, 300, 0); // 5 minutes stopped
  m.addToll(t, { system: 'salik', gate: 'Al Safa' });
  t = drive(m, t, 600, 60); // 10 km
  const s = m.stop(t);
  assert.equal(s.startFils, 900);
  assert.equal(s.distanceFils, 4280);
  assert.equal(s.waitingFils, 250);
  assert.equal(s.totalFils, 5830);
  assert.equal(F.formatAED(s.totalFils), 'AED 58.30');
});

test('stopping counts idle time since the last tick as waiting', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  const s = m.stop(t0 + 90 * 1000);
  assert.equal(s.waitingSec, 90);
  assert.equal(s.waitingFils, 75);
});

test('fractional distances accumulate without rounding drift', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  let t = t0;
  for (let i = 0; i < 3; i++) {
    t += 20000;
    m.tick(t, 333.3); // 60 km/h
  }
  const s = m.snapshot(t);
  assert.equal(s.distanceFils, Math.round((999.9 * 214) / 1000));
});

test('the meter enforces For Hire -> Hired -> Stopped -> For Hire', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  assert.equal(m.state, 'FOR_HIRE');
  assert.doesNotThrow(() => m.tick(t0, 100)); // ignored while for hire
  assert.throws(() => m.stop(t0), /Cannot stop/);
  assert.throws(() => m.clear(t0), /Cannot clear/);
  m.hire(t0, { bookingType: 'street' });
  assert.throws(() => m.hire(t0), /Cannot hire/);
  assert.throws(() => m.pay(t0), /Cannot record payment/);
  m.stop(t0 + 60000);
  assert.throws(() => m.addToll(t0 + 60000, { system: 'salik' }), /only be added while HIRED/);
  m.pay(t0 + 70000, { method: 'card' });
  assert.throws(() => m.pay(t0 + 80000, { method: 'card' }), /already paid/);
  const finished = m.clear(t0 + 90000);
  assert.equal(finished.payment.method, 'card');
  assert.equal(m.state, 'FOR_HIRE');
  assert.equal(m.snapshot().totalFils, 0);
});

test('time cannot run backwards', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  m.tick(t0 + 5000, 50);
  assert.throws(() => m.tick(t0 + 1000, 10), /forward in time/);
});

test('audit trail is append-only and ordered', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  m.addToll(t0 + 1000, { system: 'salik', gate: 'Al Barsha' });
  m.stop(t0 + 2000);
  m.pay(t0 + 3000, { method: 'nol' });
  m.clear(t0 + 4000);
  const copy = m.events();
  assert.deepEqual(copy.map((e) => e.type), ['HIRED', 'TOLL', 'STOPPED', 'PAID', 'CLEARED']);
  assert.deepEqual(copy.map((e) => e.seq), [1, 2, 3, 4, 5]);
  copy[0].type = 'TAMPERED';
  copy.pop();
  const again = m.events();
  assert.equal(again[0].type, 'HIRED');
  assert.equal(again.length, 5);
});

test('surcharges need an amount, from the tariff or the caller', () => {
  const m = F.createMeter(DUBAI_RTA);
  const t0 = uae(`${MON}T14:00`).getTime();
  m.hire(t0, { bookingType: 'street' });
  assert.throws(() => m.addSurcharge(t0, { code: 'SHARJAH_ENTRY' }), /No amount configured/);
  const s = m.addSurcharge(t0, { code: 'SHARJAH_ENTRY', fils: 2000 });
  assert.equal(s.extrasFils, 2000);
  assert.equal(s.extras[0].label, 'Sharjah entry fee');
});

test('quoteFare estimates an offer with the minimum and tolls', () => {
  const q = F.quoteFare(DUBAI_RTA, { bookingType: 'ehail', at: uae(`${MON}T14:00`), distanceKm: 12.5, slowMinutes: 6, tollGates: 2 });
  assert.equal(q.startFils, 900);
  assert.equal(q.distanceFils, 2675);
  assert.equal(q.waitingFils, 300);
  assert.equal(q.fareFils, 3875);
  assert.equal(q.totalFils, 3875 + 800);
  const tiny = F.quoteFare(DUBAI_RTA, { bookingType: 'street', at: uae(`${MON}T14:00`), distanceKm: 0.3 });
  assert.equal(tiny.fareFils, 1200);
});

test('formatAED prints fils as dirhams', () => {
  assert.equal(F.formatAED(0), 'AED 0.00');
  assert.equal(F.formatAED(5), 'AED 0.05');
  assert.equal(F.formatAED(1234), 'AED 12.34');
  assert.equal(F.formatAED(1234, { bare: true }), '12.34');
  assert.equal(F.formatAED(1234, { lang: 'ar' }), '12.34 د.إ');
});

test('Abu Dhabi tariff: night app booking and AED 1.82 per km', () => {
  const m = F.createMeter(ABU_DHABI_ITC);
  const t0 = uae(`${SAT}T23:10`).getTime();
  m.hire(t0, { bookingType: 'ehail' });
  const t = drive(m, t0, 600, 60); // 10 km
  const s = m.stop(t);
  assert.equal(s.startFils, 1050);
  assert.equal(s.distanceFils, 1820);
  assert.equal(s.totalFils, 2870);
});

test('every published tariff has sources and covers all 24 hours every day', () => {
  const { all } = require('../src/tariffs.js');
  for (const tariff of all) {
    assert.ok(tariff.sources.length > 0, tariff.id + ' needs sources');
    for (const type of Object.keys(tariff.startFares)) {
      for (let day = 0; day < 7; day++) {
        // 14 Dec 2026 is Monday (1); walk a week in 30-minute steps
        const base = new Date(Date.UTC(2026, 11, 13 + day, 0, 0) - 4 * 3600 * 1000);
        for (let minute = 0; minute < 24 * 60; minute += 30) {
          const at = new Date(base.getTime() + minute * 60000);
          assert.doesNotThrow(() => F.resolveStartFare(tariff, type, at), `${tariff.id} ${type} day ${day} minute ${minute}`);
        }
      }
    }
  }
});
