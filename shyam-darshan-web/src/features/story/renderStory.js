import content from '../../data/content.json';
import { drawCrop, DEFAULT_CROP } from '../studio/crop.js';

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

function coverImage(ctx, image, width, height, blur = 0) {
  const scale = Math.max(width / image.width, height / image.height);
  const drawnWidth = image.width * scale;
  const drawnHeight = image.height * scale;
  const bleed = blur * 3;
  ctx.save();
  if (blur) ctx.filter = `blur(${blur}px)`;
  ctx.drawImage(
    image,
    (width - drawnWidth) / 2 - bleed,
    (height - drawnHeight) / 2 - bleed,
    drawnWidth + bleed * 2,
    drawnHeight + bleed * 2
  );
  ctx.restore();
}

function drawLabel(ctx, label, text) {
  ctx.save();
  ctx.font = `700 ${label.size}px "Noto Sans Devanagari", sans-serif`;
  ctx.textAlign = label.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = label.stroke;
  ctx.lineWidth = label.line;
  const maxWidth = label.align === 'left' || label.align === 'right' ? 530 : 1040;
  ctx.strokeText(text, label.x, label.y, maxWidth);
  ctx.fillStyle = label.fill;
  ctx.fillText(text, label.x, label.y, maxWidth);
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
  { crop = DEFAULT_CROP, overrides = {}, date = '' } = {}
) {
  const ctx = canvas.getContext('2d');
  coverImage(ctx, photo, 1080, 1920, 28);
  ctx.fillStyle = 'rgba(28,18,16,.13)';
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.save();
  ctx.translate(0, 240);
  drawCrop(ctx, photo, crop);
  ctx.restore();
  shade(ctx, 430, 240, 0.26);
  shade(ctx, 1440, 1680, 0.36);
  content.render.labels.forEach((label, index) => {
    const text = label.date ? hindiDate(date) : (overrides[index] ?? label.text);
    if (text) drawLabel(ctx, label, text);
  });
}
