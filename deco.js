/* ของตกแต่งน่ารัก ๆ ทุกหน้า สไตล์สติกเกอร์ขอบขาว: พระอาทิตย์ แอร์มีลมพัด เมฆ หิมะ ประกายดาว นก ตุ๊กตาหิมะ
   วาดด้วยโค้ด ไม่มีไฟล์รูป ไม่บังเนื้อหา และหยุดขยับถ้าเครื่องตั้งค่าลดภาพเคลื่อนไหว */
(function () {
  'use strict';
  if (/[?&]deco=0/.test(location.search) || window.__dc) return; window.__dc = 1;
  function svg(cls, vb, body, style) { return '<svg class="' + cls + '" viewBox="' + vb + '"' + (style ? ' style="' + style + '"' : '') + '>' + body + '</svg>'; }
  var rays = [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<path d="M50 3l7 15H43z" transform="rotate(' + a + ' 50 50)"/>'; }).join('');
  var SUN = svg('dc-sun dc-stk', '0 0 100 100', '<g class="rays" fill="#fbbf24" stroke="#f59e0b" stroke-width="1.5">' + rays + '</g>' +
    '<circle cx="50" cy="50" r="27" fill="#fde047" stroke="#f59e0b" stroke-width="3"/>' +
    '<path d="M39 47q4-5 8 0M53 47q4-5 8 0" stroke="#78350f" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M40 56q10 10 20 0" stroke="#78350f" stroke-width="3.2" fill="#fb7185" stroke-linecap="round"/>' +
    '<circle cx="34" cy="55" r="4.5" fill="#fb7185" opacity=".55"/><circle cx="66" cy="55" r="4.5" fill="#fb7185" opacity=".55"/>');
  var AC = svg('dc-ac dc-stk', '0 0 120 84', '<rect x="5" y="5" width="110" height="36" rx="11" fill="#fff" stroke="#3b82f6" stroke-width="3"/>' +
    '<path d="M16 33h88" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/><circle class="led" cx="101" cy="16" r="3.5" fill="#22c55e"/>' +
    '<g fill="none" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round" transform="translate(60 19)"><path d="M0-8v16M-7-4l14 8M-7 4l14-8"/></g>' +
    '<g fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"><path class="w" d="M28 48q7 12 0 24"/><path class="w w2" d="M60 48q7 12 0 24"/><path class="w w3" d="M92 48q7 12 0 24"/></g>');
  var CLOUD = function (st) { return svg('dc-cloud dc-stk', '0 0 110 52', '<path d="M24 46a17 17 0 0 1 0-34a23 23 0 0 1 43-4a18 18 0 0 1 23 18a14 14 0 0 1 0 20z" fill="#fff" stroke="#bae6fd" stroke-width="2.5"/>', st); };
  var TW = function (st) { return svg('dc-tw', '0 0 20 20', '<path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" fill="#fbbf24" stroke="#fff" stroke-width="1.2"/>', st); };
  var FLAKE = function (st) { return svg('dc-snow', '0 0 20 20', '<g stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9"/></g>', st); };
  var MAN = svg('dc-man dc-stk', '0 0 64 76', '<circle cx="32" cy="53" r="19" fill="#fff" stroke="#7dd3fc" stroke-width="3"/><circle cx="32" cy="26" r="14" fill="#fff" stroke="#7dd3fc" stroke-width="3"/>' +
    '<path d="M19 15h26l-5-12H24z" fill="#1e3a8a"/><rect x="15" y="13" width="34" height="5" rx="2.5" fill="#f97316"/>' +
    '<circle cx="27" cy="24" r="2.3" fill="#0f172a"/><circle cx="37" cy="24" r="2.3" fill="#0f172a"/><path d="M32 28l8 2.5-8 2.5z" fill="#f97316"/>' +
    '<path d="M26 33q6 4 12 0" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M20 40q12 6 24 0" stroke="#ef4444" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="32" cy="51" r="2.3" fill="#1e3a8a"/><circle cx="32" cy="60" r="2.3" fill="#1e3a8a"/><path class="arm" d="M50 48l11-9" stroke="#92400e" stroke-width="3" stroke-linecap="round"/>');
  var BIRDS = svg('dc-birds', '0 0 64 24', '<path d="M2 12q7-9 14 0q7-9 14 0" fill="none" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/><path d="M36 6q5-6 10 0q5-6 10 0" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>');

  function decorate() {
    var h1 = document.querySelector('h1'); if (!h1) return;
    var host = h1.closest('.hero, header:not(.top), section') || h1.parentElement;
    if (host && !host.querySelector('.dc-layer')) {
      host.classList.add('dc-host');
      var L = document.createElement('div'); L.className = 'dc-layer'; L.setAttribute('aria-hidden', 'true');
      var h = SUN + AC + CLOUD('') + CLOUD('top:16px;width:58px;animation-duration:40s;animation-delay:-20s');
      for (var i = 0; i < 8; i++) h += FLAKE('left:' + (6 + i * 12) + '%;animation-duration:' + (9 + (i % 4) * 3) + 's;animation-delay:' + (i * 1.3) + 's;width:' + (10 + (i % 3) * 4) + 'px');
      h += TW('top:12%;right:20%') + TW('top:55%;left:5%;animation-delay:.8s') + TW('top:34%;right:5%;width:11px;animation-delay:1.6s') + TW('top:8%;left:22%;width:10px;animation-delay:2.1s');
      L.innerHTML = h; host.insertBefore(L, host.firstChild);
    }

    // สติกเกอร์เล็ก ๆ ท้ายหัวข้อ (สลับลาย: เกล็ดหิมะหมุน / ประกายดาว / พระอาทิตย์จิ๋ว / ลมแอร์)
    var MINI = [
      '<svg class="dc-mini spin" viewBox="0 0 20 20"><g stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9"/></g></svg>',
      '<svg class="dc-mini tw" viewBox="0 0 20 20"><path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" fill="#fbbf24"/></svg>',
      '<svg class="dc-mini bob" viewBox="0 0 20 20"><circle cx="10" cy="10" r="5.5" fill="#fde047" stroke="#f59e0b" stroke-width="1.5"/><g stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"><path d="M10 1v2.5M10 16.5V19M1 10h2.5M16.5 10H19M3.6 3.6l1.8 1.8M14.6 14.6l1.8 1.8M3.6 16.4l1.8-1.8M14.6 5.4l1.8-1.8"/></g></svg>',
      '<svg class="dc-mini wind" viewBox="0 0 24 20"><g fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"><path d="M2 6h12a3 3 0 1 0-3-3"/><path d="M2 11h17a3 3 0 1 1-3 3"/><path d="M2 16h8"/></g></svg>'
    ];
    [].forEach.call(document.querySelectorAll('main h2, .wrap h2, section h2'), function (h, i) {
      if (h.querySelector('.dc-mini') || h.closest('.dc-layer, form, #quoter, .q-wrap')) return;
      var s = document.createElement('span'); s.className = 'dc-mini-wrap dc-stk'; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = MINI[i % MINI.length]; h.appendChild(s);
    });
    var f = document.querySelector('footer');
    if (f && !f.querySelector('.dc-man')) {
      f.classList.add('dc-foot');
      var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.className = 'dc-fdeco';
      d.innerHTML = BIRDS + MAN; f.insertBefore(d, f.firstChild);
    }
  }
  if (!document.querySelector('link[href*="deco.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/deco.css?v=2'; document.head.appendChild(l); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decorate); else decorate();
})();
