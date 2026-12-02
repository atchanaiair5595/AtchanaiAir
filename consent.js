/* แจ้งการใช้คุกกี้ + Google Analytics Consent Mode (อัชนัยแอร์) */
(function () {
  var KEY = 'at_consent';
  var v = null;
  try { v = localStorage.getItem(KEY); } catch (e) {}
  if (v === 'yes' || v === 'no') return;

  function choose(ok) {
    try { localStorage.setItem(KEY, ok ? 'yes' : 'no'); } catch (e) {}
    if (ok && window.gtag) gtag('consent', 'update', { analytics_storage: 'granted' });
    var b = document.getElementById('atCookie');
    if (b) b.remove();
  }

  function show() {
    var b = document.createElement('div');
    b.id = 'atCookie';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'แจ้งการใช้คุกกี้');
    b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:10px;z-index:99999;max-width:560px;margin:0 auto;background:#1f2937;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:14px/1.6 Sarabun,sans-serif;display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center';
    b.innerHTML =
      '<span style="flex:1 1 220px">🍪 เว็บนี้ใช้คุกกี้เพื่อนับจำนวนผู้เข้าชม ช่วยให้เราปรับปรุงบริการ ไม่เก็บข้อมูลส่วนตัว</span>' +
      '<span style="display:flex;gap:8px;margin-left:auto">' +
      '<button type="button" data-c="no" style="background:transparent;color:#d1d5db;border:1px solid #6b7280;border-radius:999px;padding:6px 14px;font:inherit;cursor:pointer">ไม่ยินยอม</button>' +
      '<button type="button" data-c="yes" style="background:#f97316;color:#fff;border:0;border-radius:999px;padding:6px 18px;font:inherit;font-weight:700;cursor:pointer">ยอมรับ</button>' +
      '</span>';
    b.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (c) choose(c === 'yes');
    });
    document.body.appendChild(b);
  }

  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
