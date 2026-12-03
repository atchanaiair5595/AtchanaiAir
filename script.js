// ========================================================
// 🐳 1. ระบบดึงข้อมูลข่าวสาร (Fetch News) มาแสดงหน้าสารบัญ
// ========================================================
async function loadNewsContent() {
    // แสดงบทความล่าสุด 6 เรื่องเป็นตาราง (ข่าวใหม่สุดอยู่ช่องแรก เรื่องเก่าเลื่อนลงไปอยู่ในหน้าคลังบทความ)
    const zone = document.getElementById('seo-content-zone');
    if (!zone) return;
    const SHOW = 6;
    const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();
    async function grab(url) {
        const r = await fetch(url, { cache: 'no-cache' });
        if (!r.ok) return [];
        const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
        return [...doc.querySelectorAll('article.news-item')].map((a) => {
            const link = a.querySelector('a[href*="news/"]');
            const img = a.querySelector('img');
            const date = [...a.querySelectorAll('p')].find((p) => p.textContent.includes('📅'));
            return {
                href: link ? link.getAttribute('href') : '',
                img: img ? img.getAttribute('src') : '',
                title: clean((a.querySelector('h2, h3') || {}).textContent),
                date: date ? clean(date.textContent.replace('📅', '').replace('อัปเดตเมื่อ:', '')) : ''
            };
        }).filter((x) => x.href && x.title);
    }
    try {
        let items = await grab('atnews_library.html');
        if (!items.length) items = await grab('at_news.html');
        if (!items.length) return;
        const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        zone.innerHTML =
            '<section class="nz-wrap" aria-labelledby="nz-h">' +
            '<div class="nz-head"><h2 id="nz-h">📚 คลังความรู้เรื่องแอร์</h2><a href="atnews_library.html">ดูทั้งหมด →</a></div>' +
            '<div class="nz-grid">' + items.slice(0, SHOW).map((x, i) =>
                '<a class="nz-card" href="' + esc(x.href) + '">' +
                (x.img ? '<span class="nz-img"><img src="' + esc(x.img) + '" alt="" loading="lazy" decoding="async"></span>' : '') +
                '<span class="nz-body">' + (i === 0 ? '<span class="nz-new">ล่าสุด</span>' : '') +
                '<span class="nz-title">' + esc(x.title) + '</span>' +
                (x.date ? '<span class="nz-date">' + esc(x.date) + '</span>' : '') + '</span></a>'
            ).join('') + '</div></section>';
    } catch (error) {
        console.error('โหลดคลังความรู้ไม่สำเร็จ', error);
    }
}

document.addEventListener('DOMContentLoaded', loadNewsContent);

// ========================================================
// ❌ 2. ปุ่มกากบาทปิดหน้าต่างโปรโมชั่นมุมขวาล่าง
// ========================================================
window.closePromo = function() {
    const promoBox = document.getElementById('floating-promo');
    if (promoBox) {
        promoBox.style.display = 'none';
    }
};
