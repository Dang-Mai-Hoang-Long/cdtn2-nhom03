// Đổi mật khẩu CHỈ các tài khoản KHÁCH HÀNG demo về Demo@123 (hoặc giá trị MAT_KHAU_KHACH_DEMO nếu đặt).
// KHÔNG đụng tới kỹ thuật viên (ktv*, auto.ktv*, bikhoa), quản trị viên (admin*), nên admin giữ mật khẩu mạnh.
// Lọc theo email: khách hàng viết tay (khach%@demo.vn) và khách hàng tự động (auto.kh%@demo.vn).
// Cách dùng (PowerShell, trong thư mục dự án trên VPS):
//   node scripts/doi-mat-khau-khach-demo.js
// Hoặc đổi sang mật khẩu khác:
//   $env:MAT_KHAU_KHACH_DEMO='<mật khẩu>'; node scripts/doi-mat-khau-khach-demo.js
// Cảnh báo: Demo@123 là mật khẩu công khai trong repo. Khách hàng demo sẽ ai cũng đăng nhập được.
const bcrypt = require('bcryptjs');
const { truyVan, dongKetNoi } = require('../src/db');

const MAT_KHAU_MAC_DINH = 'Demo@123';
const SO_VONG_BAM = 10;

async function doiMatKhauKhachDemo(matKhauMoi) {
  if (!matKhauMoi) {
    throw new Error('Thiếu mật khẩu mới (MAT_KHAU_KHACH_DEMO rỗng)');
  }
  const bam = await bcrypt.hash(matKhauMoi, SO_VONG_BAM);
  const { rowCount } = await truyVan(
    `UPDATE users
        SET password_hash = $1
      WHERE email LIKE 'khach%@demo.vn'
         OR email LIKE 'auto.kh%@demo.vn'`,
    [bam]
  );
  return rowCount;
}

doiMatKhauKhachDemo(process.env.MAT_KHAU_KHACH_DEMO || MAT_KHAU_MAC_DINH)
  .then((soTaiKhoan) => console.log(`Đã đổi mật khẩu của ${soTaiKhoan} tài khoản khách hàng demo.`))
  .catch((loi) => {
    console.error(loi.message);
    process.exitCode = 1;
  })
  .finally(dongKetNoi);
