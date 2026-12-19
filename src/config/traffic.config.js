// Traffic tuning. Change numbers here; nothing else needs editing.
'use strict';
RD.TRAFFIC = {
  // share of traffic by category (any scale). `base` is the design default; each city adjusts it.
  mix: {
    base: { small: 35, sedan: 20, bike: 20, suv: 8, rick: 7, van: 5, truck: 3, bus: 2 },
    isb: { small: 31, sedan: 27, bike: 15, suv: 15, rick: 3, van: 5, truck: 2, bus: 2, special: 0 },
    pindi: { small: 31, sedan: 13, bike: 24, suv: 2, rick: 11, van: 8, truck: 3, bus: 6, cart: 5 },
  },
  // how each era of vehicle is favoured in each city
  era: { isb: { old: .55, mid: 1, new: 1.5, lux: 1 }, pindi: { old: 1.6, mid: 1, new: .35, lux: .08 } },
  // always keep at least one of these about
  must: { isb: ['mehran', 'altis', 'civic', 'cd70', 'bus', 'fortuner', 'police'], pindi: ['kbus', 'mehran', 'bolan', 'cd70', 'tonga', 'chingchi', 'taxi', 'corolla_indus', 'bullcart', 'bedford', 'family70'] },
  // active vehicles per graphics setting, and the multiplier in each city
  density: { low: 15, medium: 30, high: 50, ultra: 75 }, crowd: { isb: 1, pindi: 1.3 },
  radius: { isb: 260, pindi: 135 }, spacing: { isb: 14, pindi: 7.5 }, pace: { isb: 1, pindi: .68 },
  followGap: { isb: 1.7, pindi: 1.0 }, reckless: .1,
  busStop: { wait: [6, 10], kinds: ['bus', 'kbus', 'coaster', 'metrobus', 'hiace'] },
};
