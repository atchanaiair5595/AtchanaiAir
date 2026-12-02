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
