import React, { useEffect, useState } from 'react';
import { TieuDeTrang, KhungNoiDung, Nut, NhanTrangThai, ThongBao, DangTai, TomTatYeuCau, NhanTrangThaiYeuCau } from '../../components/Ui.jsx';
import { layChiTietYeuCau } from '../../api/requestApi.js';
import { rutDeXuat } from '../../api/proposalApi.js';
import { layThongDiepLoi } from '../../api/httpClient.js';
import { dinhDangThoiGian, dinhDangMaTin, dinhDangTien, NHAN_TRANG_THAI_DE_XUAT } from '../../utils/dinhDang.js';

export const KHOA_THONG_BAO_GUI_DE_XUAT = 'thongBaoGuiDeXuat';

function docThongBaoGuiDeXuat() {
  try {
    const thongDiep = sessionStorage.getItem(KHOA_THONG_BAO_GUI_DE_XUAT);
    sessionStorage.removeItem(KHOA_THONG_BAO_GUI_DE_XUAT);
    return thongDiep;
  } catch {
    return null;
  }
}

function TrangThaiDeXuatCuaToi({ yeuCau }) {
  if (yeuCau.myProposalStatus === 'ACCEPTED') {
    return <><ThongBao loai="thanh-cong">Khách hàng đã chọn đề xuất của bạn.</ThongBao><Nut maManHinhDich="13" thamSoDich={{ id: yeuCau.id }}>Xem công việc được chọn</Nut></>;
  }
  if (yeuCau.myProposalStatus === 'PENDING') return <ThongBao>Bạn đã gửi đề xuất cho tin này. Đang chờ khách hàng xem xét.</ThongBao>;
  if (yeuCau.canPropose) return <Nut maManHinhDich="11" thamSoDich={{ id: yeuCau.id }}>Gửi đề xuất</Nut>;
  if (yeuCau.myProposalStatus === 'REJECTED') return <ThongBao>Khách hàng đã chọn kỹ thuật viên khác cho tin này.</ThongBao>;
  return <ThongBao>Tin không còn ở trạng thái nhận đề xuất.</ThongBao>;
}

// Đề xuất kỹ thuật viên đã gửi cho tin này; còn chờ thì sửa (US22) hoặc rút (US23) được.
function KhoiDeXuatDaGui({ yeuCau, dangRut, onRut }) {
  const deXuat = yeuCau.myProposal;
  // Chỉ hiện khi đề xuất còn hiệu lực hoặc đã có kết quả; đã rút rồi thì để người dùng gửi lại.
  if (!deXuat || !['PENDING', 'ACCEPTED', 'REJECTED'].includes(deXuat.status)) return null;
  const choSua = deXuat.status === 'PENDING' && yeuCau.status === 'WAITING_PROPOSAL';
  return <KhungNoiDung tieuDe="Đề xuất của bạn">
    <div className="dau-the-de-xuat">
      <NhanTrangThai sacThai={deXuat.status === 'ACCEPTED' ? 'nhan-dam' : ''}>{NHAN_TRANG_THAI_DE_XUAT[deXuat.status] ?? deXuat.status}</NhanTrangThai>
      <strong className="chi-phi-de-xuat">{dinhDangTien(deXuat.price)}</strong>
    </div>
    <div className="luoi-truong-nhap cach-tren">
      <div className="truong-nhap-rong"><span className="nhan-mo-ta">Phạm vi công việc</span><p>{deXuat.description}</p></div>
      {deXuat.estimatedDuration && <div className="truong-nhap-rong"><span className="nhan-mo-ta">Thời gian dự kiến</span><strong>{deXuat.estimatedDuration}</strong></div>}
    </div>
    {deXuat.status === 'PENDING' && <div className="hang-nut">
      {choSua && <Nut maManHinhDich="18" thamSoDich={{ id: deXuat.id }} laNutPhu>Sửa đề xuất</Nut>}
      <Nut laNutPhu disabled={dangRut} onClick={onRut}>{dangRut ? 'Đang rút…' : 'Rút đề xuất'}</Nut>
    </div>}
  </KhungNoiDung>;
}

// US12: kỹ thuật viên xem chi tiết tin; chỉ gửi đề xuất được khi tin đang Chờ đề xuất (BR04).
export default function TrangChiTietTinKyThuatVien({ thamSo }) {
  const [yeuCau, datYeuCau] = useState(null);
  const [loi, datLoi] = useState('');
  const [thongBaoThanhCong, datThongBaoThanhCong] = useState(docThongBaoGuiDeXuat);
  const [lanTai, datLanTai] = useState(0);
  const [dangRut, datDangRut] = useState(false);

  useEffect(() => {
    let daHuy = false;
    datYeuCau(null);
    layChiTietYeuCau(thamSo.id).then((duLieu) => !daHuy && datYeuCau(duLieu)).catch((loiGoi) => !daHuy && datLoi(layThongDiepLoi(loiGoi)));
    return () => { daHuy = true; };
  }, [thamSo.id, lanTai]);

  async function xuLyRut() {
    if (!yeuCau?.myProposalId) return;
    const dongY = window.confirm(`Rút đề xuất ${dinhDangTien(yeuCau.myProposal.price)} cho tin ${dinhDangMaTin(yeuCau.id)}?\nKhách hàng sẽ không còn chọn được đề xuất này và bạn không thể khôi phục.`);
    if (!dongY) return;
    datDangRut(true);
    datLoi('');
    try {
      await rutDeXuat(yeuCau.myProposalId);
      datThongBaoThanhCong('Rút đề xuất thành công');
      datLanTai((so) => so + 1);
    } catch (loiGoi) {
      datLoi(layThongDiepLoi(loiGoi));
    }
    datDangRut(false);
  }

  if (!yeuCau) return <div className="khung-noi-dung">{loi ? <><ThongBao loai="loi">{loi}</ThongBao><Nut maManHinhDich="09" laNutPhu>Quay lại tìm việc</Nut></> : <DangTai />}</div>;

  return <div className="khung-noi-dung">
    <TieuDeTrang tieuDe={yeuCau.title} phuDe={`${dinhDangMaTin(yeuCau.id)} · Đăng lúc ${dinhDangThoiGian(yeuCau.createdAt)}`} hanhDong={<NhanTrangThaiYeuCau trangThai={yeuCau.status} />} />
    <ThongBao loai="thanh-cong">{thongBaoThanhCong}</ThongBao>
    <ThongBao loai="loi">{loi}</ThongBao>
    <div className="hai-cot">
      <div className="cot-noi-dung">
        <KhungNoiDung tieuDe="Chi tiết tin"><TomTatYeuCau yeuCau={yeuCau} /></KhungNoiDung>
        <KhoiDeXuatDaGui yeuCau={yeuCau} dangRut={dangRut} onRut={xuLyRut} />
      </div>
      <div className="cot-noi-dung">
        <KhungNoiDung tieuDe="Bạn có thể thực hiện?">
          <div className="luoi-truong-nhap">
            <div><span className="nhan-mo-ta">Dịch vụ</span><strong>{yeuCau.category}</strong></div>
            <div><span className="nhan-mo-ta">Khu vực</span><strong>{yeuCau.location}</strong></div>
            <div className="truong-nhap-rong"><span className="nhan-mo-ta">Lịch mong muốn</span><strong>{dinhDangThoiGian(yeuCau.preferredTime)}</strong></div>
          </div>
          <TrangThaiDeXuatCuaToi yeuCau={yeuCau} />
          <Nut maManHinhDich="09" laNutPhu>Quay lại tìm việc</Nut>
        </KhungNoiDung>
        <ThongBao>Số điện thoại của khách hàng chỉ hiển thị cho kỹ thuật viên được chọn.</ThongBao>
      </div>
    </div>
  </div>;
}
