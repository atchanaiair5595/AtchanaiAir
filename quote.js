// ========================================================
// 📋 ระบบใบเสนอราคา อัชนัยแอร์
// ราคามาตรฐานของร้านมาจากตาราง PRICE_LIST ข้างล่างนี้ที่เดียว (ลูกค้าเลือกได้แค่จำนวน)
// รายการที่ลูกค้าพิมพ์เพิ่มเอง จะมีเครื่องหมาย * ต่อท้ายชื่อในใบเสนอราคาเสมอ
// ========================================================
(function () {
    'use strict';

    const PRICE_LIST = [
        {
            group: 'ล้างแอร์',
            items: [
                { id: 'cleanWall',     name: 'ล้างแอร์ติดผนัง (Wall Type)',              price: 500 },
                { id: 'cleanCeiling',  name: 'ล้างแอร์แขวนใต้ฝ้า (Ceiling Type)',        price: 800 },
                { id: 'cleanCassette', name: 'ล้างแอร์ฝังฝ้าสี่ทิศทาง (Cassette Type)',  price: 1500 }
            ]
        },
        {
            group: 'ติดตั้ง / ย้าย / ถอด (ราคาเริ่มต้น)',
            items: [
                { id: 'installWall',    name: 'ติดตั้งหรือย้ายแอร์ติดผนัง 9,000–12,000 BTU (ราคาเริ่มต้น)',   price: 2500 },
                { id: 'installWall16',  name: 'ติดตั้งหรือย้ายแอร์ติดผนัง 14,000–16,000 BTU (ราคาเริ่มต้น)', price: 3000 },
                { id: 'installWall18',  name: 'ติดตั้งหรือย้ายแอร์ติดผนัง 18,000 BTU ขึ้นไป (ราคาเริ่มต้น)',  price: 3500 },
                { id: 'installCeiling', name: 'ติดตั้งหรือย้ายแอร์แขวนใต้ฝ้า ไม่เกิน 48,000 BTU (ราคาเริ่มต้น เฉพาะค่าแรง)', price: 7500 },
                { id: 'removeWall',     name: 'ถอดแอร์ติดผนัง',                              price: 600 },
                { id: 'removeCeiling',  name: 'ถอดแอร์แขวนใต้ฝ้า',                           price: 800 }
            ]
        }
    ];
    const VAT_RATE = 0.07;
    const MAX_QTY = 99;
    const SHOP_EMAIL = ''; // ใส่อีเมลร้านได้ถ้าอยากให้สำเนาส่งถึงร้านด้วย (cc)

    const $ = (id) => document.getElementById(id);
    const money = (n) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const allItems = PRICE_LIST.flatMap((g) => g.items);
    const customItems = []; // รายการที่ลูกค้าพิมพ์เพิ่มเอง

    // สร้างองค์ประกอบพร้อมข้อความแบบปลอดภัย (ไม่ใช้ innerHTML กับสิ่งที่ลูกค้าพิมพ์)
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // 1) วาดช่องเลือกจำนวนจากตารางราคา
    function renderForm() {
        const box = $('qItems');
        PRICE_LIST.forEach((group) => {
            const wrap = el('div', 'q-group');
            wrap.append(el('p', 'q-group__title', group.group));
            group.items.forEach((item) => {
                const row = el('label', 'q-item');
                const name = el('span', 'q-item__name', item.name + ' ');
                name.append(el('span', 'q-item__price', '— ' + item.price.toLocaleString('th-TH') + ' บ.'));
                const input = el('input');
                input.type = 'number';
                input.id = 'qty_' + item.id;
                input.min = '0';
                input.max = String(MAX_QTY);
                input.step = '1';
                input.value = '0';
                input.inputMode = 'numeric';
                row.append(name, input);
                wrap.append(row);
            });
            box.append(wrap);
        });
    }

    function qtyOf(item) {
        const n = Math.floor(Number($('qty_' + item.id).value));
        return Number.isFinite(n) ? Math.min(Math.max(n, 0), MAX_QTY) : 0;
    }

    // 2) อ่านสิ่งที่ลูกค้าเลือก แล้วคำนวณ
    function readQuote() {
        const lines = allItems
            .map((item) => ({ name: item.name, price: item.price, qty: qtyOf(item) }))
            .filter((line) => line.qty > 0)
            .concat(customItems.map((c) => ({ name: c.name + ' *', price: c.price, qty: c.qty })))
            .map((line) => ({ ...line, total: line.price * line.qty }));
        const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
        const withVat = document.querySelector('input[name="vatToggle"]:checked').value === 'yes';
        const vat = withVat ? subtotal * VAT_RATE : 0;
        return {
            name: $('clientName').value.trim() || '-',
            phone: $('clientPhone').value.trim() || '-',
            lines, subtotal, vat, total: subtotal + vat
        };
    }

    // 3) แสดงผลลงใบเสนอราคา
    function render() {
        const q = readQuote();
        $('previewClientName').textContent = q.name;
        $('previewClientPhone').textContent = q.phone;

        const tbody = $('invoiceItemsTable');
        tbody.replaceChildren();
        if (q.lines.length === 0) {
            const tr = el('tr', 'no-print');
            const td = el('td', 'q-table__empty', 'ยังไม่ได้เลือกรายการ — ใส่จำนวนเครื่องด้านบนได้เลยค่ะ');
            td.colSpan = 4;
            tr.append(td);
            tbody.append(tr);
        }
        q.lines.forEach((line) => {
            const tr = el('tr');
            tr.append(el('td', '', line.name), el('td', '', money(line.price)), el('td', '', String(line.qty)), el('td', '', money(line.total)));
            tbody.append(tr);
        });

        $('valSubtotal').textContent = money(q.subtotal);
        $('valVat').textContent = money(q.vat);
        $('valTotal').textContent = money(q.total);

        // รายการที่ลูกค้าเพิ่มเอง: แสดงในฟอร์มพร้อมปุ่มลบ
        const list = $('customList');
        list.replaceChildren();
        customItems.forEach((c, index) => {
            const li = el('li', '', c.name + ' — ' + money(c.price) + ' × ' + c.qty);
            const remove = el('button', '', 'ลบ');
            remove.type = 'button';
            remove.addEventListener('click', () => { customItems.splice(index, 1); render(); });
            li.append(remove);
            list.append(li);
        });

        const empty = q.lines.length === 0;
        $('qBtnPdf').disabled = empty;
        $('qBtnMail').disabled = empty;
    }

    function addCustomItem() {
        const name = $('customName').value.trim();
        const price = Number($('customPrice').value);
        const qty = Math.floor(Number($('customQty').value));
        const ok = name && $('customPrice').value !== '' && Number.isFinite(price) && price >= 0 && qty >= 1 && qty <= MAX_QTY;
        $('customMsg').textContent = ok ? '' : 'กรุณาใส่ชื่อรายการ ราคา และจำนวน (1–' + MAX_QTY + ') ให้ครบค่ะ';
        if (!ok) return;
        customItems.push({ name, price, qty });
        $('customName').value = '';
        $('customPrice').value = '';
        $('customQty').value = '1';
        render();
    }

    function setDocInfo() {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        $('docDate').textContent = now.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
        $('docNumber').textContent = 'QA-' + String(now.getFullYear()).slice(-2) + pad(now.getMonth() + 1) + pad(now.getDate())
            + '-' + Math.floor(1000 + Math.random() * 9000);
    }

    // 4) ส่งอีเมล: เปิดแอปอีเมลของลูกค้าพร้อมรายการที่คำนวณแล้ว (ไม่ต้องมีเซิร์ฟเวอร์)
    function sendMail() {
        const q = readQuote();
        const body = [
            'ใบเสนอราคาเบื้องต้น ร้านอัชนัยแอร์ โคราช',
            'เลขที่เอกสาร: ' + $('docNumber').textContent,
            'วันที่: ' + $('docDate').textContent,
            'ลูกค้า: ' + q.name + '  โทร: ' + q.phone,
            '',
            ...q.lines.map((l, i) => (i + 1) + '. ' + l.name + '  ' + money(l.price) + ' x ' + l.qty + ' = ' + money(l.total) + ' บาท'),
            '',
            'รวมเป็นเงิน: ' + money(q.subtotal) + ' บาท',
            'VAT 7%: ' + money(q.vat) + ' บาท',
            'จำนวนเงินทั้งสิ้น: ' + money(q.total) + ' บาท',
            '',
            'ใบเสนอราคาเบื้องต้นจากระบบอัตโนมัติ ราคาจริงอาจเปลี่ยนแปลงตามสภาพหน้างาน',
            'หากต้องการเรทราคาพิเศษ หรือต้องการยืนยันราคาจากทางร้าน สามารถทัก LINE ทางร้านได้เลยค่ะ',
            'ร้านอัชนัยแอร์ โทร 091-669-5595, 065-789-3239 | LINE @195QAIMC',
            'https://www.atchanaiair-korat.com/'
        ].join('\n');
        const cc = SHOP_EMAIL ? '&cc=' + encodeURIComponent(SHOP_EMAIL) : '';
        window.location.href = 'mailto:?subject=' + encodeURIComponent('ใบเสนอราคา ร้านอัชนัยแอร์ ' + $('docNumber').textContent)
            + cc + '&body=' + encodeURIComponent(body);
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (!$('qItems')) return; // หน้านี้ไม่มีใบเสนอราคา
        renderForm();
        setDocInfo();
        render();
        $('quoter').addEventListener('input', render);
        $('quoter').addEventListener('change', (event) => {
            // ถ้าพิมพ์จำนวนเกินขอบเขต (ติดลบ ทศนิยม หรือเกิน 99) ให้ปรับช่องกลับเป็นค่าที่ใช้จริง
            const item = allItems.find((it) => 'qty_' + it.id === event.target.id);
            if (item) event.target.value = qtyOf(item);
            render();
        });
        $('qBtnPdf').addEventListener('click', () => window.print());
        $('qBtnMail').addEventListener('click', sendMail);
        $('qBtnAdd').addEventListener('click', addCustomItem);
    });
})();
