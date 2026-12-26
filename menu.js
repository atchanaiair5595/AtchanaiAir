// เมนูหลักของเว็บ: เปิด/ปิดแถบเมนูด้านข้าง (ใช้ร่วมกันทุกหน้า)
(function () {
    'use strict';
    const root = document.documentElement;
    const menu = document.getElementById('siteMenu');
    const burger = document.getElementById('siteMenuBtn');
    if (!menu || !burger) return;

    function setOpen(open) {
        root.classList.toggle('s-open', open);
        burger.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-hidden', String(!open));
        if (open) menu.querySelector('.s-menu__close').focus(); else burger.focus();
    }
    burger.addEventListener('click', () => setOpen(true));
    document.querySelectorAll('[data-menu-close]').forEach((el) => el.addEventListener('click', () => setOpen(false)));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => root.classList.remove('s-open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('s-open')) setOpen(false); });
})();

// เมนู "ประมาณค่าใช้จ่ายงานช่าง": เด้งให้เลือกว่าเป็นงานติดตั้งแอร์หรืองานสารพัดช่าง (ถ้าเด้งไม่ได้ ลิงก์พาไปหน้าคำนวณค่าติดตั้งแอร์)
(function () {
    'use strict';
    const links = document.querySelectorAll('[data-calc-pick]');
    if (!links.length || typeof HTMLDialogElement !== 'function') return;
    let dlg = null;
    function build() {
        const css = document.createElement('style');
        css.textContent = '.cp{position:fixed;inset:0;margin:auto;height:fit-content;width:min(22rem,calc(100% - 2rem));border:0;border-radius:1.25rem;padding:1.25rem;background:#fff;color:#0f172a;font-family:Sarabun,sans-serif;text-align:center;box-shadow:0 20px 50px rgba(15,23,42,.35)}.cp::backdrop{background:rgba(15,23,42,.6)}.cp h2{font-size:1.2rem;font-weight:800;margin:0;color:#0f172a}.cp p{font-size:.95rem;color:#475569;margin:.25rem 0 0}.cp a{display:block;margin-top:.7rem;padding:.8rem 1rem;border-radius:1rem;font-weight:800;font-size:1.1rem;line-height:1.35;text-decoration:none;background:#0369a1;color:#fff}.cp a+a{background:#c2410c}.cp small{display:block;font-weight:600;font-size:.88rem;color:#fff}.cp button{margin-top:.8rem;width:100%;padding:.7rem;border:1px solid #cbd5e1;border-radius:1rem;background:#fff;color:#334155;font:inherit;font-weight:700;cursor:pointer}';
        document.head.append(css);
        dlg = document.createElement('dialog');
        dlg.className = 'cp';
        dlg.setAttribute('aria-labelledby', 'cpTitle');
        dlg.innerHTML = '<h2 id="cpTitle">💰 ประมาณค่าใช้จ่ายงานช่าง</h2><p>อยากรู้ราคางานแบบไหน</p>' +
            '<a href="/install-calc.html">🛠️ งานติดตั้งแอร์<small>มีแอร์มาเอง หรือย้ายแอร์</small></a>' +
            '<a href="/handyman-calc.html">🔧 งานสารพัดช่าง<small>ประปา ไฟฟ้า ประตู ซ่อมบ้าน</small></a>' +
            '<button type="button">ปิด</button>';
        document.body.append(dlg);
        dlg.querySelector('button').addEventListener('click', () => dlg.close());
        dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    }
    links.forEach((a) => a.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        if (!dlg) build();
        dlg.showModal();
    }));
})();
