#!/usr/bin/env python3
"""เครื่องมือหน้าบทความ (/news/)

1) ใส่/อัปเดต "กรอบเว็บ" (หัวเว็บ+เมนู, เส้นทาง, ท้ายเว็บ) ให้บทความทุกเรื่อง — รันซ้ำได้ ไม่ซ้อนกัน
       python3 tools/news_build.py
   เมนูดึงจาก about.html เสมอ แก้เมนูที่นั่นแล้วรันคำสั่งนี้ บทความทุกเรื่องจะเปลี่ยนตาม

2) สร้างบทความใหม่จากไฟล์ข้อมูล JSON (สร้างหน้า + การ์ดในคลังบทความ + sitemap ให้ครบ)
       python3 tools/news_build.py new article.json
   ถ้าเลขบทความมีอยู่แล้ว ให้เติม --replace เพื่อเขียนทับเนื้อหาเดิม (ใช้แก้บทความ)
   ช่องใน JSON:
     num        "00014"
     slug       "aircon-noise"            (อังกฤษ ตัวเล็ก ขีดกลาง; รูปต้องชื่อ korat-air-service-<num>-<slug>)
     title      หัวข้อที่แสดงบนหน้าและตอนแชร์ (ใส่อีโมจิท้ายได้)
     seo_title  ข้อความ <title> เช่น "... | อัชนัยแอร์ โคราช"
     desc       คำอธิบายสั้นสำหรับ Google / การ์ด
     alt        คำอธิบายภาพปก (ไทย)
     date       "2026-12-08"
     body_html  เนื้อหา HTML (<p> <h2> <ul> <ol>) ไม่ต้องมี <h1>
     sources    [["ชื่อแหล่งที่มา","https://..."], ...]   (ไม่มีให้ใส่ [])
   รูปต้องมีอยู่ก่อน: img/news/korat-air-service-<num>-<slug>.webp (900x473)
                      img/og/korat-air-service-<num>-<slug>.jpg  (1200x630 ข้อความอยู่กลางภาพ)
"""
import glob, html, json, os, re, sys
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://www.atchanaiair-korat.com'
TH_MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
esc = lambda t: html.escape(t, quote=True)


def th_date(iso):
    y, m, d = map(int, iso.split('-'))
    return f'{d} {TH_MONTHS[m - 1]} {y + 543}'


def menu_block():
    """หัวเว็บ + เมนู จาก about.html แปลงลิงก์ให้เป็นแบบขึ้นต้นด้วย / (ใช้ได้จากโฟลเดอร์ news)"""
    s = open(os.path.join(ROOT, 'about.html'), encoding='utf-8').read()
    a = s.index('<header class="top">'); b = s.index('<!-- ===== เมนูหลัก (จบ) ===== -->')
    blk = s[a:b]
    blk = re.sub(r'(href|src)="(?!https?:|/|#|tel:|mailto:)([^"]+)"', r'\1="/\2"', blk)
    return blk.replace('href="/index.html"', 'href="/"')


FOLLOW_TH = ('ติดตามร้าน: <a href="https://www.facebook.com/atchanaiair.co.ltd" target="_blank" rel="noopener">Facebook</a> · '
             '<a href="https://www.tiktok.com/@atchanaiair_korat" target="_blank" rel="noopener">TikTok</a> · '
             '<a href="https://www.google.com/maps/place/?q=place_id:ChIJxV-u8pVNGTERHdlE9dmqHlI" target="_blank" rel="noopener">Google Maps</a>')


def shop_link(url):
    # ประโยคลิงก์กลับหน้าแรก สลับคำลิงก์ตามเลขบทความ (คู่ = ร้านแอร์โคราช, คี่ = ช่างแอร์โคราช)
    m = re.search(r'(\d+)\.html$', url)
    odd = bool(m and int(m.group(1)) % 2)
    anchor = 'ช่างแอร์โคราช อัชนัยแอร์' if odd else 'ร้านแอร์โคราช อัชนัยแอร์'
    return ('    <p class="art-shop">อยากให้ช่างแอร์มาดูถึงบ้าน ดูบริการและราคาทั้งหมดได้ที่ '
            '<a href="/">' + anchor + '</a></p>\n')


def shell_parts(title, url):
    crumb_ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "หน้าแรก", "item": SITE + "/"},
        {"@type": "ListItem", "position": 2, "name": "บทความสาระแอร์", "item": SITE + "/atnews_library.html"},
        {"@type": "ListItem", "position": 3, "name": title, "item": url}]}
    head = ('<!-- SHELL:HEAD -->\n    <link rel="stylesheet" href="/menu.css">\n    <link rel="stylesheet" href="/news.css">\n'
            '    <script type="application/ld+json">' + json.dumps(crumb_ld, ensure_ascii=False) + '</script>\n    <!-- /SHELL:HEAD -->')
    top = ('<!-- SHELL:TOP -->\n    <a class="skip-link" href="#main">ข้ามไปเนื้อหาหลัก</a>\n    ' + menu_block().rstrip() +
           '\n    <span id="main" tabindex="-1"></span>\n    <main class="art-main">\n'
           '    <nav class="art-crumb" aria-label="เส้นทาง"><a href="/">🏡 หน้าแรก</a> › <a href="/atnews_library.html">บทความสาระแอร์</a></nav>\n    <!-- /SHELL:TOP -->')
    foot = ('<!-- SHELL:FOOT -->\n' + shop_link(url) + '    </main>\n    <footer class="foot">\n'
            '        ร้านอัชนัยแอร์ สาขา มทส. · 357 หมู่ 7 ตำบลสุรนารี อำเภอเมือง จังหวัดนครราชสีมา 30000<br>\n'
            '        🕖 รับจองคิว 7.00–20.00 น. · ช่างออกงาน 8.00–17.00 น.<br>\n'
            '        <a href="/">กลับหน้าแรก</a> · <a href="/atnews_library.html">บทความทั้งหมด</a> · <a href="/booking.html">จองคิวช่างแอร์</a><br>\n'
            '        ' + FOLLOW_TH + '\n'
            '    </footer>\n    <!-- /SHELL:FOOT -->')
    return head, top, foot


def apply_shell(s, url):
    m = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    title = re.sub(r'<[^>]+>', '', m.group(1)).strip() if m else 'บทความ'
    head, top, foot = shell_parts(title, url)
    for tag in ('HEAD', 'TOP', 'FOOT'):
        s = re.sub(r'[ \t]*<!-- SHELL:%s -->.*?<!-- /SHELL:%s -->\n?' % (tag, tag), '', s, flags=re.S)
    s = re.sub(r'(<body\b[^>]*?)padding:\s*12px;?', r'\1padding: 0;', s, count=1)
    s = s.replace('</head>', '    ' + head + '\n</head>', 1)
    s = re.sub(r'(<body\b[^>]*>)\n?', lambda m: m.group(1) + '\n    ' + top + '\n', s, count=1)
    marker = '<script src="/deco.js'
    i = s.rindex(marker)
    return s[:i] + '    ' + foot + '\n' + s[i:]


def refresh_all():
    n = 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'news', '*.html'))):
        s = open(f, encoding='utf-8').read()
        new = apply_shell(s, f'{SITE}/news/{os.path.basename(f)}')
        if new != s:
            open(f, 'w', encoding='utf-8').write(new); n += 1
    print(f'อัปเดตกรอบเว็บให้บทความ {n} เรื่อง')


def new_article(spec_path, replace=False):
    a = json.load(open(spec_path, encoding='utf-8'))
    need = ['num', 'slug', 'title', 'seo_title', 'desc', 'alt', 'date', 'body_html']
    miss = [k for k in need if not str(a.get(k, '')).strip()]
    if miss: sys.exit('ขาดช่องใน JSON: ' + ', '.join(miss))
    name = f"korat-air-service-{a['num']}"; full = f"{name}-{a['slug']}"
    for p in (f'img/news/{full}.webp', f'img/og/{full}.jpg'):
        if not os.path.exists(os.path.join(ROOT, p)): sys.exit('ยังไม่มีไฟล์รูป: ' + p)
    out = os.path.join(ROOT, 'news', name + '.html')
    if os.path.exists(out) and not replace: sys.exit(f'มี news/{name}.html อยู่แล้ว ถ้าตั้งใจเขียนทับให้เติม --replace')
    url = f'{SITE}/news/{name}.html'
    headline = re.sub(r'[^\w\s฀-๿?!.,:;()\-–/%+"\']+\s*$', '', a['title']).strip()
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": headline, "description": a['desc'], "mainEntityOfPage": url, "inLanguage": "th",
          "author": {"@type": "Organization", "name": "ร้านอัชนัยแอร์", "url": SITE + "/"}, "publisher": {"@id": SITE + "/"},
          "datePublished": a['date'], "dateModified": a['date'], "image": f"{SITE}/img/news/{full}.webp"}
    srcs = a.get('sources') or []
    src_html = ('<div class="art-src"><strong>📖 แหล่งที่มา</strong><ul>' + ''.join(
        f'<li><a href="{esc(u)}" target="_blank" rel="noopener">{esc(t)}</a></li>' for t, u in srcs) + '</ul></div>\n\n') if srcs else ''
    t = open(os.path.join(ROOT, 'tools', 'news_template.html'), encoding='utf-8').read()
    rep = {'{{SEO_TITLE}}': esc(a['seo_title']), '{{TITLE}}': esc(a['title']), '{{DESC}}': esc(a['desc']), '{{ALT}}': esc(a['alt']),
           '{{NAME}}': name, '{{FULL}}': full, '{{URL_Q}}': quote(url, safe=''), '{{DATE_TH}}': th_date(a['date']),
           '{{LD}}': json.dumps(ld, ensure_ascii=False), '{{BODY}}': a['body_html'].strip(), '{{SOURCES}}': src_html}
    for k, v in rep.items(): t = t.replace(k, v)
    open(out, 'w', encoding='utf-8').write(apply_shell(t, url))
    # การ์ดในคลังบทความ
    lib_p = os.path.join(ROOT, 'atnews_library.html'); L = open(lib_p, encoding='utf-8').read()
    card = f'''
    <!-- ลำดับที่ {int(a['num'])}: -->
    <article class="news-item" style="background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:20px; margin-bottom:25px; box-shadow:0 4px 6px rgba(0,0,0,0.02); display:flex; flex-direction:column; gap:15px; overflow:hidden;">
        <div style="background:#f8f9fa; border-radius:8px; text-align:center; padding:10px;">
            <img decoding="async" src="/img/news/{full}.webp" width="900" height="473" alt="{esc(a['alt'])}" style="width:100%; height:auto; max-height:250px; object-fit:contain; border-radius:4px;" loading="lazy">
        </div>
        <div>
            <h2 style="color:#0056b3; font-size:22px; margin:0 0 10px 0; font-weight:bold; line-height:1.5;">{esc(a['title'])}</h2>
            <p style="font-size:14px; color:#6b7280; margin-bottom:10px;">📅 {th_date(a['date'])}</p>
            <p style="font-size:16px; color:#444; margin-bottom:15px;">{esc(a['desc'])}</p>
            <a href="news/{name}.html" target="_blank" style="display:inline-block; background:#c2410c; color:#fff; padding:10px 20px; border-radius:8px; text-decoration:none; font-weight:bold; font-size:15px; box-shadow:0 4px 10px rgba(194,65,12,0.3);">อ่านบทความเต็ม 👉</a>
        </div>
    </article>
'''
    old = re.search(r'\n    <!-- ลำดับที่ %d: -->\n    <article class="news-item".*?</article>\n' % int(a['num']), L, re.S)
    L = L.replace(old.group(0), card, 1) if old else L.replace('<!-- INSERT_LIBRARY_HERE -->\n', '<!-- INSERT_LIBRARY_HERE -->\n' + card, 1)
    open(lib_p, 'w', encoding='utf-8').write(L)
    # sitemap
    sm_p = os.path.join(ROOT, 'sitemap.xml'); S = open(sm_p, encoding='utf-8').read()
    line = f'  <url><loc>{url}</loc><lastmod>{a["date"]}</lastmod><priority>0.6</priority></url>\n'
    if url in S: S = re.sub(r'  <url><loc>%s</loc>.*?</url>\n' % re.escape(url), line, S)
    else:
        i = S.index('  <url><loc>' + SITE + '/news/')
        S = S[:i] + line + S[i:]
    open(sm_p, 'w', encoding='utf-8').write(S)
    print(f'สร้าง news/{name}.html + การ์ดคลังบทความ + sitemap แล้ว\nลิงก์: {url}')


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'new': new_article(sys.argv[2], '--replace' in sys.argv)
    else: refresh_all()
