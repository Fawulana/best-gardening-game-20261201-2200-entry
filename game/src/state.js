// Sunpetal Acres — game state: seasons, crops, beds, inventories.
// One season lasts 10 days; the year is Spring, Summer, Autumn, Winter (40 days).
// Water and soil moisture carry between days: a bed watered today stays damp
// tomorrow, and a crop only grows overnight when its bed is moist.

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#aee3f5', leaf: '#69b34c' },
  { name: 'Summer', color: '#f2b705', sky: '#8fd0f0', leaf: '#4da34a' },
  { name: 'Autumn', color: '#e07b39', sky: '#f2c98a', leaf: '#c96a2e' },
  { name: 'Winter', color: '#7fb3d5', sky: '#cfdce8', leaf: '#5d8a7a' },
];

// Each crop pays off on its own schedule. `days` is nights of moist soil to
// maturity; `favored` season doubles its sell price, so the choice of what
// to plant now versus what the season rewards is the game's central tension.
export const CROPS = [
  { id: 'radish',  name: 'Crimson Radish', days: 2, seedCost: 4,  sell: 11, favored: 0, sprout: '#e84c6f', fruit: '#d6336c' },
  { id: 'lettuce', name: 'Moon Lettuce',   days: 3, seedCost: 6,  sell: 17, favored: 0, sprout: '#8fd14f', fruit: '#b8e986' },
  { id: 'carrot',  name: 'Amber Carrot',   days: 4, seedCost: 8,  sell: 24, favored: 2, sprout: '#5cb85c', fruit: '#f08a1d' },
  { id: 'tomato',  name: 'Sun Tomato',     days: 5, seedCost: 12, sell: 38, favored: 1, sprout: '#4da34a', fruit: '#e63946' },
  { id: 'pumpkin', name: 'Ember Pumpkin',  days: 7, seedCost: 18, sell: 62, favored: 2, sprout: '#3e8e41', fruit: '#ef7d1a' },
];

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const DAYS_PER_SEASON = 10;
export const TOTAL_DAYS = 40;

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonOf(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonName(day) {
  return SEASONS[seasonOf(day)].name;
}

export function sellPrice(crop, day) {
  return crop.favored === seasonOf(day) ? crop.sell * 2 : crop.sell;
}

export function newBed() {
  return { crop: null, growth: 0, moisture: 0, weed: false, wateredToday: false, plantedDay: 0 };
}

export function newGame() {
  const beds = [];
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) beds.push(newBed());
  return {
    day: 1,
    coins: 60,
    earned: 0,
    harvested: 0,
    planted: 0,
    watered: 0,
    // Seed pouch and harvest basket: the two inventories the player manages.
    seeds: { radish: 4, lettuce: 3, carrot: 2, tomato: 1, pumpkin: 1 },
    harvest: { radish: 0, lettuce: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    beds,
    tool: 'can',            // 'can' | 'trowel' | 'basket'
    selectedSeed: 'radish',
    weather: 'sunny',       // 'sunny' | 'rain' | 'cloudy'
    message: 'Welcome to Sunpetal Acres! Pick a seed, plant it, water it.',
    over: false,
    grade: '',
    rainDrops: [],
    sparkles: [],
    dayLog: [],
  };
}

// Small deterministic RNG (mulberry32) so demo scenes and weather are stable.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
