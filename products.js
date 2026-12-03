// ============================================================
// 🛒 สินค้าดีแนะนำบอกต่อ (ร้านอัชนัยแอร์)
// ⚠️ ห้ามใส่ราคาทุน / ส่วนต่าง / ชื่อโกดัง ในไฟล์นี้เด็ดขาด (ไฟล์นี้เปิดดูได้สาธารณะ)
//
// cat      : 'aircon' แอร์ | 'heater' เครื่องทำน้ำอุ่น | 'purifier' เครื่องฟอกอากาศ | 'water' เครื่องกรองน้ำ | 'acc' อุปกรณ์เสริม
// from     : 'shop' = ร้านขายเอง (ราคารวมติดตั้ง)  |  'tiktok' = ลิงก์แนะนำ TikTok Shop
// name     : ชื่อที่แสดง            brand / series / model : ยี่ห้อ ซีรีส์ รหัสรุ่น
// btu      : ขนาด BTU ที่เรียกในตลาด    btuActual : BTU จริงจากตารางสเปก/โบรชัวร์ผู้ผลิต (ตรงรุ่น)
// inverter : true = Inverter, false = ธรรมดา
// tier     : ระดับรุ่นในไลน์ของแบรนด์ เช่น 'รุ่นเริ่มต้น' | 'รุ่นกลาง' | 'รุ่นท็อป' (ให้ลูกค้าเทียบได้ว่ารุ่นที่เสนออยู่ระดับไหน)
// price    : ราคาขาย (ร้าน = ราคาพร้อมติดตั้ง)   regular : ราคาปกติที่มีที่มาจริง (ไม่ใส่ = ไม่ขีดฆ่า)
// regularNote : ที่มาของราคาขีดฆ่า (ไม่ใส่ = 'ราคาตั้งของแบรนด์ + ค่าติดตั้งแยกปกติ')
// energy5  : จำนวนดาวเบอร์ 5 ที่ตรวจจาก กฟผ. แล้ว (0 หรือไม่ใส่ = ไม่แสดงป้าย)
// stock    : 'ready' มีของพร้อมติดตั้ง | 'order' สั่งสินค้า     lead : ระยะเวลาสั่ง เช่น '3–7 วันทำการ'
// pay      : 'deposit50' มัดจำ 50% | 'after' ชำระหลังติดตั้งเสร็จ
// freeClean: true = แสดงป้าย "ล้างแอร์ฟรี 1 ครั้ง" (เฉพาะช่วงโปร)
// featured : true = ขึ้นหน้า "แนะนำ"     until : 'ปปปป-ดด-วว' วันหมดโปร (เลยวันแล้วซ่อนเอง)
// img      : ไฟล์ใน img/shop/        specs : จุดเด่น ['...', '...']
// warranty : ประกันผู้ผลิต (ตรงรุ่น) ['คอมเพรสเซอร์ 10 ปี', ...]
// brochure : ลิงก์โบรชัวร์ทางการ   specUrl : ลิงก์ตารางสเปก   official : ลิงก์หน้ารุ่นบนเว็บแบรนด์   labelUrl : ลิงก์ตรวจฉลากเบอร์ 5
// link     : ลิงก์ TikTok Shop (เฉพาะ from: 'tiktok')
// ============================================================
window.SHOP_ITEMS = [
];

// ข้อมูลตัวอย่าง: แสดงเฉพาะตอนเปิดหน้าด้วย ?demo=1 (ไว้ดูหน้าตา ไม่ใช่สินค้าจริง)
window.SHOP_DEMO = [
    { cat: 'aircon', from: 'shop', brand: 'Carrier', series: '(ตัวอย่าง)', model: '42NSAA010', name: 'แอร์ Carrier 42NSAA010', btu: 9000, inverter: true, price: 12400, energy5: 1, stock: 'ready', pay: 'after', freeClean: true, featured: true, specs: ['ข้อมูลตัวอย่าง รอยืนยันจากผู้ผลิต'], warranty: ['รอยืนยันจากผู้ผลิต'] },
    { cat: 'aircon', from: 'shop', brand: 'Carrier', series: '(ตัวอย่าง)', model: '42NSAA013', name: 'แอร์ Carrier 42NSAA013', btu: 12000, inverter: true, price: 12500, energy5: 2, stock: 'order', lead: '3–7 วันทำการ', pay: 'deposit50', featured: true, specs: ['ข้อมูลตัวอย่าง รอยืนยันจากผู้ผลิต'], warranty: ['รอยืนยันจากผู้ผลิต'] },
    { cat: 'aircon', from: 'shop', brand: 'Carrier', series: '(ตัวอย่าง)', model: '42NSAA018', name: 'แอร์ Carrier 42NSAA018', btu: 18000, inverter: false, price: 18800, regular: 19900, stock: 'order', lead: '3–7 วันทำการ', pay: 'deposit50', specs: ['ข้อมูลตัวอย่าง รอยืนยันจากผู้ผลิต'], warranty: ['รอยืนยันจากผู้ผลิต'] },
    { cat: 'heater', from: 'shop', brand: '(ตัวอย่าง)', model: 'DEMO-H1', name: 'เครื่องทำน้ำอุ่น (ตัวอย่าง)', price: 4500, stock: 'ready', pay: 'after', featured: true, specs: ['ติดตั้งมาตรฐาน รวมเดินสายดิน'] },
    { cat: 'acc', from: 'tiktok', name: 'ที่อุดท่อน้ำทิ้งแอร์ กันงูกันแมลง (ตัวอย่าง)', specs: ['กันงูและแมลงเข้าท่อน้ำทิ้ง'], price: 99, featured: true, link: '#' }
];
