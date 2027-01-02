import content from '../../data/content.json';
import { drawCrop, DEFAULT_CROP } from '../studio/crop.js';
import { drawBlurredBackground } from './blurredBackground.js';
import { storyExportSize } from './exportSize.js';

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

function drawDecorativeLabel(ctx, label, text, size) {
  ctx.save();
  ctx.translate(label.x, label.y);
  ctx.transform(1, 0, -0.12, 1, 0, 0);
  ctx.textAlign = label.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const metrics = ctx.measureText(text);
  const left = label.align === 'right' ? -metrics.width : 0;
  const top = -metrics.actualBoundingBoxAscent;
  const scale = size / 48;

  // Small leaf-shaped accents echo the flourishes above the reference lettering.
  for (const fraction of [0.16, 0.62]) {
    const x = left + metrics.width * fraction;
    ctx.beginPath();
    ctx.moveTo(x, top + 3 * scale);
    ctx.bezierCurveTo(
      x - 4 * scale,
      top - 7 * scale,
      x - 13 * scale,
      top - 12 * scale,
      x - 19 * scale,
      top - 12 * scale
    );
    ctx.bezierCurveTo(
      x - 13 * scale,
      top - 3 * scale,
      x - 6 * scale,
      top + 2 * scale,
      x,
      top + 3 * scale
    );
    ctx.closePath();
    ctx.strokeStyle = '#fffdf5';
    ctx.lineWidth = 5 * scale;
    ctx.stroke();
    ctx.fillStyle = '#388437';
    ctx.fill();
  }

  const color = ctx.createLinearGradient(left, top, left + metrics.width, top + size);
  const stops =
    label.decorative === 'ruby'
      ? [
          [0, '#b90026'],
          [0.48, '#d3132d'],
          [0.56, '#e9a51a'],
          [1, '#b57500']
        ]
      : [
          [0, '#e69a14'],
          [0.48, '#cf3030'],
          [1, '#a91b74']
        ];
  for (const [offset, value] of stops) color.addColorStop(offset, value);
  ctx.strokeStyle = '#fffdf5';
  ctx.lineWidth = 8 * scale;
  ctx.shadowColor = 'rgba(54, 19, 16, .5)';
  ctx.shadowBlur = 3 * scale;
  ctx.shadowOffsetY = 2 * scale;
  ctx.strokeText(text, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawLabel(ctx, label, text, requestedSize) {
  ctx.save();
  const size = fitLabel(ctx, label, text, requestedSize);
  if (label.decorative) {
    drawDecorativeLabel(ctx, label, text, size);
    ctx.restore();
    return;
  }
  ctx.textAlign = label.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = label.stroke;
  ctx.lineWidth = label.line * (size / label.size);
  if (label.date) dateOrnaments(ctx, label, text);
  ctx.strokeStyle = label.stroke;
  ctx.shadowColor = label.date ? 'rgba(255, 255, 255, .65)' : 'rgba(39, 13, 18, .36)';
  ctx.shadowBlur = label.date ? 7 * (size / label.size) : 3;
  ctx.shadowOffsetY = label.date ? 0 : 1;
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
  const output = storyExportSize(photo, crop);
  canvas.width = output.width;
  canvas.height = output.height;
  const ctx = canvas.getContext('2d');
  ctx.scale(output.width / 1080, output.height / 1920);
  drawBlurredBackground(ctx, photo, 1080, 1920);
  ctx.fillStyle = 'rgba(28,18,16,.13)';
  ctx.fillRect(0, 0, 1080, 1920);
  shade(ctx, 430, 240, 0.26);
  shade(ctx, 1440, 1680, 0.36);
  ctx.save();
  ctx.translate(0, 240);
  drawCrop(ctx, photo, crop);
  ctx.restore();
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
