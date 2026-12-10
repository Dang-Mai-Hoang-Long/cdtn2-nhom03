const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, request, dongKetNoi, datLaiCoSoDuLieu, taoTaiKhoan, voiToken, taoTin } = require('./helpers');

let khachHang;
let kyThuatVienA;

before(async () => {
  await datLaiCoSoDuLieu();
  khachHang = await taoTaiKhoan('CUSTOMER');
  kyThuatVienA = await taoTaiKhoan('TECHNICIAN', { fullName: 'Trần Văn A' });
});
after(dongKetNoi);

async function taoTinCoDeXuat() {
  const tin = await taoTin(khachHang.token);
  const res = await voiToken(request(app).post('/api/proposals'), kyThuatVienA.token)
    .send({ requestId: tin.id, price: 300000, description: 'Kiểm tra và sửa', estimatedDuration: '2 giờ' });
  return { tin, deXuat: res.body.data };
}

function chiTietYeuCau(id, token) {
  return voiToken(request(app).get(`/api/requests/${id}`), token);
}

describe('Chi tiết tin - trường số điện thoại kỹ thuật viên được chọn (role khách hàng)', () => {
  it('selectedTechnician là null khi tin chưa chọn kỹ thuật viên', async () => {
    const { tin } = await taoTinCoDeXuat();
    const res = await chiTietYeuCau(tin.id, khachHang.token);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'WAITING_PROPOSAL');
    assert.equal(res.body.data.selectedTechnician, null);
  });

  it('selectedTechnician mang id/fullName/phone của kỹ thuật viên sau khi chấp nhận đề xuất', async () => {
    const { tin, deXuat } = await taoTinCoDeXuat();
    await voiToken(request(app).patch(`/api/proposals/${deXuat.id}/accept`), khachHang.token);
    const res = await chiTietYeuCau(tin.id, khachHang.token);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data.selectedTechnician, {
      id: kyThuatVienA.id,
      fullName: 'Trần Văn A',
      phone: '0901234567',
    });
  });
});

describe('Chi tiết tin - đề xuất đã gửi của kỹ thuật viên (myProposal)', () => {
  it('myProposal mang price, description, estimatedDuration và trạng thái PENDING', async () => {
    const { tin } = await taoTinCoDeXuat();
    const res = await chiTietYeuCau(tin.id, kyThuatVienA.token);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.myProposal.price, 300000);
    assert.equal(res.body.data.myProposal.description, 'Kiểm tra và sửa');
    assert.equal(res.body.data.myProposal.estimatedDuration, '2 giờ');
    assert.equal(res.body.data.myProposal.status, 'PENDING');
  });

  it('myProposal chuyển sang WITHDRAWN sau khi rút đề xuất', async () => {
    const { tin, deXuat } = await taoTinCoDeXuat();
    await voiToken(request(app).patch(`/api/proposals/${deXuat.id}/close`), kyThuatVienA.token);
    const res = await chiTietYeuCau(tin.id, kyThuatVienA.token);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.myProposal.status, 'WITHDRAWN');
  });
});
