const MAX_BYTES = 15 * 1024 * 1024;
const MAX_HEADER_BYTES = 1024 * 1024;
const MAX_SIDE = 12000;
const MAX_PIXELS = 40_000_000;
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function ascii(bytes, start, length) {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

function jpegSize(bytes, view) {
  let offset = 2;
  const frameMarkers = new Set([
    0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf
  ]);
  while (offset + 3 < bytes.length) {
    if (bytes[offset++] !== 0xff) return null;
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xda || marker === 0xd9) return null;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) return null;
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > bytes.length) return null;
    if (frameMarkers.has(marker) && length >= 8) {
      return { width: view.getUint16(offset + 5), height: view.getUint16(offset + 3) };
    }
    offset += length;
  }
  return null;
}

function webpSize(bytes, view) {
  if (bytes.length < 25 || ascii(bytes, 8, 4) !== 'WEBP') return null;
  const chunk = ascii(bytes, 12, 4);
  if (chunk === 'VP8X' && bytes.length >= 30) {
    const uint24 = (offset) => bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
    return { width: 1 + uint24(24), height: 1 + uint24(27) };
  }
  if (chunk === 'VP8L' && bytes[20] === 0x2f) {
    return {
      width: 1 + (bytes[21] | ((bytes[22] & 0x3f) << 8)),
      height: 1 + ((bytes[22] >> 6) | (bytes[23] << 2) | ((bytes[24] & 0x0f) << 10))
    };
  }
  if (chunk === 'VP8 ' && bytes.length >= 30 && ascii(bytes, 23, 3) === '\x9d\x01\x2a') {
    return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
  }
  return null;
}

function dimensions(bytes, type) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (
    type === 'image/png' &&
    bytes.length >= 24 &&
    ascii(bytes, 0, 8) === '\x89PNG\r\n\x1a\n' &&
    ascii(bytes, 12, 4) === 'IHDR'
  ) {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (type === 'image/jpeg' && bytes[0] === 0xff && bytes[1] === 0xd8) return jpegSize(bytes, view);
  if (type === 'image/webp' && ascii(bytes, 0, 4) === 'RIFF') return webpSize(bytes, view);
  return null;
}

function checkDimensions(size) {
  if (!size || !size.width || !size.height) throw new Error('format');
  if (size.width > MAX_SIDE || size.height > MAX_SIDE || size.width * size.height > MAX_PIXELS) {
    throw new Error('dimensions');
  }
}

export async function openPhoto(file) {
  if (!TYPES.has(file.type)) throw new Error('format');
  if (file.size > MAX_BYTES) throw new Error('size');

  const header = new Uint8Array(await file.slice(0, MAX_HEADER_BYTES).arrayBuffer());
  checkDimensions(dimensions(header, file.type));

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    checkDimensions({ width: image.naturalWidth, height: image.naturalHeight });
    return { image, url, name: file.name };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}
