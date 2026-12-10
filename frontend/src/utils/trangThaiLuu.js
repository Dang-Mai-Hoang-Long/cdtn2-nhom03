import { useState } from 'react';

// Hook giống useState nhưng lưu giá trị vào sessionStorage theo khóa, để khi rời trang
// rồi bấm "Quay lại", trang danh sách giữ nguyên bộ lọc/trang như trước khi chuyển đi.
// Dùng cho trạng thái bộ lọc và số trang của các trang danh sách.
export function useTrangThaiLuu(khoa, giaTriBanDau) {
  const [giaTri, datGiaTriState] = useState(() => {
    try {
      const daLuu = sessionStorage.getItem(khoa);
      return daLuu === null ? giaTriBanDau : JSON.parse(daLuu);
    } catch {
      return giaTriBanDau;
    }
  });

  const datGiaTri = (giaTriMoi) => {
    datGiaTriState((cu) => {
      const ketQua = typeof giaTriMoi === 'function' ? giaTriMoi(cu) : giaTriMoi;
      try {
        sessionStorage.setItem(khoa, JSON.stringify(ketQua));
      } catch {
        // Bỏ qua khi sessionStorage không dùng được (chế độ ẩn danh…).
      }
      return ketQua;
    });
  };

  return [giaTri, datGiaTri];
}
