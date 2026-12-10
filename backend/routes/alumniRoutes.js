
const express = require('express');
const router = express.Router();

const {
  guiYeuCau,
  xemTrangThai,
  danhSachChoDuyet,
  duyetYeuCau,
  tuChoiYeuCau
} = require('../controllers/alumniController');

const {
  xacThucToken,
  kiemTraVaiTro
} = require('../middleware/authMiddleware');

// Người dùng đã đăng nhập
router.post(
  '/verify',
  xacThucToken,
  guiYeuCau
);

router.get(
  '/my-verification',
  xacThucToken,
  xemTrangThai
);

// Chỉ Admin được xử lý yêu cầu
router.get(
  '/admin/pending',
  xacThucToken,
  kiemTraVaiTro(['Admin']),
  danhSachChoDuyet
);

router.patch(
  '/admin/:id/approve',
  xacThucToken,
  kiemTraVaiTro(['Admin']),
  duyetYeuCau
);

router.patch(
  '/admin/:id/reject',
  xacThucToken,
  kiemTraVaiTro(['Admin']),
  tuChoiYeuCau
);

module.exports = router;
