const express = require('express');
const router = express.Router();

const {
  dangTinTuyenDung,
  layDanhSachTin,
  layChiTietTin,
  layTinCuaToi,
  layDanhSachTinQuanLy,
  capNhatTrangThaiTin,
  guiTinYeuCauChinhSua,
  dongTinTuyenDung
} = require('../controllers/jobController');

const {
  xacThucToken,
  kiemTraVaiTro
} = require('../middleware/authMiddleware');

// Danh sách tin đang công khai.
router.get('/', layDanhSachTin);

// Người đăng xem tin của mình.
router.get(
  '/my-jobs',
  xacThucToken,
  kiemTraVaiTro(['Recruiter', 'Alumni']),
  layTinCuaToi
);

// Admin xem toàn bộ tin để giám sát.
router.get(
  '/admin/manage',
  xacThucToken,
  kiemTraVaiTro(['Admin']),
  layDanhSachTinQuanLy
);

// Admin ẩn, gỡ hoặc khôi phục tin.
router.put(
  '/admin/:jobId/status',
  xacThucToken,
  kiemTraVaiTro(['Admin']),
  capNhatTrangThaiTin
);

// Người đăng chỉnh sửa và gửi lại tin theo yêu cầu của Admin.
router.put(
  '/:jobId/resubmit',
  xacThucToken,
  kiemTraVaiTro(['Recruiter', 'Alumni']),
  guiTinYeuCauChinhSua
);
// Người đăng đóng tin của mình.
router.put(
  '/:jobId/close',
  xacThucToken,
  kiemTraVaiTro(['Recruiter', 'Alumni']),
  dongTinTuyenDung
);

// Tạo tin tuyển dụng.
// Backend tự kiểm tra trạng thái xác minh.
router.post(
  '/',
  xacThucToken,
  kiemTraVaiTro(['Recruiter', 'Alumni']),
  dangTinTuyenDung
);

// Chi tiết tin công khai.
// Đặt sau các route cụ thể để tránh nhầm đường dẫn.
router.get('/:jobId', layChiTietTin);

module.exports = router;