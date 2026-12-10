
const User = require('../models/UserModel');

// Xem hồ sơ tài khoản hiện tại.
const layHoSoCaNhan = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      'email full_name phone avatar bio address company_name company_website company_description roles account_status alumni_verification recruiter_verification createdAt'
    );

    if (!user) {
      return res.status(404).json({
        message: 'Không tìm thấy tài khoản.'
      });
    }

    return res.json({
      message: 'Lấy hồ sơ thành công.',
      data: user
    });

  } catch (error) {
    console.error('Lỗi lấy hồ sơ:', error);

    return res.status(500).json({
      message: 'Không thể lấy hồ sơ cá nhân.'
    });
  }
};

// Cập nhật hồ sơ tài khoản hiện tại.
const capNhatHoSoCaNhan = async (req, res) => {
  try {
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

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== 'string') {
          return res.status(400).json({
            message: `Trường ${field} phải là chuỗi ký tự.`
          });
        }

        updates[field] = req.body[field].trim();
      }
    }

    if (req.file) {
      updates.avatar = `${req.protocol}://${req.get('host')}/uploads/avatars/${encodeURIComponent(req.file.filename)}`;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'Không có thông tin hợp lệ để cập nhật.'
      });
    }

    const limits = {
      full_name: 150,
      phone: 20,
      avatar: 500,
      bio: 1000,
      address: 250,
      company_name: 200,
      company_website: 300,
      company_description: 2000
    };

    for (const [field, value] of Object.entries(updates)) {
      if (value.length > limits[field]) {
        return res.status(400).json({
          message: `Trường ${field} vượt quá độ dài cho phép.`
        });
      }
    }

    if (
      updates.phone &&
      !/^[0-9+\-\s().]{8,20}$/.test(updates.phone)
    ) {
      return res.status(400).json({
        message: 'Số điện thoại không hợp lệ.'
      });
    }

    if (updates.company_website) {
      try {
        const url = new URL(updates.company_website);

        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('Invalid protocol');
        }
      } catch {
        return res.status(400).json({
          message: 'Website công ty không hợp lệ.'
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).select(
      'email full_name phone avatar bio address company_name company_website company_description roles account_status alumni_verification recruiter_verification'
    );

    if (!user) {
      return res.status(404).json({
        message: 'Không tìm thấy tài khoản.'
      });
    }

    return res.json({
      message: 'Cập nhật hồ sơ thành công.',
      data: user
    });

  } catch (error) {
    console.error('Lỗi cập nhật hồ sơ:', error);

    return res.status(500).json({
      message: 'Không thể cập nhật hồ sơ cá nhân.'
    });
  }
};

module.exports = {
  layHoSoCaNhan,
  capNhatHoSoCaNhan
};
