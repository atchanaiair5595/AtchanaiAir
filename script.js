// ========================================================
// 🐳 1. ระบบดึงข้อมูลข่าวสาร (Fetch News) มาแสดงหน้าสารบัญ
// ========================================================
async function loadNewsContent() {
    const zone = document.getElementById('seo-content-zone');
    
    // ถ้าไม่มีกล่องให้ดึงข่าว ให้กระโดดไปจัดหน้าเลย
    if (!zone) {
        return; 
    }

    try {
        // no-cache = เช็คกับเซิร์ฟเวอร์ทุกครั้งว่ามีข่าวใหม่ไหม ถ้าไม่มีก็ใช้ของเดิมในเครื่อง (ข่าวใหม่ยังขึ้นทันทีเหมือนเดิม)
        const response = await fetch('at_news.html', { cache: 'no-cache' });
        
        if (response.ok) {
            const html = await response.text();
            
            // 🐳 เครื่องมือจำลองการอ่าน HTML ของปลาวาฬ
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            
            // 🐳 หากล่องข่าวทั้งหมดในไฟล์ at_news.html
            const allArticles = doc.querySelectorAll('article.news-item');
            
            // 🐳 สั่งลบข่าวที่เกิน 5 อันดับแรกออก (ไม่ให้ไปแสดงบนหน้า index.html)
            allArticles.forEach((article, index) => {
                if (index >= 5) {
                    article.remove(); 
                }
            });

            // แปะเนื้อหาที่คัดกรองเหลือแค่ 5 ข่าวลงเว็บหลัก
            zone.innerHTML = doc.body.innerHTML; 
        }
    } catch (error) {
        console.error("ปลาวาฬโหลดหน้าสารบัญข่าวไม่สำเร็จครับพี่คิม: ", error);
    }
}

// เมื่อเว็บโหลดเสร็จ ให้ดึงข่าวมาแสดง (ระบบใบเสนอราคาย้ายไปอยู่ไฟล์ quote.js แล้ว)
document.addEventListener('DOMContentLoaded', loadNewsContent);

// ========================================================
// ❌ 2. ปุ่มกากบาทปิดหน้าต่างโปรโมชั่นมุมขวาล่าง
// ========================================================
window.closePromo = function() {
    const promoBox = document.getElementById('floating-promo');
    if (promoBox) {
        promoBox.style.display = 'none';
    }
};
