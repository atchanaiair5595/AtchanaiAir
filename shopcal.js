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

  var note = null;
  /* เวลาที่ร้านลงประกาศ เช่น "8 ธ.ค. 69 เวลา 06:17 น." (วันนี้ = "วันนี้ 06:17 น.") */
  function stamp(s) {
    var t = Date.parse(s || ''); if (isNaN(t)) return '';
    var d = new Date(t + 7 * 36e5), k = d.toISOString().slice(0, 10), hm = d.toISOString().slice(11, 16) + ' น.';
    return k === TODAY ? 'วันนี้ ' + hm : (+k.slice(8)) + ' ' + MON[+k.slice(5, 7) - 1] + ' ' + String(+k.slice(0, 4) + 543).slice(2) + ' เวลา ' + hm;
  }
  function ts(s) { var t = Date.parse(s || ''); return isNaN(t) ? 0 : t; }
  function pick(list) {
    var nowT = Date.now();
    note = (list || []).filter(function (e) { return e && e.type === 'note' && e.text && ts(e.until) > nowT && (!e.from || ts(e.from) <= nowT); })
      .sort(function (a, b) { return ts(b.from) - ts(a.from); })[0] || null;
    live = (list || []).filter(function (e) {
      if (!e || (e.type !== 'special' && e.type !== 'closed') || !RE.test(e.date || '')) return false;
      var end = RE.test(e.to || '') ? e.to : e.date, from = RE.test(e.from || '') ? e.from : shift(e.date, -7);
      return TODAY >= from && TODAY <= end;
    }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 2);
  }
  function only(e) { return e.date === TODAY && (!e.to || e.to === e.date) ? 'เฉพาะวันนี้เท่านั้น!' : 'เฉพาะ ' + when(e) + ' เท่านั้น!'; }
  function perk(e) { return esc(e.perk || 'ฟรีค่าเดินทาง'); }
  function tag(e, i) {
    var b = document.createElement('button'), sp = e.type === 'special';
    b.type = 'button';
    b.setAttribute('aria-label', (sp ? 'วันพิเศษ ' + (e.zone ? 'โซน' + e.zone + ' ' : '') + (e.perk || 'ฟรีค่าเดินทาง') + ' ' : 'ร้านหยุด ') + when(e) + ' กดเพื่ออ่านรายละเอียด');
    if (sp) { b.className = 'sc-burst'; b.innerHTML = '<span><b>SPECIAL</b><i>DAY</i></span><em aria-hidden="true">✨</em><em aria-hidden="true">⭐</em><em aria-hidden="true">✨</em>'; }
    else { b.className = 'sc-tag sc-closed'; b.innerHTML = '<b>🔴 ร้านหยุด</b><i>' + when(e) + '</i><small>กดดู ›</small>'; }
    b.onclick = function () { open(i); };
    return b;
  }
  function banner(e, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sc-ban';
    b.innerHTML = '<span class="sc-sp">⚡ SPECIAL</span><span class="sc-tx">' + (e.zone ? esc(e.zone) + ' ' : '') + '<u>' + perk(e) + '</u><small>' + only(e) + ' กดดูเลย ›</small></span>';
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
      (sp ? '<div class="sc-fx" aria-hidden="true"><span>🎉</span><span>⭐</span><span>🎊</span><span>⭐</span><span>🎉</span></div><h2>⚡ SPECIAL DAY ⚡</h2>' +
            '<div class="sc-big">' + (e.zone ? 'โซน' + esc(e.zone) + '<br>' : '') + '<u>' + perk(e) + '</u></div><div class="sc-date">📅 ' + only(e) + '</div>'
          : '<h2>🔴 แจ้งวันหยุดร้าน</h2><div class="sc-date">📅 ' + when(e) + '</div>') +
      '<p>' + esc(e.text) + '</p>' +
      '<a href="booking.html">' + (sp ? '📅 จองคิวเลย!' : '📅 จองคิววันอื่น') + '</a><button type="button" data-x>ปิด</button></div>';
    ov.hidden = false;
  }
  function bubble(e) {
    var a = document.createElement('a'), end = ts(e.until), beg = ts(e.from) || Date.now(), span = Math.max(end - beg, 6e4);
    a.href = 'booking.html'; a.className = 'sc-note';
    a.setAttribute('aria-label', 'ข้อความจากช่างไน: ' + e.text + ' กดเพื่อจองคิว');
    var sw = stamp(e.from);
    a.innerHTML = '<span class="sc-nt">' + esc(String(e.text).slice(0, 80)) + '</span>' + (sw ? '<small class="sc-nw">ส่งเมื่อ <span style="white-space:nowrap">' + sw + '</span></small>' : '') + '<span class="sc-bar" aria-hidden="true"><i></i></span>';
    var bar = a.querySelector('.sc-bar i');
    function tick() {
      var left = end - Date.now();
      if (left <= 0) { if (a.parentNode) a.parentNode.removeChild(a); return; }
      bar.style.width = Math.max(4, Math.min(100, left / span * 100)) + '%';
      setTimeout(tick, Math.min(30000, left));
    }
    tick();
    return a;
  }
  function mount() {
    var ava = document.querySelector('#wxBox .wx-ava');
    if (!ava) return false;
    if (ava.querySelector('.sc-tag,.sc-burst,.sc-note') || (!live.length && !note)) return true;
    ava.classList.add('has-cal');
    for (var i = live.length - 1; i >= 0; i--) ava.insertBefore(tag(live[i], i), ava.firstChild);
    if (note) { var pic = ava.querySelector('img'); ava.insertBefore(bubble(note), pic && pic.parentNode === ava ? pic : null); }
    var card = document.querySelector('#wxBox .wx-card');
    for (var j = live.length - 1; j >= 0; j--) if (live[j].type === 'special' && card) card.parentNode.insertBefore(banner(live[j], j), card);
    return true;
  }
  /* โปสเตอร์กิจกรรม: {type:'poster', imgId (ไฟล์ใน Google Drive) หรือ img (/img/...), text, date, to} วาดลงใน #shop-poster */
  function poster(list) {
    var box = document.getElementById('shop-poster'); if (!box) return;
    var e = (list || []).filter(function (x) {
      return x && x.type === 'poster' && RE.test(x.date || '') && TODAY >= x.date && TODAY <= (RE.test(x.to || '') ? x.to : x.date) &&
        (/^[\w-]{20,80}$/.test(x.imgId || '') || /^\/img\/[\w\/.-]+$/.test(x.img || ''));
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
    if (!e) return;
    var srcs = e.img ? [e.img] : ['https://lh3.googleusercontent.com/d/' + e.imgId + '=w720', 'https://drive.google.com/thumbnail?id=' + e.imgId + '&sz=w720'];
    var K = { festival: ['🎉', 'เทศกาล · วันสำคัญ'], shop: ['📢', 'ประกาศจากร้าน'], promo: ['🎁', 'โปรโมชั่น'], event: ['🎪', 'กิจกรรม'], merit: ['🙏', 'งานบุญ · น้อมรำลึก'], congrats: ['🎊', 'ร่วมยินดี'] };
    var k = K[e.kind] ? e.kind : 'shop', title = String(e.title || e.text || 'ประกาศจากร้านอัชนัยแอร์').slice(0, 60), sub = e.title ? String(e.text || '').slice(0, 120) : '';
    var st = e.status === 'open' ? '<span class="sc-st sc-open">✅ ร้านเปิดทำการปกติ</span>' : e.status === 'closed' ? '<span class="sc-st sc-shut">🔴 ร้านหยุดทำการ</span>' : '';
    var end = RE.test(e.to || '') ? e.to : e.date, days = end !== e.date ? dm(e.date) + ' – ' + dm(end) : (e.date === TODAY ? 'วันนี้ ' : '') + dm(e.date);
    var up = stamp(e.posted || e.updated || e.created || e.ts);
    var im = new Image(), n = 0;
    im.alt = 'ประกาศร้านอัชนัยแอร์ โคราช: ' + title + (sub ? ' ' + sub : ''); im.decoding = 'async'; im.referrerPolicy = 'no-referrer';
    im.onload = function () {
      box.innerHTML = '<div class="sc-post sc-k-' + k + '"><div class="sc-ph"><span class="sc-chip">' + K[k][0] + ' ' + K[k][1] + '</span><span class="sc-day">📅 ' + days + '</span></div>' +
        '<h2>' + esc(title) + '</h2>' + (up ? '<p class="sc-upd">📝 อัปเดตล่าสุด ' + up + '</p>' : '') + st + (sub ? '<p>' + esc(sub) + '</p>' : '') +
        '<a class="sc-pim" href="booking.html" aria-label="จองคิวช่างแอร์"></a>' + (e.status === 'closed' ? '<a class="sc-pbtn" href="booking.html">📅 จองคิวล่วงหน้า</a>' : '<a class="sc-pbtn" href="booking.html">📅 จองคิว</a>') + '</div>';
      box.querySelector('.sc-pim').appendChild(im); box.hidden = false;
      var old = document.getElementById('shop-notice'); if (old) old.hidden = true;
    };
    im.onerror = function () { if (++n < srcs.length) im.src = srcs[n]; };
    im.src = srcs[0];
  }
  function start(list) {
    poster(list);
    pick(list); if ((!live.length && !note) || mount()) return;
    var box = document.getElementById('wxBox'); if (!box || !window.MutationObserver) return;
    var mo = new MutationObserver(function () { if (mount()) mo.disconnect(); });
    mo.observe(box, { childList: true, subtree: true });
  }
  if (window.SHOP_CAL_DATA) start(window.SHOP_CAL_DATA);
  else if (window.SHOP_CAL_URL) {
    var CK = 'shopNotices', hit = null;
    try { hit = JSON.parse(sessionStorage.getItem(CK) || 'null'); } catch (e) {}
    if (hit && Date.now() - hit.t < 3e5) start(hit.d);
    else fetch(window.SHOP_CAL_URL).then(function (r) { return r.json(); }).then(function (d) {
      if (!Array.isArray(d)) return;
      try { sessionStorage.setItem(CK, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
      start(d);
    }).catch(function () {});
  }
})();
