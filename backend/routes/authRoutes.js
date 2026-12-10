
const express = require('express');
const router = express.Router();

const {
  dangKy,
  dangNhap,
  layThongTinTaiKhoan
} = require('../controllers/authController');

const {
  xacThucToken
} = require('../middleware/authMiddleware');

// Đăng ký
router.post('/register', dangKy);

// Đăng nhập
router.post('/login', dangNhap);

// Lấy thông tin tài khoản hiện tại
router.get('/me', xacThucToken, layThongTinTaiKhoan);

module.exports = router;
