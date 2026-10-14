"""Gera build/icon.ico e um PNG 256x256 para o instalador."""
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def png_rgba(size: int) -> bytes:
    raw = b""
    cx = cy = (size - 1) / 2
    r0 = size * 0.42
    for y in range(size):
        raw += b"\x00"
        for x in range(size):
            dx, dy = x - cx, y - cy
            d = (dx * dx + dy * dy) ** 0.5
            if d > size * 0.48:
                raw += bytes([0, 0, 0, 0])
            elif d > r0:
                raw += bytes([225, 6, 0, 255])
            else:
                raw += bytes([18, 18, 22, 255])

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


def ico(pngs: list[bytes]) -> bytes:
    n = len(pngs)
    offset = 6 + 16 * n
    entries = b""
    payload = b""
    for png in pngs:
        size = 256 if len(png) > 1000 else 32
        w = 0 if size >= 256 else size
        entries += struct.pack("<BBBBHHII", w, w, 0, 0, 1, 32, len(png), offset)
        payload += png
        offset += len(png)
    return struct.pack("<HHH", 0, 1, n) + entries + payload


def main() -> None:
    p32 = png_rgba(32)
    p256 = png_rgba(256)
    (ROOT / "icon.png").write_bytes(p256)
    (ROOT / "icon.ico").write_bytes(ico([p32, p256]))
    print("ok", (ROOT / "icon.ico").stat().st_size)


if __name__ == "__main__":
    main()
