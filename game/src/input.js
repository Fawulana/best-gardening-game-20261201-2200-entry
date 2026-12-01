// Sunpetal Acres — input: mouse clicks on beds, tools, seeds and buttons,
// plus keyboard shortcuts. Clicking a bed with the current tool acts at once.

import { CROPS } from './state.js';
import {
  bedAt, pointIn, toolRect, seedRowRect, BTN_END_DAY, BTN_SELL, BTN_RESTART, PANEL,
} from './render.js';
import {
  plantSeed, waterBed, harvestBed, pullWeed, buySeeds, sellHarvest, endDay,
} from './actions.js';
import { newGame } from './state.js';

export function makeMouse() {
  return { x: 0, y: 0, inside: false, down: false };
}

export function attachInput(canvas, game, sfx) {
  const mouse = makeMouse();
  let state = game;

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function actOnBed(i) {
    const bed = state.beds[i];
    if (state.over) return;
    if (bed.weed && state.tool !== 'trowel') {
      state.message = 'A weed blocks this bed — switch to the trowel [T] to pull it.';
      return;
    }
    if (state.tool === 'can') {
      if (waterBed(state, i)) sfx('water');
    } else if (state.tool === 'trowel') {
      if (bed.weed) {
        if (pullWeed(state, i)) sfx('weed');
      } else if (plantSeed(state, i)) {
        sfx('plant');
      }
    }
    // Basket harvests; it never plants.
    if (state.tool === 'basket' && bed.crop) {
      if (harvestBed(state, i)) sfx('harvest');
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
  canvas.addEventListener('mousedown', (e) => {
    mouse.down = true;
    const p = canvasPos(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    handleClick(p.x, p.y);
  });
  canvas.addEventListener('mouseup', () => { mouse.down = false; });

  function handleClick(x, y) {
    if (state.over) {
      if (pointIn(BTN_RESTART, x, y)) {
        state = newGame();
        window.__game = state;
      }
      return;
    }
    const bed = bedAt(x, y);
    if (bed >= 0) { actOnBed(bed); return; }
    for (let i = 0; i < 3; i++) {
      if (pointIn(toolRect(i), x, y)) {
        state.tool = ['can', 'trowel', 'basket'][i];
        state.message = state.tool === 'can'
          ? 'Watering can in hand — click a bed to water it.'
          : state.tool === 'trowel'
            ? 'Trowel in hand — click a seed, then a bed to plant.'
            : 'Basket in hand — click a ripe crop to harvest it.';
        sfx('click');
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i++) {
      if (pointIn(seedRowRect(i), x, y)) {
        state.selectedSeed = CROPS[i].id;
        state.tool = 'trowel';
        state.message = `${CROPS[i].name} selected — click an empty bed to plant it.`;
        sfx('click');
        return;
      }
    }
    if (pointIn(BTN_END_DAY, x, y)) { endDay(state); sfx('day'); return; }
    if (pointIn(BTN_SELL, x, y)) { if (sellHarvest(state)) sfx('sell'); return; }
    if (pointIn(PANEL, x, y)) return;
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '5') {
      state.selectedSeed = CROPS[Number(k) - 1].id;
      state.tool = 'trowel';
      state.message = `${CROPS[Number(k) - 1].name} selected — click an empty bed to plant it.`;
    } else if (k === 'w') { state.tool = 'can'; state.message = 'Watering can in hand.'; }
    else if (k === 't') { state.tool = 'trowel'; state.message = 'Trowel in hand.'; }
    else if (k === 'h') { state.tool = 'basket'; state.message = 'Basket in hand — click a ripe crop.'; }
    else if (k === 'n') { if (!state.over) { endDay(state); sfx('day'); } }
    else if (k === 's') { if (sellHarvest(state)) sfx('sell'); }
    else if (k === 'b') { buySeeds(state, state.selectedSeed, 3); }
    else if (k === 'r' && state.over) {
      state = newGame();
      window.__game = state;
    }
  });

  return {
    mouse,
    getState() { return state; },
  };
}
