#!/usr/bin/env python3
"""ตรวจเว็บก่อนขึ้นจริง (อัชนัยแอร์): ผู้พิการทางสายตา + ความเบาของรูป
รัน: python3 tools/check_site.py   (ไม่มีอะไรผิด = ผ่าน)"""
import glob, os, re, sys
bad = []
pages = [f for f in glob.glob('*.html') + glob.glob('news/*.html') if f not in ('google522a4403a837508e.html', 'at_news.html')]
for f in pages:
    s = open(f, encoding='utf-8').read()
    for m in re.finditer(r'<img\b[^>]*>', s):
        tag = m.group(0)
        if 'alt=' not in tag: bad.append(f'{f}: รูปไม่มีคำอธิบาย (alt) → {tag[:80]}')
        src = re.search(r'src="([^"]+)"', tag)
        if src and src.group(1).startswith(('img/', '/img/')) and not re.search(r'\.(webp|svg)(\?.*)?$', src.group(1)) and 'mascot' not in src.group(1):
            bad.append(f'{f}: รูปในเว็บยังไม่เป็น WebP → {src.group(1)}')
    for m in re.finditer(r'<i class="fa[^"]*"(?![^>]*aria-hidden)', s): bad.append(f'{f}: ไอคอนยังไม่ซ่อนจากโปรแกรมอ่าน → {m.group(0)}')
    for m in re.finditer(r'<button\b[^>]*>(.*?)</button>', s, re.S):
        inner = re.sub(r'<[^>]+>', '', m.group(1)).strip()
        if not inner and 'aria-label' not in m.group(0): bad.append(f'{f}: ปุ่มไม่มีชื่อ → {m.group(0)[:80]}')
    if 's-menu' in s and 'skip-link' not in s: bad.append(f'{f}: ไม่มีลิงก์ข้ามไปเนื้อหา')
    if '<html lang=' not in s: bad.append(f'{f}: ไม่ได้ระบุภาษา')
for p in glob.glob('img/**/*', recursive=True):
    if os.path.isfile(p) and os.path.getsize(p) > 300_000 and not p.endswith('.ico'):
        bad.append(f'{p}: รูปใหญ่เกิน 300 KB ({os.path.getsize(p)//1024} KB)')
print('\n'.join(bad) if bad else '✅ ผ่านทุกข้อ: คำอธิบายรูป ไอคอน ปุ่ม ลิงก์ข้ามเนื้อหา รูป WebP ขนาดไฟล์')
# ตรวจแบบเปิดหน้าจริง: ช่องกรอก ลิงก์ หัวข้อหลัก สีตัดกัน
import subprocess
rc = subprocess.call([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'check_a11y.py')])
sys.exit(1 if (bad or rc) else 0)
