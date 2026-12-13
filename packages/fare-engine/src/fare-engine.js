/*!
 * Mishwar fare engine
 * Taximeter logic for UAE taxis: start fares by time band and booking type,
 * distance and waiting charges (OIML R21 single or double application),
 * minimum fares, tolls and surcharges, and an append-only audit trail.
 *
 * Works in Node (require) and in the browser (window.MishwarFare).
 * Money is integer fils (1 AED = 100 fils). Times are Date objects or epoch ms.
 *
 * This is a prototype. A legal taximeter must be certified and sealed;
 * see docs/REGULATION.md before using this for real fares.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MishwarFare = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STATES = Object.freeze({ FOR_HIRE: 'FOR_HIRE', HIRED: 'HIRED', STOPPED: 'STOPPED' });

  function toMs(at) {
    if (at instanceof Date) return at.getTime();
    if (typeof at === 'number' && isFinite(at)) return at;
    if (typeof at === 'string') {
      var ms = Date.parse(at);
      if (!isNaN(ms)) return ms;
    }
    throw new TypeError('Expected a Date, epoch ms or ISO string, got ' + String(at));
  }

  function parseHHMM(text) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(text);
    if (!m) throw new Error('Bad time "' + text + '", expected HH:MM');
    var minutes = Number(m[1]) * 60 + Number(m[2]);
    if (minutes < 0 || minutes > 24 * 60) throw new Error('Time out of range: ' + text);
    return minutes;
  }

  /** Wall-clock day (0 = Sunday) and minute of day in the tariff's fixed UTC offset. */
  function localParts(at, utcOffsetMinutes) {
    var shifted = new Date(toMs(at) + (utcOffsetMinutes || 0) * 60000);
    return {
      day: shifted.getUTCDay(),
      minuteOfDay: shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
    };
  }

  function dayMatches(days, day) {
    if (days === undefined || days === 'all') return true;
    return days.indexOf(day) !== -1;
  }

  /**
   * Finds the start-fare rule for a booking type at a moment.
   * Rules are read as calendar-day bands [from, to) in local time.
   * A rule with a matching `vehicle` wins over a rule without one.
   */
  function resolveStartFare(tariff, bookingType, at, vehicle) {
    var rules = tariff.startFares && tariff.startFares[bookingType];
    if (!rules || !rules.length) {
      throw new Error('Tariff ' + tariff.id + ' has no start fares for booking type "' + bookingType + '"');
    }
    var p = localParts(at, tariff.utcOffsetMinutes);
    var generic = null;
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (!dayMatches(r.days, p.day)) continue;
      var from = parseHHMM(r.from);
      var to = parseHHMM(r.to);
      if (p.minuteOfDay < from || p.minuteOfDay >= to) continue;
      if (r.vehicle) {
        if (vehicle && r.vehicle === vehicle) return r;
      } else if (!generic) {
        generic = r;
      }
    }
    if (generic) return generic;
    throw new Error('No start-fare rule covers ' + new Date(toMs(at)).toISOString() + ' for "' + bookingType + '"');
  }

  /** Speed (km/h) at which time charging and distance charging earn the same. OIML R21 2.3.1.2. */
  function crossoverKmh(tariff) {
    var perKm = tariff.distance.perKmFils;
    var perMin = tariff.waiting.perMinFils;
    if (!perKm) return Infinity;
    return (perMin * 60) / perKm;
  }

  function minimumFor(tariff, bookingType) {
    var m = tariff.minimumFare || {};
    if (Object.prototype.hasOwnProperty.call(m, bookingType)) return m[bookingType];
    return m['default'] || 0;
  }

  function tollAmount(tariff, system, at) {
    var cfg = tariff.tolls && tariff.tolls[system];
    if (!cfg) throw new Error('Tariff ' + tariff.id + ' has no toll system "' + system + '"');
    if (cfg.perGateFils !== undefined) return cfg.perGateFils;
    if (cfg.schedule) {
      var p = localParts(at, tariff.utcOffsetMinutes);
      for (var i = 0; i < cfg.schedule.length; i++) {
        var r = cfg.schedule[i];
        if (!dayMatches(r.days, p.day)) continue;
        if (p.minuteOfDay >= parseHHMM(r.from) && p.minuteOfDay < parseHHMM(r.to)) return r.fils;
      }
    }
    throw new Error('No toll amount for ' + system);
  }

  function round(x) {
    return Math.round(x);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Creates a meter bound to one tariff. The meter follows OIML R21 operating
   * positions: FOR_HIRE -> HIRED -> STOPPED -> FOR_HIRE.
   */
  function createMeter(tariff, options) {
    options = options || {};
    var application = tariff.application === 'D' ? 'D' : 'S';
    var events = [];
    var seq = 0;
    var trip = null;
    var state = STATES.FOR_HIRE;
    var tripCounter = 0;

    function log(at, type, data) {
      seq += 1;
      var entry = { seq: seq, at: new Date(toMs(at)).toISOString(), type: type, state: state };
      if (data) {
        for (var k in data) {
          if (Object.prototype.hasOwnProperty.call(data, k)) entry[k] = data[k];
        }
      }
      events.push(Object.freeze(entry));
      if (typeof options.onEvent === 'function') options.onEvent(entry);
      return entry;
    }

    function requireState(expected, action) {
      if (state !== expected) {
        throw new Error('Cannot ' + action + ' while meter is ' + state + ' (needs ' + expected + ')');
      }
    }

    function hire(at, params) {
      requireState(STATES.FOR_HIRE, 'hire');
      params = params || {};
      var bookingType = params.bookingType || 'street';
      var rule = resolveStartFare(tariff, bookingType, at, params.vehicle);
      tripCounter += 1;
      trip = {
        id: params.tripId || (tariff.id + '-' + tripCounter),
        bookingType: bookingType,
        vehicle: params.vehicle || 'standard',
        jobId: params.jobId || null,
        hiredAt: toMs(at),
        lastTickAt: toMs(at),
        stoppedAt: null,
        startFils: rule.fils,
        startRuleLabel: rule.label || null,
        distanceM: 0,
        chargedDistanceM: 0,
        waitingSec: 0,
        extras: [],
        payment: null
      };
      state = STATES.HIRED;
      log(at, 'HIRED', { tripId: trip.id, bookingType: bookingType, startFils: rule.fils, band: rule.label || null });
      return snapshot(at);
    }

    /** Feed movement since the last tick. distanceM is metres travelled in that interval. */
    function tick(at, distanceM) {
      if (state !== STATES.HIRED) return snapshot(at);
      var now = toMs(at);
      var dt = (now - trip.lastTickAt) / 1000;
      if (dt < 0) throw new Error('Ticks must move forward in time');
      var d = Math.max(0, Number(distanceM) || 0);
      if (dt === 0) {
        trip.distanceM += d;
        trip.chargedDistanceM += d;
        return snapshot(at);
      }
      trip.lastTickAt = now;
      trip.distanceM += d;
      if (application === 'D') {
        trip.chargedDistanceM += d;
        trip.waitingSec += dt;
      } else {
        var speedKmh = (d / dt) * 3.6;
        if (speedKmh < crossoverKmh(tariff)) {
          trip.waitingSec += dt;
        } else {
          trip.chargedDistanceM += d;
        }
      }
      return snapshot(at);
    }

    function addExtra(at, extra) {
      if (state !== STATES.HIRED) throw new Error('Extras can only be added while HIRED');
      var item = {
        kind: extra.kind,
        code: extra.code,
        label: extra.label,
        fils: extra.fils,
        at: new Date(toMs(at)).toISOString()
      };
      trip.extras.push(item);
      log(at, extra.kind === 'toll' ? 'TOLL' : 'SURCHARGE', { tripId: trip.id, code: item.code, label: item.label, fils: item.fils });
      return snapshot(at);
    }

    function addToll(at, params) {
      params = params || {};
      var system = params.system || 'salik';
      var fils = params.fils !== undefined ? params.fils : tollAmount(tariff, system, at);
      var label = (tariff.tolls[system] && tariff.tolls[system].label ? tariff.tolls[system].label : system) +
        (params.gate ? ' · ' + params.gate : '');
      return addExtra(at, { kind: 'toll', code: system.toUpperCase(), label: label, fils: fils });
    }

    function addSurcharge(at, params) {
      if (!params || !params.code) throw new Error('Surcharge needs a code');
      var configured = tariff.surcharges && tariff.surcharges[params.code];
      var fils = params.fils !== undefined ? params.fils : configured && configured.fils;
      if (typeof fils !== 'number') throw new Error('No amount configured for surcharge ' + params.code);
      var label = params.label || (configured && configured.label) || params.code;
      return addExtra(at, { kind: 'surcharge', code: params.code, label: label, fils: fils });
    }

    function stop(at) {
      requireState(STATES.HIRED, 'stop');
      tick(at, 0);
      trip.stoppedAt = toMs(at);
      state = STATES.STOPPED;
      var snap = snapshot(at);
      log(at, 'STOPPED', { tripId: trip.id, totalFils: snap.totalFils, minimumApplied: snap.minimumApplied });
      return snapshot(at);
    }

    function pay(at, params) {
      requireState(STATES.STOPPED, 'record payment');
      if (trip.payment) throw new Error('Trip already paid');
      var method = (params && params.method) || 'cash';
      var snap = snapshot(at);
      trip.payment = { method: method, fils: snap.totalFils, at: new Date(toMs(at)).toISOString() };
      log(at, 'PAID', { tripId: trip.id, method: method, fils: snap.totalFils });
      return snapshot(at);
    }

    function clear(at) {
      requireState(STATES.STOPPED, 'clear');
      var finished = snapshot(at);
      log(at, 'CLEARED', { tripId: trip.id, paid: !!trip.payment });
      state = STATES.FOR_HIRE;
      trip = null;
      return finished;
    }

    function snapshot(at) {
      var base = { state: state, tariffId: tariff.id, currency: tariff.currency || 'AED', application: application };
      if (!trip) {
        base.totalFils = 0;
        return base;
      }
      var endMs = trip.stoppedAt !== null ? trip.stoppedAt : (at !== undefined ? toMs(at) : trip.lastTickAt);
      var distanceFils = round((trip.chargedDistanceM * tariff.distance.perKmFils) / 1000);
      var waitingFils = round((trip.waitingSec * tariff.waiting.perMinFils) / 60);
      var meterFils = trip.startFils + distanceFils + waitingFils;
      var minimumFils = minimumFor(tariff, trip.bookingType);
      var fareFils = meterFils;
      var minimumApplied = false;
      if (state === STATES.STOPPED && meterFils < minimumFils) {
        fareFils = minimumFils;
        minimumApplied = true;
      }
      var extrasFils = 0;
      for (var i = 0; i < trip.extras.length; i++) extrasFils += trip.extras[i].fils;
      base.tripId = trip.id;
      base.bookingType = trip.bookingType;
      base.vehicle = trip.vehicle;
      base.jobId = trip.jobId;
      base.hiredAt = new Date(trip.hiredAt).toISOString();
      base.stoppedAt = trip.stoppedAt !== null ? new Date(trip.stoppedAt).toISOString() : null;
      base.elapsedSec = Math.max(0, Math.round((endMs - trip.hiredAt) / 1000));
      base.distanceM = Math.round(trip.distanceM);
      base.chargedDistanceM = Math.round(trip.chargedDistanceM);
      base.waitingSec = Math.round(trip.waitingSec);
      base.startFils = trip.startFils;
      base.startRuleLabel = trip.startRuleLabel;
      base.distanceFils = distanceFils;
      base.waitingFils = waitingFils;
      base.meterFils = meterFils;
      base.minimumFils = minimumFils;
      base.minimumApplied = minimumApplied;
      base.fareFils = fareFils;
      base.extras = trip.extras.map(function (e) { return { kind: e.kind, code: e.code, label: e.label, fils: e.fils, at: e.at }; });
      base.extrasFils = extrasFils;
      base.totalFils = fareFils + extrasFils;
      base.payment = trip.payment ? { method: trip.payment.method, fils: trip.payment.fils, at: trip.payment.at } : null;
      base.rates = {
        perKmFils: tariff.distance.perKmFils,
        perMinFils: tariff.waiting.perMinFils,
        crossoverKmh: Math.round(crossoverKmh(tariff) * 100) / 100
      };
      return base;
    }

    return {
      get state() { return state; },
      hire: hire,
      tick: tick,
      addToll: addToll,
      addSurcharge: addSurcharge,
      stop: stop,
      pay: pay,
      clear: clear,
      snapshot: snapshot,
      /** A copy of the audit trail. Entries are never edited or removed. */
      events: function () { return clone(events); },
      tariff: tariff
    };
  }

  /** Quick estimate for an offer screen: start fare + distance + slow time + tolls, minimum applied. */
  function quoteFare(tariff, params) {
    var bookingType = params.bookingType || 'street';
    var rule = resolveStartFare(tariff, bookingType, params.at, params.vehicle);
    var distanceFils = round((params.distanceKm || 0) * tariff.distance.perKmFils);
    var waitingFils = round((params.slowMinutes || 0) * tariff.waiting.perMinFils);
    var fare = rule.fils + distanceFils + waitingFils;
    var minimum = minimumFor(tariff, bookingType);
    if (fare < minimum) fare = minimum;
    var tolls = 0;
    var gates = params.tollGates || 0;
    for (var i = 0; i < gates; i++) tolls += tollAmount(tariff, 'salik', params.at);
    return { startFils: rule.fils, distanceFils: distanceFils, waitingFils: waitingFils, fareFils: fare, tollsFils: tolls, totalFils: fare + tolls };
  }

  function formatAED(fils, opts) {
    opts = opts || {};
    var negative = fils < 0;
    var abs = Math.abs(Math.round(fils));
    var text = Math.floor(abs / 100) + '.' + String(abs % 100).padStart(2, '0');
    if (opts.bare) return (negative ? '-' : '') + text;
    if (opts.lang === 'ar') return (negative ? '-' : '') + text + ' د.إ';
    return (negative ? '-AED ' : 'AED ') + text;
  }

  return {
    STATES: STATES,
    createMeter: createMeter,
    quoteFare: quoteFare,
    resolveStartFare: resolveStartFare,
    crossoverKmh: crossoverKmh,
    tollAmount: tollAmount,
    localParts: localParts,
    formatAED: formatAED,
    version: '0.1.0'
  };
});
