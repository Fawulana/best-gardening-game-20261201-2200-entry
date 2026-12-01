// Sunpetal Acres — plants: canvas drawings of every crop at every stage.
// Each crop is recognisable at a glance: seed dots, a two-leaf sprout, a
// leafy grower, a budding plant, then the mature crop in its own colours.

import { cropById } from './state.js';

const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y0, y1, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

// Draw one plant inside a bed. `stage` is 0 (seed) .. 4 (mature); `t` is a
// 0..1 wobble phase so growth feels alive. `cx, cy` is the soil surface.
export function drawPlant(ctx, cropId, stage, cx, cy, scale, t) {
  const crop = cropById(cropId);
  const s = scale || 1;
  const sway = Math.sin(t * 1.6 + cx * 0.05) * 2 * s;
  ctx.save();
  ctx.translate(sway, 0);
  if (stage === 0) {
    // Freshly sown seeds: three dots pressed into the soil.
    ctx.fillStyle = '#f5e6c8';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy - 4 * s, 3.2 * s, 0, TAU);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two bright leaves breaking the soil.
    stem(ctx, cx, cy, cy - 12 * s, '#3e8e41');
    leaf(ctx, cx, cy - 12 * s, 16 * s, -0.6, crop.sprout);
    leaf(ctx, cx, cy - 12 * s, 16 * s, Math.PI + 0.6, crop.sprout);
  } else if (stage === 2) {
    // Growing: taller stem, a fan of leaves.
    stem(ctx, cx, cy, cy - 26 * s, '#3e8e41');
    leaf(ctx, cx, cy - 14 * s, 20 * s, -0.7, crop.sprout);
    leaf(ctx, cx, cy - 14 * s, 20 * s, Math.PI + 0.7, crop.sprout);
    leaf(ctx, cx, cy - 24 * s, 16 * s, -0.3, crop.sprout);
    leaf(ctx, cx, cy - 24 * s, 16 * s, Math.PI + 0.3, crop.sprout);
  } else if (stage === 3) {
    // Budding: full foliage with the first hint of the crop.
    stem(ctx, cx, cy, cy - 34 * s, '#2f7a33');
    leaf(ctx, cx, cy - 16 * s, 24 * s, -0.8, crop.sprout);
    leaf(ctx, cx, cy - 16 * s, 24 * s, Math.PI + 0.8, crop.sprout);
    leaf(ctx, cx, cy - 28 * s, 22 * s, -0.4, crop.sprout);
    leaf(ctx, cx, cy - 28 * s, 22 * s, Math.PI + 0.4, crop.sprout);
    ellipse(ctx, cx, cy - 36 * s, 6 * s, 6 * s, crop.fruit);
  } else {
    drawMatureCrop(ctx, crop, cx, cy, s);
  }
  ctx.restore();
}

function drawMatureCrop(ctx, crop, cx, cy, s) {
  if (crop.id === 'radish') {
    stem(ctx, cx, cy, cy - 26 * s, '#2f7a33');
    leaf(ctx, cx, cy - 22 * s, 22 * s, -0.7, '#4da34a');
    leaf(ctx, cx, cy - 22 * s, 22 * s, Math.PI + 0.7, '#4da34a');
    ellipse(ctx, cx, cy - 6 * s, 13 * s, 15 * s, crop.fruit);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - 4 * s, cy - 10 * s, 3 * s, 0, TAU);
    ctx.fill();
  } else if (crop.id === 'lettuce') {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      leaf(ctx, cx, cy - 4 * s, 26 * s, a, i % 2 ? '#9ede6e' : crop.fruit);
    }
    ellipse(ctx, cx, cy - 8 * s, 12 * s, 10 * s, '#d7f7a8');
  } else if (crop.id === 'carrot') {
    stem(ctx, cx, cy, cy - 24 * s, '#2f7a33');
    leaf(ctx, cx, cy - 20 * s, 22 * s, -0.7, crop.sprout);
    leaf(ctx, cx, cy - 20 * s, 22 * s, Math.PI + 0.7, crop.sprout);
    leaf(ctx, cx, cy - 16 * s, 18 * s, -0.2, crop.sprout);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 9 * s, cy - 12 * s);
    ctx.lineTo(cx + 9 * s, cy - 12 * s);
    ctx.lineTo(cx, cy + 12 * s);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'tomato') {
    stem(ctx, cx, cy, cy - 36 * s, '#2f7a33');
    leaf(ctx, cx, cy - 16 * s, 24 * s, -0.8, '#4da34a');
    leaf(ctx, cx, cy - 16 * s, 24 * s, Math.PI + 0.8, '#4da34a');
    leaf(ctx, cx, cy - 30 * s, 20 * s, -0.4, '#4da34a');
    leaf(ctx, cx, cy - 30 * s, 20 * s, Math.PI + 0.4, '#4da34a');
    for (const [dx, dy] of [[-11, -14], [11, -20], [0, -8]]) {
      ellipse(ctx, cx + dx * s, cy + dy * s, 8 * s, 8 * s, crop.fruit);
      ctx.fillStyle = '#ff8a80';
      ctx.beginPath();
      ctx.arc(cx + dx * s - 2 * s, cy + dy * s - 2 * s, 2.5 * s, 0, TAU);
      ctx.fill();
    }
  } else if (crop.id === 'pumpkin') {
    leaf(ctx, cx, cy - 6 * s, 30 * s, -0.5, '#3e8e41');
    leaf(ctx, cx, cy - 6 * s, 30 * s, Math.PI + 0.5, '#3e8e41');
    ellipse(ctx, cx - 2 * s, cy - 10 * s, 20 * s, 16 * s, crop.fruit);
    ctx.strokeStyle = '#d35400';
    ctx.lineWidth = 2 * s;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy - 10 * s, 3 * s, 14 * s, 0, 0, TAU);
      ctx.stroke();
    }
    stem(ctx, cx, cy - 24 * s, cy - 30 * s, '#6b4a1f');
  }
}

// A small seed-packet / crop icon for the inventory lists.
export function drawCropIcon(ctx, cropId, x, y, r) {
  const crop = cropById(cropId);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fff8e7';
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-r, -r, r * 2, r * 2, 5);
  ctx.fill();
  ctx.stroke();
  drawPlant(ctx, cropId, 4, 0, r * 0.55, 0.55, 0);
  ctx.restore();
}

// The watering can the player carries: drawn at the mouse position.
export function drawWateringCan(ctx, x, y, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pouring ? -0.35 : -0.12);
  // Body
  ctx.fillStyle = '#3f8fbf';
  ctx.strokeStyle = '#1f5f8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-16, -12, 34, 24, 6);
  ctx.fill();
  ctx.stroke();
  // Spout
  ctx.strokeStyle = '#1f5f8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(34, 4);
  ctx.stroke();
  ctx.fillStyle = '#7cc4e8';
  ctx.beginPath();
  ctx.arc(36, 5, 6, 0, TAU);
  ctx.fill();
  // Handle
  ctx.strokeStyle = '#1f5f8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 10, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  // Water drops while pouring
  if (pouring) {
    ctx.fillStyle = '#7cc4e8';
    for (let i = 0; i < 5; i++) {
      const dy = 12 + ((Date.now() / 12 + i * 9) % 26);
      ctx.beginPath();
      ctx.arc(36 + (i % 2) * 4 - 2, dy, 2.5, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
