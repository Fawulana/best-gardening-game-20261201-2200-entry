// Sunpetal Acres — render: the whole garden, HUD, calendar and inventories,
// drawn on one canvas. The beds stay the hero; the panels frame them.

import { SEASONS, CROPS, cropById, seasonOf, dayInSeason, sellPrice, DAYS_PER_SEASON } from './state.js';
import { drawPlant, drawCropIcon, drawWateringCan } from './plants.js';
import { growthStage, isMature } from './actions.js';

export const W = 1280;
export const H = 720;

// Garden bed rectangles, shared with input handling.
export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return { x: 28 + col * 206, y: 88 + row * 164, w: 190, h: 150 };
}

export const PANEL = { x: 872, y: 80, w: 384, h: 560 };
export const BTN_END_DAY = { x: 872, y: 596, w: 186, h: 44 };
export const BTN_SELL = { x: 1070, y: 596, w: 186, h: 44 };
export const BTN_RESTART = { x: 540, y: 470, w: 200, h: 46 };

export function toolRect(i) {
  return { x: 888 + i * 122, y: 108, w: 112, h: 52 };
}

export function seedRowRect(i) {
  return { x: 888, y: 212 + i * 40, w: 352, h: 36 };
}

export function harvestRowRect(i) {
  return { x: 888, y: 462 + i * 24, w: 352, h: 22 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 600} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function soilColor(moisture) {
  if (moisture >= 2) return '#4a3220';
  if (moisture === 1) return '#6b4a2f';
  return '#8a6a45';
}

function drawBed(ctx, game, i, t, hover) {
  const bed = game.beds[i];
  const r = bedRect(i);
  // Bed frame and soil.
  ctx.fillStyle = '#7a5a33';
  rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
  ctx.fill();
  ctx.fillStyle = soilColor(bed.moisture);
  rr(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (const fy of [r.y + 42, r.y + 84, r.y + 126]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, fy);
    ctx.lineTo(r.x + r.w - 10, fy);
    ctx.stroke();
  }
  // Moisture sheen.
  if (bed.moisture > 0) {
    ctx.fillStyle = 'rgba(120,180,255,0.18)';
    rr(ctx, r.x + 6, r.y + 6, r.w - 12, 18, 8);
    ctx.fill();
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - 34;
  if (bed.crop) {
    drawPlant(ctx, bed.crop, growthStage(bed), cx, cy, 1.15, t);
    if (isMature(bed)) {
      // Ripe glow + sparkle so mature crops read at a glance.
      const pulse = 0.5 + 0.3 * Math.sin(t * 3 + i);
      ctx.strokeStyle = `rgba(255,215,0,${pulse})`;
      ctx.lineWidth = 3;
      rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
      ctx.stroke();
      text(ctx, '★ RIPE ★', cx, r.y + 16, 13, '#ffe27a', 800, 'center');
    } else {
      const crop = cropById(bed.crop);
      const pct = Math.round((bed.growth / crop.days) * 100);
      text(ctx, `${crop.name} · ${pct}%`, cx, r.y + 16, 12, '#ffe9c4', 700, 'center');
    }
  } else if (bed.weed) {
    drawWeed(ctx, cx, cy);
    text(ctx, 'Weed! Click with trowel', cx, r.y + 16, 12, '#ffd9a0', 700, 'center');
  } else {
    text(ctx, 'empty bed', cx, cy - 6, 13, 'rgba(255,233,196,0.55)', 600, 'center');
  }
  if (hover) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.stroke();
  }
}

function drawWeed(ctx, cx, cy) {
  ctx.strokeStyle = '#7a9e3f';
  ctx.lineWidth = 3;
  for (const a of [-0.9, -0.3, 0.3, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + Math.sin(a) * 18, cy - 22, cx + Math.sin(a) * 30, cy - 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCalendar(ctx, game) {
  const season = SEASONS[seasonOf(game.day)];
  const x0 = 640;
  const y0 = 14;
  text(ctx, `${season.name} · Day ${dayInSeason(game.day)}/10`, x0, y0 + 8, 15, '#fff8e7', 800, 'left');
  text(ctx, `Year day ${game.day} / 40`, x0, y0 + 30, 12, '#ffe9c4', 600, 'left');
  // Ten day cells: past days filled, today outlined gold, future empty.
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cx = x0 + 210 + (d - 1) * 26;
    ctx.fillStyle = d < dayInSeason(game.day) ? season.color : 'rgba(255,255,255,0.25)';
    rr(ctx, cx, y0 + 2, 22, 22, 5);
    ctx.fill();
    if (d === dayInSeason(game.day)) {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2.5;
      rr(ctx, cx, y0 + 2, 22, 22, 5);
      ctx.stroke();
    }
    text(ctx, String(d), cx + 11, y0 + 13, 12, d < dayInSeason(game.day) ? '#2e4a2f' : '#fff8e7', 700, 'center');
  }
  // Weather badge.
  const wx = x0 + 210 + 10 * 26 + 18;
  const icon = game.weather === 'rain' ? '🌧' : game.weather === 'cloudy' ? '☁' : '☀';
  text(ctx, icon, wx, y0 + 13, 20, '#fff', 400, 'left');
  text(ctx, game.weather, wx + 28, y0 + 13, 12, '#fff8e7', 600, 'left');
}

function drawPanel(ctx, game, t) {
  const p = PANEL;
  ctx.fillStyle = 'rgba(255,248,231,0.96)';
  rr(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();

  text(ctx, '🧰 Tools', p.x + 16, p.y + 16, 15, '#4a3220', 800);
  const tools = [
    { id: 'can', label: 'Watering can', key: 'W' },
    { id: 'trowel', label: 'Trowel · plant', key: 'T' },
    { id: 'basket', label: 'Basket · harvest', key: 'H' },
  ];
  tools.forEach((tool, i) => {
    const r = toolRect(i);
    const active = game.tool === tool.id;
    ctx.fillStyle = active ? '#ffd700' : '#fff';
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = active ? '#b8860b' : '#c9a86a';
    ctx.lineWidth = active ? 3 : 1.5;
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.stroke();
    text(ctx, tool.label, r.x + r.w / 2, r.y + 18, 12, '#4a3220', 700, 'center');
    text(ctx, `[${tool.key}]`, r.x + r.w / 2, r.y + 38, 11, '#8a6d3b', 600, 'center');
  });

  text(ctx, '🌱 Seed pouch — click a seed, then a bed', p.x + 16, p.y + 104, 14, '#4a3220', 800);
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = game.tool === 'trowel' && game.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : i % 2 ? '#f7ecd2' : '#fff8e7';
    rr(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      rr(ctx, r.x, r.y, r.w, r.h, 7);
      ctx.stroke();
    }
    drawCropIcon(ctx, crop.id, r.x + 20, r.y + 18, 12);
    const bonus = crop.favored === seasonOf(game.day);
    text(ctx, crop.name, r.x + 42, r.y + 12, 13, '#4a3220', 700);
    text(ctx, `${crop.days}d · ${crop.seedCost}c`, r.x + 42, r.y + 26, 11, '#8a6d3b', 600);
    text(ctx, `×${game.seeds[crop.id]}`, r.x + r.w - 88, r.y + 18, 14, '#4a3220', 800, 'center');
    text(ctx, bonus ? `★ ${sellPrice(crop, game.day)}c` : `${sellPrice(crop, game.day)}c`, r.x + r.w - 34, r.y + 18, 13, bonus ? '#c96a00' : '#6b7a3f', 800, 'center');
    text(ctx, `[${i + 1}]`, r.x + r.w - 128, r.y + 18, 11, '#b0a080', 600, 'center');
  });
  text(ctx, '★ = season bonus: double sell price', p.x + 16, p.y + 340, 11, '#c96a00', 700);

  text(ctx, '🧺 Harvest basket — press S to sell all', p.x + 16, p.y + 360, 14, '#4a3220', 800);
  CROPS.forEach((crop, i) => {
    const r = harvestRowRect(i);
    text(ctx, crop.name, r.x + 8, r.y + 11, 12, '#4a3220', 600);
    text(ctx, `×${game.harvest[crop.id]}`, r.x + 190, r.y + 11, 13, '#4a3220', 800, 'center');
    text(ctx, `${game.harvest[crop.id] * sellPrice(crop, game.day)}c`, r.x + r.w - 10, r.y + 11, 12, '#6b7a3f', 700, 'right');
  });
}

function drawButtons(ctx, game) {
  for (const [r, label, sub] of [
    [BTN_END_DAY, '🌙 End Day [N]', 'grow the garden'],
    [BTN_SELL, '💰 Sell Basket [S]', 'cash in the harvest'],
  ]) {
    ctx.fillStyle = '#3f7d3a';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#2c5a28';
    ctx.lineWidth = 2;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    text(ctx, label, r.x + r.w / 2, r.y + 16, 14, '#fff', 800, 'center');
    text(ctx, sub, r.x + r.w / 2, r.y + 33, 11, '#d8f0c8', 600, 'center');
  }
}

function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(20,30,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8e7';
  rr(ctx, 390, 170, 500, 360, 16);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  rr(ctx, 390, 170, 500, 360, 16);
  ctx.stroke();
  text(ctx, '🌻 Season Complete! 🌻', 640, 220, 28, '#4a3220', 800, 'center');
  text(ctx, `Grade: ${game.grade}`, 640, 268, 22, '#c96a00', 800, 'center');
  text(ctx, `Coins earned: ${game.earned}c`, 640, 312, 17, '#4a3220', 700, 'center');
  text(ctx, `Crops planted: ${game.planted}   ·   harvested: ${game.harvested}`, 640, 344, 15, '#4a3220', 600, 'center');
  text(ctx, `Beds watered: ${game.watered}   ·   coins left: ${game.coins}c`, 640, 372, 15, '#4a3220', 600, 'center');
  text(ctx, 'Thanks for playing Sunpetal Acres!', 640, 414, 15, '#6b7a3f', 700, 'center');
  ctx.fillStyle = '#3f7d3a';
  rr(ctx, BTN_RESTART.x, BTN_RESTART.y, BTN_RESTART.w, BTN_RESTART.h, 10);
  ctx.fill();
  text(ctx, '↻ Play again [R]', 640, BTN_RESTART.y + 24, 16, '#fff', 800, 'center');
}

export function render(ctx, game, mouse, t) {
  const season = SEASONS[seasonOf(game.day)];
  // Sky and grass, tinted by the season.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.55, '#cfe8b8');
  sky.addColorStop(1, '#9ccb7f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Top bar.
  ctx.fillStyle = 'rgba(46,74,47,0.92)';
  ctx.fillRect(0, 0, W, 64);
  text(ctx, '🌻 Sunpetal Acres', 24, 22, 24, '#fff8e7', 800);
  text(ctx, 'plant · water · harvest · four seasons', 24, 46, 12, '#d8f0c8', 600);
  text(ctx, `🪙 ${game.coins}c`, 470, 32, 22, '#ffd700', 800, 'center');
  text(ctx, `earned ${game.earned}c`, 470, 52, 11, '#ffe9c4', 600, 'center');
  drawCalendar(ctx, game);

  // Garden ground.
  ctx.fillStyle = 'rgba(90,140,70,0.55)';
  rr(ctx, 16, 76, 840, 568, 16);
  ctx.fill();
  const hoverBed = mouse.inside ? bedAt(mouse.x, mouse.y) : -1;
  for (let i = 0; i < game.beds.length; i++) drawBed(ctx, game, i, t, i === hoverBed);

  drawPanel(ctx, game, t);
  drawButtons(ctx, game);

  // Message + controls strip.
  ctx.fillStyle = 'rgba(46,74,47,0.92)';
  ctx.fillRect(0, 656, W, 64);
  text(ctx, game.message, 24, 678, 15, '#fff8e7', 600);
  text(ctx, 'Keys: 1–5 seeds · W can · T trowel · H basket · B buy seeds · N end day · S sell · R restart', 24, 702, 12, '#d8f0c8', 600);

  // The watering can in hand: the cursor itself.
  if (mouse.inside && !game.over) {
    if (game.tool === 'can') drawWateringCan(ctx, mouse.x, mouse.y, mouse.down);
    else if (game.tool === 'trowel') {
      ctx.save();
      ctx.translate(mouse.x, mouse.y);
      ctx.rotate(-0.5);
      ctx.fillStyle = '#c0c8d0';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-8, 18);
      ctx.lineTo(8, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a6d3b';
      ctx.fillRect(-2.5, 18, 5, 14);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(mouse.x, mouse.y);
      ctx.fillStyle = '#b07a3f';
      ctx.beginPath();
      ctx.roundRect(-14, -6, 28, 18, 4);
      ctx.fill();
      ctx.strokeStyle = '#6b4a1f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -6, 10, Math.PI, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (game.over) drawGameOver(ctx, game);
}

export function bedAt(x, y) {
  for (let i = 0; i < 12; i++) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function pointIn(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
