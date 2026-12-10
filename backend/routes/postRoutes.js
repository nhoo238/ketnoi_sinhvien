
const express = require('express');
const router = express.Router();

const {
  layDanhSachBaiViet,
  layChiTietBaiViet,
  taoBaiViet,
  layBaiVietCuaToi,
  capNhatBaiVietBiTuChoi,
  xoaBaiViet,
  toggleLike
} = require('../controllers/postController');

const {
  xacThucToken,
  kiemTraVaiTro
} = require('../middleware/authMiddleware');

// Công khai.
router.get('/', layDanhSachBaiViet);

// Người dùng đã đăng nhập.
router.get(
  '/my-posts',
  xacThucToken,
  layBaiVietCuaToi
);

router.post(
  '/',
  xacThucToken,
  kiemTraVaiTro(['Student', 'Alumni', 'Recruiter']),
  taoBaiViet
);

router.put(
  '/:postId/resubmit',
  xacThucToken,
  kiemTraVaiTro(['Student', 'Alumni', 'Recruiter']),
  capNhatBaiVietBiTuChoi
);

router.delete(
  '/:postId',
  xacThucToken,
  xoaBaiViet
);

router.post(
  '/:postId/like',
  xacThucToken,
  toggleLike
);

// Đặt route động cuối cùng.
router.get('/:postId', layChiTietBaiViet);

module.exports = router;
