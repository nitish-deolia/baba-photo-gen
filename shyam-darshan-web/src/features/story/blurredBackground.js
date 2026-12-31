const SCALE = 8;
const PADDING = 12;
const RADIUS = 3;
const PASSES = 3;

// A separable box blur approximates a Gaussian blur on a small canvas.
// This also works in browsers without CanvasRenderingContext2D.filter.
function blurLine(source, target, start, stride, length) {
  const diameter = RADIUS * 2 + 1;
  const sums = [0, 0, 0, 0];
  const indexAt = (position) => start + Math.max(0, Math.min(length - 1, position)) * stride;

  for (let offset = -RADIUS; offset <= RADIUS; offset++) {
    const index = indexAt(offset);
    for (let channel = 0; channel < 4; channel++) sums[channel] += source[index + channel];
  }

  for (let position = 0; position < length; position++) {
    const index = indexAt(position);
    const leaving = indexAt(position - RADIUS);
    const entering = indexAt(position + RADIUS + 1);
    for (let channel = 0; channel < 4; channel++) {
      target[index + channel] = sums[channel] / diameter;
      sums[channel] += source[entering + channel] - source[leaving + channel];
    }
  }
}

export function drawBlurredBackground(ctx, image, width, height) {
  const innerWidth = Math.ceil(width / SCALE);
  const innerHeight = Math.ceil(height / SCALE);
  const canvas = document.createElement('canvas');
  canvas.width = innerWidth + PADDING * 2;
  canvas.height = innerHeight + PADDING * 2;
  const background = canvas.getContext('2d', { willReadFrequently: true });
  background.fillStyle = '#241a18';
  background.fillRect(0, 0, canvas.width, canvas.height);

  const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
  const drawnWidth = image.width * scale;
  const drawnHeight = image.height * scale;
  background.drawImage(
    image,
    (canvas.width - drawnWidth) / 2,
    (canvas.height - drawnHeight) / 2,
    drawnWidth,
    drawnHeight
  );

  const pixels = background.getImageData(0, 0, canvas.width, canvas.height);
  const scratch = new Uint8ClampedArray(pixels.data.length);
  const rowStride = canvas.width * 4;
  for (let pass = 0; pass < PASSES; pass++) {
    for (let y = 0; y < canvas.height; y++) {
      blurLine(pixels.data, scratch, y * rowStride, 4, canvas.width);
    }
    for (let x = 0; x < canvas.width; x++) {
      blurLine(scratch, pixels.data, x * 4, rowStride, canvas.height);
    }
  }
  background.putImageData(pixels, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(canvas, PADDING, PADDING, innerWidth, innerHeight, 0, 0, width, height);
  ctx.restore();
}
