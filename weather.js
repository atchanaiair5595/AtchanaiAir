/* วิดเจ็ตอากาศโคราช + มาสคอตช่างไนให้คำแนะนำใช้แอร์ (อัชนัยแอร์)
   อ่านไฟล์ weather.json ในเว็บเอง (ระบบ GitHub ดึงจาก MET Norway ทุก 2 ชั่วโมง ถ้าไฟล์เก่าเกิน 2 ชม.ครึ่ง ดึงสดจาก Open-Meteo แทน)
   ถ้าโหลดไม่ได้หรือข้อมูลเก่าเกิน 12 ชั่วโมง วิดเจ็ตจะซ่อนตัว ไม่กระทบหน้าเว็บ */
(function () {
  'use strict';
  var box = document.getElementById('wxBox');
  if (!box) return;

  // ===== คำแนะนำตามสภาพอากาศ (แก้ข้อความได้ที่นี่) =====
  var TIPS = {
    hot: {
      icon: '🔥', label: 'ร้อนจัด',
      tips: [
        'ร้อนจัดแบบนี้ ถ้าปกติตั้ง 25° แล้วเย็นสบาย วันนี้อาจไม่พอนะครับ ลดลงเหลือ 22–23° ก่อน ให้แอร์สู้ความร้อนได้ พอห้องเย็นแล้วค่อยปรับกลับ 25° 👍',
        'ปิดม่าน ปิดประตูหน้าต่างให้สนิท ห้องจะเย็นไวขึ้นมาก แอร์ไม่ต้องทำงานหนัก ค่าไฟก็ลดลงด้วยครับ',
        'ตั้งต่ำแล้วแต่ยังไม่ค่อยเย็น ลมออกเบา หรือคอมเพรสเซอร์ตัดบ่อย อาจเป็นเพราะคอยล์สกปรก ถึงเวลาล้างแอร์แล้วครับ'
      ]
    },
    variable: {
      icon: '⛈️', label: 'อากาศแปรปรวน',
      tips: [
        'ฝนตกสลับร้อนแบบนี้ เซ็นเซอร์ในแอร์อาจวัดอุณหภูมิเพี้ยน คิดว่าห้องเย็นแล้วเลยหยุดทำงาน ให้ตั้งต่ำกว่าปกติไว้ก่อน 2–3° นะครับ',
        'ช่วงอากาศชื้น ลองใช้โหมด Dry (💧) ช่วยดึงความชื้นออก ห้องจะสบายตัวขึ้นโดยไม่ต้องเย็นจัด',
        'ช่วงฟ้าร้องฟ้าผ่าหนัก ๆ ปิดแอร์ไว้ก่อน หรือปิดเบรกเกอร์แอร์ ช่วยป้องกันแผงวงจรเสียหายจากไฟกระชากครับ'
      ]
    },
    rainy: {
      icon: '🌧️', label: 'ฝน / ชื้น',
      tips: [
        'วันฝนตกอากาศชื้น ใช้โหมด Dry (💧) จะช่วยลดความชื้นในห้อง เย็นสบายโดยไม่ต้องตั้งต่ำ ประหยัดไฟด้วยครับ',
        'ถ้ามีน้ำหยดจากตัวแอร์ หรือได้ยินเสียงน้ำไหลแปลก ๆ อาจเป็นท่อน้ำทิ้งตัน ทักช่างมาเช็กได้เลยครับ',
        'ก่อนปิดแอร์ เปิดโหมดพัดลม (🌀) ทิ้งไว้ 10–15 นาที ให้ข้างในแห้ง ลดกลิ่นอับและเชื้อราได้ดีครับ'
      ]
    },
    cool: {
      icon: '❄️', label: 'อากาศเย็น',
      tips: [
        'อากาศเย็นแต่เปิดแอร์แล้วมีกลิ่นอับ? ข้างในแอร์ยังเปียกชื้นหมักหมมอยู่ ให้เปิดโหมด Dry (💧) แล้วตั้งลมแรงสุด เป่าให้แห้งสักพักนะครับ',
        'หน้าหนาวไม่ค่อยได้ใช้แอร์ เป็นช่วงที่ดีที่สุดสำหรับล้างแอร์ คิวไม่แน่น พอถึงหน้าร้อนแอร์จะพร้อมสู้เต็มที่ครับ',
        'ช่วงไม่ได้ใช้นาน ๆ ลองเปิดแอร์สัปดาห์ละครั้ง ครั้งละ 15–20 นาที ช่วยไม่ให้ระบบฝืดและไล่ความชื้นครับ'
      ]
    },
    warm: {
      icon: '☀️', label: 'อากาศร้อน',
      tips: [
        'ตั้งแอร์ 25–26° แล้วเปิดพัดลมช่วยกระจายลม ห้องเย็นทั่วถึง ประหยัดไฟกว่าตั้งต่ำ ๆ ครับ',
        'ล้างแผ่นกรองหน้าแอร์ทุก 2–4 สัปดาห์ ล้างน้ำเปล่าแล้วผึ่งให้แห้ง แอร์จะเย็นไวและกินไฟน้อยลงครับ',
        'อย่าวางของบังคอยล์ร้อนนอกบ้าน ต้องมีที่ระบายลมโล่ง ๆ แอร์จะไม่ตัดบ่อยครับ'
      ]
    },
    swing: {
      icon: '🌗', label: 'กลางวันร้อน กลางคืนเย็น',
      tips: [] // สร้างจากตัวเลขจริงใน swingTips()
    },
    nice: {
      icon: '🌤️', label: 'อากาศดี',
      tips: [
        'อากาศกำลังดี ลองเปิดหน้าต่างระบายอากาศบ้าง ให้แอร์ได้พัก ห้องก็สดชื่นขึ้นครับ',
        'กลางคืนใช้โหมด Sleep (🌙) แอร์จะค่อย ๆ ปรับอุณหภูมิขึ้นเอง หลับสบาย ไม่หนาวตอนเช้ามืด และประหยัดไฟครับ',
        'แอร์ใช้งานทุกวันควรล้างใหญ่ทุก 6 เดือน ถ้าใช้ไม่บ่อยปีละครั้งก็พอครับ'
      ]
    }
  };

  // ช่วงอากาศต่างกันมากระหว่างกลางวันกับกลางคืน (เช่น หน้าหนาวโคราช) แนะนำตั้งแอร์แยกช่วงเวลา
  function swingTips(w) {
    var hi = Math.round(w.tmax24), lo = Math.round(w.tmin24);
    var h = new Date().getHours(), night = h >= 18 || h < 6;
    var day = 'ช่วงกลางวันโคราชร้อนถึงราว ' + hi + '° ตั้งแอร์ 25–26° พอครับ ห้องเย็นสบายและประหยัดไฟ ไม่ต้องตั้งต่ำกว่านี้';
    var eve = 'คืนนี้อากาศจะลดลงเหลือราว ' + lo + '° ก่อนนอนปรับแอร์ขึ้นเป็น 26–27° หรือเปิดโหมด Sleep (🌙) แอร์จะค่อย ๆ ปรับขึ้นเอง ไม่หนาวตอนเช้ามืดครับ';
    var dawn = lo <= 22 ? 'ตอนเช้ามืดอากาศเย็นอยู่แล้ว ตั้งเวลาปิดแอร์ (Timer ⏲️) ไว้ราวตี 4–5 แล้วเปิดพัดลมแทน ประหยัดไฟ ตื่นมาไม่คัดจมูกครับ' : 'ใกล้เช้าอากาศเย็นลง ตั้งเวลาปิดแอร์ (Timer ⏲️) ไว้ก่อนตื่นสัก 1–2 ชั่วโมง ประหยัดไฟได้อีกครับ';
    var note = 'อากาศต่างกันมากระหว่างกลางวันกับกลางคืน (' + lo + '–' + hi + '°) ร่างกายปรับตัวไม่ทัน ไม่ควรตั้งแอร์ให้ห้องเย็นกว่าข้างนอกเกิน 7–8° เข้าออกห้องจะไม่เป็นหวัดง่ายครับ';
    return night ? [eve, dawn, day, note] : [day, eve, dawn, note];
  }

  function pick(w) {
    var t = w.temp, rain = w.rain6h || 0, rh = w.rh || 0, sym = String(w.symbol || '');
    var storm = /thunder/.test(sym), wet = rain >= 0.5 || /rain|sleet|shower/.test(sym);
    var swing = (w.tmax24 != null && w.tmin24 != null) ? w.tmax24 - w.tmin24 : 0;
    if (storm || (wet && (w.tmax12 || t) >= 32)) return 'variable';
    if (!wet && swing >= 8 && w.tmax24 >= 28) return 'swing';
    if (t >= 35 || (w.tmax12 || 0) >= 36) return 'hot';
    if (wet || rh >= 85) return 'rainy';
    if (t <= 22) return 'cool';
    if (t >= 30) return 'warm';
    return 'nice';
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function render(w, demoKey) {
    var key = demoKey || pick(w), set = TIPS[key];
    if (key === 'swing') set = { icon: set.icon, label: set.label, tips: swingTips(w) };
    var i = key === 'swing' ? 0 : Math.floor(Date.now() / 36e5) % set.tips.length;
    var feel = w.temp == null ? 'เกร็ดความรู้ประจำวัน' : 'โคราชตอนนี้ <b>' + Math.round(w.temp) + '°</b>' + (w.rh ? '<em>💧 ความชื้น ' + Math.round(w.rh) + '%</em>' : '');
    box.innerHTML =
      '<div class="wx-card">' +
        '<div class="wx-ava">' +
          '<img class="wx-mascot" src="/img/mascot-180.webp" width="72" height="72" alt="ช่างไน มาสคอตอัชนัยแอร์" loading="lazy">' +
          '<span class="wx-bulb" aria-hidden="true">💡</span>' +
          '<span class="wx-spark wx-s1" aria-hidden="true">✦</span><span class="wx-spark wx-s2" aria-hidden="true">✦</span>' +
        '</div>' +
        '<div class="wx-bubble" aria-live="polite">' +
          '<p class="wx-kicker">💡 เกร็ดความรู้จากช่างไน</p>' +
          '<p class="wx-head"><span>' + set.icon + ' ' + set.label + '</span><small>' + feel + '</small></p>' +
          '<p class="wx-tip" id="wxTip">' + esc(set.tips[i]) + '</p>' +
          '<p class="wx-end">🛠️ แต่ถ้าทำตามนี้แล้วยังไม่เย็น เรียกช่างเลยจ้า</p>' +
          '<div class="wx-act">' +
            '<button type="button" class="wx-next" id="wxNext">💡 เคล็ดลับถัดไป</button>' +
            '<a class="wx-book" href="booking.html">📅 จองคิวช่าง</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (w.temp == null ? '' : '<p class="wx-src">ข้อมูลอากาศ: ' + (w.source || 'MET Norway (CC BY 4.0)') + (w.at ? ' · ' + w.at + ' น.' : '') + '</p>');
    box.hidden = false;
    document.getElementById('wxNext').onclick = function () {
      i = (i + 1) % set.tips.length;
      document.getElementById('wxTip').textContent = set.tips[i];
    };
  }

  // โหมดทดสอบ: ?wx=hot|variable|rainy|cool|warm|nice|swing
  var demo = null;
  try { demo = new URLSearchParams(location.search).get('wx'); } catch (e) {}
  if (demo && TIPS[demo]) {
    var sample = { hot: 37, variable: 33, rainy: 27, cool: 19, warm: 32, nice: 27, swing: 30 }[demo];
    render({ temp: sample, rh: demo === 'rainy' ? 90 : 60, tmax24: 31, tmin24: 19 }, demo);
    return;
  }

  // ถ้าไม่มีข้อมูลอากาศ: กล่องที่ใส่ data-fallback จะแสดงเคล็ดลับทั่วไปแทน ไม่ปล่อยว่าง
  function fallback() { if (box.hasAttribute('data-fallback')) render({ temp: null }, 'nice'); }
  function hm(d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  // ดึงสดจาก Open-Meteo (ฟรี ไม่ต้องใช้คีย์) ใช้เมื่อไฟล์ของเว็บเก่าเกินไป
  function live() {
    return fetch('https://api.open-meteo.com/v1/forecast?latitude=14.858&longitude=102.029&current=temperature_2m,relative_humidity_2m,weather_code&hourly=temperature_2m,precipitation&forecast_hours=24&timezone=Asia%2FBangkok')
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var c = d.current, h = d.hourly, wc = c.weather_code;
        if (typeof c.temperature_2m !== 'number') throw 0;
        return {
          temp: c.temperature_2m, rh: c.relative_humidity_2m,
          symbol: wc >= 95 ? 'thunder' : (wc >= 51 && wc <= 67) || (wc >= 80 && wc <= 82) ? 'rain' : '',
          rain6h: h.precipitation.slice(0, 6).reduce(function (a, b) { return a + (b || 0); }, 0),
          tmax12: Math.max.apply(null, h.temperature_2m.slice(0, 13)), tmin12: Math.min.apply(null, h.temperature_2m.slice(0, 13)),
          tmax24: Math.max.apply(null, h.temperature_2m), tmin24: Math.min.apply(null, h.temperature_2m),
          source: 'Open-Meteo (CC BY 4.0)', at: hm(new Date())
        };
      });
  }
  fetch('/weather.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .catch(function () { return {}; })
    .then(function (w) {
      var ok = typeof w.temp === 'number', age = ok ? Date.now() - Date.parse(w.updated) : Infinity;
      if (ok) w.at = hm(new Date(w.updated));
      if (age <= 2.5 * 36e5) return render(w);
      live().then(render, function () { if (age <= 6 * 36e5) render(w); else fallback(); });
    });
})();
