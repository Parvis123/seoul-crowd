"""Draws the app's icon and launch images from the crowd mark, with nothing but Python.

Run it from `app/`: `python3 scripts/draw-images.py`. It writes into `assets/images/`.
The mark is the one in `site/src/components/crowd-mark.tsx`: change them together.
"""
import struct
import zlib

LEVELS = ['#2FD08C', '#F0CD38', '#FF9438', '#FF4D5E']
BOX = (24, 37, 102, 91)  # the mark's own box: left, top, width, height


def rgb(colour):
    return tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5))


def person(cx, head_y, head_r, half, shoulder_y, foot_y, colour):
    """A head and a body with round shoulders, as a test of whether a point is inside."""
    def inside(x, y):
        if (x - cx) ** 2 + (y - head_y) ** 2 <= head_r ** 2:
            return True
        if abs(x - cx) > half or y > foot_y:
            return False
        return y >= shoulder_y or (x - cx) ** 2 + (y - shoulder_y) ** 2 <= half ** 2
    return inside, colour


def mark(ground):
    """The five people, back row first. `ground` rings the front two; None leaves the ring clear."""
    return [
        person(40, 50, 11, 14, 79, 124, rgb(LEVELS[0])),
        person(75, 50, 11, 14, 79, 124, rgb(LEVELS[1])),
        person(110, 50, 11, 14, 79, 124, rgb(LEVELS[2])),
        person(57, 80, 16, 20, 114, 126, ground),
        person(57, 80, 13, 17, 114, 126, rgb(LEVELS[3])),
        person(93, 80, 16, 20, 114, 126, ground),
        person(93, 80, 13, 17, 114, 126, rgb(LEVELS[0])),
    ]


def draw(path, width, height, scale, left, top, shapes, background):
    """Paints `shapes` at `scale` pixels a unit. `background` None gives a clear image."""
    clear = (0, 0, 0, 0)
    back = clear if background is None else background + (255,)

    def at(px, py):
        x, y = (px - left) / scale + BOX[0], (py - top) / scale + BOX[1]
        found = back
        for inside, colour in shapes:
            if inside(x, y):
                found = clear if colour is None else colour + (255,)
        return found

    rows = []
    steps = [(i + 0.5) / 4 for i in range(4)]
    for py in range(height):
        row = bytearray([0])
        for px in range(width):
            corners = {at(px + dx, py + dy) for dx in (0.05, 0.95) for dy in (0.05, 0.95)}
            if len(corners) == 1:
                row.extend(corners.pop())
                continue
            # An edge runs through this pixel: average sixteen points, weighting colour by how solid each is.
            points = [at(px + dx, py + dy) for dx in steps for dy in steps]
            alpha = sum(p[3] for p in points)
            mixed = [round(sum(p[i] * p[3] for p in points) / alpha) if alpha else 0 for i in range(3)]
            row.extend(mixed + [round(alpha / 16)])
        rows.append(bytes(row))

    def chunk(kind, data):
        body = kind + data
        return struct.pack('>I', len(data)) + body + struct.pack('>I', zlib.crc32(body))

    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(b''.join(rows), 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as file:
        file.write(png)
    print(path, width, height)


# The icon: the site's, on its dark ground, filling the square. iOS rounds the corners itself.
ICON_GROUND = rgb('#070E1D')
scale = 1024 * 0.66 / BOX[2]
draw('assets/images/icon.png', 1024, 1024, scale, (1024 - BOX[2] * scale) / 2, (1024 - BOX[3] * scale) / 2, mark(ICON_GROUND), ICON_GROUND)

# The launch image: the mark alone, 104 points wide at three pixels a point, on a clear ground.
# The front two are ringed in the wall colour behind them, so there is one image for each theme.
for name, wall in (('splash-icon.png', '#ECEEF0'), ('splash-icon-dark.png', '#0B0E13')):
    draw(f'assets/images/{name}', 312, 278, 312 / BOX[2], 0, 0, mark(rgb(wall)), None)
