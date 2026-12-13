"""Normalise studio bike PNGs onto one 1920x905 transparent canvas.

Each bike is scaled by its wheelbase (distance between the two tyre contact patches) and placed
so the rear contact patch and the ground line land on the same pixels. Switching colour or showing
an accessory-fitted shot therefore never makes the bike jump.

Usage (from TRIUNPH-moto/):  python3 scripts/prepare_bike_images.py
Add new fitted shots to JOBS, e.g. ('images/Quickshifter fitted.png', 'configurator-bike-satin-graphite-quickshifter.webp').
"""
from PIL import Image, ImageDraw
import numpy as np

SRC = 'images/'
OUT = 'frontend/public/media/'
CW, CH = 1920, 1080
GROUND, REAR_X, WB = 1035, 470, 1050
CROP_TOP, CROP_BOTTOM = 158, 1063

JOBS = [  # (source, output, wipe_corner_watermark)
    ('Triumph Daytona 660 Satin Graphite.png', 'configurator-bike-satin-graphite.webp', False),
    ('Triumph Daytona 660 Red.png', 'configurator-bike-carnival-red.webp', True),
    ('Triumph Daytona 660 Yellow.png', 'configurator-bike-cosmic-yellow.webp', True),
    # Akrapovič Racing Line fitted, one per paint scheme
    ('Raceline Akrapovic exhaust Satin Graphite.png', 'configurator-bike-satin-graphite-akrapovic-racing-line.webp', True),
    ('Racefit Akrapovic Exhaust Red.png', 'configurator-bike-carnival-red-akrapovic-racing-line.webp', True),
    ('Raceline Akrapovic exhaust Yellow.png', 'configurator-bike-cosmic-yellow-akrapovic-racing-line.webp', True),
]


def load(src, wipe, seed_mode='tyres'):
    im = Image.open(src).convert('RGBA')
    if wipe:
        im = remove_corner_marks(im, seed_mode)
    return im


def remove_corner_marks(im, seed_mode='tyres'):
    """Clear small marks in the bottom-right corner (e.g. a sparkle watermark) that are NOT
    connected to the bike. Flood-fills the bike from its centre; anything left unfilled in the
    corner region is a detached mark and becomes transparent."""
    a = np.array(im); h, w = a.shape[:2]
    mask = Image.fromarray(((a[..., 3] > 12) * 255).astype(np.uint8)).copy()  # writable copy for floodfill
    solid = a[..., 3] > 200
    seeds = []
    if seed_mode == 'tyres':  # bikes: the lowest solid pixel of each tyre
        for half in (slice(0, w // 2), slice(w // 2, w)):
            ys, xs = np.where(solid[:, half]); i = np.argmax(ys); seeds.append((int(xs[i] + half.start), int(ys[i])))
    else:  # loose parts: the solid pixel closest to the middle of the item
        ys, xs = np.where(solid); my, mx = np.median(ys), np.median(xs)
        i = np.argmin((ys - my) ** 2 + (xs - mx) ** 2); seeds.append((int(xs[i]), int(ys[i])))
    for seed in seeds:
        if mask.getpixel(seed) == 255:
            ImageDraw.floodfill(mask, seed, 128)
    m = np.asarray(mask)
    corner = np.zeros_like(m, bool); corner[int(h * .8):, int(w * .85):] = True
    a[(m == 255) & corner, 3] = 0
    return Image.fromarray(a)


def contacts(im):
    a = np.asarray(im.getchannel('A')) > 200
    ys = np.where(a.any(1))[0]; y1 = ys.max()
    band = a[int(y1 - (y1 - ys.min()) * .06):y1 + 1].any(0); xs = np.where(band)[0]
    gaps = np.where(np.diff(xs) > 20)[0]
    g = gaps[np.argmax(np.diff(xs)[gaps])]
    return xs[:g + 1].mean(), xs[g + 1:].mean(), y1


def normalise(src, dst, wipe):
    im = load(SRC + src, wipe); r, f, y1 = contacts(im); s = WB / (f - r)
    big = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); c.paste(big, (round(REAR_X - r * s), round(GROUND - y1 * s)), big)
    c = c.crop((0, CROP_TOP, CW, CROP_BOTTOM))  # trim empty sky: final canvas 1920x905
    c.save(OUT + dst, 'WEBP', quality=88, method=5); print('wrote', dst)


def product(src, dst, w=1400, h=900, pad=60):
    """Accessory product shot: watermark removed, trimmed, centred on a transparent 1400x900 canvas."""
    im = load(SRC + src, True, seed_mode='centre')
    a = np.asarray(im.getchannel('A')); ys, xs = np.where(a > 12)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    s = min((w - 2 * pad) / im.width, (h - 2 * pad) / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); c.paste(im, ((w - im.width) // 2, (h - im.height) // 2), im)
    c.save(OUT + dst, 'WEBP', quality=90, method=5); print('wrote', dst)


if __name__ == '__main__':
    for job in JOBS:
        normalise(*job)
    product('Raceline Akrapovic Exhaust.png', 'accessory-akrapovic-racing-line-titanium.webp')
    product('Up & Down Quickshifter.png', 'accessory-quickshifter.webp')
    product('Pillion Seat Cowl.png', 'accessory-seat-cowl.webp')
    product('Heated Grips.png', 'accessory-heated-grips.webp')
    product('Sport tank bag.png', 'accessory-tank-bag.webp')
    product('Tail Pack.png', 'accessory-tail-pack.webp')
