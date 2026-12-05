/* ปฏิทินร้าน: อ่านรายการประกาศ (window.SHOP_CAL_DATA หรือไฟล์ที่ตั้งไว้) แล้วโชว์ใบเล็กเหนือหัวช่างไน กดดูทั้งเดือนได้ */
(function () {
  var TYPES = {
    closed: { icon: '🔴', label: 'ร้านหยุด', short: 'ร้านหยุด' },
    route:  { icon: '🚗', label: 'ช่างไปเส้นทางพิเศษ', short: 'รอบพิเศษ' },
    free:   { icon: '🟢', label: 'คิวว่าง', short: 'คิวว่าง' },
    full:   { icon: '🟡', label: 'คิวเต็ม', short: 'คิวเต็ม' },
    promo:  { icon: '🎁', label: 'โปรโมชั่น', short: 'มีโปร' },
    rain:   { icon: '🌧️', label: 'อาจเลื่อนงานเพราะอากาศ', short: 'อาจเลื่อน' },
    hours:  { icon: '🕐', label: 'เวลาทำการพิเศษ', short: 'เวลาพิเศษ' },
    note:   { icon: '📢', label: 'ประกาศจากร้าน', short: 'ประกาศ' }
  };
  var MON = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  var MON_S = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function iso(y, m, d) { return y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2); }
  var now = new Date(Date.now() + 7 * 36e5), TY = now.getUTCFullYear(), TM = now.getUTCMonth(), TD = now.getUTCDate();
  var TODAY = iso(TY, TM, TD), byDay = {}, vy = TY, vm = TM, sel = TODAY, ov;

  function load(list) {
    (list || []).forEach(function (e) {
      if (!e || !TYPES[e.type] || !/^\d{4}-\d\d-\d\d$/.test(e.date || '')) return;
      var end = /^\d{4}-\d\d-\d\d$/.test(e.to || '') ? e.to : e.date, d = new Date(e.date + 'T00:00:00Z'), n = 0;
      while (n++ < 62) { var k = d.toISOString().slice(0, 10); if (k > end) break; if (!byDay[k]) byDay[k] = e; d.setUTCDate(d.getUTCDate() + 1); }
    });
  }
  function nextClosed() {
    var keys = Object.keys(byDay).sort();
    for (var i = 0; i < keys.length; i++) if (keys[i] > TODAY && byDay[keys[i]].type === 'closed') return keys[i];
    return '';
  }
  function mini() {
    var e = byDay[TODAY], t = e ? TYPES[e.type] : null, nc = nextClosed();
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sc-mini' + (e ? ' sc-t-' + e.type : '');
    b.setAttribute('aria-label', 'ปฏิทินร้าน วันนี้ ' + TD + ' ' + MON[TM] + ' ' + (t ? t.label : 'เปิดปกติ') + ' กดเพื่อดูทั้งเดือน');
    b.innerHTML = '<b>' + MON_S[TM] + ' ' + (TY + 543) + '</b><i>' + TD + '</i><span>' + (t ? t.icon + ' ' + t.short : '✅ เปิดปกติ') + '</span>' +
      (nc && (!e || e.type !== 'closed') ? '<small>หยุด ' + (+nc.slice(8)) + ' ' + MON_S[+nc.slice(5, 7) - 1] + '</small>' : '<small>ดูปฏิทิน ›</small>');
    b.onclick = open;
    return b;
  }
  function info(k) {
    var e = byDay[k], d = +k.slice(8), m = +k.slice(5, 7) - 1, t = e ? TYPES[e.type] : null;
    var h = '<div class="sc-info ' + (e ? 'sc-t-' + e.type : '') + '" style="' + (e ? '' : 'background:#f1f5f9') + '"><b>' + d + ' ' + MON[m] + ' · ' + (t ? t.icon + ' ' + t.label : '✅ เปิดปกติ') + '</b>' +
      esc(e ? e.text : 'รับจองคิวทางแชทและโทรศัพท์ 7.00–20.00 น.');
    if (k >= TODAY && (!e || (e.type !== 'closed' && e.type !== 'full'))) h += '<br><a href="booking.html">📅 จองคิววันนี้เลย</a>'.replace('วันนี้เลย', k === TODAY ? 'วันนี้' : 'วันที่ ' + d);
    return h + '</div>';
  }
  function draw() {
    var first = new Date(Date.UTC(vy, vm, 1)).getUTCDay(), days = new Date(Date.UTC(vy, vm + 1, 0)).getUTCDate();
    var h = '<div class="sc-box" role="dialog" aria-modal="true" aria-label="ปฏิทินร้านอัชนัยแอร์"><div class="sc-top"><button type="button" data-a="p" aria-label="เดือนก่อน">‹</button><h2>' + MON[vm] + ' ' + (vy + 543) + '</h2><button type="button" data-a="n" aria-label="เดือนถัดไป">›</button><button type="button" data-a="x" aria-label="ปิดปฏิทิน">✕</button></div><div class="sc-grid">';
    ['อา','จ','อ','พ','พฤ','ศ','ส'].forEach(function (w) { h += '<em>' + w + '</em>'; });
    for (var i = 0; i < first; i++) h += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var k = iso(vy, vm, d), e = byDay[k], t = e ? TYPES[e.type] : null;
      h += '<button type="button" class="sc-d' + (e ? ' sc-t-' + e.type : '') + (k < TODAY ? ' past' : '') + (k === TODAY ? ' today' : '') + (k === sel ? ' sel' : '') + '" data-k="' + k + '" aria-label="' + d + ' ' + MON[vm] + ' ' + (t ? t.label : 'เปิดปกติ') + '">' + d + (t ? '<u aria-hidden="true">' + t.icon + '</u>' : '') + '</button>';
    }
    h += '</div>' + (sel.slice(0, 7) === iso(vy, vm, 1).slice(0, 7) ? info(sel) : '') + '<div class="sc-leg">';
    Object.keys(TYPES).forEach(function (k) { h += '<span><i class="sc-t-' + k + '"></i>' + TYPES[k].label + '</span>'; });
    ov.innerHTML = h + '</div></div>';
  }
  function open() {
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'sc-ov';
      ov.addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('button') : null;
        if (ev.target === ov || (b && b.dataset.a === 'x')) { ov.hidden = true; return; }
        if (!b) return;
        if (b.dataset.a === 'p') { vm--; if (vm < 0) { vm = 11; vy--; } }
        else if (b.dataset.a === 'n') { vm++; if (vm > 11) { vm = 0; vy++; } }
        else if (b.dataset.k) sel = b.dataset.k;
        draw();
      });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && ov) ov.hidden = true; });
      document.body.appendChild(ov);
    }
    vy = TY; vm = TM; sel = TODAY; ov.hidden = false; draw();
  }
  function mount() {
    var ava = document.querySelector('#wxBox .wx-ava');
    if (!ava || ava.querySelector('.sc-mini')) return !!ava;
    ava.classList.add('has-cal'); ava.insertBefore(mini(), ava.firstChild); return true;
  }
  function start(list) {
    load(list);
    if (mount()) return;
    var box = document.getElementById('wxBox'); if (!box || !window.MutationObserver) return;
    var mo = new MutationObserver(function () { if (mount()) mo.disconnect(); });
    mo.observe(box, { childList: true, subtree: true });
  }
  if (window.SHOP_CAL_DATA) start(window.SHOP_CAL_DATA);
  else if (window.SHOP_CAL_URL) fetch(window.SHOP_CAL_URL).then(function (r) { return r.json(); }).then(start).catch(function () { start([]); });
})();
