
const express = require('express');
const router = express.Router();

const {
  layDanhSachThongBao,
  demThongBaoChuaDoc,
  danhDauDaDoc,
  danhDauTatCaDaDoc
} = require('../controllers/notificationController');

const {
  xacThucToken
} = require('../middleware/authMiddleware');

// Tất cả API thông báo đều yêu cầu đăng nhập.
router.use(xacThucToken);

// Lấy danh sách thông báo.
router.get('/', layDanhSachThongBao);

// Đếm số thông báo chưa đọc.
router.get('/unread-count', demThongBaoChuaDoc);

// Đánh dấu tất cả thông báo đã đọc.
router.patch('/read-all', danhDauTatCaDaDoc);

// Đánh dấu một thông báo đã đọc.
router.patch('/:notificationId/read', danhDauDaDoc);

module.exports = router;
