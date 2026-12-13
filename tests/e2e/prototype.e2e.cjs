// End-to-end check of the clickable prototype with Playwright.
// Run: node tests/e2e/prototype.e2e.cjs [--shots]
// Drives a full app-booking trip, a street hail in CarPlay view, the Arabic
// rider screen and the e-receipt, and fails on any console error.
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const URL = 'file://' + path.join(ROOT, 'prototype', 'index.html') + '?paused=1';
const SHOTS = process.argv.includes('--shots');
const SHOT_DIR = path.join(ROOT, 'docs', 'screens');

let failures = 0;
function check(cond, msg) {
  if (cond) console.log('  ok   ' + msg);
  else { failures += 1; console.log('  FAIL ' + msg); }
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/ERR_|net::/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.mishwar && window.mishwar.sim);
  if (SHOTS) fs.mkdirSync(SHOT_DIR, { recursive: true });
  const shot = async (name, sel) => {
    if (!SHOTS) return;
    await page.evaluate(() => window.mishwar.render());
    await page.waitForTimeout(150);
    const target = sel ? page.locator(sel) : page;
    await target.screenshot({ path: path.join(SHOT_DIR, name + '.png') });
  };
  const sim = (expr) => page.evaluate(expr);
  const run = (fnSrc, max) => page.evaluate(([src, m]) => window.mishwar.runUntil(new Function('s', 'return ' + src), m), [fnSrc, max || 20000]);
  const render = () => page.evaluate(() => window.mishwar.render());
  const noOverflow = async (label) => {
    await render();
    const bad = await page.evaluate(() => {
      const sels = ['#headunit .trip', '#headunit .side', '#headunit .action-card', '#headunit .meter-card', '#headunit .page', '#headunit .card', '#rider .r-panel', '#rider .r-body', '#carplay .cp-body'];
      const out = [];
      for (const sel of sels) document.querySelectorAll(sel).forEach((el) => {
        if (el.offsetParent === null) return;
        const h = el.scrollHeight - el.clientHeight, w = el.scrollWidth - el.clientWidth;
        if (h > 2 || w > 2) out.push(sel + ' +' + h + 'px tall, +' + w + 'px wide');
      });
      return out;
    });
    check(bad.length === 0, 'nothing overflows: ' + label + (bad.length ? ' -> ' + bad.join('; ') : ''));
  };

  console.log('Head unit: app booking trip');
  check(await sim(() => window.mishwar.sim.phase) === 'idle', 'starts idle and for hire');
  check((await page.textContent('#headunit .hu-status')).includes('FOR HIRE'), 'roof sign shows FOR HIRE');
  await run("s.phase === 'offer'");
  await render();
  check(await page.isVisible('#headunit [data-act="accept"]'), 'booking offer appears with Accept');
  await noOverflow('offer');
  await shot('head-unit-offer', '#driver-wrap');
  await page.click('#headunit .action-card [data-act="accept"]');
  check(await sim(() => window.mishwar.sim.phase) === 'to_pickup', 'Accept moves to pickup');
  await noOverflow('to pickup');
  await run("s.phase === 'at_pickup'");
  await run('s.riderAboard');
  await noOverflow('rider on board');
  await page.click('#headunit [data-act="start"]');
  let snap = await sim(() => window.mishwar.snapshot());
  check(snap.state === 'HIRED', 'meter is HIRED after Start meter');
  check(snap.startFils === 900, 'Mon 14:05 app booking starts at AED 9.00 (got ' + snap.startFils + ')');
  await run("s.gatesDone['Al Barsha']");
  snap = await sim(() => window.mishwar.snapshot());
  check(snap.extras.length === 1 && snap.extrasFils === 400, 'Salik Al Barsha adds AED 4.00 automatically');
  await run("s.progressU / s.route.lenU > 0.62");
  await render();
  await noOverflow('on trip');
  await shot('head-unit-trip', '#driver-wrap');
  await shot('rider-trip-en', '#rider-wrap');
  await page.click('#rider [data-lang="ar"]');
  await render();
  check(await page.getAttribute('#rider', 'dir') === 'rtl', 'rider screen switches to Arabic, right to left');
  check((await page.textContent('#rider')).includes('الأجرة'), 'Arabic fare label shown');
  await noOverflow('Arabic rider screen');
  await shot('rider-trip-ar', '#rider-wrap');
  await page.click('#rider [data-lang="en"]');
  await run("s.phase === 'arrived'");
  snap = await sim(() => window.mishwar.snapshot());
  check(Math.abs(snap.distanceM - 23800) < 60, 'trip covers 23.8 km (got ' + snap.distanceM + ' m)');
  check(snap.extras.length === 2 && snap.extrasFils === 800, 'both Salik gates charged');
  check(snap.waitingSec > 120, 'traffic produced waiting time (' + snap.waitingSec + ' s)');
  await render();
  await page.click('#headunit [data-act="stop"]');
  snap = await sim(() => window.mishwar.snapshot());
  const expected = snap.startFils + Math.round(snap.chargedDistanceM * 214 / 1000) + Math.round(snap.waitingSec * 50 / 60) + snap.extrasFils;
  check(snap.state === 'STOPPED', 'Stop meter moves to STOPPED');
  check(Math.abs(snap.totalFils - expected) <= 1, 'total matches start + distance + waiting + tolls (' + snap.totalFils + ' vs ' + expected + ')');
  check(snap.totalFils > 5500 && snap.totalFils < 8000, 'Marina to Downtown costs AED 55 to 80 (got ' + (snap.totalFils / 100).toFixed(2) + ')');
  await render();
  await noOverflow('stopped');
  await shot('head-unit-stopped', '#driver-wrap');
  await shot('rider-pay', '#rider-wrap');
  await page.click('#rider [data-pay="card"]');
  await render();
  snap = await sim(() => window.mishwar.snapshot());
  check(snap.payment && snap.payment.method === 'card', 'rider paid by card on the rear screen');
  check(await page.isVisible('#qr svg'), 'e-receipt QR code drawn');
  await noOverflow('paid');
  await shot('rider-paid', '#rider-wrap');
  const local = await page.getAttribute('#rider [data-receipt]', 'href');
  const receipt = await ctx.newPage();
  await receipt.goto('file://' + path.join(ROOT, 'prototype', local), { waitUntil: 'domcontentloaded' });
  const rtext = await receipt.textContent('#receipt');
  check(rtext.includes('AED ' + (snap.totalFils / 100).toFixed(2)), 'receipt page shows the same total');
  check(rtext.includes('Paid by Card'), 'receipt shows the payment method');
  if (SHOTS) {
    await receipt.setViewportSize({ width: 390, height: 844 });
    await receipt.screenshot({ path: path.join(SHOT_DIR, 'receipt-phone.png'), fullPage: true });
  }
  await receipt.close();
  const tampered = await ctx.newPage();
  await tampered.goto('file://' + path.join(ROOT, 'prototype', 'receipt.html') + '#r=eyJ2IjoxLCJmciI6IjxpbWcgc3JjPXggb25lcnJvcj1hbGVydCgxKT4ifQ', { waitUntil: 'domcontentloaded' });
  check(await tampered.locator('#receipt img').count() === 0, 'receipt escapes injected HTML');
  await tampered.close();
  await page.click('#headunit [data-act="clear"]');
  const after = await sim(() => ({ phase: window.mishwar.sim.phase, loc: window.mishwar.sim.location, trips: window.mishwar.sim.shift.trips, hist: window.mishwar.sim.history.length }));
  check(after.phase === 'idle' && after.loc === 'downtown', 'cleared meter is for hire at Downtown');
  check(after.trips === 10 && after.hist === 4, 'shift and history updated');
  const ev = await sim(() => window.mishwar.events().map((e) => e.type));
  check(JSON.stringify(ev) === JSON.stringify(['HIRED', 'TOLL', 'TOLL', 'STOPPED', 'PAID', 'CLEARED']), 'audit trail: ' + ev.join(' > '));
  check(await page.locator('#audit li').count() === 6, 'audit panel lists 6 events');

  console.log('Other head-unit pages');
  for (const tab of ['jobs', 'earnings', 'driver', 'safety']) {
    await page.evaluate((t) => window.mishwar.setTab(t), tab);
    await render();
    check(await page.isVisible('#hu-main .page'), tab + ' page renders');
    await noOverflow(tab + ' page');
    await shot('head-unit-' + tab, '#driver-wrap');
  }
  await page.evaluate(() => window.mishwar.setTab('safety'));
  await render();
  const box = await page.locator('#sos').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(1700);
  await page.mouse.up();
  await render();
  check((await page.textContent('#hu-main')).includes('Alert sent'), 'holding SOS for 1.5 s sends the alert');
  check(!(await page.textContent('#rider')).includes('SOS'), 'rider screen stays unchanged (silent alert)');
  await page.evaluate(() => window.mishwar.act('sosCancel'));
  await page.evaluate(() => window.mishwar.setTab('trip'));

  console.log('CarPlay view: street hail');
  await page.click('[data-mode="carplay"]');
  await render();
  check(await page.isVisible('#carplay') && !(await page.isVisible('#headunit')), 'CarPlay view replaces the head unit');
  check(await page.locator('#carplay svg[role="img"]').count() === 0, 'no map drawn inside CarPlay');
  await page.click('#carplay [data-cpact="hail"]');
  await page.evaluate(() => window.mishwar.step(40));
  await render();
  const fareText = () => page.textContent('#cp-info');
  const age = await page.evaluate(() => (window.mishwar.sim.clock - window.mishwar.sim.cpLast) / 1000);
  const f1 = await fareText();
  await page.evaluate((n) => window.mishwar.step(n), Math.max(0, 9 - age));
  await page.evaluate(() => window.mishwar.render());
  const f2 = await fareText();
  check(f1 === f2, 'CarPlay values hold for 10 s');
  await page.evaluate(() => window.mishwar.step(2));
  await page.evaluate(() => { const m = window.mishwar; m.render(); });
  const f3 = await fareText();
  check(f3 !== f2, 'CarPlay values refresh after 10 s');
  await noOverflow('CarPlay trip');
  await shot('carplay-trip', '#driver-wrap');
  await page.evaluate(() => window.mishwar.setCarPlayTab('jobs'));
  await render();
  await noOverflow('CarPlay jobs');
  await shot('carplay-jobs', '#driver-wrap');
  const items = await page.locator('#carplay .cp-list li button.cell').count();
  check(items > 0 && items <= 12, 'CarPlay list shows 1 to 12 items (' + items + ')');
  await page.evaluate(() => window.mishwar.setCarPlayTab('trip'));
  await page.evaluate(() => window.mishwar.reset('mon-offpeak'));
  await page.evaluate(() => window.mishwar.setMode('carplay'));
  await run("s.phase === 'offer'");
  await render();
  check(await page.isVisible('#cp-alert .box'), 'CarPlay shows the booking as an alert template');
  await shot('carplay-offer', '#driver-wrap');
  await page.click('#cp-alert [data-cpact="accept"]');
  check(await sim(() => window.mishwar.sim.phase) === 'to_pickup', 'accept from CarPlay alert works');

  console.log('Tariff bands by scenario');
  for (const [id, want] of [['mon-peak', 1300], ['fri-evening', 1300], ['sat-night', 1000], ['mon-offpeak', 900]]) {
    await page.evaluate((s) => { window.mishwar.reset(s); window.mishwar.setMode('headunit'); }, id);
    await run("s.phase === 'offer'");
    await page.evaluate(() => window.mishwar.act('accept'));
    await run('s.riderAboard');
    await page.evaluate(() => window.mishwar.act('start'));
    const s = await sim(() => window.mishwar.snapshot());
    check(s.startFils === want, id + ' app booking start fare AED ' + (want / 100).toFixed(2) + ' (got ' + s.startFils + ')');
  }

  console.log('Layout');
  await page.evaluate(() => { window.mishwar.reset('mon-offpeak'); window.mishwar.setMode('headunit'); });
  await run("s.phase === 'offer'");
  await render();
  if (SHOTS) await page.screenshot({ path: path.join(SHOT_DIR, 'overview-desktop.png') });
  for (const vp of [{ width: 390, height: 844 }, { width: 820, height: 1180 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(vp);
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(overflow <= 0, 'no horizontal scroll at ' + vp.width + 'px (' + overflow + ')');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  if (SHOTS) await page.screenshot({ path: path.join(SHOT_DIR, 'overview-phone.png'), fullPage: false });

  check(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(failures ? failures + ' check(s) failed' : 'All checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
