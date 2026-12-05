/* ปฏิทินร้านใบเล็ก: วาดลงใน #shopCal โชว์เฉพาะ วันหยุด (closed) และ วันที่ช่างไปเส้นทางพิเศษ (route) */
(function () {
  var el = document.getElementById('shopCal'); if (!el) return;
  var TYPES = { closed: '🔴 ร้านหยุด', route: '🚗 ช่างไปเส้นทางพิเศษ' };
  var MON = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function iso(y, m, d) { return y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2); }
  var now = new Date(Date.now() + 7 * 36e5), TY = now.getUTCFullYear(), TM = now.getUTCMonth();
  var TODAY = iso(TY, TM, now.getUTCDate()), byDay = {}, vy = TY, vm = TM, sel = '';
  function load(list) {
    (list || []).forEach(function (e) {
      if (!e || !TYPES[e.type] || !/^\d{4}-\d\d-\d\d$/.test(e.date || '')) return;
      var end = /^\d{4}-\d\d-\d\d$/.test(e.to || '') ? e.to : e.date, d = new Date(e.date + 'T00:00:00Z'), n = 0;
      while (n++ < 62) { var k = d.toISOString().slice(0, 10); if (k > end) break; if (!byDay[k]) byDay[k] = e; d.setUTCDate(d.getUTCDate() + 1); }
    });
    if (byDay[TODAY]) sel = TODAY;
  }
  function draw() {
    var first = new Date(Date.UTC(vy, vm, 1)).getUTCDay(), days = new Date(Date.UTC(vy, vm + 1, 0)).getUTCDate();
    var h = '<div class="sc-top"><button type="button" data-a="p" aria-label="เดือนก่อน">‹</button><h2>📅 ' + MON[vm] + ' ' + (vy + 543) + '</h2><button type="button" data-a="n" aria-label="เดือนถัดไป">›</button></div><div class="sc-grid">';
    ['อา','จ','อ','พ','พฤ','ศ','ส'].forEach(function (w) { h += '<em>' + w + '</em>'; });
    for (var i = 0; i < first; i++) h += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var k = iso(vy, vm, d), e = byDay[k];
      h += '<button type="button" class="sc-d' + (e ? ' ev sc-t-' + e.type : '') + (k < TODAY && !e ? ' past' : '') + (k === TODAY ? ' today' : '') + (k === sel ? ' sel' : '') + '"' + (e ? ' data-k="' + k + '"' : ' tabindex="-1"') + ' aria-label="' + d + ' ' + MON[vm] + (e ? ' ' + TYPES[e.type] : '') + (k === TODAY ? ' วันนี้' : '') + '">' + d + '</button>';
    }
    h += '</div>';
    var s = byDay[sel];
    if (s && sel.slice(0, 7) === iso(vy, vm, 1).slice(0, 7)) h += '<div class="sc-info sc-t-' + s.type + '"><b>' + (+sel.slice(8)) + ' ' + MON[vm] + ' · ' + TYPES[s.type] + '</b>' + esc(s.text) + '</div>';
    h += '<div class="sc-leg"><span><i class="sc-t-closed"></i>ร้านหยุด</span><span><i class="sc-t-route"></i>ช่างไปเส้นทางพิเศษ</span></div>' +
      '<p class="sc-ask">วันอื่นเปิดบริการตามปกติ <a href="booking.html">สอบถามคิวเพิ่มเติมได้ ›</a></p>';
    el.innerHTML = h;
  }
  el.className = 'sc'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'ปฏิทินวันหยุดและรอบบริการพิเศษของร้านอัชนัยแอร์');
  el.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('button') : null; if (!b) return;
    if (b.dataset.a === 'p') { vm--; if (vm < 0) { vm = 11; vy--; } }
    else if (b.dataset.a === 'n') { vm++; if (vm > 11) { vm = 0; vy++; } }
    else if (b.dataset.k) sel = b.dataset.k; else return;
    draw();
  });
  function start(list) { load(list); draw(); el.hidden = false; }
  if (window.SHOP_CAL_DATA) start(window.SHOP_CAL_DATA);
  else if (window.SHOP_CAL_URL) fetch(window.SHOP_CAL_URL).then(function (r) { return r.json(); }).then(start).catch(function () { start([]); });
  else start([]);
})();
