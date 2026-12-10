
const mongoose = require('mongoose');

const User = require('../models/UserModel');
const AlumniRecord = require('../models/AlumniRecordModel');
const AlumniVerification = require('../models/AlumniVerificationModel');

const {
  guiYeuCauXacMinh,
  layTrangThaiXacMinh
} = require('../services/alumniVerificationService');

const guiYeuCau = async (req, res) => {
  try {
    const result = await guiYeuCauXacMinh(
      req.user.id,
      req.body
    );

    return res.status(
      result.status === 'Verified' ? 200 : 202
    ).json(result);

  } catch (error) {
    console.error('Lỗi gửi yêu cầu Alumni:', error);

    return res.status(error.code === 11000 ? 409 : 400).json({
      message: error.message || 'Không thể gửi yêu cầu xác minh.'
    });
  }
};

const xemTrangThai = async (req, res) => {
  try {
    const result = await layTrangThaiXacMinh(req.user.id);

    return res.json({
      message: 'Lấy trạng thái xác minh thành công.',
      data: result
    });

  } catch (error) {
    console.error('Lỗi lấy trạng thái Alumni:', error);

    return res.status(500).json({
      message: 'Không thể lấy trạng thái xác minh.'
    });
  }
};

// Admin xem danh sách yêu cầu đang chờ.
const danhSachChoDuyet = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const filter = { status: 'Pending' };

    const [items, total] = await Promise.all([
      AlumniVerification.find(filter)
        .populate('user_id', 'email roles account_status')
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-__v'),

      AlumniVerification.countDocuments(filter)
    ]);

    return res.json({
      message: 'Lấy danh sách yêu cầu thành công.',
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Lỗi danh sách Alumni:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách yêu cầu.'
    });
  }
};

// Admin phê duyệt xác minh thủ công.
const duyetYeuCau = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: 'ID yêu cầu không hợp lệ.'
    });
  }

  const session = await mongoose.startSession();

  try {
    let result = null;

    await session.withTransaction(async () => {
      const verification = await AlumniVerification.findOne({
        _id: req.params.id,
        status: 'Pending'
      }).session(session);

      if (!verification) {
        const error = new Error(
          'Không tìm thấy yêu cầu đang chờ hoặc yêu cầu đã được xử lý.'
        );
        error.statusCode = 404;
        throw error;
      }

      const user = await User.findById(
        verification.user_id
      ).session(session);

      if (!user || user.account_status !== 'Active') {
        const error = new Error(
          'Tài khoản người gửi không tồn tại hoặc không hoạt động.'
        );
        error.statusCode = 400;
        throw error;
      }

      const maDaXacMinh = await AlumniVerification.findOne({
        student_code: verification.student_code,
        status: 'Verified',
        user_id: { $ne: user._id }
      }).session(session);

      if (maDaXacMinh) {
        const error = new Error(
          'Mã sinh viên này đã được xác minh cho tài khoản khác.'
        );
        error.statusCode = 409;
        throw error;
      }

      // Nếu tìm thấy bản ghi chính thức thì liên kết lại.
      const alumniRecord = await AlumniRecord.findOne({
        student_code: verification.student_code,
        is_active: true
      }).session(session);

      verification.status = 'Verified';
      verification.verification_method = 'Manual';
      verification.reviewed_by = req.user.id;
      verification.reviewed_at = new Date();
      verification.rejection_reason = null;

      if (alumniRecord) {
        verification.alumni_record_id = alumniRecord._id;
      }

      await verification.save({ session });

      user.alumni_verification = {
        status: 'Verified',
        verified_at: new Date(),
        verified_by: req.user.id
      };

      // Chuyển Student thành Alumni sau khi Admin duyệt.
user.roles = (user.roles || []).filter(
  role => role !== 'Student'
);

if (!user.roles.includes('Alumni')) {
  user.roles.push('Alumni');
}

      await user.save({ session });

      result = {
        verificationId: verification._id,
        userId: user._id,
        email: user.email
      };
    });

    return res.json({
      message: 'Đã xác minh cựu sinh viên thành công.',
      data: result
    });

  } catch (error) {
    console.error('Lỗi duyệt Alumni:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Mã sinh viên này đã được xác minh cho tài khoản khác.'
      });
    }

    return res.status(error.statusCode || 500).json({
      message: error.message || 'Không thể duyệt yêu cầu.'
    });

  } finally {
    await session.endSession();
  }
};

// Admin từ chối yêu cầu xác minh.
const tuChoiYeuCau = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: 'ID yêu cầu không hợp lệ.'
    });
  }

  const reason = String(req.body.rejection_reason || '').trim();

  if (!reason) {
    return res.status(400).json({
      message: 'Vui lòng nhập lý do từ chối.'
    });
  }

  if (reason.length > 1000) {
    return res.status(400).json({
      message: 'Lý do từ chối không được vượt quá 1000 ký tự.'
    });
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const verification = await AlumniVerification.findOne({
        _id: req.params.id,
        status: 'Pending'
      }).session(session);

      if (!verification) {
        const error = new Error(
          'Không tìm thấy yêu cầu đang chờ hoặc yêu cầu đã được xử lý.'
        );
        error.statusCode = 404;
        throw error;
      }

      const user = await User.findById(
        verification.user_id
      ).session(session);

      if (!user) {
        const error = new Error('Không tìm thấy tài khoản người dùng.');
        error.statusCode = 404;
        throw error;
      }

      verification.status = 'Rejected';
      verification.verification_method = 'Manual';
      verification.reviewed_by = req.user.id;
      verification.reviewed_at = new Date();
      verification.rejection_reason = reason;

      await verification.save({ session });

      // Không hạ quyền Alumni đã được cấp hợp lệ trước đó.
      if (!user.roles.includes('Alumni')) {
        user.alumni_verification = {
          status: 'Rejected',
          verified_at: null,
          verified_by: null
        };

        await user.save({ session });
      }
    });

    return res.json({
      message: 'Đã từ chối yêu cầu xác minh.',
      rejection_reason: reason
    });

  } catch (error) {
    console.error('Lỗi từ chối Alumni:', error);

    return res.status(error.statusCode || 500).json({
      message: error.message || 'Không thể từ chối yêu cầu.'
    });

  } finally {
    await session.endSession();
  }
};

module.exports = {
  guiYeuCau,
  xemTrangThai,
  danhSachChoDuyet,
  duyetYeuCau,
  tuChoiYeuCau
};
