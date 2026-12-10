
const validateProfile = (req, res, next) => {
  const allowedFields = [
    'full_name',
    'phone',
    'avatar',
    'bio',
    'address',
    'company_name',
    'company_website',
    'company_description'
  ];

  const hasAllowedField = allowedFields.some(
    (field) => req.body[field] !== undefined
  );

  if (!hasAllowedField) {
    return res.status(400).json({
      message: 'Không có thông tin hồ sơ để cập nhật.'
    });
  }

  for (const field of allowedFields) {
    if (
      req.body[field] !== undefined &&
      typeof req.body[field] !== 'string'
    ) {
      return res.status(400).json({
        message: `Trường ${field} phải là chuỗi.`
      });
    }
  }

  next();
};

module.exports = {
  validateProfile
};
