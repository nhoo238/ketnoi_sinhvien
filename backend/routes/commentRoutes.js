
const express = require('express');
const router = express.Router();

const {
  layDanhSachBinhLuan,
  taoBinhLuan,
  xoaBinhLuan
} = require('../controllers/commentController');

const {
  xacThucToken,
  xacThucTokenTuyChon
} = require('../middleware/authMiddleware');

// Lấy danh sách bình luận công khai.
router.get(
  '/posts/:postId/comments',
  xacThucTokenTuyChon,
  layDanhSachBinhLuan
);

// Đăng bình luận hoặc trả lời.
router.post(
  '/posts/:postId/comments',
  xacThucToken,
  taoBinhLuan
);

// Xóa bình luận của mình hoặc Admin ẩn bình luận.
router.delete(
  '/comments/:commentId',
  xacThucToken,
  xoaBinhLuan
);

module.exports = router;
