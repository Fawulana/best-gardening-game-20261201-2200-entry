// Sunpetal Acres — demo scenes: fixed, deterministic garden states used only
// when the page is opened with ?demo=<scene>, so screenshots are reproducible
// renders of the game's own code. Normal play never touches these.

import { newGame } from './state.js';

function setBed(game, i, crop, growth, moisture) {
  const bed = game.beds[i];
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.plantedDay = 1;
}

// A thriving mid-spring garden: every bed planted, crops at all five stages,
// some ripe, the can in hand, seeds and harvests in stock.
function coverScene() {
  const game = newGame();
  game.day = 6;
  game.coins = 148;
  game.earned = 96;
  game.harvested = 7;
  game.planted = 12;
  game.watered = 18;
  game.seeds = { radish: 5, lettuce: 4, carrot: 3, tomato: 2, pumpkin: 1 };
  game.harvest = { radish: 3, lettuce: 2, carrot: 1, tomato: 1, pumpkin: 0 };
  game.weather = 'sunny';
  setBed(game, 0, 'radish', 2, 2);   // mature
  setBed(game, 1, 'lettuce', 1, 1);  // sprout
  setBed(game, 2, 'carrot', 2, 2);   // growing
  setBed(game, 3, 'tomato', 4, 1);   // budding
  setBed(game, 4, 'pumpkin', 0, 1);  // seed
  setBed(game, 5, 'radish', 1, 2);   // sprout
  setBed(game, 6, 'tomato', 5, 2);   // mature
  setBed(game, 7, 'carrot', 4, 1);   // mature
  setBed(game, 8, 'lettuce', 3, 2);  // mature
  setBed(game, 9, 'pumpkin', 3, 1);  // growing
  setBed(game, 10, 'carrot', 0, 0);  // seed
  setBed(game, 11, 'lettuce', 2, 2); // growing
  game.beds[5].weed = false;
  game.tool = 'can';
  game.selectedSeed = 'tomato';
  game.message = 'Day 6 of Spring — the garden is thriving. Water the thirsty beds!';
  return game;
}

// Early spring: first plantings, trowel in hand, a weed to pull.
function plantingScene() {
  const game = newGame();
  game.day = 2;
  game.coins = 41;
  game.earned = 0;
  game.seeds = { radish: 3, lettuce: 2, carrot: 2, tomato: 1, pumpkin: 1 };
  game.weather = 'cloudy';
  setBed(game, 0, 'radish', 0, 1);
  setBed(game, 1, 'lettuce', 0, 1);
  setBed(game, 4, 'carrot', 1, 2);
  setBed(game, 5, 'radish', 1, 1);
  game.beds[9].weed = true;
  game.tool = 'trowel';
  game.selectedSeed = 'carrot';
  game.message = 'Day 2 of Spring — plant the Amber Carrots, then water every bed.';
  return game;
}

// Harvest morning: a full basket to sell, several ripe crops glowing.
function harvestScene() {
  const game = newGame();
  game.day = 9;
  game.coins = 210;
  game.earned = 240;
  game.harvested = 14;
  game.planted = 16;
  game.seeds = { radish: 2, lettuce: 2, carrot: 1, tomato: 1, pumpkin: 0 };
  game.harvest = { radish: 4, lettuce: 3, carrot: 2, tomato: 2, pumpkin: 1 };
  game.weather = 'sunny';
  setBed(game, 0, 'radish', 2, 1);
  setBed(game, 1, 'tomato', 5, 2);
  setBed(game, 2, 'pumpkin', 7, 1);
  setBed(game, 3, 'carrot', 4, 2);
  setBed(game, 4, 'lettuce', 3, 1);
  setBed(game, 5, 'radish', 2, 0);
  setBed(game, 6, 'tomato', 3, 2);
  setBed(game, 7, 'carrot', 2, 1);
  setBed(game, 8, 'lettuce', 1, 2);
  setBed(game, 9, 'pumpkin', 4, 1);
  setBed(game, 10, 'radish', 0, 1);
  setBed(game, 11, 'tomato', 5, 2);
  game.tool = 'basket';
  game.selectedSeed = 'radish';
  game.message = 'Day 9 of Spring — ripe crops glow gold. Harvest, then sell the basket!';
  return game;
}

// Autumn: the season has turned, the palette warms, pumpkins pay double.
function autumnScene() {
  const game = newGame();
  game.day = 23;
  game.coins = 386;
  game.earned = 512;
  game.harvested = 29;
  game.planted = 34;
  game.seeds = { radish: 3, lettuce: 1, carrot: 4, tomato: 0, pumpkin: 2 };
  game.harvest = { radish: 1, lettuce: 0, carrot: 3, tomato: 1, pumpkin: 2 };
  game.weather = 'rain';
  setBed(game, 0, 'pumpkin', 7, 2);
  setBed(game, 1, 'carrot', 4, 2);
  setBed(game, 2, 'pumpkin', 5, 2);
  setBed(game, 3, 'carrot', 3, 2);
  setBed(game, 4, 'radish', 2, 2);
  setBed(game, 5, 'tomato', 5, 2);
  setBed(game, 6, 'pumpkin', 2, 2);
  setBed(game, 7, 'lettuce', 3, 2);
  setBed(game, 8, 'carrot', 1, 2);
  setBed(game, 9, 'pumpkin', 6, 2);
  setBed(game, 10, 'radish', 0, 2);
  setBed(game, 11, 'carrot', 4, 2);
  game.tool = 'can';
  game.selectedSeed = 'pumpkin';
  game.message = 'Day 3 of Autumn — rain watered every bed. Pumpkins pay double this season!';
  return game;
}

const SCENES = { cover: coverScene, planting: plantingScene, harvest: harvestScene, autumn: autumnScene };

export function demoGame(scene) {
  const build = SCENES[scene];
  return build ? build() : null;
}
