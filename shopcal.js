/* ป้ายประกาศร้านเหนือหัวช่างไน
   ปกติไม่ขึ้นอะไรเลย จะขึ้นเฉพาะเมื่อมีรายการที่ใกล้ถึง:
   type 'special' = วันพิเศษ (ป้ายเขียว)  /  type 'closed' = ร้านหยุด (ป้ายแดง)
   ขึ้นล่วงหน้า 7 วัน (หรือตาม from) แล้วหายเองเมื่อพ้นวันนั้น */
(function () {
  var MON = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  var RE = /^\d{4}-\d\d-\d\d$/, ov, live = [];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shift(k, n) { var d = new Date(k + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dm(k) { return (+k.slice(8)) + ' ' + MON[+k.slice(5, 7) - 1]; }
  function when(e) { return e.to && e.to !== e.date ? dm(e.date) + ' – ' + dm(e.to) : dm(e.date); }
  var TODAY = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);

  function pick(list) {
    live = (list || []).filter(function (e) {
      if (!e || (e.type !== 'special' && e.type !== 'closed') || !RE.test(e.date || '')) return false;
      var end = RE.test(e.to || '') ? e.to : e.date, from = RE.test(e.from || '') ? e.from : shift(e.date, -7);
      return TODAY >= from && TODAY <= end;
    }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 2);
  }
  function tag(e, i) {
    var b = document.createElement('button'), sp = e.type === 'special';
    b.type = 'button'; b.className = 'sc-tag sc-' + e.type;
    b.setAttribute('aria-label', (sp ? 'วันพิเศษ ' + (e.zone ? 'โซน' + e.zone + ' ' : '') : 'ร้านหยุด ') + when(e) + ' กดเพื่ออ่านรายละเอียด');
    b.innerHTML = sp
      ? '<b>⭐ SPECIAL DAY</b><i>' + when(e) + '</i>' + (e.zone ? '<span>โซน' + esc(e.zone) + '</span>' : '') + '<small>กดดู ›</small>'
      : '<b>🔴 ร้านหยุด</b><i>' + when(e) + '</i><small>กดดู ›</small>';
    b.onclick = function () { open(i); };
    return b;
  }
  function open(i) {
    var e = live[i], sp = e.type === 'special';
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'sc-ov';
      ov.addEventListener('click', function (ev) { if (ev.target === ov || (ev.target.closest && ev.target.closest('[data-x]'))) ov.hidden = true; });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') ov.hidden = true; });
      document.body.appendChild(ov);
    }
    ov.innerHTML = '<div class="sc-box sc-' + e.type + '" role="dialog" aria-modal="true" aria-label="ประกาศจากร้านอัชนัยแอร์">' +
      '<h2>' + (sp ? '⭐ SPECIAL DAY' + (e.zone ? '<br>โซน' + esc(e.zone) : '') : '🔴 แจ้งวันหยุดร้าน') + '</h2>' +
      '<div class="sc-date">📅 ' + when(e) + '</div><p>' + esc(e.text) + '</p>' +
      '<a href="booking.html">' + (sp ? '📅 จองคิววันพิเศษ' : '📅 จองคิววันอื่น') + '</a><button type="button" data-x>ปิด</button></div>';
    ov.hidden = false;
  }
  function mount() {
    var ava = document.querySelector('#wxBox .wx-ava');
    if (!ava) return false;
    if (ava.querySelector('.sc-tag') || !live.length) return true;
    ava.classList.add('has-cal');
    for (var i = live.length - 1; i >= 0; i--) ava.insertBefore(tag(live[i], i), ava.firstChild);
    return true;
  }
  function start(list) {
    pick(list); if (!live.length || mount()) return;
    var box = document.getElementById('wxBox'); if (!box || !window.MutationObserver) return;
    var mo = new MutationObserver(function () { if (mount()) mo.disconnect(); });
    mo.observe(box, { childList: true, subtree: true });
  }
  if (window.SHOP_CAL_DATA) start(window.SHOP_CAL_DATA);
  else if (window.SHOP_CAL_URL) fetch(window.SHOP_CAL_URL).then(function (r) { return r.json(); }).then(start).catch(function () {});
})();
