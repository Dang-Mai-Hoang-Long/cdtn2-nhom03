import React from 'react';
import { layDuongDanManHinh, manHinhTheoMucMenu, MAN_HINH_CHINH_THEO_VAI_TRO, chuyenDenManHinh, NHOM_MOI_VAI_TRO, MUC_DIEU_HUONG_THEO_VAI_TRO, duongDanQuayLai } from '../navigation/screenRoutes.js';
import { dangXuat } from '../api/authApi.js';
import { xoaPhienDangNhap } from '../api/phienDangNhap.js';
import { NHAN_VAI_TRO } from '../utils/dinhDang.js';
import ChuongThongBao from './NotificationBell.jsx';

function LienKetDieuHuong({ nhan, mucHienTai }) {
  const maManHinh = manHinhTheoMucMenu[nhan] ?? (nhan === 'Đăng nhập' ? '01' : '02');
  return <a className={`lien-ket-dieu-huong ${mucHienTai === nhan ? 'dang-la-muc-hien-tai' : ''}`} href={layDuongDanManHinh(maManHinh)}>{nhan}</a>;
}

// US03: gọi API đăng xuất (bỏ qua lỗi mạng), rồi luôn xóa phiên ở trình duyệt và về trang đăng nhập.
async function xuLyDangXuat() {
  try {
    await dangXuat();
  } catch {
    // Phiên phía trình duyệt vẫn được xóa bên dưới.
  }
  xoaPhienDangNhap();
  // Xóa bộ lọc đã lưu để tài khoản sau đăng nhập trên cùng tab không thừa hưởng bộ lọc của người trước.
  try {
    Object.keys(sessionStorage).filter((khoa) => khoa.startsWith('loc.')).forEach((khoa) => sessionStorage.removeItem(khoa));
  } catch {
    // sessionStorage có thể bị chặn; bỏ qua.
  }
  chuyenDenManHinh('01');
}

export function KhungUngDung({ manHinh, phien, children }) {
  const maManHinh = manHinh?.maManHinh;
  const laTrangTaiKhoan = !manHinh || maManHinh === '01' || maManHinh === '02';
  const mucDieuHuongHienTai = ['04'].includes(maManHinh) ? 'Đăng tin'
    : ['05', '06', '07', '08', '17'].includes(maManHinh) ? 'Tin của tôi'
      : ['10', '11'].includes(maManHinh) ? 'Tìm việc sửa chữa'
        : ['12', '18'].includes(maManHinh) ? 'Đề xuất của tôi'
          : maManHinh === '14' ? 'Công việc được chọn' : manHinh?.tieuDe;
  const trangChinh = phien ? MAN_HINH_CHINH_THEO_VAI_TRO[phien.user.role] : '01';
  // Màn hình dùng chung (hồ sơ người dùng) không có mục riêng: dùng thanh điều hướng theo vai trò của người xem.
  const mucDieuHuong = manHinh?.nhomVaiTro === NHOM_MOI_VAI_TRO
    ? (phien ? MUC_DIEU_HUONG_THEO_VAI_TRO[phien.user.role] : [])
    : (manHinh?.mucDieuHuong ?? []);
  const duongDanTaiKhoan = phien ? layDuongDanManHinh('19', { id: phien.user.id }) : '';
  const dangXemTaiKhoanCuaToi = maManHinh === '19' && window.location.hash === duongDanTaiKhoan;

  // Nút "Quay lại" hiện trên mọi trang con, trừ trang đăng nhập/đăng ký và các tab điều hướng gốc của mỗi vai trò.
  const duongDanHienTai = window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  const laTabGoc = ['01', '02', '03', '04', '09', '12', '15', '16'].includes(maManHinh)
    || (maManHinh === '13' && duongDanHienTai === 'technician/work/chon');
  const hienNutQuayLai = Boolean(phien) && Boolean(manHinh) && !laTabGoc;
  // Về trang cha theo vệt điều hướng (không dùng history.back để tránh nhảy sang trang "anh em").
  // Dùng replace để lịch sử trình duyệt không phình ra; thiếu vệt (vào thẳng/tải lại) thì về trang chính.
  const quayLaiTrangTruoc = () => {
    const dich = duongDanQuayLai();
    if (dich) window.location.replace(dich);
    else chuyenDenManHinh(trangChinh);
  };

  return <div className="khung-ung-dung">
    <header className="dau-trang">
      <a className="thuong-hieu" href={layDuongDanManHinh(trangChinh)}>Sửa chữa tại nhà</a>
      {!laTrangTaiKhoan && mucDieuHuong.length > 0 && <nav className="dieu-huong-chinh" aria-label="Điều hướng chính">
        {mucDieuHuong.map((nhan) => <LienKetDieuHuong key={nhan} nhan={nhan} mucHienTai={mucDieuHuongHienTai} />)}
        {/* Trên điện thoại thẻ tài khoản ở góc phải bị ẩn, nên có thêm mục này trong thanh điều hướng. */}
        {phien && <a className={`lien-ket-dieu-huong lien-ket-tai-khoan-nho ${dangXemTaiKhoanCuaToi ? 'dang-la-muc-hien-tai' : ''}`} href={duongDanTaiKhoan}>Tài khoản của tôi</a>}
      </nav>}
      {laTrangTaiKhoan && !phien && <nav className="dieu-huong-chinh dieu-huong-tai-khoan" aria-label="Tài khoản">
        <LienKetDieuHuong nhan="Đăng nhập" mucHienTai={maManHinh === '01' ? 'Đăng nhập' : ''} />
        <LienKetDieuHuong nhan="Đăng ký" mucHienTai={maManHinh === '02' ? 'Đăng ký' : ''} />
      </nav>}
      {phien && <div className="thao-tac-dau-trang">
        <ChuongThongBao vaiTro={NHAN_VAI_TRO[phien.user.role]} maVaiTro={phien.user.role} />
        <a className="the-tai-khoan" href={duongDanTaiKhoan} title="Xem tài khoản của tôi">
          <strong>{phien.user.fullName}</strong>
          <span>{NHAN_VAI_TRO[phien.user.role]}</span>
        </a>
        <button className="nut nut-phu nut-dang-xuat" type="button" onClick={xuLyDangXuat}>Đăng xuất</button>
      </div>}
    </header>
    <main>
      {hienNutQuayLai && <div className="thanh-quay-lai"><button type="button" className="nut nut-phu nut-quay-lai" onClick={quayLaiTrangTruoc}>← Quay lại</button></div>}
      {children}
    </main>
  </div>;
}
