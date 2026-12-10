
const express = require('express');
const router = express.Router();

const {
  layHoSoCaNhan,
  capNhatHoSoCaNhan
} = require('../controllers/userController');

const {
  xacThucToken
} = require('../middleware/authMiddleware');
const { uploadAvatar } = require('../middleware/uploadMiddleware');

router.use(xacThucToken);

router.get('/profile', layHoSoCaNhan);
router.put(
  '/profile',
  uploadAvatar.single('avatarFile'),
  capNhatHoSoCaNhan
);

module.exports = router;
