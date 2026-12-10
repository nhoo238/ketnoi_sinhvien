
const jwt = require('jsonwebtoken');
const User = require('../models/UserModel');

// Xác thực token và lấy quyền hiện tại từ MongoDB
const xacThucToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Vui lòng đăng nhập để tiếp tục!'
      });
    }

    const token = authHeader.split(' ')[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: 'Máy chủ chưa cấu hình JWT_SECRET!'
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id).select(
      '-password_hash'
    );

    if (!user) {
      return res.status(401).json({
        message: 'Tài khoản không tồn tại!'
      });
    }

    if (user.account_status !== 'Active') {
      return res.status(403).json({
        message: 'Tài khoản không hoạt động hoặc đã bị khóa!'
      });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      roles: user.roles,
      account_status: user.account_status,
      is_verified: user.is_verified,
      alumni_verification: user.alumni_verification,
      recruiter_verification: user.recruiter_verification
    };

    next();

  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError'
    ) {
      return res.status(401).json({
        message: 'Token không hợp lệ hoặc đã hết hạn!'
      });
    }

    console.error('Lỗi xác thực:', error);

    return res.status(500).json({
      message: 'Lỗi xác thực tài khoản!'
    });
  }
};

// Kiểm tra vai trò
const kiemTraVaiTro = (rolesChoPhep = []) => {
  return (req, res, next) => {
    if (!req.user || !Array.isArray(req.user.roles)) {
      return res.status(401).json({
        message: 'Vui lòng đăng nhập!'
      });
    }

    const coQuyen = req.user.roles.some((role) =>
      rolesChoPhep.includes(role)
    );

    if (!coQuyen) {
      return res.status(403).json({
        message: 'Bạn không có quyền thực hiện chức năng này!'
      });
    }

    next();
  };
};

// Xác thực tùy chọn: cho phép khách xem bình luận,
// nhưng nếu có token thì xác định người đang đăng nhập.
const xacThucTokenTuyChon = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next();
  }

  return xacThucToken(req, res, next);
};

module.exports = {
  xacThucToken,
  xacThucTokenTuyChon,
  kiemTraVaiTro
};
