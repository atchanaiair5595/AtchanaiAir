#!/usr/bin/env python3
"""ย้ายรูปที่ฝากไว้ i.ibb.co มาเก็บใน img/x/ เป็น WebP แล้วแก้ลิงก์ในหน้าเว็บให้เอง (รันบน GitHub Actions)
- ข้ามบรรทัด og:image / ข้อมูล schema (ให้แอปแชร์ลิงก์ยังใช้รูปเดิมได้)
- ใส่ width/height ให้รูปในหน้าที่ใช้ tw.css เพื่อกันหน้ากระตุก
"""
import re, glob, io, os, sys, urllib.request
from PIL import Image, ImageOps

OUT = 'img/x'; MAXW = 1600; Q = 80
PAT = re.compile(r'https://i\.ibb\.co/([A-Za-z0-9]+)/([^"\'\s)<>]+)')
os.makedirs(OUT, exist_ok=True)
files = sorted(glob.glob('*.html') + glob.glob('news/*.html'))
cache = {}

def local(m):
    url = m.group(0)
    if url in cache: return cache[url]
    name = re.sub(r'[^a-z0-9]+', '-', os.path.splitext(m.group(2))[0].lower()).strip('-')[:40] or 'img'
    path = f'{OUT}/{m.group(1)}-{name}.webp'
    if not os.path.exists(path):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 atchanaiair-site-build'})
            data = urllib.request.urlopen(req, timeout=60).read()
            im = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
            if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.getbands() or im.mode == 'P' else 'RGB')
            if im.width > MAXW: im = im.resize((MAXW, round(im.height * MAXW / im.width)), Image.LANCZOS)
            im.save(path, 'WEBP', quality=Q, method=6)
            print('saved', path, os.path.getsize(path) // 1024, 'KB')
        except Exception as e:
            print('SKIP', url, e); cache[url] = None; return None
    cache[url] = '/' + path
    return cache[url]

def size(p):
    with Image.open(p.lstrip('/')) as im: return im.size

for f in files:
    src = open(f, encoding='utf-8').read(); out = []
    for line in src.split('\n'):
        if 'i.ibb.co' in line and 'og:image' not in line and '"image"' not in line and 'preconnect' not in line:
            line = PAT.sub(lambda m: local(m) or m.group(0), line)
        out.append(line)
    new = '\n'.join(out)
    if 'tw.css' in new or 'cdn.tailwindcss.com' in new:
        def dims(m):
            t = m.group(0); s = re.search(r'src="(/img/[^"]+)"', t)
            if not s or 'width=' in t or not os.path.exists(s.group(1).lstrip('/')): return t
            w, h = size(s.group(1)); return t.replace('<img', f'<img width="{w}" height="{h}"', 1)
        new = re.sub(r'<img\b[^>]*>', dims, new)
    if not re.search(r'(src|href|url\()\s*=?\s*["\'(]?https://i\.ibb\.co', re.sub(r'.*(og:image|preconnect).*', '', new)):
        new = re.sub(r'\s*<link rel="preconnect" href="https://i\.ibb\.co"[^>]*>', '', new)
    if new != src: open(f, 'w', encoding='utf-8').write(new); print('updated', f)

# ย่อรูปในเว็บที่ยังหนักเกิน 150 KB
for p in glob.glob('img/*.webp'):
    if os.path.getsize(p) > 150_000:
        im = Image.open(p); im.load()
        if im.width > 1200: im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, 'WEBP', quality=76, method=6)
        if buf.tell() < os.path.getsize(p) * 0.85: open(p, 'wb').write(buf.getvalue()); print('shrunk', p, buf.tell() // 1024, 'KB')
