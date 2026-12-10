// duongDan có thể chứa tham số dạng :id; màn hình cụ thể đứng trước màn hình có tham số cùng tiền tố.
export const danhSachManHinh = [
  { maManHinh: '01', duongDan: 'login', tieuDe: 'Đăng nhập', vaiTro: 'Tài khoản', nhomVaiTro: 'Tài khoản', mucDieuHuong: [] },
  { maManHinh: '02', duongDan: 'register', tieuDe: 'Đăng ký', vaiTro: 'Tài khoản', nhomVaiTro: 'Tài khoản', mucDieuHuong: [] },
  { maManHinh: '03', duongDan: 'customer/requests', tieuDe: 'Tin của tôi', vaiTro: 'Khách hàng', nhomVaiTro: 'Khách hàng', mucDieuHuong: ['Tin của tôi', 'Đăng tin'] },
  { maManHinh: '04', duongDan: 'customer/requests/new', tieuDe: 'Đăng tin sửa chữa', vaiTro: 'Khách hàng', nhomVaiTro: 'Khách hàng', mucDieuHuong: ['Tin của tôi', 'Đăng tin'] },
  { maManHinh: '07', duongDan: 'customer/requests/:id/tracking', tieuDe: 'Theo dõi công việc', vaiTro: 'Khách hàng', nhomVaiTro: 'Khách hàng', mucDieuHuong: ['Tin của tôi', 'Đăng tin'] },
  { maManHinh: '08', duongDan: 'customer/requests/:id/review', tieuDe: 'Đánh giá kỹ thuật viên', vaiTro: 'Khách hàng', nhomVaiTro: 'Khách hàng', mucDieuHuong: ['Tin của tôi', 'Đăng tin'] },
  { maManHinh: '17', duongDan: 'customer/requests/:id/edit', tieuDe: 'Sửa tin sửa chữa', vaiTro: 'Khách hàng', nhomVaiTro: 'Khách hàng', mucDieuHuong: ['Tin của tôi', 'Đăng tin'] },
  { maManHinh: '05', duongDan: 'customer/requests/:id', tieuDe: 'Tin và đề xuất', vaiTro: 'Khách hàng', nhomVaiTro: 'Khách hàng', mucDieuHuong: ['Tin của tôi', 'Đăng tin'] },
  { maManHinh: '06', duongDan: 'customer/proposals/:id', tieuDe: 'Chi tiết đề xuất', vaiTro: 'Khách hàng', nhomVaiTro: 'Khách hàng', mucDieuHuong: ['Tin của tôi', 'Đăng tin'] },
  { maManHinh: '09', duongDan: 'technician/requests', tieuDe: 'Tìm việc sửa chữa', vaiTro: 'Kỹ thuật viên', nhomVaiTro: 'Kỹ thuật viên', mucDieuHuong: ['Tìm việc sửa chữa', 'Đề xuất của tôi', 'Công việc được chọn'] },
  { maManHinh: '11', duongDan: 'technician/requests/:id/proposal', tieuDe: 'Gửi đề xuất', vaiTro: 'Kỹ thuật viên', nhomVaiTro: 'Kỹ thuật viên', mucDieuHuong: ['Tìm việc sửa chữa', 'Đề xuất của tôi', 'Công việc được chọn'] },
  { maManHinh: '10', duongDan: 'technician/requests/:id', tieuDe: 'Chi tiết tin sửa chữa', vaiTro: 'Kỹ thuật viên', nhomVaiTro: 'Kỹ thuật viên', mucDieuHuong: ['Tìm việc sửa chữa', 'Đề xuất của tôi', 'Công việc được chọn'] },
  { maManHinh: '12', duongDan: 'technician/proposals', tieuDe: 'Đề xuất của tôi', vaiTro: 'Kỹ thuật viên', nhomVaiTro: 'Kỹ thuật viên', mucDieuHuong: ['Tìm việc sửa chữa', 'Đề xuất của tôi', 'Công việc được chọn'] },
  { maManHinh: '18', duongDan: 'technician/proposals/:id/edit', tieuDe: 'Sửa đề xuất', vaiTro: 'Kỹ thuật viên', nhomVaiTro: 'Kỹ thuật viên', mucDieuHuong: ['Tìm việc sửa chữa', 'Đề xuất của tôi', 'Công việc được chọn'] },
  { maManHinh: '14', duongDan: 'technician/work/:id/review', tieuDe: 'Đánh giá khách hàng', vaiTro: 'Kỹ thuật viên', nhomVaiTro: 'Kỹ thuật viên', mucDieuHuong: ['Tìm việc sửa chữa', 'Đề xuất của tôi', 'Công việc được chọn'] },
  { maManHinh: '13', duongDan: 'technician/work/:id', tieuDe: 'Công việc được chọn', vaiTro: 'Kỹ thuật viên', nhomVaiTro: 'Kỹ thuật viên', mucDieuHuong: ['Tìm việc sửa chữa', 'Đề xuất của tôi', 'Công việc được chọn'] },
  { maManHinh: '16', duongDan: 'admin/users', tieuDe: 'Quản lý tài khoản', vaiTro: 'Quản trị viên', nhomVaiTro: 'Quản trị viên', mucDieuHuong: ['Quản lý tài khoản', 'Thống kê'] },
  { maManHinh: '15', duongDan: 'admin/analytics', tieuDe: 'Thống kê', vaiTro: 'Quản trị viên', nhomVaiTro: 'Quản trị viên', mucDieuHuong: ['Quản lý tài khoản', 'Thống kê'] },
  // Màn hình dùng chung: cần đăng nhập, mọi vai trò đều vào được; thanh điều hướng theo vai trò của người xem.
  { maManHinh: '19', duongDan: 'users/:id', tieuDe: 'Hồ sơ người dùng', vaiTro: 'Mọi vai trò', nhomVaiTro: 'Mọi vai trò', mucDieuHuong: [] },
];

export const NHOM_MOI_VAI_TRO = 'Mọi vai trò';
export const MUC_DIEU_HUONG_THEO_VAI_TRO = {
  CUSTOMER: ['Tin của tôi', 'Đăng tin'],
  TECHNICIAN: ['Tìm việc sửa chữa', 'Đề xuất của tôi', 'Công việc được chọn'],
  ADMIN: ['Quản lý tài khoản', 'Thống kê'],
};

export const manHinhTheoMucMenu = {
  'Tin của tôi': '03',
  'Đăng tin': '04',
  'Tìm việc sửa chữa': '09',
  'Đề xuất của tôi': '12',
  'Công việc được chọn': '13',
  'Quản lý tài khoản': '16',
  'Thống kê': '15',
};

export const VAI_TRO_THEO_NHOM = { 'Khách hàng': 'CUSTOMER', 'Kỹ thuật viên': 'TECHNICIAN', 'Quản trị viên': 'ADMIN' };
export const MAN_HINH_CHINH_THEO_VAI_TRO = { CUSTOMER: '03', TECHNICIAN: '09', ADMIN: '16' };

// Tham số còn thiếu được thay bằng "chon" để màn hình tự hiển thị hướng dẫn chọn bản ghi.
export function layDuongDanManHinh(maManHinh, thamSo = {}) {
  const manHinh = danhSachManHinh.find((banGhi) => banGhi.maManHinh === maManHinh);
  const duongDan = (manHinh?.duongDan ?? 'login').replace(/:([a-zA-Z]+)/g, (_, ten) => encodeURIComponent(thamSo[ten] ?? 'chon'));
  return `#/${duongDan}`;
}

// thay = true: thay thế mục lịch sử hiện tại thay vì thêm mới, dùng sau khi gửi biểu mẫu
// để nút "Quay lại" không mở lại trang vừa gửi. location.replace vẫn kích hoạt hashchange.
export function chuyenDenManHinh(maManHinh, thamSo, thay = false) {
  const duongDan = layDuongDanManHinh(maManHinh, thamSo);
  if (thay && window.location.hash !== duongDan) {
    window.location.replace(duongDan);
  } else {
    window.location.hash = duongDan;
  }
}

function soKhopDuongDan(mau, duongDan) {
  const cacPhanMau = mau.split('/');
  const cacPhan = duongDan.split('/');
  if (cacPhanMau.length !== cacPhan.length) return null;
  const thamSo = {};
  for (let viTri = 0; viTri < cacPhanMau.length; viTri += 1) {
    if (cacPhanMau[viTri].startsWith(':')) thamSo[cacPhanMau[viTri].slice(1)] = decodeURIComponent(cacPhan[viTri]);
    else if (cacPhanMau[viTri] !== cacPhan[viTri]) return null;
  }
  return thamSo;
}

export function timManHinhTheoDuongDan(duongDan) {
  const duongDanSach = duongDan.replace(/^#?\/?/, '').split('?')[0].replace(/\/$/, '');
  for (const manHinh of danhSachManHinh) {
    const thamSo = soKhopDuongDan(manHinh.duongDan, duongDanSach);
    if (thamSo) return { manHinh, thamSo };
  }
  return null;
}

// ----- Vệt điều hướng cho nút "Quay lại" -----
// Nút Quay lại không dùng window.history.back() (nó lần theo lịch sử trình duyệt nên dễ nhảy sang
// trang "anh em" đã xem trước đó). Thay vào đó ta giữ một vệt các trang theo độ sâu: khi mở một
// trang mới, bỏ mọi mục có độ sâu >= độ sâu trang mới rồi đẩy trang mới vào. Nhờ vậy các trang cùng
// cấp (ví dụ hai đề xuất) thay thế nhau, và Quay lại luôn về đúng trang cha (danh sách).
const DO_SAU_CO_BAN = {
  '01': 0, '02': 0, '03': 0, '04': 0, '09': 0, '12': 0, '15': 0, '16': 0,
  '05': 1, '10': 1, '13': 1,
  '06': 2, '07': 2, '11': 2, '14': 2, '17': 2, '18': 2,
  '08': 3,
  '19': 99, // hồ sơ người dùng: luôn chồng lên trên, Quay lại về đúng nơi vừa rời đi.
};

function doSauCuaDuongDan(duongDan) {
  const ketQua = timManHinhTheoDuongDan(duongDan);
  if (!ketQua) return 0;
  // Màn 13 có hai dạng: danh sách công việc (id = "chon", độ sâu 0) và chi tiết công việc (độ sâu 1).
  if (ketQua.manHinh.maManHinh === '13') return ketQua.thamSo.id === 'chon' ? 0 : 1;
  return DO_SAU_CO_BAN[ketQua.manHinh.maManHinh] ?? 0;
}

const KHOA_VET_DUONG_DAN = 'loc.vetDuongDan';

function docVetDuongDan() {
  try {
    const duLieu = JSON.parse(sessionStorage.getItem(KHOA_VET_DUONG_DAN));
    return Array.isArray(duLieu) ? duLieu : [];
  } catch {
    return [];
  }
}

function luuVetDuongDan(vet) {
  try {
    sessionStorage.setItem(KHOA_VET_DUONG_DAN, JSON.stringify(vet));
  } catch {
    // sessionStorage có thể bị chặn; bỏ qua.
  }
}

// Gọi mỗi khi hash đổi (và một lần lúc nạp) để cập nhật vệt điều hướng.
export function capNhatVetDuongDan() {
  const duongDanHienTai = window.location.hash || '';
  const ketQua = timManHinhTheoDuongDan(duongDanHienTai);
  // Bỏ qua trang đăng nhập/đăng ký: không thuộc luồng điều hướng trong ứng dụng, và để vệt đã xóa
  // lúc đăng xuất không bị ghi lại.
  if (!ketQua || ketQua.manHinh.maManHinh === '01' || ketQua.manHinh.maManHinh === '02') return;
  const vet = docVetDuongDan();
  if (vet[vet.length - 1] === duongDanHienTai) return;
  const doSauMoi = doSauCuaDuongDan(duongDanHienTai);
  while (vet.length && doSauCuaDuongDan(vet[vet.length - 1]) >= doSauMoi) vet.pop();
  vet.push(duongDanHienTai);
  luuVetDuongDan(vet);
}

// Đường dẫn trang cha để Quay lại; null nếu không có (vào thẳng trang sâu hoặc tải lại).
export function duongDanQuayLai() {
  const vet = docVetDuongDan();
  return vet.length >= 2 ? vet[vet.length - 2] : null;
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', capNhatVetDuongDan);
  capNhatVetDuongDan();
}
