// Đổi mật khẩu của mọi tài khoản demo (email @demo.vn) sang một mật khẩu mới.
// Dùng khi triển khai bản public có nạp dữ liệu mẫu: mật khẩu mặc định Demo@123 ghi công khai trong repo, ai cũng đăng nhập được.
// Mật khẩu mới đọc từ biến môi trường MAT_KHAU_DEMO_MOI (không qua dòng lệnh để không lộ trong danh sách tiến trình).
// Cách dùng (PowerShell): $env:MAT_KHAU_DEMO_MOI = '<mật khẩu>'; node scripts/doi-mat-khau-demo.js
const bcrypt = require('bcryptjs');
const { truyVan, dongKetNoi } = require('../src/db');

const DO_DAI_TOI_THIEU = 10;
const SO_VONG_BAM = 10;

async function doiMatKhauDemo(matKhauMoi) {
  if (!matKhauMoi || matKhauMoi.length < DO_DAI_TOI_THIEU) {
    throw new Error(`Thiếu MAT_KHAU_DEMO_MOI hoặc ngắn hơn ${DO_DAI_TOI_THIEU} ký tự`);
  }
  const bam = await bcrypt.hash(matKhauMoi, SO_VONG_BAM);
  const { rowCount } = await truyVan(`UPDATE users SET password_hash = $1 WHERE email LIKE '%@demo.vn'`, [bam]);
  return rowCount;
}

doiMatKhauDemo(process.env.MAT_KHAU_DEMO_MOI)
  .then((soTaiKhoan) => console.log(`Đã đổi mật khẩu của ${soTaiKhoan} tài khoản demo.`))
  .catch((loi) => {
    console.error(loi.message);
    process.exitCode = 1;
  })
  .finally(dongKetNoi);
