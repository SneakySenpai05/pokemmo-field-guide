"""Draw the app's PNG icons (same design as icons/icon.svg) with no extra libraries."""
import math
import os
import struct
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
BG, RING, NEEDLE = (0x14, 0x16, 0x1C), (0xFF, 0x6B, 0x4A), (0xFF, 0xB5, 0x47)


def pixel(x, y):
    # Work in the SVG's 64-unit space. Full-bleed background so it also works as a maskable icon.
    cx = cy = 32
    d = math.hypot(x - cx, y - cy)
    if d <= 4:
        return BG
    # needle: diamond from (32,15) to (32,49), half-width 5 at the middle
    if abs(x - cx) <= 5 * (1 - abs(y - cy) / 17):
        return NEEDLE
    if 18 <= d <= 24:
        return RING
    return BG


def png(size, path):
    rows = []
    s = 64 / size
    for j in range(size):
        row = bytearray([0])
        for i in range(size):
            # 2x2 supersampling for smoother edges
            acc = [0, 0, 0]
            for dx in (0.25, 0.75):
                for dy in (0.25, 0.75):
                    c = pixel((i + dx) * s, (j + dy) * s)
                    for k in range(3):
                        acc[k] += c[k]
            row += bytes(v // 4 for v in acc)
        rows.append(bytes(row))
    raw = zlib.compress(b"".join(rows), 9)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
                + chunk(b"IDAT", raw) + chunk(b"IEND", b""))


for n in (192, 512):
    png(n, os.path.join(HERE, "..", "icons", f"icon-{n}.png"))
print("icons written")
