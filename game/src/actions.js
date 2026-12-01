// Sunpetal Acres — actions: planting, watering, harvesting, ending the day.
// Every action answers at once: the bed changes the moment you click it,
// and the day ends cleanly with a short summary of what grew.

import {
  CROPS, cropById, seasonOf, sellPrice, dayInSeason,
  DAYS_PER_SEASON, TOTAL_DAYS, makeRng,
} from './state.js';

export function growthStage(bed) {
  if (!bed.crop) return -1;
  const crop = cropById(bed.crop);
  if (bed.growth >= crop.days) return 4;
  return Math.min(3, Math.floor((bed.growth / crop.days) * 4));
}

export function isMature(bed) {
  return bed.crop !== null && bed.growth >= cropById(bed.crop).days;
}

export function plantSeed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  const crop = cropById(game.selectedSeed);
  if (bed.crop) { game.message = 'That bed is already planted.'; return false; }
  if (bed.weed) { game.message = 'Pull the weed first — click it with the trowel.'; return false; }
  if (game.seeds[crop.id] <= 0) { game.message = `No ${crop.name} seeds left — buy more at the market (press B).`; return false; }
  if (game.coins < crop.seedCost) { game.message = `Not enough coins for ${crop.name} seed (${crop.seedCost}c).`; return false; }
  game.seeds[crop.id]--;
  game.coins -= crop.seedCost;
  bed.crop = crop.id;
  bed.growth = 0;
  bed.plantedDay = game.day;
  game.planted++;
  game.message = `Planted ${crop.name} — water it so it grows tonight.`;
  return true;
}

export function waterBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (bed.wateredToday) { game.message = 'Already watered today — the soil is damp.'; return false; }
  bed.moisture = Math.min(2, bed.moisture + 1);
  bed.wateredToday = true;
  game.watered++;
  game.sparkles.push({ x: bedIndex, born: Date.now() });
  game.message = bed.crop
    ? `Watered the ${cropById(bed.crop).name} — it will grow tonight.`
    : 'Watered the soil — plant a seed here and it will thrive.';
  return true;
}

export function harvestBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!isMature(bed)) {
    game.message = bed.crop ? 'Not ripe yet — give it another watered night.' : 'Nothing to harvest here.';
    return false;
  }
  const crop = cropById(bed.crop);
  game.harvest[crop.id]++;
  game.harvested++;
  bed.crop = null;
  bed.growth = 0;
  game.message = `Harvested a ${crop.name}! Sell the basket for ${sellPrice(crop, game.day)}c${crop.favored === seasonOf(game.day) ? ' (season bonus!)' : ''}.`;
  return true;
}

export function pullWeed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!bed.weed) return false;
  bed.weed = false;
  game.message = 'Weed pulled — the bed can grow again.';
  return true;
}

export function buySeeds(game, cropId, count) {
  const crop = cropById(cropId);
  const cost = crop.seedCost * count;
  if (game.coins < cost) { game.message = `Need ${cost}c for ${count}× ${crop.name} seeds.`; return false; }
  game.coins -= cost;
  game.seeds[cropId] += count;
  game.message = `Bought ${count}× ${crop.name} seeds for ${cost}c.`;
  return true;
}

export function sellHarvest(game) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = game.harvest[crop.id];
    if (n > 0) {
      total += n * sellPrice(crop, game.day);
      count += n;
      game.harvest[crop.id] = 0;
    }
  }
  if (count === 0) { game.message = 'Basket is empty — harvest ripe crops first.'; return false; }
  game.coins += total;
  game.earned += total;
  game.message = `Sold ${count} crops for ${total}c! Total earned: ${game.earned}c.`;
  return true;
}

function rollWeather(game) {
  const rng = makeRng(game.day * 7919 + 13);
  const roll = rng();
  game.weather = roll < 0.25 ? 'rain' : roll < 0.45 ? 'cloudy' : 'sunny';
  if (game.weather === 'rain') {
    for (const bed of game.beds) bed.moisture = Math.min(2, bed.moisture + 1);
  }
}

function sproutWeeds(game) {
  const rng = makeRng(game.day * 104729 + 7);
  const count = rng() < 0.5 ? 1 : 2;
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(rng() * game.beds.length);
    game.beds[idx].weed = true;
  }
}

function gradeGame(game) {
  if (game.earned >= 900) return 'S — Master Gardener!';
  if (game.earned >= 600) return 'A — Fine Harvest';
  if (game.earned >= 350) return 'B — Good Gardener';
  if (game.earned >= 150) return 'C — Sprouting Talent';
  return 'D — Keep Digging';
}

// End the day: moist crops grow a stage, moisture dries a little, weeds may
// sprout, the weather rolls for tomorrow, and the season turns every 10 days.
export function endDay(game) {
  if (game.over) return;
  let grew = 0;
  let thirsty = 0;
  for (const bed of game.beds) {
    if (bed.crop) {
      if (bed.moisture > 0) {
        bed.growth++;
        grew++;
      } else {
        thirsty++;
      }
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
    bed.wateredToday = false;
  }
  game.day++;
  if (game.day > TOTAL_DAYS) {
    game.over = true;
    game.grade = gradeGame(game);
    game.message = `Season over! You earned ${game.earned}c across 40 days. Grade: ${game.grade}`;
    return;
  }
  rollWeather(game);
  sproutWeeds(game);
  const seasonTurned = dayInSeason(game.day) === 1;
  const weatherNote = game.weather === 'rain'
    ? ' Rain fell overnight — every bed is damp.'
    : game.weather === 'cloudy' ? ' A cloudy morning.' : ' A sunny morning.';
  game.message = `Day ${game.day} — ${grew} crop${grew === 1 ? '' : 's'} grew overnight${thirsty ? `, ${thirsty} stayed thirsty` : ''}.${seasonTurned ? ` Welcome to ${['Spring', 'Summer', 'Autumn', 'Winter'][seasonOf(game.day)]}!` : ''}${weatherNote}`;
  game.dayLog.push({ day: game.day - 1, grew, thirsty });
}
