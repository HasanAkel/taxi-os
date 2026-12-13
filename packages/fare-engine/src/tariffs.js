/*!
 * Mishwar tariffs: published UAE taxi tariffs as data.
 * Each tariff lists its sources and the assumptions we made where the
 * published table is silent. Confirm every value with the regulator
 * (RTA, ITC, SRTA) before any real use. Money is integer fils.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MishwarTariffs = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MON_THU = [1, 2, 3, 4];
  var FRI = [5];
  var SAT_SUN = [6, 0];

  var DUBAI_RTA = {
    id: 'dubai-rta-2025-11',
    name: 'Dubai standard taxi (RTA)',
    emirate: 'Dubai',
    currency: 'AED',
    utcOffsetMinutes: 240,
    asOf: '2025-11-06',
    application: 'S',
    distance: {
      perKmFils: 214,
      note: 'RTA sets the per-km rate monthly from fuel prices; AED 2.14 to 2.26 was reported in Nov 2025. Demo value: replace with the current month.'
    },
    waiting: { perMinFils: 50 },
    minimumFare: { street: 1200, ehail: 1300, 'default': 1200 },
    startFares: {
      street: [
        { days: 'all', from: '06:00', to: '22:00', fils: 500, label: 'Street hail, day' },
        { days: 'all', from: '22:00', to: '24:00', fils: 550, label: 'Street hail, night' },
        { days: 'all', from: '00:00', to: '06:00', fils: 550, label: 'Street hail, night' }
      ],
      ehail: [
        { days: MON_THU, from: '00:00', to: '06:00', fils: 1000, label: 'App booking, night' },
        { days: MON_THU, from: '06:00', to: '08:00', fils: 900, label: 'App booking, off-peak' },
        { days: MON_THU, from: '08:00', to: '10:00', fils: 1300, label: 'App booking, peak' },
        { days: MON_THU, from: '10:00', to: '16:00', fils: 900, label: 'App booking, off-peak' },
        { days: MON_THU, from: '16:00', to: '20:00', fils: 1300, label: 'App booking, peak' },
        { days: MON_THU, from: '20:00', to: '22:00', fils: 900, label: 'App booking, off-peak' },
        { days: MON_THU, from: '22:00', to: '24:00', fils: 1000, label: 'App booking, night' },
        { days: FRI, from: '00:00', to: '06:00', fils: 1000, label: 'App booking, night' },
        { days: FRI, from: '06:00', to: '08:00', fils: 900, label: 'App booking, off-peak' },
        { days: FRI, from: '08:00', to: '10:00', fils: 1300, label: 'App booking, peak' },
        { days: FRI, from: '10:00', to: '16:00', fils: 900, label: 'App booking, off-peak' },
        { days: FRI, from: '16:00', to: '24:00', fils: 1300, label: 'App booking, peak' },
        { days: SAT_SUN, from: '00:00', to: '06:00', fils: 1000, label: 'App booking, night' },
        { days: SAT_SUN, from: '06:00', to: '16:00', fils: 900, label: 'App booking, off-peak' },
        { days: SAT_SUN, from: '16:00', to: '24:00', fils: 1300, label: 'App booking, peak' }
      ],
      airport: [
        { days: 'all', from: '00:00', to: '24:00', fils: 2500, vehicle: 'van', label: 'Airport, van' },
        { days: 'all', from: '00:00', to: '24:00', fils: 2000, label: 'Airport' }
      ],
      pod: [
        { days: 'all', from: '06:00', to: '22:00', fils: 800, label: 'People of Determination, day' },
        { days: 'all', from: '22:00', to: '24:00', fils: 900, label: 'People of Determination, night' },
        { days: 'all', from: '00:00', to: '06:00', fils: 900, label: 'People of Determination, night' }
      ],
      port_rashid: [
        { days: 'all', from: '00:00', to: '24:00', fils: 2500, label: 'Port Rashid' }
      ]
    },
    tolls: {
      salik: { label: 'Salik', perGateFils: 400 }
    },
    surcharges: {
      SHARJAH_ENTRY: { label: 'Sharjah entry fee', fils: null, note: 'Listed in the RTA fare formula; amount not published on the fare page.' }
    },
    sources: [
      { title: 'RTA taxi fare page', url: 'https://www.rta.ae/wps/portal/rta/ae/home/promotion/taxi-fare' },
      { title: 'Gulf News, 6 Nov 2025: RTA revises Dubai taxi fares', url: 'https://gulfnews.com/uae/transport/rta-revises-dubai-taxi-fares-whats-changing-for-app-users-all-you-must-know-1.500335199' }
    ],
    assumptions: [
      'Time bands are read as calendar-day bands in UAE time (UTC+4).',
      'The minimum fare applies to the meter fare before tolls and surcharges.',
      'Charging uses OIML R21 single application (S): time below the cross-over speed, distance above it.',
      'Salik is billed per gate at a flat AED 4, as reported for taxis in Nov 2025.',
      'App-booking start fares already include the booking fee, as the RTA table shows them.'
    ]
  };

  var ABU_DHABI_ITC = {
    id: 'abu-dhabi-itc',
    name: 'Abu Dhabi silver taxi (ITC)',
    emirate: 'Abu Dhabi',
    currency: 'AED',
    utcOffsetMinutes: 240,
    asOf: '2026-12-13',
    application: 'S',
    distance: { perKmFils: 182 },
    waiting: { perMinFils: 50 },
    minimumFare: { 'default': 1200 },
    startFares: {
      street: [
        { days: 'all', from: '06:00', to: '22:00', fils: 500, label: 'Flag fall, day' },
        { days: 'all', from: '22:00', to: '24:00', fils: 550, label: 'Flag fall, night' },
        { days: 'all', from: '00:00', to: '06:00', fils: 550, label: 'Flag fall, night' }
      ],
      ehail: [
        { days: 'all', from: '06:00', to: '22:00', fils: 900, label: 'Flag fall + booking fee, day' },
        { days: 'all', from: '22:00', to: '24:00', fils: 1050, label: 'Flag fall + booking fee, night' },
        { days: 'all', from: '00:00', to: '06:00', fils: 1050, label: 'Flag fall + booking fee, night' }
      ],
      airport: [
        { days: 'all', from: '00:00', to: '24:00', fils: 2000, label: 'Airport flag fall' }
      ]
    },
    tolls: {
      darb: { label: 'Darb', perGateFils: 400, note: 'Placeholder: confirm how Darb is billed in Abu Dhabi taxis.' }
    },
    surcharges: {},
    sources: [
      { title: 'Abu Dhabi Mobility taxi fares', url: 'https://admobility.gov.ae/en/taxi-fares' }
    ],
    assumptions: [
      'The fares page shows no date; values were read on 13 Dec 2026.',
      'An app booking is the flag fall plus the booking fee (AED 4 day, AED 5 night).',
      'The Darb amount is a placeholder.'
    ]
  };

  return {
    DUBAI_RTA: DUBAI_RTA,
    ABU_DHABI_ITC: ABU_DHABI_ITC,
    all: [DUBAI_RTA, ABU_DHABI_ITC]
  };
});
