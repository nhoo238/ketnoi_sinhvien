
const AlumniRecord = require('../models/AlumniRecordModel');
const AlumniVerification = require('../models/AlumniVerificationModel');
const User = require('../models/UserModel');

const chuanHoaChuoi = (value) => {
  return String(value || '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('vi-VN');
};

const chuanHoaMaSinhVien = (value) => {
  return String(value || '').trim().toUpperCase();
};

const kiemTraDuLieu = (data = {}) => {
  const student_code = chuanHoaMaSinhVien(data.student_code);

  const full_name = String(data.full_name || '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ');

  const major = String(data.major || '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ');

  const cohort = String(data.cohort || '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();

  if (!student_code || !full_name || !major || !cohort) {
    throw new Error('Vui lòng nhập đầy đủ 4 thông tin xác minh.');
  }

  if (
    student_code.length > 30 ||
    full_name.length > 150 ||
    major.length > 150 ||
    cohort.length > 30
  ) {
    throw new Error('Thông tin nhập vào vượt quá độ dài cho phép.');
  }

  return {
    student_code,
    full_name,
    major,
    cohort
  };
};

// Gửi yêu cầu xác minh cựu sinh viên.
const guiYeuCauXacMinh = async (userId, inputData) => {
  const data = kiemTraDuLieu(inputData);

  const user = await User.findById(userId);

  if (!user || user.account_status !== 'Active') {
    throw new Error('Tài khoản không hợp lệ hoặc không hoạt động.');
  }

  if (user.roles.includes('Alumni')) {
    throw new Error('Tài khoản của bạn đã có vai trò Alumni.');
  }

  const yeuCauDangCho = await AlumniVerification.findOne({
    user_id: userId,
    status: 'Pending'
  });

  if (yeuCauDangCho) {
    throw new Error('Bạn đã có yêu cầu xác minh đang chờ xử lý.');
  }

  // Kiểm tra mã sinh viên đã được tài khoản khác xác minh chưa.
  const maDaSuDung = await AlumniVerification.findOne({
    student_code: data.student_code,
    status: 'Verified',
    user_id: { $ne: userId }
  });

  if (maDaSuDung) {
    throw new Error(
      'Mã sinh viên này đã được sử dụng để xác minh tài khoản khác.'
    );
  }

  const alumniRecord = await AlumniRecord.findOne({
    student_code: data.student_code,
    is_active: true
  });

  let khopChinhXac = false;

  if (alumniRecord) {
    khopChinhXac =
      chuanHoaChuoi(alumniRecord.full_name) ===
        chuanHoaChuoi(data.full_name) &&
      chuanHoaChuoi(alumniRecord.major) ===
        chuanHoaChuoi(data.major) &&
      chuanHoaChuoi(alumniRecord.cohort) ===
        chuanHoaChuoi(data.cohort);
  }

  const verificationData = {
    user_id: userId,
    ...data,
    status: khopChinhXac ? 'Verified' : 'Pending',
    verification_method: khopChinhXac ? 'Automatic' : null,
    alumni_record_id: khopChinhXac ? alumniRecord._id : null,
    reviewed_at: khopChinhXac ? new Date() : null
  };

  let verification;

  try {
    verification = await AlumniVerification.create(verificationData);

    if (khopChinhXac) {
      user.alumni_verification = {
        status: 'Verified',
        verified_at: new Date(),
        verified_by: null
      };

     // Chuyển vai trò Student thành Alumni sau khi xác minh thành công.
user.roles = (user.roles || []).filter(
  role => role !== 'Student'
);

if (!user.roles.includes('Alumni')) {
  user.roles.push('Alumni');
}
    } else {
      user.alumni_verification = {
        status: 'Pending',
        verified_at: null,
        verified_by: null
      };
    }

    await user.save();

  } catch (error) {
    // Nếu tạo yêu cầu thành công nhưng cập nhật tài khoản thất bại,
    // xóa bản ghi vừa tạo để tránh dữ liệu xác minh không đồng bộ.
    if (verification?._id) {
      await AlumniVerification.deleteOne({
        _id: verification._id
      }).catch((deleteError) => {
        console.error(
          'Không thể hoàn tác yêu cầu xác minh:',
          deleteError
        );
      });
    }

    if (error.code === 11000) {
      throw new Error(
        'Mã sinh viên hoặc yêu cầu xác minh đã được sử dụng.'
      );
    }

    throw error;
  }

  if (khopChinhXac) {
    return {
      status: 'Verified',
      message: 'Xác minh cựu sinh viên thành công!',
      verification
    };
  }

  return {
    status: 'Pending',
    message: 'Thông tin đã được gửi. Vui lòng chờ Admin kiểm tra.',
    verification
  };
};

// Lấy trạng thái và lịch sử xác minh của người dùng.
const layTrangThaiXacMinh = async (userId) => {
  const user = await User.findById(userId).select(
    'alumni_verification roles'
  );

  if (!user) {
    throw new Error('Không tìm thấy tài khoản.');
  }

  const history = await AlumniVerification.find({
    user_id: userId
  })
    .select(
      'status verification_method reviewed_at rejection_reason createdAt updatedAt'
    )
    .sort({ createdAt: -1 });

  return {
    alumni_verification: user.alumni_verification,
    roles: user.roles,
    history
  };
};

module.exports = {
  guiYeuCauXacMinh,
  layTrangThaiXacMinh
};
