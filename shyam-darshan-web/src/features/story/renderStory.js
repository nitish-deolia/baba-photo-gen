import content from '../../data/content.json';
import { drawCrop, DEFAULT_CROP } from '../studio/crop.js';
import { drawBlurredBackground } from './blurredBackground.js';

export function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

function hindiDate(value) {
  const [year, month, day] = (value || localDate()).split('-').map(Number);
  return `${day} ${content.render.months[month - 1]} ${year}`;
}

function fitLabel(ctx, label, text, requestedSize) {
  let size = Math.min(requestedSize || label.size, label.maxSize || label.size);
  ctx.font = `900 ${size}px "Noto Sans Devanagari", sans-serif`;
  const measured = ctx.measureText(text).width;
  if (measured > label.maxWidth) size *= label.maxWidth / measured;
  ctx.font = `900 ${size}px "Noto Sans Devanagari", sans-serif`;
  return size;
}

function dateOrnaments(ctx, label, text) {
  const halfText = ctx.measureText(text).width / 2;
  const inner = halfText + 28;
  const outer = Math.min(inner + 112, 510);
  if (outer - inner < 32) return;
  ctx.strokeStyle = '#ffd982';
  ctx.fillStyle = '#ffd982';
  ctx.lineWidth = 3;
  for (const direction of [-1, 1]) {
    const x = label.x + direction * outer;
    const y = label.y;
    ctx.beginPath();
    ctx.moveTo(label.x + direction * inner, y);
    ctx.lineTo(x - direction * 9, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - 7);
    ctx.lineTo(x + 7, y);
    ctx.lineTo(x, y + 7);
    ctx.lineTo(x - 7, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLabel(ctx, label, text, requestedSize) {
  ctx.save();
  const size = fitLabel(ctx, label, text, requestedSize);
  ctx.textAlign = label.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = label.stroke;
  ctx.lineWidth = label.line * (size / label.size);
  if (label.date) dateOrnaments(ctx, label, text);
  ctx.strokeStyle = label.stroke;
  ctx.shadowColor = 'rgba(39, 13, 18, .36)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.strokeText(text, label.x, label.y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = label.fill;
  ctx.fillText(text, label.x, label.y);
  ctx.restore();
}

function shade(ctx, startY, endY, opacity) {
  const gradient = ctx.createLinearGradient(0, startY, 0, endY);
  gradient.addColorStop(0, 'rgba(20,10,10,0)');
  gradient.addColorStop(1, `rgba(20,10,10,${opacity})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, Math.min(startY, endY), 1080, Math.abs(endY - startY));
}

export function renderStory(
  canvas,
  photo,
  { crop = DEFAULT_CROP, overrides = {}, sizes = {}, hidden = {}, extra, date = '' } = {}
) {
  const ctx = canvas.getContext('2d');
  drawBlurredBackground(ctx, photo, 1080, 1920);
  ctx.fillStyle = 'rgba(28,18,16,.13)';
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.save();
  ctx.translate(0, 240);
  drawCrop(ctx, photo, crop);
  ctx.restore();
  shade(ctx, 430, 240, 0.26);
  shade(ctx, 1440, 1680, 0.36);
  if (extra?.enabled && extra.text.trim()) {
    drawLabel(ctx, content.render.extraChant, extra.text.trim(), extra.size);
  }
  content.render.labels.forEach((original, index) => {
    if (hidden[index]) return;
    // Reserve a third footer line only when the optional chant is enabled.
    let label = original;
    if (extra?.enabled && original.date) label = { ...original, y: 1790, maxSize: 62 };
    if (extra?.enabled && original.footer) label = { ...original, y: 1860, maxSize: 54 };
    const text = label.date ? hindiDate(date) : (overrides[index] ?? label.text);
    if (text) drawLabel(ctx, label, text, sizes[index] || label.size);
  });
}
