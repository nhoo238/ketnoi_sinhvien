
const User = require('../models/UserModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { guiYeuCauXacMinh } = require('../services/alumniVerificationService');

// Chuẩn hóa email
const chuanHoaEmail = (email) => {
  return String(email || '').trim().toLowerCase();
};

// Kiểm tra cấu hình JWT
const layJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('Chưa cấu hình JWT_SECRET trong file .env');
  }

  return process.env.JWT_SECRET;
};

// 1. Đăng ký tài khoản
const dangKy = async (req, res) => {
  let userMoi = null;

  try {
    const email = chuanHoaEmail(req.body.email);
    const password = String(req.body.password || '');

    const registrationType = String(
      req.body.registration_type || 'student'
    ).trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({
        message: 'Vui lòng nhập email và mật khẩu!'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: 'Địa chỉ email không hợp lệ!'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Mật khẩu phải có ít nhất 8 ký tự!'
      });
    }

    if (!['student', 'recruiter'].includes(registrationType)) {
      return res.status(400).json({
        message: 'Loại tài khoản đăng ký không hợp lệ!'
      });
    }

    const userTonTai = await User.findOne({ email });

    if (userTonTai) {
      return res.status(409).json({
        message: 'Email này đã được sử dụng!'
      });
    }

    const password_hash = await bcrypt.hash(password, 12);

    // Đăng ký với vai trò Sinh viên/Cựu sinh viên.
    if (registrationType === 'student') {
      const student_code = String(req.body.student_code || '').trim();
      const full_name = String(req.body.full_name || '').trim();
      const major = String(req.body.major || '').trim();
      const cohort = String(req.body.cohort || '').trim();

      if (!student_code || !full_name || !major || !cohort) {
        return res.status(400).json({
          message: 'Vui lòng nhập mã sinh viên, họ tên, ngành học và khóa học!'
        });
      }

      userMoi = await User.create({
        email,
        password_hash,
        full_name,
        roles: ['Student'],
        account_status: 'Active',
        is_verified: false,
        alumni_verification: {
          status: 'NotRequested'
        }
      });

      try {
        // Đối chiếu 4 thông tin với dữ liệu cựu sinh viên.
        await guiYeuCauXacMinh(userMoi._id, {
          student_code,
          full_name,
          major,
          cohort
        });
      } catch (verificationError) {
        // Không để lại tài khoản đăng ký dở dang nếu service gặp lỗi.
        await User.deleteOne({ _id: userMoi._id });

        return res.status(400).json({
          message: verificationError.message
        });
      }
    }

    // Đăng ký với vai trò Nhà tuyển dụng.
    if (registrationType === 'recruiter') {
      const full_name = String(req.body.full_name || '').trim();
      const phone = String(req.body.phone || '').trim();
      const company_name = String(req.body.company_name || '').trim();
      const company_website = String(
        req.body.company_website || ''
      ).trim();
      const company_description = String(
        req.body.company_description || ''
      ).trim();

      if (!full_name || !phone || !company_name) {
        return res.status(400).json({
          message: 'Vui lòng nhập họ tên người liên hệ, số điện thoại và tên công ty!'
        });
      }

      userMoi = await User.create({
        email,
        password_hash,
        full_name,
        phone,
        company_name,
        company_website,
        company_description,
        roles: ['Recruiter'],
        account_status: 'Active',
        is_verified: false,
        recruiter_verification: {
          status: 'Pending',
          verified_at: null,
          verified_by: null,
          rejection_reason: ''
        }
      });
    }

    // Lấy lại tài khoản để bảo đảm trạng thái xác minh mới nhất.
    const userSauDangKy = await User.findById(userMoi._id);

    let message = 'Đăng ký tài khoản thành công!';

    if (registrationType === 'student') {
      message =
        userSauDangKy.alumni_verification?.status === 'Verified'
          ? 'Đăng ký thành công! Thông tin cựu sinh viên đã được xác minh tự động.'
          : 'Đăng ký thành công! Tài khoản hiện có vai trò Sinh viên. Yêu cầu xác minh cựu sinh viên đang chờ Admin kiểm tra.';
    }

    if (registrationType === 'recruiter') {
      message =
        'Đăng ký nhà tuyển dụng thành công! Bạn có thể truy cập giao diện nhà tuyển dụng. Vui lòng chờ Admin xác minh công ty trước khi đăng tin.';
    }

    return res.status(201).json({
      message,
      user: {
        id: userSauDangKy._id,
        email: userSauDangKy.email,
        full_name: userSauDangKy.full_name,
        roles: userSauDangKy.roles,
        account_status: userSauDangKy.account_status,
        alumni_verification: userSauDangKy.alumni_verification,
        recruiter_verification: userSauDangKy.recruiter_verification
      }
    });

  } catch (error) {
    console.error('Lỗi đăng ký:', error);

    // Hoàn tác tài khoản nếu có lỗi phát sinh sau khi tạo.
    if (userMoi?._id) {
      await User.deleteOne({ _id: userMoi._id }).catch((deleteError) => {
        console.error('Lỗi hoàn tác tài khoản:', deleteError);
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email hoặc thông tin tài khoản đã được sử dụng!'
      });
    }

    return res.status(500).json({
      message: 'Lỗi máy chủ khi đăng ký tài khoản!'
    });
  }
};

// 2. Đăng nhập
const dangNhap = async (req, res) => {
  try {
    const email = chuanHoaEmail(req.body.email);
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Vui lòng nhập email và mật khẩu!'
      });
    }

const user = await User.findOne({ email }).select('+password_hash');

    if (!user) {
      return res.status(401).json({
        message: 'Email hoặc mật khẩu không chính xác!'
      });
    }

    if (user.account_status === 'Locked') {
      return res.status(403).json({
        message: 'Tài khoản của bạn đã bị khóa!'
      });
    }

    if (user.account_status === 'Unverified') {
      return res.status(403).json({
        message: 'Tài khoản chưa được kích hoạt!'
      });
    }

    const matKhauDung = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!matKhauDung) {
      return res.status(401).json({
        message: 'Email hoặc mật khẩu không chính xác!'
      });
    }

    const token = jwt.sign(
      { id: user._id.toString() },
      layJwtSecret(),
      { expiresIn: '1d' }
    );

    return res.json({
      message: 'Đăng nhập thành công!',
      token,
      user: {
        id: user._id,
        email: user.email,
        roles: user.roles,
        account_status: user.account_status,
        alumni_verification: user.alumni_verification,
        recruiter_verification: user.recruiter_verification
      }
    });

  } catch (error) {
    console.error('Lỗi đăng nhập:', error);

    return res.status(500).json({
      message: 'Lỗi máy chủ khi đăng nhập!'
    });
  }
};

// 3. Lấy thông tin tài khoản đang đăng nhập
const layThongTinTaiKhoan = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      '-password_hash'
    );

    if (!user) {
      return res.status(404).json({
        message: 'Không tìm thấy tài khoản!'
      });
    }

    return res.json({
      user: {
        id: user._id,
        email: user.email,
        roles: user.roles,
        account_status: user.account_status,
        alumni_verification: user.alumni_verification,
        recruiter_verification: user.recruiter_verification
      }
    });

  } catch (error) {
    console.error('Lỗi lấy thông tin tài khoản:', error);

    return res.status(500).json({
      message: 'Không thể lấy thông tin tài khoản!'
    });
  }
};

module.exports = {
  dangKy,
  dangNhap,
  layThongTinTaiKhoan
};
