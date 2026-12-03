// ใช้สร้าง tw.css (ไฟล์หน้าตาสำเร็จรูป) บน GitHub Actions แทนการโหลด Tailwind สดทุกครั้ง
module.exports = { content: ['./*.html', './news/*.html', './*.js'], theme: { extend: {} }, plugins: [] };
