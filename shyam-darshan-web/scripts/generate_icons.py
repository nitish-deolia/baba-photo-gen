"""Regenerate the photo-based PWA icons on macOS using sips."""

import struct
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'assets' / 'branding' / 'shyam-logo.jpg'
OUTPUT = ROOT / 'public' / 'icons'


def sips(*arguments):
    subprocess.run(['sips', *map(str, arguments)], check=True, stdout=subprocess.DEVNULL)


def strip_png_metadata(path):
    data = path.read_bytes()
    result = bytearray(data[:8])
    offset = 8
    while offset < len(data):
        length = struct.unpack_from('!I', data, offset)[0]
        end = offset + length + 12
        kind = data[offset + 4:offset + 8]
        if kind in {b'IHDR', b'PLTE', b'IDAT', b'IEND', b'tRNS', b'sRGB', b'gAMA', b'cHRM', b'iCCP'}:
            result.extend(data[offset:end])
        offset = end
    path.write_bytes(result)


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as directory:
        directory = Path(directory)
        dimensions = subprocess.check_output(
            ['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', str(SOURCE)], text=True
        )
        width, height = [int(line.split(':')[-1]) for line in dimensions.splitlines()[1:3]]
        crop = int(min(width, height) * 0.59)
        mark = directory / 'mark.jpg'
        # Center the face in the circular header mark.
        top = max(0, min(height - crop, round(height * 0.51 - crop / 2)))
        left = round((width - crop) / 2)
        sips('-c', crop, crop, '--cropOffset', top, left, SOURCE, '--out', mark)
        for name, size, source in [
            ('favicon.png', 64, mark),
            ('brand-mark.png', 192, mark),
            ('apple-touch-icon.png', 180, SOURCE),
            ('icon-192.png', 192, SOURCE),
            ('icon-512.png', 512, SOURCE),
        ]:
            destination = OUTPUT / name
            sips('-s', 'format', 'png', '-z', size, size, source, '--out', destination)
            strip_png_metadata(destination)


if __name__ == '__main__':
    main()
