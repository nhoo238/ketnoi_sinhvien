
const express = require('express');
const router = express.Router();

const {
  layThongKe,
  danhSachBaiVietChoDuyet,
    danhSachBaiVietDaDuyet,
  kiemDuyetBaiViet,
  danhSachNguoiDung,
  capNhatTrangThaiTaiKhoan,
  danhSachRecruiterChoDuyet,
  kiemDuyetRecruiter,
  danhSachAlumniChoDuyet,
  kiemDuyetAlumni,
  danhSachBaoCao,
  capNhatTrangThaiBaoCao,

  // Quản lý dữ liệu cựu sinh viên
  danhSachDuLieuCuuSinhVien,
  capNhatDuLieuCuuSinhVien,
  thongKeDuLieuCuuSinhVien
} = require('../controllers/adminController');
const {
  xacThucToken,
  kiemTraVaiTro
} = require('../middleware/authMiddleware');

// Tất cả API bên dưới chỉ dành cho Admin đã đăng nhập.
router.use(xacThucToken);
router.use(kiemTraVaiTro(['Admin']));

// Dashboard.
router.get('/dashboard', layThongKe);

// Quản lý người dùng.
router.get('/users', danhSachNguoiDung);
router.patch('/users/:userId/status', capNhatTrangThaiTaiKhoan);

// Xác minh cựu sinh viên.
router.get('/alumni/pending', danhSachAlumniChoDuyet);
router.patch(
  '/alumni/:verificationId/decision',
  kiemDuyetAlumni
);

// Xác minh nhà tuyển dụng.
router.get('/recruiters/pending', danhSachRecruiterChoDuyet);
router.patch(
  '/recruiters/:userId/verification',
  kiemDuyetRecruiter
);

// Quản lý báo cáo.
router.get('/reports', danhSachBaoCao);
router.patch(
  '/reports/:reportId/status',
  capNhatTrangThaiBaoCao
);

// Quản lý duyệt bài viết cộng đồng.
router.get('/posts/pending', danhSachBaiVietChoDuyet);
router.get('/posts/approved', danhSachBaiVietDaDuyet);
router.patch('/posts/:postId/moderation', kiemDuyetBaiViet);
// Quản lý dữ liệu cựu sinh viên chính thức
router.get(
  '/alumni-data',
  danhSachDuLieuCuuSinhVien
);

router.get(
  '/alumni-data/statistics',
  thongKeDuLieuCuuSinhVien
);

router.patch(
  '/alumni-data/:recordId',
  capNhatDuLieuCuuSinhVien
);

module.exports = router;
