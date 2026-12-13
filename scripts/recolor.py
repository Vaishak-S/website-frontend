import numpy as np
from PIL import Image, ImageDraw, ImageFilter
# Input: background-removed side photo (rembg isnet-general-use), cropped to the bike.
# Usage: python3 scripts/recolor.py  (run inside the folder holding side-cut-crop.png)
src = Image.open('side-cut-crop.png').convert('RGBA')
W, H = src.size
a = np.asarray(src).astype(np.float32) / 255.0

# 1) clean leftover wall behind the tail (bright, low-sat pixels at rear-left)
rgb = a[..., :3]; alpha = a[..., 3]
L = rgb.max(-1) * .5 + rgb.min(-1) * .5
yy, xx = np.mgrid[0:H, 0:W]
regA = (xx < 235) & (yy > 203) & (yy < 262)
regB = (xx < 120) & (yy > 140) & (yy < 345)
wall = (regA & ((L > 0.30) | (alpha < 0.6))) | (regB & (L > 0.30)) | ((xx < 300) & (yy > 212) & (yy < 300) & (L > 0.52)) | ((xx < 130) & (yy > 250) & (yy < 300) & (L > 0.25) & (xx > 100)) | ((xx < 175) & (yy > 183) & (yy < 222) & (L > 0.40)) | ((xx < 48) & (yy > 140) & (yy < 345) & (alpha < 0.7))
alpha = np.where(wall, 0, alpha)
# drop tiny alpha speckle
alpha = np.where(alpha < 0.08, 0, alpha)

POLYS = {
 'tank':   [(437,165),(450,132),(500,100),(550,90),(610,94),(650,112),(680,133),(690,150),(670,166),(630,180),(560,196),(500,207),(452,203)],
 'fairing':[(585,208),(700,198),(780,195),(850,198),(905,220),(930,254),(906,268),(860,272),(812,296),(772,348),(742,398),(716,440),(640,446),(640,420),(660,380),(690,340),(640,300),(600,262),(575,230)],
 'fender': [(842,272),(892,262),(942,272),(962,292),(932,297),(884,292),(852,302)],
}
mask_img = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(mask_img)
for p in POLYS.values(): d.polygon(p, fill=255)
mask_img = mask_img.filter(ImageFilter.GaussianBlur(2.5))
M = np.asarray(mask_img).astype(np.float32) / 255.0

# protect decals: saturated lime/yellow and bright white text
mx, mn = rgb.max(-1), rgb.min(-1)
S = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
hue_lime = (rgb[..., 1] > rgb[..., 2] + 0.08) & (S > 0.35)
bright_text = L > 0.80
M = M * (~hue_lime) * (~bright_text)

def lum(c): return c[..., 0] * .3 + c[..., 1] * .59 + c[..., 2] * .11
def set_lum(c, l):
    d = l - lum(c); c = c + d[..., None]
    l2 = lum(c)[..., None]; n = c.min(-1, keepdims=True); x = c.max(-1, keepdims=True)
    c = np.where(n < 0, l2 + (c - l2) * l2 / np.maximum(l2 - n, 1e-6), c)
    c = np.where(x > 1, l2 + (c - l2) * (1 - l2) / np.maximum(x - l2, 1e-6), c)
    return np.clip(c, 0, 1)

def blurL(l, r=5):
    im = Image.fromarray((np.clip(l, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im).astype(np.float32) / 255

def variant(name, target_hex, mode):
    t = np.array([int(target_hex[i:i+2], 16) for i in (1, 3, 5)], np.float32) / 255
    srcL = lum(rgb)
    bl = blurL(srcL)
    if mode == 'color':
        # luminance remap so mid-grey paint reaches the target's brightness; blacks stay black
        w = np.clip((bl - 0.15) / 0.14, 0, 1)
        newL = srcL * (1 - w) + (lum(t[None, None, :].repeat(H, 0).repeat(W, 1)) * (0.55 + srcL * 0.9)) * w
        out = set_lum(np.broadcast_to(t, rgb.shape).copy(), newL)
    else:  # white
        w = np.clip((bl - 0.15) / 0.14, 0, 1)
        newL = srcL * (1 - w) + (0.66 + srcL * 0.5) * w
        out = set_lum(np.broadcast_to(t, rgb.shape).copy(), np.clip(newL, 0, 0.97))
    k = (M * np.clip((bl - 0.13) / 0.12, 0, 1) * np.clip((srcL - 0.06) / 0.08, 0, 1))[..., None]
    res = rgb * (1 - k) + out * k
    img = Image.fromarray((np.dstack([res, alpha]) * 255).astype(np.uint8), 'RGBA')
    return img

base = Image.fromarray((np.dstack([rgb, alpha]) * 255).astype(np.uint8), 'RGBA')
base.save('configurator-bike-satin-granite.png')
variant('red', '#b5162d', 'color').save('configurator-bike-carnival-red.png')
variant('white', '#eef1f4', 'white').save('configurator-bike-snowdonia-white.png')

# preview strip + mask overlay
prev = Image.new('RGB', (W, H * 4), (238, 238, 238))
for i, f in enumerate(['configurator-bike-satin-granite.png', 'configurator-bike-carnival-red.png', 'configurator-bike-snowdonia-white.png']):
    t = Image.open(f); bg = Image.new('RGBA', (W, H), (238, 238, 238, 255)); bg.alpha_composite(t); prev.paste(bg.convert('RGB'), (0, H * i))
ov = base.copy(); od = ImageDraw.Draw(ov)
for p in POLYS.values(): od.polygon(p, outline=(255, 0, 0, 255))
bg = Image.new('RGBA', (W, H), (255, 255, 255, 255)); bg.alpha_composite(ov); prev.paste(bg.convert('RGB'), (0, H * 3))
prev.save('recolor_preview.jpg', quality=82)
