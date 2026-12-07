#!/usr/bin/env python3
"""ตรวจการใช้งานสำหรับผู้พิการทางสายตาแบบเปิดหน้าจริง (เรียกจาก check_site.py)
- ช่องกรอกทุกช่องต้องมีชื่อ, ลิงก์ทุกลิงก์ต้องมีชื่อ, หน้าละ h1 เดียว  → ผิด = ไม่ผ่าน
- สีตัวอักษรตัดกับพื้นตามเกณฑ์ WCAG AA (4.5:1, ตัวใหญ่ 3:1)
  จุดที่ค้างอยู่เดิมจดไว้ใน tools/a11y_baseline.json  → ถ้าหน้าไหนมีจุดสีจางเพิ่มขึ้น = ไม่ผ่าน
รัน: python3 tools/check_a11y.py [--update-baseline]"""
import glob, json, os, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'tools', 'a11y_baseline.json')
NAMES = """() => { const out = []; const nm = e => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') && 'x') || e.title || (e.labels && [...e.labels].map(l => l.textContent).join('')) || e.textContent || e.alt || '').trim();
 document.querySelectorAll('input:not([type=hidden]):not(.hp),select,textarea').forEach(e => { if (!nm(e) && !e.placeholder) out.push('ช่องกรอกไม่มีชื่อ #' + (e.id || e.name)); });
 document.querySelectorAll('a[href]').forEach(a => { if (!nm(a) && !a.querySelector('img[alt]:not([alt=""])')) out.push('ลิงก์ไม่มีชื่อ ' + a.getAttribute('href').slice(0, 40)); });
 const h = document.querySelectorAll('h1').length; if (h !== 1) out.push('หน้านี้มีหัวข้อหลัก (h1) ' + h + ' อัน ควรมี 1');
 return out; }"""

def main():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print('⚠️ ไม่มี Playwright ข้ามการตรวจแบบเปิดหน้า'); return 0
    os.chdir(ROOT)
    contrast = open('tools/a11y_contrast.js', encoding='utf-8').read()
    pages = sorted(f for f in glob.glob('*.html') + glob.glob('news/*.html') if 'preview' not in f and f not in ('google522a4403a837508e.html', 'at_news.html'))
    base = json.load(open(BASE)) if os.path.exists(BASE) else {}
    sv = subprocess.Popen([sys.executable, '-m', 'http.server', '8767', '-b', '127.0.0.1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    bad, counts, worse = [], {}, []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
            pg.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
            for f in pages:
                pg.goto('http://127.0.0.1:8767/' + f, wait_until='domcontentloaded'); pg.wait_for_timeout(300)
                bad += [f'{f}: {x}' for x in pg.evaluate(NAMES)]
                c = pg.evaluate(contrast); counts[f] = len(c)
                if len(c) > base.get(f, 0):
                    worse.append(f'{f}: สีตัวอักษรจางเกินไป {len(c)} จุด (เดิม {base.get(f, 0)})')
                    worse += [f'   · "{x["text"]}" สี {x["color"]} ตัดกัน {x["ratio"]}:1 ต้องได้ {x["need"]}:1' for x in c[:5]]
            b.close()
    finally:
        sv.terminate()
    if '--update-baseline' in sys.argv:
        json.dump({k: v for k, v in counts.items() if v}, open(BASE, 'w'), ensure_ascii=False, indent=1, sort_keys=True)
        print(f'บันทึกจุดสีจางที่ค้างอยู่ {sum(counts.values())} จุด'); worse = []
    left = sum(counts.values())
    if bad or worse:
        print('\n'.join(bad + worse)); return 1
    print(f'✅ ผ่าน: ช่องกรอก ลิงก์ หัวข้อหลัก และสีตัดกันไม่แย่ลง (จุดสีจางเดิมที่ยังค้าง {left} จุด)')
    return 0

if __name__ == '__main__':
    sys.exit(main())
