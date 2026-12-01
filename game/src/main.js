// Sunpetal Acres — main: boot the game, run the frame loop, keep the
// status line in sync for screen readers. ?demo=cover|planting|harvest|autumn
// loads a fixed garden scene (used for the entry's screenshots).

import { newGame } from './state.js';
import { demoGame } from './demo.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { playSfx } from './sfx.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const demo = params.get('demo');
let game = demo ? demoGame(demo) || newGame() : newGame();

// Exposed for play-testing and screenshots: window.__game is the live state.
window.__game = game;

const input = attachInput(canvas, game, playSfx);
const mouse = input.mouse;

let lastStatus = '';
function syncStatus() {
  const g = input.getState();
  const line = `Day ${g.day} of 40. Coins ${g.coins}. ${g.message}`;
  if (line !== lastStatus) {
    lastStatus = line;
    statusEl.textContent = line;
  }
}

function frame(now) {
  const g = input.getState();
  const t = now / 1000;
  render(ctx, g, mouse, t);
  syncStatus();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
