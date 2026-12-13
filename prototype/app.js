/* Mishwar taxi OS prototype.
 * One simulation drives three screens: the in-dash head unit, a CarPlay
 * driving-task view and the rear rider screen. Fares come from the tested
 * fare engine in packages/fare-engine. All people, plates, operators and
 * booking partners are fictional. */
(function () {
  'use strict';

  var F = window.MishwarFare;
  var TARIFF = window.MishwarTariffs.DUBAI_RTA;
  var OFFSET_MIN = TARIFF.utcOffsetMinutes;
  var RECEIPT_BASE = 'https://hasanakel.github.io/taxi-os/prototype/receipt.html';

  // ---------------------------------------------------------------- helpers
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function aed(f, lang) { return F.formatAED(f, lang === 'ar' ? { lang: 'ar' } : undefined); }
  function bare(f) { return F.formatAED(f, { bare: true }); }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function parts(ms) {
    var d = new Date(ms + OFFSET_MIN * 60000);
    return { d: d.getUTCDate(), mo: d.getUTCMonth(), wd: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() };
  }
  function hhmm(ms) { var p = parts(ms); return pad(p.h) + ':' + pad(p.mi); }
  function hhmmss(ms) { var p = parts(ms); return pad(p.h) + ':' + pad(p.mi) + ':' + pad(p.s); }
  function dateText(ms) { var p = parts(ms); return DAYS[p.wd] + ' ' + p.d + ' ' + MONTHS[p.mo]; }
  function mmss(sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
  }
  function hm(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 3600) + ':' + pad(Math.floor((sec % 3600) / 60)); }
  function kmText(m, lang) { return (m / 1000).toFixed(1) + (lang === 'ar' ? ' كم' : ' km'); }
  /** Durations read as durations, not clock times: 29m 07s, 1h 02m. */
  function dur(sec, lang) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (lang === 'ar') return h ? h + ' س ' + pad(m) + ' د' : m + ' د ' + pad(s) + ' ث';
    return h ? h + 'h ' + pad(m) + 'm' : m + 'm ' + pad(s) + 's';
  }

  // ---------------------------------------------------------------- icons
  var ICON_PATHS = {
    trip: '<path d="M5 16l1.6-5.2A2 2 0 0 1 8.5 9.4h7a2 2 0 0 1 1.9 1.4L19 16"/><path d="M4 16h16v3a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-1h-9v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3z"/><path d="M9.5 9.4l.6-2.4h3.8l.6 2.4"/>',
    jobs: '<path d="M4 13l2.5-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-5z"/><path d="M4 13h4.5l1 2h5l1-2H20"/>',
    earnings: '<path d="M4 7h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7zm0 0V6a2 2 0 0 1 2-2h10"/><path d="M16 13h.01"/>',
    driver: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M6 16c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3M14.5 10h4M14.5 13.5h3"/>',
    safety: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M12 8v5M12 16h.01"/>',
    nav: '<path d="M4 11l16-7-7 16-2-7-7-2z"/>',
    pin: '<path d="M12 21s-6-5.6-6-11a6 6 0 1 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.3"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    flag: '<path d="M6 21V4m0 0h10l-2 4 2 4H6"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    play: '<path d="M8 5l11 7-11 7V5z"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON_PATHS[name] + '</svg>';
  }

  // ---------------------------------------------------------------- fictional data
  var DRIVER = {
    name: 'Imran Qadir', initials: 'IQ', permit: 'DT-48213', permitValid: '30 Jun 2027',
    languages: 'Urdu, English, Hindi', languagesAr: 'الأردية، الإنجليزية، الهندية', rating: '4.9',
    vehicle: 'Toyota Camry Hybrid', vehicleAr: 'تويوتا كامري هايبرد', taxi: '50437',
    operator: 'Falcon Taxi', operatorAr: 'تاكسي الصقر', seal: 'A-77310', verified: '14 Sep 2026'
  };
  var RIDER = { name: 'Sara M.' };

  // ---------------------------------------------------------------- schematic map
  var COAST = [[0, 430], [120, 360], [260, 285], [420, 210], [600, 140], [760, 80], [1000, 0]];
  var BEACH_RD = [[40, 426], [170, 352], [320, 274], [470, 207], [640, 141], [800, 88], [1000, 26]];
  var SZR = [[60, 560], [175, 455], [260, 410], [330, 372], [420, 326], [520, 280], [610, 240], [700, 200], [780, 165], [860, 130], [1000, 72]];
  var KHAIL = [[150, 600], [400, 478], [700, 345], [1000, 215]];
  var CROSS = [
    [[205, 335], [300, 545]], [[335, 268], [430, 482]], [[480, 203], [560, 425]],
    [[640, 141], [715, 352]], [[785, 93], [850, 318]]
  ];
  var MAIN_PTS = [[124, 366], [146, 398], [175, 455], [260, 410], [330, 372], [420, 326], [520, 280], [610, 240], [700, 200], [728, 212], [760, 246]];
  var GATES = [
    { name: 'Al Barsha', nameAr: 'البرشاء', pt: [309, 383.4] },
    { name: 'Al Safa', nameAr: 'الصفا', pt: [574.9, 255.6] }
  ];
  var PLACES = {
    marina: { name: 'Dubai Marina, Marina Walk', short: 'Dubai Marina', ar: 'دبي مارينا', pt: [178, 418], lat: 25.0805, lng: 55.1403 },
    jbr: { name: 'JBR, The Walk', short: 'JBR', ar: 'جي بي آر، ذا ووك', pt: [124, 366], lat: 25.0781, lng: 55.1336, makani: '12345 67890' },
    downtown: { name: 'Dubai Mall, Fountain Views entrance', short: 'Dubai Mall', ar: 'دبي مول', pt: [760, 246], lat: 25.1985, lng: 55.2796 }
  };

  function segLen(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
  function polyLen(pts) { var s = 0; for (var i = 1; i < pts.length; i++) s += segLen(pts[i - 1], pts[i]); return s; }
  var M_PER_U = 23800 / polyLen(MAIN_PTS); // the main trip is 23.8 km

  function profileMain(f, clock) {
    if (f < 0.05) return 32;
    if (f < 0.09) return 60;
    if (f < 0.60) return 90;
    if (f < 0.65) return (Math.floor(clock / 15000) % 2) ? 20 : 0; // stop-and-go near Al Quoz
    if (f < 0.90) return 74;
    return 30;
  }
  function profileReverse(f, clock) { return profileMain(1 - f, clock); }

  function projectU(route, pt) {
    var best = null;
    for (var i = 1; i < route.pts.length; i++) {
      var a = route.pts[i - 1], b = route.pts[i];
      var dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
      var t = clamp(((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / L2, 0, 1);
      var px = a[0] + t * dx, py = a[1] + t * dy;
      var d = Math.hypot(pt[0] - px, pt[1] - py);
      if (d < 4 && (!best || d < best.d)) best = { d: d, u: route.cum[i - 1] + t * Math.sqrt(L2) };
    }
    return best ? best.u : null;
  }

  function buildRoute(id, pts, o) {
    var cum = [0];
    for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + segLen(pts[i - 1], pts[i]));
    var r = { id: id, pts: pts, cum: cum, lenU: cum[cum.length - 1], from: o.from, to: o.to, kind: o.kind, profile: o.profile, stops: o.stops || [] };
    r.lenM = r.lenU * M_PER_U;
    r.gates = [];
    if (o.kind === 'trip') {
      GATES.forEach(function (g) {
        var u = projectU(r, g.pt);
        if (u !== null) r.gates.push({ name: g.name, nameAr: g.nameAr, pt: g.pt, u: u });
      });
      r.gates.sort(function (a, b) { return a.u - b.u; });
    }
    return r;
  }
  var ROUTES = {
    approach: buildRoute('approach', [[178, 418], [160, 396], [140, 378], [124, 366]], {
      kind: 'approach', from: 'marina', to: 'jbr', stops: [{ f: 0.55, s: 20 }], profile: function () { return 26; }
    }),
    jbrToDowntown: buildRoute('jbrToDowntown', MAIN_PTS, {
      kind: 'trip', from: 'jbr', to: 'downtown', stops: [{ f: 0.02, s: 30 }, { f: 0.94, s: 45 }], profile: profileMain
    }),
    marinaToDowntown: buildRoute('marinaToDowntown', [[178, 418], [175, 455]].concat(MAIN_PTS.slice(3)), {
      kind: 'trip', from: 'marina', to: 'downtown', stops: [{ f: 0.94, s: 45 }], profile: profileMain
    }),
    downtownToJbr: buildRoute('downtownToJbr', MAIN_PTS.slice().reverse(), {
      kind: 'trip', from: 'downtown', to: 'jbr', stops: [{ f: 0.06, s: 45 }, { f: 0.98, s: 30 }], profile: profileReverse
    })
  };
  var HAIL_ROUTE = { marina: 'marinaToDowntown', jbr: 'jbrToDowntown', downtown: 'downtownToJbr' };

  function pointAt(route, u) {
    u = clamp(u, 0, route.lenU);
    for (var i = 1; i < route.pts.length; i++) {
      if (u <= route.cum[i] || i === route.pts.length - 1) {
        var a = route.pts[i - 1], b = route.pts[i];
        var L = route.cum[i] - route.cum[i - 1] || 1;
        var t = clamp((u - route.cum[i - 1]) / L, 0, 1);
        return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, deg: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI };
      }
    }
    var last = route.pts[route.pts.length - 1];
    return { x: last[0], y: last[1], deg: 0 };
  }
  function pathD(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); }

  // ---------------------------------------------------------------- scenarios
  var SCENARIOS = [
    { id: 'mon-offpeak', label: 'Mon 14 Dec, 14:05 (off-peak)', at: '2026-12-14T14:05:00+04:00' },
    { id: 'mon-peak', label: 'Mon 14 Dec, 08:20 (peak)', at: '2026-12-14T08:20:00+04:00' },
    { id: 'fri-evening', label: 'Fri 18 Dec, 22:40 (Friday peak)', at: '2026-12-18T22:40:00+04:00' },
    { id: 'sat-night', label: 'Sat 19 Dec, 01:30 (night)', at: '2026-12-19T01:30:00+04:00' }
  ];

  // ---------------------------------------------------------------- state
  var sim = null;

  function reset(scenarioId) {
    var sc = SCENARIOS.filter(function (s) { return s.id === scenarioId; })[0] || SCENARIOS[0];
    var t0 = Date.parse(sc.at);
    var keep = sim || {};
    sim = {
      scenario: sc.id, clock: t0, speed: keep.speed || 30, paused: !!keep.paused, autoplay: !!keep.autoplay, acc: 0,
      mode: keep.mode || 'headunit', tab: 'trip', cpTab: 'trip', riderLang: keep.riderLang || 'en',
      phase: 'idle', phaseAt: t0, location: 'marina', pos: { x: PLACES.marina.pt[0], y: PLACES.marina.pt[1], deg: -40 },
      route: null, progressU: 0, v: 0, holdUntil: 0, stopsDone: {}, gatesDone: {},
      offer: null, offerDue: t0 + 5000, job: null, riderAboard: false, offersMade: 0,
      meter: null, snap: null, audit: [], receipt: null, navSheet: false, cpAlert: null,
      cpSnap: null, cpLast: t0, toast: null, sos: null, onBreak: false, dirty: true,
      shift: {
        startMs: t0 - (4 * 3600 + 35 * 60) * 1000, lengthMs: 12 * 3600 * 1000,
        breakUsedSec: 35 * 60, breakAllowSec: 90 * 60, sinceBreakSec: 2 * 3600 + 10 * 60,
        trips: 9, revenueFils: 38650, cashFils: 14200, cardFils: 24450, targetFils: 70000
      },
      history: [
        { at: t0 - 43 * 60000, src: 'App', from: 'Al Barsha 1', to: 'Mall of the Emirates', fils: 1300, pay: 'Card' },
        { at: t0 - 84 * 60000, src: 'Hail', from: 'Dubai Internet City', to: 'Barsha Heights', fils: 1840, pay: 'Cash' },
        { at: t0 - 127 * 60000, src: 'Dispatch', from: 'Dubai Media City', to: 'JLT Cluster D', fils: 2160, pay: 'Nol' }
      ]
    };
    sim.meter = F.createMeter(TARIFF, { onEvent: function (e) { sim.audit.unshift(e); renderAudit(); } });
    sim.snap = sim.meter.snapshot(sim.clock);
    refreshCarPlay();
    renderAudit();
    syncControls();
  }

  function setPhase(p) { sim.phase = p; sim.phaseAt = sim.clock; sim.dirty = true; refreshCarPlay(); }
  function since() { return sim.clock - sim.phaseAt; }

  // ---------------------------------------------------------------- simulation
  function moveStep(route) {
    var f = sim.progressU / route.lenU;
    route.stops.forEach(function (s, i) {
      if (!sim.stopsDone[i] && f >= s.f) { sim.stopsDone[i] = true; sim.holdUntil = sim.clock + s.s * 1000; }
    });
    var target = sim.clock < sim.holdUntil ? 0 : route.profile(f, sim.clock);
    sim.v = Math.max(0, sim.v + clamp(target - sim.v, -10, 7));
    var dU = (sim.v / 3.6) / M_PER_U;
    var remaining = route.lenU - sim.progressU;
    if (dU > remaining) dU = remaining;
    sim.progressU += dU;
    var p = pointAt(route, sim.progressU);
    sim.pos = p;
    return dU * M_PER_U;
  }

  function step() {
    sim.clock += 1000;
    var dM = 0;
    var ph = sim.phase;
    if (sim.onBreak) sim.shift.breakUsedSec += 1;
    else if (sim.v > 0 || ph === 'on_trip' || ph === 'to_pickup') sim.shift.sinceBreakSec += 1;

    if (ph === 'idle') {
      if (!sim.onBreak && sim.location === 'marina' && sim.offersMade < 3 && sim.clock >= sim.offerDue) makeOffer();
      else if (sim.autoplay && !sim.onBreak && sim.location !== 'marina' && since() > 8000) startStreetHail();
    } else if (ph === 'offer') {
      if (sim.clock >= sim.offer.expiresAt) { expireOffer(); }
      else if (sim.autoplay && since() > 3000) accept();
    } else if (ph === 'to_pickup') {
      moveStep(sim.route);
      if (sim.progressU >= sim.route.lenU - 1e-6) arriveAtPickup();
    } else if (ph === 'at_pickup') {
      if (!sim.riderAboard && since() > 12000) { sim.riderAboard = true; sim.dirty = true; refreshCarPlay(); }
      if (sim.autoplay && sim.riderAboard && since() > 15000) startMeter();
    } else if (ph === 'on_trip') {
      dM = moveStep(sim.route);
      sim.route.gates.forEach(function (g) {
        if (!sim.gatesDone[g.name] && sim.progressU >= g.u) {
          sim.gatesDone[g.name] = true;
          var before = sim.meter.snapshot(sim.clock).extrasFils;
          sim.meter.addToll(sim.clock, { system: 'salik', gate: g.name });
          var added = sim.meter.snapshot(sim.clock).extrasFils - before;
          showToast('S', 'Salik ' + g.name + ' gate: +' + aed(added) + ' added to the fare');
          sim.dirty = true;
        }
      });
      if (sim.progressU >= sim.route.lenU - 1e-6) { sim.v = 0; setPhase('arrived'); }
    } else if (ph === 'arrived') {
      if (sim.autoplay && since() > 5000) stopMeter();
    } else if (ph === 'stopped') {
      if (sim.autoplay && since() > 4000) pay('card');
    } else if (ph === 'paid') {
      if (sim.autoplay && since() > 6000) clearMeter();
    }
    if (sim.meter.state === 'HIRED') sim.meter.tick(sim.clock, dM);
    sim.snap = sim.meter.snapshot(sim.clock);
    if (sim.mode === 'carplay' && sim.clock - sim.cpLast >= 10000) refreshCarPlay(true);
    if (sim.toast && sim.toast.until < Date.now()) { sim.toast = null; renderToast(); }
  }

  // ---------------------------------------------------------------- actions
  function makeOffer() {
    sim.offersMade += 1;
    var tripRoute = ROUTES.jbrToDowntown;
    var q = F.quoteFare(TARIFF, { bookingType: 'ehail', at: sim.clock, distanceKm: tripRoute.lenM / 1000, slowMinutes: 8, tollGates: tripRoute.gates.length });
    sim.offer = {
      id: 'J-' + (2047 + sim.offersMade), source: 'App booking', partner: 'Partner app A', bookingType: 'ehail',
      pickup: PLACES.jbr, drop: PLACES.downtown, rider: RIDER.name,
      pickupKm: ROUTES.approach.lenM / 1000, tripKm: tripRoute.lenM / 1000,
      lowFils: Math.round(q.totalFils * 0.92 / 100) * 100, highFils: Math.round(q.totalFils * 1.06 / 100) * 100,
      createdAt: sim.clock, expiresAt: sim.clock + 20000
    };
    sim.cpAlert = 'offer';
    setPhase('offer');
  }
  function expireOffer() {
    sim.offer = null; sim.cpAlert = null; sim.offerDue = sim.clock + 15000; setPhase('idle');
  }
  function accept() {
    if (sim.phase !== 'offer') return;
    sim.job = sim.offer; sim.offer = null; sim.cpAlert = null;
    startRoute(ROUTES.approach);
    setPhase('to_pickup');
    sim.tab = 'trip';
  }
  function decline() {
    if (sim.phase !== 'offer') return;
    sim.offer = null; sim.cpAlert = null; sim.offerDue = sim.clock + 20000; setPhase('idle');
  }
  function startRoute(route) {
    sim.route = route; sim.progressU = 0; sim.v = 0; sim.holdUntil = 0; sim.stopsDone = {}; sim.gatesDone = {};
    sim.pos = pointAt(route, 0);
  }
  function arriveAtPickup() {
    if (sim.phase !== 'to_pickup') return;
    sim.progressU = sim.route.lenU; sim.pos = pointAt(sim.route, sim.route.lenU); sim.v = 0;
    sim.location = 'jbr'; sim.riderAboard = false;
    setPhase('at_pickup');
  }
  function startMeter() {
    if (sim.phase !== 'at_pickup' || !sim.job) return;
    startRoute(ROUTES.jbrToDowntown);
    sim.meter.hire(sim.clock, { bookingType: sim.job.bookingType, jobId: sim.job.id, tripId: 'T-' + sim.job.id.slice(2) });
    sim.snap = sim.meter.snapshot(sim.clock);
    setPhase('on_trip');
    sim.tab = 'trip';
  }
  function startStreetHail() {
    if (sim.phase !== 'idle' || sim.onBreak) return;
    var route = ROUTES[HAIL_ROUTE[sim.location]];
    sim.offer = null; sim.cpAlert = null;
    sim.job = { id: 'H-' + (5100 + sim.history.length), source: 'Street hail', bookingType: 'street', pickup: PLACES[route.from], drop: PLACES[route.to], rider: null };
    startRoute(route);
    sim.meter.hire(sim.clock, { bookingType: 'street', jobId: sim.job.id, tripId: 'T-' + sim.job.id.slice(2) });
    sim.snap = sim.meter.snapshot(sim.clock);
    sim.tab = 'trip';
    setPhase('on_trip');
  }
  function stopMeter() {
    if (sim.phase !== 'on_trip' && sim.phase !== 'arrived') return;
    sim.v = 0;
    sim.snap = sim.meter.stop(sim.clock);
    setPhase('stopped');
  }
  function pay(method) {
    if (sim.phase !== 'stopped') return;
    sim.snap = sim.meter.pay(sim.clock, { method: method });
    sim.receipt = buildReceipt(sim.snap);
    setPhase('paid');
  }
  function clearMeter() {
    if (sim.phase !== 'paid' && sim.phase !== 'stopped') return;
    var done = sim.meter.clear(sim.clock);
    var method = done.payment ? done.payment.method : 'cash';
    sim.history.unshift({ at: sim.clock, src: sim.job.bookingType === 'street' ? 'Hail' : 'App', from: sim.job.pickup.short, to: sim.job.drop.short, fils: done.totalFils, pay: payLabel(method) });
    sim.shift.trips += 1;
    sim.shift.revenueFils += done.totalFils;
    if (method === 'cash') sim.shift.cashFils += done.totalFils; else sim.shift.cardFils += done.totalFils;
    sim.location = sim.route.to;
    sim.job = null; sim.route = null; sim.receipt = null; sim.navSheet = false;
    sim.snap = sim.meter.snapshot(sim.clock);
    setPhase('idle');
  }
  function cancelJob() {
    if (sim.phase !== 'at_pickup') return;
    sim.job = null; sim.route = null; setPhase('idle');
  }
  function toggleBreak(on) {
    if (on && sim.phase !== 'idle') return;
    sim.onBreak = !!on;
    if (on) sim.shift.sinceBreakSec = 0;
    sim.dirty = true; refreshCarPlay();
  }
  function payLabel(m) { return { card: 'Card', applepay: 'Apple Pay', nol: 'Nol', cash: 'Cash' }[m] || m; }

  // ---------------------------------------------------------------- receipt
  function b64url(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function buildReceipt(s) {
    var data = {
      v: 1, id: s.tripId, op: DRIVER.operator, tx: DRIVER.taxi, dr: DRIVER.name, pm: DRIVER.permit,
      bt: s.bookingType, fr: sim.job.pickup.short, to: sim.job.drop.short, s: s.hiredAt, e: s.stoppedAt,
      m: s.distanceM, w: s.waitingSec, sf: s.startFils, df: s.distanceFils, wf: s.waitingFils, mf: s.minimumApplied ? s.minimumFils : 0,
      x: s.extras.map(function (e) { return [e.label, e.fils]; }), t: s.totalFils, p: s.payment ? s.payment.method : null,
      k: TARIFF.distance.perKmFils, q: TARIFF.waiting.perMinFils
    };
    var hash = '#r=' + b64url(JSON.stringify(data));
    return { data: data, url: RECEIPT_BASE + hash, local: (window.MISHWAR_STANDALONE ? RECEIPT_BASE : 'receipt.html') + hash };
  }
  function qrSVG(text) {
    if (typeof window.qrcode !== 'function') return '';
    var qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 0, title: 'E-receipt QR code' })
      .replace(/ width="\d+px"/, ' width="100%"').replace(/ height="\d+px"/, ' height="100%"');
  }

  // ---------------------------------------------------------------- toast
  function showToast(badge, text) { sim.toast = { badge: badge, text: text, until: Date.now() + 3500 }; renderToast(); }
  function renderToast() {
    var host = $('#hu-main');
    var old = $('#hu-toast');
    if (old) old.remove();
    if (!sim.toast || !host) return;
    var el = document.createElement('div');
    el.id = 'hu-toast'; el.className = 'toast'; el.setAttribute('role', 'status');
    el.innerHTML = '<span class="s">' + esc(sim.toast.badge) + '</span><span>' + esc(sim.toast.text) + '</span>';
    host.appendChild(el);
  }

  // ---------------------------------------------------------------- derived values
  function bookingLabel(bt) {
    return { ehail: 'App booking', street: 'Street hail', airport: 'Airport', pod: 'People of Determination', port_rashid: 'Port Rashid' }[bt] || bt;
  }
  function roofState() {
    if (sim.onBreak) return { cls: 'off', text: 'OUT OF SERVICE' };
    var p = sim.phase;
    if (p === 'to_pickup' || p === 'at_pickup') return { cls: 'booked', text: 'BOOKED' };
    if (p === 'on_trip' || p === 'arrived') return { cls: 'hired', text: 'HIRED' };
    if (p === 'stopped' || p === 'paid') return { cls: 'stopped', text: 'STOPPED' };
    return { cls: 'for-hire', text: 'FOR HIRE' };
  }
  function bandText() {
    var e = F.resolveStartFare(TARIFF, 'ehail', sim.clock);
    var s = F.resolveStartFare(TARIFF, 'street', sim.clock);
    var band = e.label.split(', ')[1] || '';
    return band.charAt(0).toUpperCase() + band.slice(1) + ' · street ' + aed(s.fils) + ' · app ' + aed(e.fils);
  }
  function remainingM() { return sim.route ? Math.max(0, (sim.route.lenU - sim.progressU) * M_PER_U) : 0; }
  function etaMin() { return Math.max(1, Math.round(remainingM() / 1000 / 38 * 60)); }
  function nextGate() {
    if (!sim.route) return null;
    for (var i = 0; i < sim.route.gates.length; i++) {
      var g = sim.route.gates[i];
      if (!sim.gatesDone[g.name]) return { g: g, m: Math.max(0, (g.u - sim.progressU) * M_PER_U) };
    }
    return null;
  }
  function shiftEnd() { return sim.shift.startMs + sim.shift.lengthMs; }

  function liveValues() {
    var s = sim.snap || {};
    var hired = s.state === 'HIRED' || s.state === 'STOPPED';
    var total = hired ? s.totalFils : 0;
    var tollsF = hired ? s.extrasFils : 0;
    var lang = sim.riderLang;
    var L = STR[lang];
    var ng = nextGate();
    var offerLeft = sim.offer ? Math.max(0, Math.ceil((sim.offer.expiresAt - sim.clock) / 1000)) : 0;
    var shiftEl = (sim.clock - sim.shift.startMs) / 1000;
    var startF = hired ? s.startFils : F.resolveStartFare(TARIFF, sim.job ? sim.job.bookingType : 'street', sim.clock).fils;
    return {
      date: dateText(sim.clock) + ' ·', clock: hhmm(sim.clock), cpClock: hhmm(sim.clock), band: bandText(),
      shift: hm(shiftEl) + ' / 12:00',
      fareNum: bare(total),
      tariffLine: 'Start ' + aed(startF) + ' · ' + aed(TARIFF.distance.perKmFils) + '/km · ' + aed(TARIFF.waiting.perMinFils) + '/min below ' + Math.round(F.crossoverKmh(TARIFF)) + ' km/h',
      dist: hired ? kmText(s.distanceM) : '0.0 km', elapsed: dur(hired ? s.elapsedSec : 0),
      wait: dur(hired ? s.waitingSec : 0), tolls: aed(tollsF),
      remain: kmText(remainingM()), eta: etaMin() + ' min',
      nextToll: ng ? 'Salik ' + ng.g.name + ' in ' + kmText(ng.m) : 'No more tolls',
      offerLeft: offerLeft + ' s', offerLeftNum: String(offerLeft),
      pickupEta: Math.max(1, Math.round(remainingM() / 1000 / 26 * 60)) + ' min',
      pickupWait: mmss(since() / 1000),
      speed: Math.round(sim.v) + ' km/h',
      // rider
      rFare: lang === 'ar' ? bare(total) : bare(total),
      rDist: kmText(hired ? s.distanceM : 0, lang), rTime: dur(hired ? s.elapsedSec : 0, lang), rWait: dur(hired ? s.waitingSec : 0, lang),
      rEta: L.eta + ' ' + etaMin() + ' ' + L.min,
      rProg: sim.route ? clamp(sim.progressU / sim.route.lenU * 100, 0, 100).toFixed(1) + '%' : '0%',
      rTolls: tollsF ? tollList(s, lang) : L.noTolls,
      // earnings
      revenue: aed(sim.shift.revenueFils), trips: String(sim.shift.trips),
      onShift: hm(shiftEl), breakUsed: Math.round(sim.shift.breakUsedSec / 60) + ' of 90 min',
      sinceBreak: hm(sim.shift.sinceBreakSec),
      targetPct: clamp(sim.shift.revenueFils / sim.shift.targetFils * 100, 0, 100).toFixed(1) + '%',
      targetText: aed(sim.shift.revenueFils) + ' of ' + aed(sim.shift.targetFils) + ' target',
      cashCard: aed(sim.shift.cashFils) + ' cash · ' + aed(sim.shift.cardFils) + ' card'
    };
  }
  function tollList(s, lang) {
    return s.extras.map(function (e) {
      var gate = GATES.filter(function (g) { return e.label.indexOf(g.name) !== -1; })[0];
      var label = lang === 'ar' ? 'سالك' + (gate ? ' · ' + gate.nameAr : '') : e.label;
      return label + ' ' + aed(e.fils, lang);
    }).join(' · ');
  }

  // ---------------------------------------------------------------- map
  function mapSVG() {
    var land = 'M' + COAST.map(function (p) { return p.join(' '); }).join(' L') + ' L1000 600 L0 600 Z';
    var out = '<svg viewBox="40 40 900 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Schematic map of the trip">';
    out += '<rect x="0" y="0" width="1000" height="600" fill="#0d1d2b"/>';
    out += '<path d="' + land + '" fill="#121820"/>';
    // Palm Jumeirah
    out += '<g fill="#121820" stroke="#121820"><path d="M298 280 L276 200" stroke-width="12" stroke-linecap="round"/>';
    [[-38, -6], [-34, 12], [-26, 28], [30, -18], [32, 2], [26, 20]].forEach(function (o, i) {
      var y = 214 + i % 3 * 18;
      out += '<path d="M' + (281 + (i < 3 ? -2 : 2)) + ' ' + y + ' l' + o[0] + ' ' + o[1] + '" stroke-width="7" stroke-linecap="round"/>';
    });
    out += '<path d="M236 214 A50 50 0 0 1 330 196" fill="none" stroke-width="6" stroke-linecap="round"/></g>';
    // roads
    function road(pts, w, c) { return '<path d="' + pathD(pts) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    CROSS.forEach(function (c) { out += road(c, 4, '#1f2833'); });
    out += road(BEACH_RD, 4, '#232d39');
    out += road(KHAIL, 9, '#26303c') + road(KHAIL, 5, '#33404f');
    out += road(SZR, 12, '#26303c') + road(SZR, 7, '#3b4858');
    // labels
    function label(x, y, t, size, rot, color) {
      return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 14) + '" fill="' + (color || '#7f90a3') + '" font-family="Inter, system-ui, sans-serif" font-weight="600" letter-spacing=".04em"' +
        (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '>' + esc(t) + '</text>';
    }
    out += label(96, 300, 'ARABIAN GULF', 15, -28, '#2f5470');
    out += label(318, 175, 'Palm Jumeirah', 13, 0, '#5f7388');
    out += label(96, 394, 'JBR', 14);
    out += label(196, 482, 'Dubai Marina', 14);
    out += label(292, 432, 'Mall of the Emirates', 13);
    out += label(500, 362, 'Al Quoz', 14);
    out += label(380, 282, 'Jumeirah', 14);
    out += label(598, 300, 'Al Safa', 14);
    out += label(706, 290, 'Downtown', 14);
    out += label(744, 332, 'Business Bay', 13);
    out += label(822, 186, 'DIFC', 13);
    out += label(400, 360, 'Sheikh Zayed Rd', 12, -24.7, '#66788c');
    out += label(560, 432, 'Al Khail Rd', 12, -23, '#56677a');

    var ph = sim.phase;
    var active = sim.route;
    var preview = null;
    if (ph === 'offer' || ph === 'to_pickup' || ph === 'at_pickup') preview = ROUTES.jbrToDowntown;
    if (preview && preview !== active) {
      out += '<path d="' + pathD(preview.pts) + '" fill="none" stroke="#6b7a8c" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/>';
    }
    if (ph === 'offer') {
      out += '<path d="' + pathD(ROUTES.approach.pts) + '" fill="none" stroke="#2fd0b0" stroke-width="5" stroke-dasharray="1 10" stroke-linecap="round"/>';
    }
    var gatesRoute = active && active.kind === 'trip' ? active : preview;
    if (gatesRoute) {
      gatesRoute.gates.forEach(function (g) {
        var done = sim.gatesDone[g.name] && active === gatesRoute;
        out += '<g transform="translate(' + g.pt[0] + ' ' + g.pt[1] + ')"><rect x="-12" y="-12" width="24" height="24" rx="7" fill="' + (done ? '#3a2c10' : '#1b2430') + '" stroke="' + (done ? '#ffb21e' : '#8fa0b3') + '" stroke-width="2"/>' +
          '<text x="0" y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#e7edf3" font-family="Inter, system-ui, sans-serif">S</text></g>';
        out += '<text x="' + (g.pt[0] - 18) + '" y="' + (g.pt[1] - 12) + '" text-anchor="end" font-size="12" fill="#c4d0dc" font-family="Inter, system-ui, sans-serif" font-weight="600" letter-spacing=".04em">Salik ' + esc(g.name) + '</text>';
      });
    }
    if (active) {
      var col = active.kind === 'approach' ? '#2fd0b0' : '#ffb21e';
      out += '<path d="' + pathD(active.pts) + '" fill="none" stroke="' + col + '" stroke-opacity=".32" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
      out += '<path id="r-done" d="' + pathD(active.pts) + '" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 9999"/>';
    }
    // pins
    function pin(pt, letter, color) {
      return '<g transform="translate(' + pt[0] + ' ' + pt[1] + ')"><circle r="14" fill="' + color + '" stroke="#0b0e13" stroke-width="3"/><text x="0" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#0b0e13" font-family="Inter, system-ui, sans-serif">' + letter + '</text></g>';
    }
    var job = sim.job || sim.offer;
    if (job) {
      if (ph === 'offer' || ph === 'to_pickup' || ph === 'at_pickup') out += pin(job.pickup.pt, 'A', '#2fd0b0');
      out += pin(job.drop.pt, 'B', '#ffb21e');
    }
    out += '<g id="car" transform="translate(' + sim.pos.x.toFixed(1) + ' ' + sim.pos.y.toFixed(1) + ') rotate(' + sim.pos.deg.toFixed(1) + ')">' +
      '<circle r="20" fill="#ffb21e" fill-opacity=".18"/><circle r="11" fill="#ffb21e" stroke="#fff" stroke-width="3"/><path d="M17 0 L8 -6 L8 6 Z" fill="#fff"/></g>';
    out += '</svg>';
    return out;
  }
  function updateMap() {
    var car = $('#car');
    if (car) car.setAttribute('transform', 'translate(' + sim.pos.x.toFixed(1) + ' ' + sim.pos.y.toFixed(1) + ') rotate(' + sim.pos.deg.toFixed(1) + ')');
    var done = $('#r-done');
    if (done && sim.route) done.setAttribute('stroke-dasharray', sim.progressU.toFixed(2) + ' ' + (sim.route.lenU + 50).toFixed(0));
  }

  // ---------------------------------------------------------------- head unit
  var TABS = [
    { id: 'trip', label: 'Trip', icon: 'trip' }, { id: 'jobs', label: 'Jobs', icon: 'jobs' },
    { id: 'earnings', label: 'Shift', icon: 'earnings' }, { id: 'driver', label: 'Driver', icon: 'driver' },
    { id: 'safety', label: 'SOS', icon: 'safety' }
  ];
  function renderNav() {
    $('#hu-nav').innerHTML = TABS.map(function (t) {
      var badge = t.id === 'jobs' && sim.offer ? '<span class="badge">1</span>' : '';
      return '<button type="button" data-tab="' + t.id + '"' + (sim.tab === t.id ? ' aria-current="page"' : '') + (t.id === 'safety' ? ' class="sos-tab"' : '') + '>' + icon(t.icon) + t.label + badge + '</button>';
    }).join('');
  }

  function meterCard() {
    var s = sim.snap;
    var roof = roofState();
    var src = sim.job ? bookingLabel(sim.job.bookingType) : 'No trip';
    var band = s && s.startRuleLabel ? s.startRuleLabel.split(', ')[1] || '' : '';
    var compact = !(sim.phase === 'on_trip' || sim.phase === 'arrived');
    return '<div class="meter-card">' +
      '<div class="meter-top"><span class="pill ' + roof.cls + '"><span class="dot"></span>' + roof.text + '</span><span class="src">' + esc(src) + (band ? '<br>' + esc(band) + ' start' : '') + '</span></div>' +
      '<div class="fare num"><small>AED</small><span data-live="fareNum"></span></div>' +
      '<div class="tariff-line" data-live="tariffLine"></div>' +
      (compact ? '</div>' : '<div class="stats">') +
      (compact ? '' :
      '<div class="stat"><div class="k">Distance</div><div class="v num" data-live="dist"></div></div>' +
      '<div class="stat"><div class="k">Time</div><div class="v num" data-live="elapsed"></div></div>' +
      '<div class="stat"><div class="k">Waiting</div><div class="v num" data-live="wait"></div></div>' +
      '<div class="stat"><div class="k">Tolls</div><div class="v num" data-live="tolls"></div></div>' +
      '</div></div>');
  }

  function breakdownHTML(s, extraClass) {
    var rows = '<span>Start fare (' + esc(bookingLabel(s.bookingType).toLowerCase()) + ')</span><span>' + aed(s.startFils) + '</span>' +
      '<span>Distance ' + kmText(s.chargedDistanceM) + '</span><span>' + aed(s.distanceFils) + '</span>' +
      '<span>Waiting ' + dur(s.waitingSec) + '</span><span>' + aed(s.waitingFils) + '</span>';
    if (s.minimumApplied) rows += '<span>Minimum fare applied</span><span>' + aed(s.fareFils) + '</span>';
    s.extras.forEach(function (e) { rows += '<span>' + esc(e.label) + '</span><span>' + aed(e.fils) + '</span>'; });
    rows += '<span class="total">Total</span><span class="total">' + aed(s.totalFils) + '</span>';
    return '<div class="breakdown ' + (extraClass || '') + '">' + rows + '</div>';
  }

  function actionCard() {
    var p = sim.phase, j = sim.job, o = sim.offer;
    if (sim.onBreak) {
      return '<div class="action-card"><h3>On break</h3><p class="sub">Out of service. Bookings are paused and the roof sign shows out of service. Break used: <b data-live="breakUsed"></b>.</p>' +
        '<div class="row"><button type="button" class="btn go" data-act="endBreak">' + icon('play') + 'End break</button></div></div>';
    }
    if (p === 'idle') {
      var here = PLACES[sim.location];
      var hint = sim.location === 'marina' ? 'Waiting for bookings near ' + here.short + '.' : 'Near ' + here.short + '. Passenger hailed you? Start the meter.';
      return '<div class="action-card"><h3>Available</h3><p class="sub">' + esc(hint) + ' New bookings appear here and in Jobs.</p>' +
        '<div class="row"><button type="button" class="btn primary" data-act="hail">' + icon('play') + 'Start meter</button><button type="button" class="btn" data-act="break">Take a break</button></div></div>';
    }
    if (p === 'offer') {
      return '<div class="action-card offer"><div class="offer-head"><span class="tag">New booking · ' + esc(o.source) + '</span>' +
        '<div class="countdown" aria-label="Seconds left to accept"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" fill="none" stroke="#2a3441" stroke-width="5"/><circle id="offer-ring" cx="26" cy="26" r="22" fill="none" stroke="#ffb21e" stroke-width="5" stroke-dasharray="138.2" stroke-dashoffset="0" stroke-linecap="round"/></svg><span data-live="offerLeftNum"></span></div></div>' +
        '<div class="leg"><i class="a"></i><div>' + esc(o.pickup.name) + '</div><div class="meta">Makani ' + esc(o.pickup.makani) + ' · ' + o.pickupKm.toFixed(1) + ' km away</div>' +
        '<i class="b"></i><div>' + esc(o.drop.name) + '</div><div class="meta">' + o.tripKm.toFixed(1) + ' km trip · 2 Salik gates · est. ' + aed(o.lowFils) + ' to ' + aed(o.highFils) + '</div></div>' +
        '<div class="row"><button type="button" class="btn primary" data-act="accept">' + icon('check') + 'Accept</button><button type="button" class="btn" data-act="decline">Decline</button></div></div>';
    }
    if (p === 'to_pickup') {
      return '<div class="action-card"><h3>To pickup: ' + esc(j.pickup.short) + '</h3><p class="sub">' + esc(j.rider) + ' · ' + esc(j.source) + ' · rider sees your car on the map. Pickup in <b data-live="pickupEta"></b>.</p>' +
        '<dl class="kv"><dt>Makani</dt><dd>' + esc(j.pickup.makani) + '</dd><dt>Drop-off</dt><dd>' + esc(j.drop.short) + '</dd></dl>' +
        '<div class="row"><button type="button" class="btn" data-act="nav">' + icon('nav') + 'Navigate</button><button type="button" class="btn" data-act="arrived">' + icon('flag') + 'Arrived</button></div></div>';
    }
    if (p === 'at_pickup') {
      var aboard = sim.riderAboard;
      return '<div class="action-card"><h3>' + (aboard ? 'Rider on board' : 'At pickup') + '</h3><p class="sub">' + (aboard ? esc(j.rider) + ' is in the car. Start the meter to begin the trip to ' + esc(j.drop.short) + '.' : 'Waiting for ' + esc(j.rider) + ' for <b data-live="pickupWait"></b>. The rider has been told you are here.') + '</p>' +
        '<div class="row">' + (aboard ? '<button type="button" class="btn primary" data-act="start">' + icon('play') + 'Start meter</button>' : '<button type="button" class="btn" data-act="boarded">Rider is in</button>') + '<button type="button" class="btn danger" data-act="cancel">No-show</button></div></div>';
    }
    if (p === 'on_trip') {
      return '<div class="action-card"><h3>To ' + esc(j.drop.short) + '</h3><p class="sub">' + esc(bookingLabel(j.bookingType)) + (j.rider ? ' · ' + esc(j.rider) : '') + ' · tolls added automatically</p>' +
        '<dl class="kv"><dt>Arrival</dt><dd class="num" data-live="eta"></dd><dt>Next toll</dt><dd data-live="nextToll"></dd></dl>' +
        '<div class="row"><button type="button" class="btn" data-act="nav">' + icon('nav') + 'Navigate</button><button type="button" class="btn danger" data-act="stop">' + icon('stop') + 'Stop meter</button></div></div>';
    }
    if (p === 'arrived') {
      return '<div class="action-card"><h3>Arrived at ' + esc(j.drop.short) + '</h3><p class="sub">The meter keeps counting waiting time until you stop it.</p>' +
        '<div class="row"><button type="button" class="btn primary" data-act="stop">' + icon('stop') + 'Stop meter</button></div></div>';
    }
    if (p === 'stopped') {
      return '<div class="action-card"><h3>Collect ' + aed(sim.snap.totalFils) + '</h3>' + breakdownHTML(sim.snap, 'compact') +
        '<div class="row"><button type="button" class="btn" data-act="cash">Cash received</button></div></div>';
    }
    if (p === 'paid') {
      return '<div class="action-card"><h3 class="note-ok">Paid by ' + esc(payLabel(sim.snap.payment.method)) + ' · ' + aed(sim.snap.totalFils) + '</h3>' +
        '<p class="sub">The rider has the e-receipt QR code on the rear screen. Clear the meter to go back to for hire.</p>' +
        '<div class="row"><button type="button" class="btn primary" data-act="clear">' + icon('check') + 'Clear meter</button></div></div>';
    }
    return '<div class="action-card"></div>';
  }

  function banner() {
    var p = sim.phase;
    var j = sim.job || sim.offer;
    var t = 'Location', v = esc(PLACES[sim.location].name), extra = '';
    if (p === 'offer') { t = 'New booking'; v = esc(j.pickup.name) + ' → ' + esc(j.drop.short); }
    else if (p === 'to_pickup') { t = 'To pickup'; v = esc(j.pickup.name); extra = '<div><div class="t">Speed</div><div class="v num" data-live="speed"></div></div>'; }
    else if (p === 'at_pickup') { t = 'At pickup'; v = esc(j.pickup.name); }
    else if (p === 'on_trip') { t = 'To'; v = esc(j.drop.name); extra = '<div><div class="t">Speed</div><div class="v num" data-live="speed"></div></div><div><div class="t">Remaining</div><div class="v num" data-live="remain"></div></div>'; }
    else if (p === 'arrived' || p === 'stopped' || p === 'paid') { t = 'Arrived'; v = esc(j.drop.name); }
    return '<div class="map-banner"><div class="grow"><div class="t">' + t + '</div><div class="v">' + v + '</div></div>' + extra + '</div>';
  }

  function renderHeadUnit() {
    renderNav();
    var main = $('#hu-main');
    var html = '';
    if (sim.tab === 'trip') {
      html = '<div class="trip"><div class="map-panel">' + mapSVG() + banner() + '<div class="map-legend">Schematic map, not to scale</div></div><div class="side">' + meterCard() + actionCard() + '</div></div>';
    } else if (sim.tab === 'jobs') {
      html = jobsPage();
    } else if (sim.tab === 'earnings') {
      html = shiftPage();
    } else if (sim.tab === 'driver') {
      html = driverPage();
    } else if (sim.tab === 'safety') {
      html = safetyPage();
    }
    if (sim.navSheet && sim.job) html += navSheet();
    main.innerHTML = html;
    renderToast();
  }

  function navTarget() {
    var j = sim.job;
    return sim.phase === 'to_pickup' || sim.phase === 'at_pickup' ? j.pickup : j.drop;
  }
  function navSheet() {
    var d = navTarget();
    var ll = d.lat + ',' + d.lng;
    return '<div class="sheet" role="dialog" aria-modal="true" aria-label="Navigate"><div class="sheet-card"><h3>Navigate to ' + esc(d.short) + '</h3>' +
      '<p>Mishwar hands the pin to the driver\'s maps app, so it never draws its own turn-by-turn on CarPlay.</p>' +
      '<a class="btn" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=' + ll + '&amp;dirflg=d">' + icon('pin') + 'Apple Maps</a>' +
      '<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + ll + '&amp;travelmode=driving">' + icon('pin') + 'Google Maps</a>' +
      '<a class="btn" target="_blank" rel="noopener" href="https://waze.com/ul?ll=' + ll + '&amp;navigate=yes">' + icon('pin') + 'Waze</a>' +
      '<button type="button" class="btn small" data-act="navClose">Close</button></div></div>';
  }

  function historyItems(limit) {
    return sim.history.slice(0, limit).map(function (h) {
      var cls = h.src === 'App' ? 'app' : h.src === 'Hail' ? 'hail' : '';
      return '<li><span class="srcchip ' + cls + '">' + esc(h.src) + '</span><div class="grow"><div class="t">' + esc(h.from) + ' → ' + esc(h.to) + '</div><div class="d">' + hhmm(h.at) + ' · ' + esc(h.pay) + '</div></div><span class="amt num">' + aed(h.fils) + '</span></li>';
    }).join('');
  }
  function jobsPage() {
    var offers = '';
    if (sim.offer) {
      var o = sim.offer;
      offers += '<li><span class="srcchip app">App</span><div class="grow"><div class="t">' + esc(o.pickup.short) + ' → ' + esc(o.drop.short) + '</div><div class="d">' + o.pickupKm.toFixed(1) + ' km away · ' + o.tripKm.toFixed(1) + ' km · est. ' + aed(o.lowFils) + ' to ' + aed(o.highFils) + ' · <span data-live="offerLeft"></span> left</div></div>' +
        '<button type="button" class="btn small primary" data-act="accept">Accept</button><button type="button" class="btn small" data-act="decline">Decline</button></li>';
    } else if (sim.job && sim.job.bookingType === 'ehail' && (sim.phase === 'to_pickup' || sim.phase === 'at_pickup')) {
      offers += '<li><span class="srcchip app">App</span><div class="grow"><div class="t">Accepted: ' + esc(sim.job.pickup.short) + ' → ' + esc(sim.job.drop.short) + '</div><div class="d">' + esc(sim.job.rider) + ' · in progress</div></div></li>';
    } else {
      offers += '<li><div class="grow"><div class="t">No open offers</div><div class="d">' + (sim.onBreak ? 'Paused while you are on break' : 'Bookings from every connected source land here') + '</div></div></li>';
    }
    offers += '<li><span class="srcchip">Dispatch</span><div class="grow"><div class="t">Operator dispatch · airport rank</div><div class="d">Queue position 14 · about 35 min wait</div></div></li>';
    offers += '<li><span class="srcchip">App</span><div class="grow"><div class="t">Partner app B</div><div class="d">Connected · no bookings near you</div></div></li>';
    return '<div class="page"><div class="page-head"><div><h2>Jobs</h2><p>One inbox for operator dispatch, partner apps and street hails. Partner names are placeholders.</p></div>' +
      (sim.phase === 'idle' && !sim.onBreak ? '<button type="button" class="btn small primary" data-act="hail">' + icon('play') + 'Street hail</button>' : '') + '</div>' +
      '<div class="grid2"><div class="card"><h3>Offers and sources</h3><ul class="list">' + offers + '</ul></div>' +
      '<div class="card"><h3>Today</h3><ul class="list">' + historyItems(4) + '</ul></div></div></div>';
  }
  function shiftPage() {
    var end = shiftEnd();
    return '<div class="page"><div class="page-head"><div><h2>Shift</h2><p>12-hour shift ' + hhmm(sim.shift.startMs) + ' to ' + hhmm(end) + ' · new hails blocked from ' + hhmm(end - 45 * 60000) + ' (last 45 minutes)</p></div>' +
      (sim.onBreak ? '<button type="button" class="btn small go" data-act="endBreak">End break</button>' : '<button type="button" class="btn small" data-act="break"' + (sim.phase === 'idle' ? '' : ' disabled') + '>Take a break</button>') + '</div>' +
      '<div class="card"><h3>Revenue today</h3><div class="big num" data-live="revenue"></div><div class="bar"><i data-live="targetPct" data-live-style="width"></i></div><div class="d" style="margin-top:8px;color:var(--muted);font-size:15px" data-live="targetText"></div></div>' +
      '<div class="grid3">' +
      '<div class="card metric"><div class="k">Trips</div><div class="v num" data-live="trips"></div></div>' +
      '<div class="card metric"><div class="k">On shift</div><div class="v num" data-live="onShift"></div></div>' +
      '<div class="card metric"><div class="k">Breaks used</div><div class="v num" data-live="breakUsed"></div></div>' +
      '<div class="card metric"><div class="k">Driving since break</div><div class="v num" data-live="sinceBreak"></div></div>' +
      '<div class="card metric" style="grid-column: span 2"><div class="k">Cash and card</div><div class="v num" style="font-size:22px" data-live="cashCard"></div></div>' +
      '</div></div>';
  }
  function driverPage() {
    return '<div class="page"><div class="page-head"><div><h2>Driver</h2><p>What the rider screen shows, and the records an inspector checks</p></div></div>' +
      '<div class="grid2"><div class="card"><div class="driver-card"><div class="avatar">' + DRIVER.initials + '</div><div><div style="font-size:28px;font-weight:800">' + DRIVER.name + '</div>' +
      '<div style="color:var(--muted);margin-top:6px;line-height:1.6">Permit ' + DRIVER.permit + ' · valid to ' + DRIVER.permitValid + '<br>Speaks ' + DRIVER.languages + '<br>Rating ' + DRIVER.rating + ' · ' + DRIVER.operator + '</div></div></div>' +
      '<h3 style="margin-top:18px">Shown to riders</h3><ul class="checks"><li>Name, photo and permit number</li><li>Languages spoken</li><li>Taxi number and operator</li></ul></div>' +
      '<div class="card"><h3>Vehicle and meter</h3><ul class="checks"><li>' + DRIVER.vehicle + ' · Taxi ' + DRIVER.taxi + '</li><li>Certified meter module, seal ' + DRIVER.seal + '</li><li>Meter last verified ' + DRIVER.verified + '</li><li>Mishwar reads the meter; it never sets the fare</li><li>Trip records signed and kept unchanged</li></ul>' +
      '<p style="color:var(--faint);font-size:14px;margin:16px 0 0">All names, permits, plates and seals in this prototype are fictional.</p></div></div></div>';
  }
  function safetyPage() {
    var sent = sim.sos;
    return '<div class="page"><div class="page-head"><div><h2>Safety</h2><p>Silent alert: the rider screen does not change when SOS is sent</p></div></div>' +
      '<div class="grid2"><div class="card"><div class="sos-wrap">' +
      (sent ? '<div class="sos-sent">Alert sent to the operator control centre at ' + hhmm(sent.at) + '</div><p style="color:var(--muted);margin:0">Live location shared · cabin camera clip saved</p><button type="button" class="btn" data-act="sosCancel">Cancel alert</button>'
        : '<button type="button" class="sos-btn" id="sos" aria-describedby="sos-help"><span class="ring"></span>SOS</button><p id="sos-help" style="color:var(--muted);margin:0">Press and hold for 1.5 seconds</p>') +
      '</div></div><div class="card"><h3>Fatigue and breaks</h3><ul class="checks"><li>Driving since last break: <b data-live="sinceBreak"></b></li><li>Breaks used: <b data-live="breakUsed"></b></li><li>A rest prompt appears after 3 hours of driving</li><li>Cabin camera alerts can feed this screen (later phase)</li></ul></div></div></div>';
  }

  // ---------------------------------------------------------------- CarPlay
  var CP_TABS = [{ id: 'trip', label: 'Trip', icon: 'trip' }, { id: 'jobs', label: 'Jobs', icon: 'jobs' }, { id: 'shift', label: 'Shift', icon: 'clock' }];
  function refreshCarPlay(periodic) {
    if (!sim) return;
    sim.cpSnap = { values: liveValues(), at: sim.clock, roof: roofState() };
    sim.cpLast = sim.clock;
    if (periodic) sim.cpDirty = true; else sim.dirty = true;
  }
  function cpActions() {
    var p = sim.phase;
    function b(act, label, primary) { return '<button type="button" data-cpact="' + act + '"' + (primary ? ' class="primary"' : '') + '>' + label + '</button>'; }
    if (sim.onBreak) return b('endBreak', 'End break', true);
    if (p === 'idle') return b('hail', 'Start meter', true);
    if (p === 'offer') return b('showOffer', 'View booking', true);
    if (p === 'to_pickup') return b('nav', 'Navigate') + b('arrived', 'Arrived', true);
    if (p === 'at_pickup') return sim.riderAboard ? b('start', 'Start meter', true) : b('boarded', 'Rider is in', true);
    if (p === 'on_trip') return b('nav', 'Navigate') + b('stop', 'Stop meter', true);
    if (p === 'arrived') return b('stop', 'Stop meter', true);
    if (p === 'stopped') return b('cash', 'Cash received', true);
    if (p === 'paid') return b('clear', 'Clear meter', true);
    return '';
  }
  function cpInfo() {
    var v = sim.cpSnap.values, j = sim.job;
    var items = [
      ['Status', sim.cpSnap.roof.text.charAt(0) + sim.cpSnap.roof.text.slice(1).toLowerCase()],
      ['Fare', 'AED ' + v.fareNum],
      ['Distance', v.dist], ['Time', v.elapsed],
      ['Waiting', v.wait], ['Tolls', v.tolls],
      ['To', j ? j.drop.short : '—'], ['Arrival', sim.phase === 'on_trip' ? v.eta : '—']
    ];
    return items.map(function (it) { return '<div class="item"><span>' + it[0] + '</span><span class="num">' + esc(it[1]) + '</span></div>'; }).join('');
  }
  function renderCarPlay() {
    $('#cp-tabs').innerHTML = CP_TABS.map(function (t) {
      return '<button type="button" role="tab" data-cptab="' + t.id + '" aria-selected="' + (sim.cpTab === t.id) + '">' + icon(t.icon) + t.label + '</button>';
    }).join('');
    var body = '';
    if (sim.cpTab === 'trip') {
      body = '<div class="cp-title">Trip</div><div class="cp-info" id="cp-info">' + cpInfo() + '</div><div class="cp-actions">' + cpActions() + '</div>' +
        '<div class="cp-foot"><span class="cp-refresh"><i></i>Updated <span data-live="cpAge">0</span> s ago · refreshes every 10 s · live fare on the meter</span></div>';
    } else if (sim.cpTab === 'jobs') {
      var cells = '<li class="section">Bookings</li>';
      if (sim.offer) {
        cells += '<li><button type="button" class="cell" data-cpact="showOffer"><div class="grow"><div class="t">' + esc(sim.offer.pickup.short) + ' → ' + esc(sim.offer.drop.short) + '</div><div class="d">' + sim.offer.pickupKm.toFixed(1) + ' km away · est. ' + aed(sim.offer.lowFils) + ' to ' + aed(sim.offer.highFils) + '</div></div><span class="chev">›</span></button></li>';
      } else {
        cells += '<li class="none">No open bookings</li>';
      }
      cells += '<li class="section">Today</li>';
      sim.history.slice(0, 4).forEach(function (h) {
        cells += '<li><button type="button" class="cell" tabindex="-1"><div class="grow"><div class="t">' + esc(h.from) + ' → ' + esc(h.to) + '</div><div class="d">' + hhmm(h.at) + ' · ' + esc(h.src) + ' · ' + esc(h.pay) + '</div></div><span class="num">' + aed(h.fils) + '</span></button></li>';
      });
      body = '<ul class="cp-list">' + cells + '</ul>';
    } else {
      var v = sim.cpSnap.values;
      var rows = [['On shift', v.onShift], ['Trips', v.trips], ['Revenue', v.revenue], ['Target', aed(sim.shift.targetFils)], ['Breaks used', v.breakUsed], ['Since break', v.sinceBreak]];
      body = '<div class="cp-title">Shift</div><div class="cp-info">' + rows.map(function (r) { return '<div class="item"><span>' + r[0] + '</span><span class="num">' + esc(r[1]) + '</span></div>'; }).join('') + '</div>' +
        '<div class="cp-actions">' + (sim.onBreak ? '<button type="button" class="primary" data-cpact="endBreak">End break</button>' : '<button type="button" data-cpact="break"' + (sim.phase === 'idle' ? '' : ' disabled') + '>Take a break</button>') + '</div>';
    }
    $('#cp-body').innerHTML = body;
    var alert = $('#cp-alert');
    if (sim.cpAlert === 'offer' && sim.offer) {
      var o = sim.offer;
      alert.hidden = false;
      alert.innerHTML = '<div class="box" role="alertdialog" aria-label="New booking"><div class="t">New booking · ' + o.pickupKm.toFixed(1) + ' km away</div><div class="d">' + esc(o.pickup.short) + ' → ' + esc(o.drop.short) + '<br>' + o.tripKm.toFixed(1) + ' km · est. ' + aed(o.lowFils) + ' to ' + aed(o.highFils) + '</div>' +
        '<div class="acts"><button type="button" data-cpact="decline">Decline</button><button type="button" class="primary" data-cpact="accept">Accept</button></div></div>';
    } else if (sim.cpAlert === 'nav' && sim.job) {
      var d = navTarget(), ll = d.lat + ',' + d.lng;
      alert.hidden = false;
      alert.innerHTML = '<div class="box" role="alertdialog" aria-label="Navigate"><div class="t">Navigate to ' + esc(d.short) + '</div><div class="d">Opens the driver\'s maps app with the pin.</div>' +
        '<div class="acts"><a class="cp-btn" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=' + ll + '">Maps</a><a class="cp-btn" target="_blank" rel="noopener" href="https://waze.com/ul?ll=' + ll + '&amp;navigate=yes">Waze</a><button type="button" data-cpact="navClose">Cancel</button></div></div>';
    } else {
      alert.hidden = true; alert.innerHTML = '';
    }
    $('#cp-app-maps').innerHTML = icon('pin');
    $('#cp-app-me').innerHTML = icon('trip');
    $('#cp-app-music').innerHTML = icon('music');
    $('#cp-home').innerHTML = icon('grid');
  }
  function renderCarPlayInfo() {
    var box = $('#cp-info');
    if (box && sim.cpTab === 'trip') box.innerHTML = cpInfo();
  }

  // ---------------------------------------------------------------- rider screen
  var STR = {
    en: {
      taxi: 'Taxi', welcome: 'Welcome', welcomeSub: 'Tell your driver where you are going, or book in the app. The fare starts when the meter starts.',
      hello: 'Hello', helloSub: 'Your driver has arrived. The meter starts once you are on board.',
      yourDriver: 'Your driver', permit: 'Permit', speaks: 'Speaks', rating: 'Rating',
      fare: 'Fare so far', start: 'Start', perKm: '/km', perMin: '/min waiting', distance: 'Distance', time: 'Time', waiting: 'Waiting',
      to: 'To', eta: 'Arriving in about', min: 'min', tolls: 'Tolls', noTolls: 'No tolls yet', total: 'Total to pay', totalPaid: 'Total paid',
      howPay: 'How would you like to pay?', card: 'Card', applepay: 'Apple Pay', nol: 'Nol card', cash: 'Cash',
      paidBy: 'Paid by', thanks: 'Thank you for riding', scan: 'Scan for your e-receipt', openReceipt: 'Open receipt',
      startFare: 'Start fare', distanceCharge: 'Distance', waitingCharge: 'Waiting', minApplied: 'Minimum fare applied',
      check: 'Please check the total before you pay.', rates: 'Rates'
    },
    ar: {
      taxi: 'تاكسي', welcome: 'أهلاً وسهلاً', welcomeSub: 'أخبر السائق بوجهتك أو احجز عبر التطبيق. تبدأ الأجرة عند تشغيل العداد.',
      hello: 'مرحباً', helloSub: 'وصل سائقك. يبدأ العداد بعد صعودك.',
      yourDriver: 'سائقك', permit: 'رقم التصريح', speaks: 'يتحدث', rating: 'التقييم',
      fare: 'الأجرة حتى الآن', start: 'أجرة البداية', perKm: '/كم', perMin: '/دقيقة انتظار', distance: 'المسافة', time: 'المدة', waiting: 'الانتظار',
      to: 'إلى', eta: 'الوصول خلال نحو', min: 'دقيقة', tolls: 'رسوم الطرق', noTolls: 'لا توجد رسوم طرق بعد', total: 'المبلغ المستحق', totalPaid: 'المبلغ المدفوع',
      howPay: 'كيف تود الدفع؟', card: 'بطاقة', applepay: 'Apple Pay', nol: 'بطاقة نول', cash: 'نقداً',
      paidBy: 'تم الدفع عبر', thanks: 'شكراً لركوبك معنا', scan: 'امسح الرمز للحصول على الإيصال الإلكتروني', openReceipt: 'فتح الإيصال',
      startFare: 'أجرة البداية', distanceCharge: 'المسافة', waitingCharge: 'الانتظار', minApplied: 'تم تطبيق الحد الأدنى للأجرة',
      check: 'يرجى التحقق من المبلغ قبل الدفع.', rates: 'التعرفة'
    }
  };
  function placeName(pl, lang) { return lang === 'ar' ? pl.ar : pl.short; }

  function riderDriverBlock(L, lang) {
    return '<div class="r-driver"><div class="avatar">' + DRIVER.initials + '</div><div><div class="n">' + DRIVER.name + '</div>' +
      '<div class="m">' + L.permit + ' <span class="ltr">' + DRIVER.permit + '</span> · ' + L.rating + ' ' + DRIVER.rating + '<br>' + L.speaks + ': ' + (lang === 'ar' ? DRIVER.languagesAr : DRIVER.languages) + '<br>' + (lang === 'ar' ? DRIVER.vehicleAr : DRIVER.vehicle) + '</div></div></div>';
  }
  function riderBreakdown(s, L, lang) {
    var rows = '<span>' + L.startFare + '</span><span>' + aed(s.startFils, lang) + '</span>' +
      '<span>' + L.distanceCharge + ' ' + kmText(s.chargedDistanceM, lang) + '</span><span>' + aed(s.distanceFils, lang) + '</span>' +
      '<span>' + L.waitingCharge + ' ' + dur(s.waitingSec, lang) + '</span><span>' + aed(s.waitingFils, lang) + '</span>';
    if (s.minimumApplied) rows += '<span>' + L.minApplied + '</span><span>' + aed(s.fareFils, lang) + '</span>';
    s.extras.forEach(function (e) {
      var gate = GATES.filter(function (g) { return e.label.indexOf(g.name) !== -1; })[0];
      var label = lang === 'ar' ? 'سالك' + (gate ? ' · ' + gate.nameAr : '') : e.label;
      rows += '<span>' + esc(label) + '</span><span>' + aed(e.fils, lang) + '</span>';
    });
    rows += '<span class="total">' + (s.payment ? L.totalPaid : L.total) + '</span><span class="total">' + aed(s.totalFils, lang) + '</span>';
    return '<div class="r-break">' + rows + '</div>';
  }
  function renderRider() {
    var lang = sim.riderLang, L = STR[lang], p = sim.phase, j = sim.job, s = sim.snap;
    var el = $('#rider');
    el.setAttribute('lang', lang);
    el.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    var top = '<div class="r-top"><span><b>' + (lang === 'ar' ? DRIVER.operatorAr : DRIVER.operator) + '</b> · ' + L.taxi + ' <span class="ltr">' + DRIVER.taxi + '</span></span>' +
      '<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="en" aria-pressed="' + (lang === 'en') + '">English</button><button type="button" data-lang="ar" aria-pressed="' + (lang === 'ar') + '">عربي</button></div></div>';
    var rates = L.start + ' ' + aed(s && s.startFils ? s.startFils : F.resolveStartFare(TARIFF, j ? j.bookingType : 'street', sim.clock).fils, lang) + ' · ' + aed(TARIFF.distance.perKmFils, lang) + L.perKm + ' · ' + aed(TARIFF.waiting.perMinFils, lang) + L.perMin;
    var body = '';
    if (p === 'on_trip' || p === 'arrived') {
      body = '<div class="r-body"><div class="r-panel"><div class="r-fare-k">' + L.fare + '</div><div class="r-fare num"><small>' + (lang === 'ar' ? 'د.إ' : 'AED') + '</small><span data-live="rFare"></span></div>' +
        '<div class="r-rates">' + rates + '</div>' +
        '<div class="r-grid"><div class="stat"><div class="k">' + L.distance + '</div><div class="v num" data-live="rDist"></div></div><div class="stat"><div class="k">' + L.time + '</div><div class="v num" data-live="rTime"></div></div><div class="stat"><div class="k">' + L.waiting + '</div><div class="v num" data-live="rWait"></div></div></div></div>' +
        '<div class="r-panel">' + riderDriverBlock(L, lang) + '<div class="r-route"><div class="to">' + L.to + ' ' + esc(placeName(j.drop, lang)) + '</div><div class="r-prog"><i data-live="rProg" data-live-style="width"></i></div><div class="eta" data-live="rEta"></div></div>' +
        '<div class="r-tolls"><b>' + L.tolls + ':</b> <span data-live="rTolls"></span></div></div></div>';
    } else if (p === 'stopped') {
      body = '<div class="r-body"><div class="r-panel">' + riderBreakdown(s, L, lang) + '<div class="muted" style="font-size:14px;margin-top:auto">' + L.check + '</div></div>' +
        '<div class="r-panel"><div style="font-size:20px;font-weight:800">' + L.howPay + '</div><div class="pay-grid">' +
        ['card', 'applepay', 'nol', 'cash'].map(function (m) { return '<button type="button" class="btn' + (m === 'card' ? ' primary' : '') + '" data-pay="' + m + '">' + L[m] + '</button>'; }).join('') +
        '</div></div></div>';
    } else if (p === 'paid') {
      var rc = sim.receipt;
      body = '<div class="r-body"><div class="r-panel"><div class="paid-ok">' + L.paidBy + ' ' + L[s.payment.method] + ' ✓</div><div style="font-size:18px">' + L.thanks + '</div>' + riderBreakdown(s, L, lang) + '</div>' +
        '<div class="r-panel" style="align-items:center;text-align:center"><div class="qr" id="qr">' + qrSVG(rc.url) + '</div><div style="font-weight:700;font-size:17px">' + L.scan + '</div>' +
        '<a class="btn small" href="' + esc(rc.local) + '" target="_blank" rel="noopener" data-receipt="1">' + L.openReceipt + '</a></div></div>';
    } else {
      var greet = (p === 'at_pickup' && j && j.rider) ? '<h2>' + L.hello + ' ' + esc(j.rider) + '</h2><p>' + L.helloSub + '</p>' : '<h2>' + L.welcome + '</h2><p>' + L.welcomeSub + '</p>';
      body = '<div class="r-welcome"><div class="r-panel">' + greet + '<div class="r-rates" style="margin-top:auto"><b>' + L.rates + ':</b> ' + rates + '</div></div>' +
        '<div class="r-panel"><div class="r-fare-k">' + L.yourDriver + '</div>' + riderDriverBlock(L, lang) + '</div></div>';
    }
    el.innerHTML = top + body;
  }

  // ---------------------------------------------------------------- audit log
  function renderAudit() {
    var ol = $('#audit');
    if (!ol || !sim) return;
    if (!sim.audit.length) { ol.innerHTML = '<li class="empty">No meter events yet.</li>'; return; }
    ol.innerHTML = sim.audit.slice(0, 60).map(function (e) {
      var d = '';
      if (e.type === 'HIRED') d = bookingLabel(e.bookingType) + ' · start ' + aed(e.startFils);
      else if (e.type === 'TOLL' || e.type === 'SURCHARGE') d = e.label + ' · ' + aed(e.fils);
      else if (e.type === 'STOPPED') d = 'Total ' + aed(e.totalFils) + (e.minimumApplied ? ' (minimum fare)' : '');
      else if (e.type === 'PAID') d = payLabel(e.method) + ' · ' + aed(e.fils);
      else if (e.type === 'CLEARED') d = e.paid ? 'Back to for hire' : 'Cleared without payment';
      return '<li><span class="seq num">#' + e.seq + '</span><span class="num">' + hhmmss(Date.parse(e.at)) + '</span><b>' + e.type + '</b><span>' + esc(d) + '</span></li>';
    }).join('');
  }

  // ---------------------------------------------------------------- rendering loop
  var liveEls = [];
  function collectLive() { liveEls = $$('[data-live]'); }
  function renderStructure() {
    renderHeadUnit();
    renderCarPlay();
    renderRider();
    collectLive();
    var cpMode = sim.mode === 'carplay';
    $('#headunit').hidden = cpMode;
    $('#carplay').hidden = !cpMode;
    $('#carplay-rules').hidden = !cpMode;
    $('#driver-title').textContent = cpMode ? 'Driver screen: CarPlay view' : 'Driver screen: in-dash head unit';
    $('#driver-note').textContent = cpMode ? 'Driver\'s iPhone projected to the car screen · 800×480' : 'Android head unit fitted at upfit · 1280×560';
    $('#driver-explain').innerHTML = cpMode
      ? 'The same trip as Apple allows it on CarPlay: <strong>templates only, no map, values refreshed every 10 seconds</strong>. Useful for drivers who bring an iPhone, but it cannot replace the meter or the in-dash OS.'
      : 'The full OS on an in-dash Android unit fitted with the meter, roof sign and camera: <strong>live meter, map, one job inbox, shift timer, driver identity and SOS</strong>. Click <strong>Accept</strong> on the booking, or turn on Autoplay.';
    var wrap = $('#driver-wrap');
    wrap.setAttribute('data-w', cpMode ? '800' : '1280');
    wrap.setAttribute('data-h', cpMode ? '480' : '560');
    wrap.style.maxWidth = cpMode ? '900px' : '';
    fitAll();
  }
  function renderLive() {
    var v = liveValues();
    var cpAge = Math.floor((sim.clock - sim.cpLast) / 1000);
    v.cpAge = String(cpAge);
    var cp = sim.mode === 'carplay';
    for (var i = 0; i < liveEls.length; i++) {
      var el = liveEls[i];
      var key = el.getAttribute('data-live');
      if (key === 'roof') {
        var r = roofState();
        var cls = 'pill ' + r.cls;
        if (el.className !== cls) el.className = cls;
        continue;
      }
      if (cp && el.closest('#carplay') && key !== 'cpClock' && key !== 'cpAge') continue;
      var val = key === 'roofText' ? roofState().text : v[key];
      if (val === undefined) continue;
      if (el.getAttribute('data-live-style') === 'width') { if (el.style.width !== val) el.style.width = val; }
      else if (el.textContent !== val) el.textContent = val;
    }
    if (sim.cpDirty) { sim.cpDirty = false; renderCarPlayInfo(); }
    updateMap();
    var ring = $('#offer-ring');
    if (ring && sim.offer) {
      var left = Math.max(0, (sim.offer.expiresAt - sim.clock) / (sim.offer.expiresAt - sim.offer.createdAt));
      ring.setAttribute('stroke-dashoffset', (138.2 * (1 - left)).toFixed(1));
    }
  }

  function fitAll() {
    $$('.device-wrap').forEach(function (wrap) {
      var w = Number(wrap.getAttribute('data-w')), h = Number(wrap.getAttribute('data-h'));
      var scale = wrap.clientWidth / w;
      wrap.style.height = (h * scale) + 'px';
      $$('.device', wrap).forEach(function (d) { d.style.transform = 'scale(' + scale + ')'; });
    });
  }

  var lastFrame = 0;
  function frame(now) {
    if (!lastFrame) lastFrame = now;
    var dt = Math.min(0.25, (now - lastFrame) / 1000);
    lastFrame = now;
    if (!sim.paused) {
      sim.acc += dt * sim.speed;
      var n = Math.floor(sim.acc);
      sim.acc -= n;
      for (var i = 0; i < n; i++) step();
    }
    if (sim.toast && sim.toast.until < Date.now()) { sim.toast = null; renderToast(); }
    if (sim.dirty) { sim.dirty = false; renderStructure(); }
    renderLive();
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- events
  function act(name, arg) {
    switch (name) {
      case 'accept': accept(); break;
      case 'decline': decline(); break;
      case 'arrived': arriveAtPickup(); break;
      case 'boarded': sim.riderAboard = true; sim.dirty = true; refreshCarPlay(); break;
      case 'start': startMeter(); break;
      case 'hail': startStreetHail(); break;
      case 'stop': stopMeter(); break;
      case 'cash': pay('cash'); break;
      case 'pay': pay(arg); break;
      case 'clear': clearMeter(); break;
      case 'cancel': cancelJob(); break;
      case 'nav': if (sim.mode === 'carplay') { sim.cpAlert = 'nav'; } else { sim.navSheet = true; } sim.dirty = true; break;
      case 'navClose': sim.navSheet = false; sim.cpAlert = null; sim.dirty = true; break;
      case 'break': toggleBreak(true); break;
      case 'endBreak': toggleBreak(false); break;
      case 'showOffer': sim.cpAlert = 'offer'; sim.dirty = true; break;
      case 'sosCancel': sim.sos = null; sim.dirty = true; break;
    }
  }
  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-act],[data-tab],[data-cptab],[data-cpact],[data-pay],[data-lang],[data-mode],[data-speed]');
      if (!t) return;
      if (t.hasAttribute('data-act')) act(t.getAttribute('data-act'));
      else if (t.hasAttribute('data-tab')) { sim.tab = t.getAttribute('data-tab'); sim.navSheet = false; sim.dirty = true; }
      else if (t.hasAttribute('data-cptab')) { sim.cpTab = t.getAttribute('data-cptab'); sim.dirty = true; }
      else if (t.hasAttribute('data-cpact')) act(t.getAttribute('data-cpact'));
      else if (t.hasAttribute('data-pay')) act('pay', t.getAttribute('data-pay'));
      else if (t.hasAttribute('data-lang')) { sim.riderLang = t.getAttribute('data-lang'); sim.dirty = true; }
      else if (t.hasAttribute('data-mode')) setMode(t.getAttribute('data-mode'));
      else if (t.hasAttribute('data-speed')) { sim.speed = Number(t.getAttribute('data-speed')); syncControls(); }
    });
    var sel = $('#scenario');
    sel.innerHTML = SCENARIOS.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('');
    sel.addEventListener('change', function () { reset(sel.value); });
    $('#play').addEventListener('click', function () { sim.paused = !sim.paused; syncControls(); });
    $('#restart').addEventListener('click', function () { reset(sim.scenario); });
    $('#autoplay').addEventListener('change', function (e) { sim.autoplay = e.target.checked; });
    // SOS: press and hold 1.5 s (pointer or keyboard)
    var holdTimer = null;
    function holdStart(e) {
      var b = e.target.closest('#sos');
      if (!b || holdTimer) return;
      if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return;
      if (e.type === 'keydown') e.preventDefault();
      b.classList.add('holding');
      holdTimer = setTimeout(function () {
        holdTimer = null;
        sim.sos = { at: sim.clock };
        showToast('!', 'SOS sent to the control centre. The rider screen did not change.');
        sim.dirty = true;
      }, 1500);
    }
    function holdEnd() {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      var b = $('#sos'); if (b) b.classList.remove('holding');
    }
    document.addEventListener('pointerdown', holdStart);
    document.addEventListener('pointerup', holdEnd);
    document.addEventListener('pointercancel', holdEnd);
    document.addEventListener('keydown', function (e) { if (e.target.closest && e.target.closest('#sos') && !e.repeat) holdStart(e); });
    document.addEventListener('keyup', function (e) { if (e.target.closest && e.target.closest('#sos')) holdEnd(); });
    if (window.ResizeObserver) new ResizeObserver(fitAll).observe(document.body);
    window.addEventListener('resize', fitAll);
  }
  function setMode(mode) {
    sim.mode = mode === 'carplay' ? 'carplay' : 'headunit';
    sim.navSheet = false; if (sim.cpAlert === 'nav') sim.cpAlert = null;
    refreshCarPlay();
    syncControls();
  }
  function syncControls() {
    if (!sim) return;
    $$('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === sim.mode)); });
    $$('[data-speed]').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-speed')) === sim.speed)); });
    $('#play').textContent = sim.paused ? 'Play' : 'Pause';
    $('#scenario').value = sim.scenario;
    $('#autoplay').checked = sim.autoplay;
    sim.dirty = true;
  }

  // ---------------------------------------------------------------- test and demo API
  window.mishwar = {
    get sim() { return sim; },
    snapshot: function () { return sim.meter.snapshot(sim.clock); },
    events: function () { return sim.meter.events(); },
    step: function (n) { for (var i = 0; i < (n || 1); i++) step(); sim.dirty = true; },
    runUntil: function (pred, max) { for (var i = 0; i < (max || 20000); i++) { if (pred(sim)) break; step(); } sim.dirty = true; return pred(sim); },
    act: function (name, arg) { act(name, arg); },
    setMode: setMode,
    setTab: function (t) { sim.tab = t; sim.dirty = true; },
    setCarPlayTab: function (t) { sim.cpTab = t; sim.dirty = true; },
    setLang: function (l) { sim.riderLang = l; sim.dirty = true; },
    pause: function () { sim.paused = true; syncControls(); },
    play: function () { sim.paused = false; syncControls(); },
    reset: function (id) { reset(id || sim.scenario); },
    render: function () { sim.dirty = false; renderStructure(); renderLive(); },
    routes: ROUTES, tariff: TARIFF, metersPerUnit: M_PER_U
  };

  // ---------------------------------------------------------------- boot
  var params = new URLSearchParams(location.search);
  reset(params.get('scenario') || SCENARIOS[0].id);
  if (params.get('paused') === '1') sim.paused = true;
  if (params.get('autoplay') === '1') sim.autoplay = true;
  if (params.get('mode') === 'carplay') sim.mode = 'carplay';
  if (params.get('lang') === 'ar') sim.riderLang = 'ar';
  if (params.get('speed')) sim.speed = Number(params.get('speed')) || 30;
  bind();
  syncControls();
  renderStructure();
  requestAnimationFrame(frame);
})();
