
const roleMiddleware = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập để tiếp tục.'
      });
    }

    if (!Array.isArray(req.user.roles)) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản không có thông tin phân quyền hợp lệ.'
      });
    }

    const hasPermission = req.user.roles.some((role) =>
      allowedRoles.includes(role)
    );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện chức năng này.'
      });
    }

    next();
  };
};

module.exports = roleMiddleware;
