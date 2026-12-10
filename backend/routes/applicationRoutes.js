
const express = require('express');
const router = express.Router();

const {
  nopHoSo,
  layHoSoCuaToi,
  layHoSoTheoTinTuyenDung,
  capNhatTrangThaiHoSo,
  taiCVUngVien
} = require('../controllers/applicationController');

const {
  xacThucToken,
  kiemTraVaiTro
} = require('../middleware/authMiddleware');

const { uploadCV } = require('../middleware/uploadMiddleware');

// Sinh viên và Cựu sinh viên nộp CV.
router.post(
  '/',
  xacThucToken,
  kiemTraVaiTro(['Student', 'Alumni']),
  uploadCV.single('cv'),
  nopHoSo
);

// Sinh viên và Cựu sinh viên xem hồ sơ của mình.
router.get(
  '/my-applications',
  xacThucToken,
  kiemTraVaiTro(['Student', 'Alumni']),
  layHoSoCuaToi
);

// Người đăng tin xem hồ sơ theo tin tuyển dụng.
router.get(
  '/job/:jobId',
  xacThucToken,
  kiemTraVaiTro(['Recruiter', 'Alumni']),
  layHoSoTheoTinTuyenDung
);

// Ứng viên hoặc chủ tin được tải CV.
router.get(
  '/:appId/cv',
  xacThucToken,
  kiemTraVaiTro(['Student', 'Alumni', 'Recruiter']),
  taiCVUngVien
);

// Cập nhật trạng thái hồ sơ.
router.put(
  '/:appId/status',
  xacThucToken,
  kiemTraVaiTro(['Student', 'Alumni', 'Recruiter']),
  capNhatTrangThaiHoSo
);

module.exports = router;
