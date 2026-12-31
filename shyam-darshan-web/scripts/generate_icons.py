"""Generate the PNG app icons from the same shapes as public/icons/icon.svg."""
import math
import struct
import zlib
from pathlib import Path

BACKGROUND = (121, 45, 53)
GOLD = (227, 188, 119)
POLYGONS = [
    [(256,100),(268,122),(256,137),(244,122)],
    [(256,142),(276,178),(236,178)],
    [(228,180),(284,180),(296,200),(216,200)],
    [(216,204),(296,204),(311,226),(201,226)],
    [(201,230),(311,230),(325,252),(187,252)],
    [(194,256),(318,256),(318,341),(194,341)],
    [(180,345),(332,345),(332,359),(180,359)],
    [(168,364),(344,364),(344,377),(168,377)]
]


def png_chunk(kind, data):
    return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data) & 0xffffffff)


def generate(path, size):
    scale = size * 2 / 512
    width = size * 2
    pixels = bytearray(bytes(BACKGROUND) * width * width)

    def span(y, left, right, color):
        left = max(0, math.ceil(left * scale))
        right = min(width, math.floor(right * scale))
        if 0 <= y < width and right > left:
            start = (y * width + left) * 3
            pixels[start:start + (right-left)*3] = bytes(color) * (right-left)

    for y in range(width):
        dy = (y + .5) / scale - 256
        if abs(dy) < 188:
            outer = math.sqrt(188**2 - dy**2)
            inner = math.sqrt(max(0, 180**2 - dy**2))
            span(y, 256-outer, 256-inner, GOLD)
            span(y, 256+inner, 256+outer, GOLD)
        coordinate = (y + .5) / scale
        for polygon in POLYGONS:
            crossings = []
            for (x1,y1),(x2,y2) in zip(polygon, polygon[1:] + polygon[:1]):
                if min(y1,y2) <= coordinate < max(y1,y2):
                    crossings.append(x1 + (coordinate-y1)*(x2-x1)/(y2-y1))
            if len(crossings) >= 2:
                span(y, min(crossings), max(crossings), GOLD)
        if 283 <= coordinate < 341:
            half = 20 if coordinate >= 303 else math.sqrt(20**2 - (coordinate-303)**2)
            span(y, 256-half, 256+half, BACKGROUND)

    rows = bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            for channel in range(3):
                offset = (2*y*width + 2*x)*3 + channel
                rows.append((pixels[offset] + pixels[offset+3] + pixels[offset+width*3] + pixels[offset+width*3+3]) // 4)
    header = struct.pack('!2I5B', size, size, 8, 2, 0, 0, 0)
    path.write_bytes(b'\x89PNG\r\n\x1a\n' + png_chunk(b'IHDR', header) +
                     png_chunk(b'IDAT', zlib.compress(rows, 9)) + png_chunk(b'IEND', b''))


if __name__ == '__main__':
    output = Path(__file__).resolve().parents[1] / 'public' / 'icons'
    for name, size in [('icon-192.png', 192), ('icon-512.png', 512), ('maskable-512.png', 512)]:
        generate(output / name, size)
