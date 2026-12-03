#!/usr/bin/env python3
"""ใส่โลโก้ร้าน (ชื่อร้าน + เบอร์โทร) มุมขวาล่าง + ย่อรูป + แปลงเป็น WebP
ใช้: python3 tools/watermark.py รูป1.jpg รูป2.png ... --out img/work
"""
import sys, os, argparse
from PIL import Image, ImageOps, ImageDraw, ImageFilter

LOGO = os.path.join(os.path.dirname(__file__), 'logo-watermark.webp')  # โลโก้ร้านแบบยาว มีเบอร์โทร

def badge(width):
    logo = Image.open(LOGO).convert('RGBA')
    logo = logo.resize((width, round(logo.height * width / logo.width)), Image.LANCZOS)
    a = logo.getchannel('A')
    sh = Image.new('RGBA', (logo.width + 30, logo.height + 30), (0, 0, 0, 0))
    m = Image.new('L', sh.size, 0); m.paste(a, (15, 19))
    sh.putalpha(m.filter(ImageFilter.GaussianBlur(8)).point(lambda v: v * 45 // 100))
    sh.alpha_composite(logo, (15, 15))
    return sh

def run(src, outdir, maxw=1200, maxh=1600, q=76):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    im.thumbnail((maxw, maxh), Image.LANCZOS)
    s = badge(int(min(im.width * 0.38, im.height * 0.5)))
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
