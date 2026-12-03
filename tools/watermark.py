#!/usr/bin/env python3
"""ใส่สติกเกอร์โลโก้ร้านมุมขวาล่าง + ย่อรูป + แปลงเป็น WebP
ใช้: python3 tools/watermark.py รูป1.jpg รูป2.png ... --out img/work
"""
import sys, os, argparse
from PIL import Image, ImageOps, ImageDraw, ImageFilter

LOGO = os.path.join(os.path.dirname(__file__), '..', 'img', 'x', 'g5RX9XB-logo2025.webp')

def sticker(size):
    logo = Image.open(LOGO).convert('RGBA').resize((size, size), Image.LANCZOS)
    pad = max(4, size // 20); full = size + pad * 2
    card = Image.new('RGBA', (full, full), (255, 255, 255, 255))
    card.alpha_composite(logo, (pad, pad))
    mask = Image.new('L', (full, full), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, full - 1, full - 1), radius=full // 6, fill=255)
    card.putalpha(mask)
    shadow = Image.new('RGBA', (full + 24, full + 24), (0, 0, 0, 0))
    sm = Image.new('L', (full + 24, full + 24), 0)
    ImageDraw.Draw(sm).rounded_rectangle((12, 16, full + 11, full + 15), radius=full // 6, fill=110)
    shadow.putalpha(sm.filter(ImageFilter.GaussianBlur(7)))
    shadow.alpha_composite(card, (12, 12))
    return shadow

def run(src, outdir, maxw=1200, maxh=1600, q=76):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    im.thumbnail((maxw, maxh), Image.LANCZOS)
    s = sticker(int(min(im.size) * 0.20))
    m = int(min(im.size) * 0.025)
    base = im.convert('RGBA'); base.alpha_composite(s, (im.width - s.width - m + 12, im.height - s.height - m + 12))
    os.makedirs(outdir, exist_ok=True)
    out = os.path.join(outdir, os.path.splitext(os.path.basename(src))[0] + '.webp')
    base.convert('RGB').save(out, 'WEBP', quality=q, method=6)
    print(out, os.path.getsize(out) // 1024, 'KB', base.size)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('files', nargs='+'); ap.add_argument('--out', default='img/work')
    a = ap.parse_args()
    for f in a.files: run(f, a.out)
