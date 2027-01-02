export const CROP_WIDTH = 1080;
export const CROP_HEIGHT = 1440;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const DEFAULT_CROP = { zoom: 1, x: 0.5, y: 0.5 };

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function cropPlacement(image, crop) {
  const zoom = clamp(crop.zoom, MIN_ZOOM, MAX_ZOOM);
  const scale = Math.max(CROP_WIDTH / image.width, CROP_HEIGHT / image.height) * zoom;
  const width = image.width * scale;
  const height = image.height * scale;
  const left = clamp(CROP_WIDTH / 2 - crop.x * width, CROP_WIDTH - width, 0);
  const top = clamp(CROP_HEIGHT / 2 - crop.y * height, CROP_HEIGHT - height, 0);
  return { width, height, left, top, zoom };
}

function fromPlacement({ width, height, left, top, zoom }) {
  return {
    zoom,
    x: (CROP_WIDTH / 2 - left) / width,
    y: (CROP_HEIGHT / 2 - top) / height
  };
}

export function panCrop(image, crop, dx, dy) {
  const placement = cropPlacement(image, crop);
  placement.left = clamp(placement.left + dx * CROP_WIDTH, CROP_WIDTH - placement.width, 0);
  placement.top = clamp(placement.top + dy * CROP_HEIGHT, CROP_HEIGHT - placement.height, 0);
  return fromPlacement(placement);
}

export function zoomCrop(image, crop, zoom, anchor = { x: 0.5, y: 0.5 }) {
  const before = cropPlacement(image, crop);
  const nextZoom = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
  const ratio = nextZoom / before.zoom;
  const width = before.width * ratio;
  const height = before.height * ratio;
  const anchorX = anchor.x * CROP_WIDTH;
  const anchorY = anchor.y * CROP_HEIGHT;
  return fromPlacement({
    width,
    height,
    zoom: nextZoom,
    left: clamp(anchorX - (anchorX - before.left) * ratio, CROP_WIDTH - width, 0),
    top: clamp(anchorY - (anchorY - before.top) * ratio, CROP_HEIGHT - height, 0)
  });
}

export function drawCrop(ctx, image, crop = DEFAULT_CROP) {
  const { width, height, left, top } = cropPlacement(image, crop);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CROP_WIDTH, CROP_HEIGHT);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, left, top, width, height);
  ctx.restore();
}
