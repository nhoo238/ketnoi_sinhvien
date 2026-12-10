
const mongoose = require('mongoose');
const User = require('../models/UserModel');
const JobPosting = require('../models/JobModel');
const Application = require('../models/ApplicationModel');
const AlumniVerification = require('../models/AlumniVerificationModel');
const Post = require('../models/PostModel');
const Report = require('../models/ReportModel');
const AlumniRecord = require('../models/AlumniRecordModel');


// Dashboard thống kê tổng quan.
const layThongKe = async (req, res) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalAlumni,
      totalRecruiters,
      totalJobs,
      publishedJobs,
      hiddenJobs,
      removedJobs,
      pendingJobs,
      pendingAlumni,
      totalApplications,
      totalPosts,
      pendingPosts,
      totalReports,
      pendingReports
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ roles: 'Student' }),
      User.countDocuments({ roles: 'Alumni' }),
      User.countDocuments({ roles: 'Recruiter' }),
      JobPosting.countDocuments(),
      JobPosting.countDocuments({ status: 'Published' }),
      JobPosting.countDocuments({ status: 'Hidden' }),
      JobPosting.countDocuments({ status: 'Removed' }),
      JobPosting.countDocuments({ status: 'Pending' }),
      AlumniVerification.countDocuments({ status: 'Pending' }),
      Application.countDocuments(),
      Post.countDocuments(),
      Post.countDocuments({ status: 'Pending' }),
      Report.countDocuments(),
      Report.countDocuments({ status: 'Pending' })
     
    ]);

    const pendingRecruiters = await User.countDocuments({
      roles: 'Recruiter',
      'recruiter_verification.status': 'Pending'
    });

    return res.json({
      message: 'Lấy thống kê thành công.',
      data: {
        totalUsers,
        totalStudents,
        totalAlumni,
        totalRecruiters,
        totalJobs,
        publishedJobs,
        hiddenJobs,
        removedJobs,
        pendingJobs,
        pendingAlumni,
        pendingRecruiters,
        totalApplications,
        totalPosts,
        pendingPosts,
        totalReports,
        pendingReports
      }
    });

  } catch (error) {
    console.error('Lỗi thống kê Admin:', error);

    return res.status(500).json({
      message: 'Không thể lấy thống kê hệ thống.'
    });
  }
};


// Danh sách tài khoản.
const danhSachNguoiDung = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const filter = {};

    if (req.query.role) {
      const allowedRoles = ['Student', 'Alumni', 'Recruiter', 'Admin'];

      if (!allowedRoles.includes(req.query.role)) {
        return res.status(400).json({
          message: 'Vai trò lọc không hợp lệ.'
        });
      }

      filter.roles = req.query.role;
    }

    if (req.query.status) {
      const allowedStatuses = ['Active', 'Locked', 'Unverified'];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          message: 'Trạng thái tài khoản không hợp lệ.'
        });
      }

      filter.account_status = req.query.status;
    }

    if (req.query.search) {
      const keyword = String(req.query.search).trim();

      if (keyword.length > 100) {
        return res.status(400).json({
          message: 'Từ khóa tìm kiếm quá dài.'
        });
      }

      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        { email: { $regex: escaped, $options: 'i' } },
        { full_name: { $regex: escaped, $options: 'i' } },
        { company_name: { $regex: escaped, $options: 'i' } }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(
          'email full_name phone avatar roles account_status alumni_verification recruiter_verification company_name createdAt'
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      User.countDocuments(filter)
    ]);

    return res.json({
      message: 'Lấy danh sách người dùng thành công.',
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Lỗi danh sách người dùng:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách người dùng.'
    });
  }
};

// Khóa hoặc mở khóa tài khoản.
const capNhatTrangThaiTaiKhoan = async (req, res) => {
  try {
    const { userId } = req.params;
    const { account_status } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: 'ID tài khoản không hợp lệ.'
      });
    }

    if (!['Active', 'Locked'].includes(account_status)) {
      return res.status(400).json({
        message: 'Chỉ được chuyển trạng thái Active hoặc Locked.'
      });
    }

    if (userId === req.user.id) {
      return res.status(400).json({
        message: 'Bạn không thể tự khóa hoặc thay đổi trạng thái tài khoản của mình.'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: 'Không tìm thấy tài khoản.'
      });
    }

    // Không cho phép khóa Admin khác thông qua API này.
    if (user.roles.includes('Admin')) {
      return res.status(403).json({
        message: 'Không thể thay đổi trạng thái tài khoản Admin qua chức năng này.'
      });
    }

    user.account_status = account_status;
    await user.save();

    return res.json({
      message:
        account_status === 'Locked'
          ? 'Đã khóa tài khoản.'
          : 'Đã mở khóa tài khoản.',
      data: {
        id: user._id,
        email: user.email,
        account_status: user.account_status
      }
    });

  } catch (error) {
    console.error('Lỗi cập nhật trạng thái tài khoản:', error);

    return res.status(500).json({
      message: 'Không thể cập nhật trạng thái tài khoản.'
    });
  }
};

// Danh sách Recruiter đang chờ xác minh.
const danhSachRecruiterChoDuyet = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const filter = {
      roles: 'Recruiter',
      'recruiter_verification.status': 'Pending'
    };

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(
          'email full_name phone company_name company_website company_description recruiter_verification createdAt'
        )
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit),

      User.countDocuments(filter)
    ]);

    return res.json({
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Lỗi danh sách Recruiter:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách Recruiter.'
    });
  }
};

// Admin duyệt hoặc từ chối xác minh Recruiter.
const kiemDuyetRecruiter = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, rejection_reason } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: 'ID tài khoản không hợp lệ.'
      });
    }

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Trạng thái xác minh không hợp lệ.'
      });
    }

    const reason = String(rejection_reason || '').trim();

    if (status === 'Rejected' && !reason) {
      return res.status(400).json({
        message: 'Vui lòng nhập lý do từ chối.'
      });
    }

    if (reason.length > 1000) {
      return res.status(400).json({
        message: 'Lý do từ chối không được vượt quá 1000 ký tự.'
      });
    }

    const user = await User.findById(userId);

    if (!user || !user.roles.includes('Recruiter')) {
      return res.status(404).json({
        message: 'Không tìm thấy tài khoản Recruiter.'
      });
    }

    if (user.recruiter_verification?.status !== 'Pending') {
      return res.status(409).json({
        message: 'Yêu cầu xác minh Recruiter không còn ở trạng thái chờ duyệt.'
      });
    }

    user.recruiter_verification = {
      status,
      verified_at: status === 'Verified' ? new Date() : null,
      verified_by: req.user.id,
      rejection_reason: status === 'Rejected' ? reason : ''
    };

    await user.save();

    return res.json({
      message:
        status === 'Verified'
          ? 'Đã xác minh nhà tuyển dụng.'
          : 'Đã từ chối xác minh nhà tuyển dụng.',
      data: {
        id: user._id,
        email: user.email,
        recruiter_verification: user.recruiter_verification
      }
    });

  } catch (error) {
    console.error('Lỗi kiểm duyệt Recruiter:', error);

    return res.status(500).json({
      message: 'Không thể xử lý xác minh Recruiter.'
    });
  }
};


// Danh sách yêu cầu xác minh cựu sinh viên đang chờ.
const danhSachAlumniChoDuyet = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const filter = { status: 'Pending' };

    const [requests, total] = await Promise.all([
      AlumniVerification.find(filter)
        .populate('user_id', 'email full_name')
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit),

      AlumniVerification.countDocuments(filter)
    ]);

    return res.json({
      message: 'Lấy danh sách yêu cầu xác minh thành công.',
      data: requests,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Lỗi danh sách xác minh Alumni:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách yêu cầu xác minh.'
    });
  }
};


// Admin duyệt hoặc từ chối yêu cầu xác minh cựu sinh viên.
const kiemDuyetAlumni = async (req, res) => {
  try {
    const { verificationId } = req.params;
    const { status, rejection_reason } = req.body;

    if (!mongoose.isValidObjectId(verificationId)) {
      return res.status(400).json({
        message: 'ID yêu cầu xác minh không hợp lệ.'
      });
    }

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Trạng thái xác minh không hợp lệ.'
      });
    }

    const reason = String(rejection_reason || '').trim();

    if (status === 'Rejected' && !reason) {
      return res.status(400).json({
        message: 'Vui lòng nhập lý do từ chối.'
      });
    }

    if (reason.length > 1000) {
      return res.status(400).json({
        message: 'Lý do từ chối không được vượt quá 1000 ký tự.'
      });
    }

    const verification = await AlumniVerification.findOne({
      _id: verificationId,
      status: 'Pending'
    });

    if (!verification) {
      return res.status(404).json({
        message: 'Không tìm thấy yêu cầu đang chờ xác minh.'
      });
    }

    const user = await User.findById(verification.user_id);

    if (!user) {
      return res.status(404).json({
        message: 'Không tìm thấy tài khoản người dùng.'
      });
    }

    // Không cho phép một mã sinh viên được xác minh cho hai tài khoản.
    if (status === 'Verified') {
      const duplicate = await AlumniVerification.exists({
        student_code: verification.student_code,
        status: 'Verified',
        _id: { $ne: verification._id }
      });

      if (duplicate) {
        return res.status(409).json({
          message: 'Mã sinh viên này đã được xác minh cho tài khoản khác.'
        });
      }

      // Chuyển vai trò Student thành Alumni.
      const roles = (user.roles || []).filter(
        role => role !== 'Student'
      );

      if (!roles.includes('Alumni')) {
        roles.push('Alumni');
      }

      user.roles = roles;
    }

    // Cập nhật trạng thái xác minh trên tài khoản.
    user.alumni_verification = {
      status,
      verified_at: status === 'Verified' ? new Date() : null,
      verified_by: req.user.id
    };

    // Lưu tài khoản.
    await user.save();

    // Cập nhật lịch sử yêu cầu xác minh.
    verification.status = status;
    verification.verification_method = 'Manual';
    verification.reviewed_by = req.user.id;
    verification.reviewed_at = new Date();
    verification.rejection_reason =
      status === 'Rejected' ? reason : null;

    await verification.save();

    return res.json({
      message:
        status === 'Verified'
          ? 'Đã xác minh cựu sinh viên thành công.'
          : 'Đã từ chối yêu cầu xác minh cựu sinh viên.',
      data: {
        verification_id: verification._id,
        user_id: user._id,
        email: user.email,
        roles: user.roles,
        alumni_verification: user.alumni_verification,
        verification_status: verification.status
      }
    });

  } catch (error) {
    console.error('Lỗi kiểm duyệt Alumni:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Mã sinh viên đã được sử dụng để xác minh.'
      });
    }

    return res.status(500).json({
      message: 'Không thể xử lý yêu cầu xác minh cựu sinh viên.'
    });
  }
};


// Danh sách báo cáo.
const danhSachBaoCao = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const filter = {};

    const allowedStatuses = [
      'Pending',
      'Processing',
      'Resolved',
      'Rejected'
    ];

    if (req.query.status) {
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          message: 'Trạng thái báo cáo không hợp lệ.'
        });
      }

      filter.status = req.query.status;
    }

    const [reports, total] = await Promise.all([
      Report.find(filter)
        .populate('reporter_id', 'email full_name')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Report.countDocuments(filter)
    ]);

    return res.json({
      message: 'Lấy danh sách báo cáo thành công.',
      data: reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Lỗi danh sách báo cáo:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách báo cáo.'
    });
  }
};


// Cập nhật trạng thái báo cáo.
const capNhatTrangThaiBaoCao = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status, admin_note } = req.body;

    if (!mongoose.isValidObjectId(reportId)) {
      return res.status(400).json({
        message: 'ID báo cáo không hợp lệ.'
      });
    }

    const allowedStatuses = [
      'Pending',
      'Processing',
      'Resolved',
      'Rejected'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Trạng thái báo cáo không hợp lệ.'
      });
    }

    const note = String(admin_note || '').trim();

    if (note.length > 1000) {
      return res.status(400).json({
        message: 'Ghi chú không được vượt quá 1000 ký tự.'
      });
    }

    const report = await Report.findById(reportId);

    if (!report) {
      return res.status(404).json({
        message: 'Không tìm thấy báo cáo.'
      });
    }

    report.status = status;
    report.admin_note = note;
    report.handled_by = req.user.id;
    report.handled_at = new Date();

    await report.save();

    return res.json({
      message: 'Cập nhật trạng thái báo cáo thành công.',
      data: report
    });

  } catch (error) {
    console.error('Lỗi cập nhật báo cáo:', error);

    return res.status(500).json({
      message: 'Không thể cập nhật trạng thái báo cáo.'
    });
  }
};


// ==========================================
// QUẢN LÝ DỮ LIỆU CỰU SINH VIÊN
// ==========================================

// 1. Danh sách dữ liệu cựu sinh viên
const danhSachDuLieuCuuSinhVien = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const filter = {};

    // Lọc trạng thái hoạt động
    if (req.query.is_active !== undefined) {
      if (!['true', 'false'].includes(req.query.is_active)) {
        return res.status(400).json({
          message: 'Trạng thái lọc không hợp lệ.'
        });
      }

      filter.is_active = req.query.is_active === 'true';
    }

    // Tìm kiếm
    if (req.query.search) {
      const keyword = String(req.query.search).trim();

      if (keyword.length > 100) {
        return res.status(400).json({
          message: 'Từ khóa tìm kiếm quá dài.'
        });
      }

      if (keyword) {
        const escaped = keyword.replace(
          /[.*+?^${}()|[\]\\]/g,
          '\\$&'
        );

        filter.$or = [
          { student_code: { $regex: escaped, $options: 'i' } },
          { full_name: { $regex: escaped, $options: 'i' } },
          { major: { $regex: escaped, $options: 'i' } },
          { cohort: { $regex: escaped, $options: 'i' } }
        ];
      }
    }

    const [records, total] = await Promise.all([
      AlumniRecord.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      AlumniRecord.countDocuments(filter)
    ]);

    return res.json({
      message: 'Lấy dữ liệu cựu sinh viên thành công.',
      data: records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Lỗi danh sách dữ liệu Alumni:', error);

    return res.status(500).json({
      message: 'Không thể lấy dữ liệu cựu sinh viên.'
    });
  }
};


// 2. Cập nhật thông tin một bản ghi
const capNhatDuLieuCuuSinhVien = async (req, res) => {
  try {
    const { recordId } = req.params;

    if (!mongoose.isValidObjectId(recordId)) {
      return res.status(400).json({
        message: 'ID bản ghi không hợp lệ.'
      });
    }

    const {
      student_code,
      full_name,
      major,
      cohort,
      is_active
    } = req.body;

    const record = await AlumniRecord.findById(recordId);

    if (!record) {
      return res.status(404).json({
        message: 'Không tìm thấy dữ liệu cựu sinh viên.'
      });
    }

    // Kiểm tra các trường thông tin nếu được gửi lên
    const fields = {
      student_code,
      full_name,
      major,
      cohort
    };

    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        if (typeof value !== 'string' || !value.trim()) {
          return res.status(400).json({
            message: `Trường ${key} không được để trống.`
          });
        }

        if (value.trim().length > 200) {
          return res.status(400).json({
            message: `Trường ${key} vượt quá độ dài cho phép.`
          });
        }
      }
    }

    if (
      is_active !== undefined &&
      typeof is_active !== 'boolean'
    ) {
      return res.status(400).json({
        message: 'Trạng thái hoạt động không hợp lệ.'
      });
    }

    // Kiểm tra mã sinh viên trùng
    if (
      student_code !== undefined &&
      student_code.trim() !== record.student_code
    ) {
      const duplicate = await AlumniRecord.findOne({
        student_code: student_code.trim(),
        _id: { $ne: recordId }
      });

      if (duplicate) {
        return res.status(409).json({
          message: 'Mã sinh viên đã tồn tại trong hệ thống.'
        });
      }
    }

    if (student_code !== undefined) {
      record.student_code = student_code.trim();
    }

    if (full_name !== undefined) {
      record.full_name = full_name.trim();
    }

    if (major !== undefined) {
      record.major = major.trim();
    }

    if (cohort !== undefined) {
      record.cohort = cohort.trim();
    }

    if (is_active !== undefined) {
      record.is_active = is_active;
    }

    await record.save();

    return res.json({
      message: 'Cập nhật dữ liệu cựu sinh viên thành công.',
      data: record
    });

  } catch (error) {
    console.error('Lỗi cập nhật dữ liệu Alumni:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Mã sinh viên đã tồn tại trong hệ thống.'
      });
    }

    return res.status(500).json({
      message: 'Không thể cập nhật dữ liệu cựu sinh viên.'
    });
  }
};


// 3. Thống kê dữ liệu cựu sinh viên
const thongKeDuLieuCuuSinhVien = async (req, res) => {
  try {
    const [
      totalRecords,
      activeRecords,
      inactiveRecords
    ] = await Promise.all([
      AlumniRecord.countDocuments(),
      AlumniRecord.countDocuments({ is_active: true }),
      AlumniRecord.countDocuments({ is_active: false })
    ]);

    return res.json({
      message: 'Lấy thống kê dữ liệu thành công.',
      data: {
        totalRecords,
        activeRecords,
        inactiveRecords
      }
    });

  } catch (error) {
    console.error('Lỗi thống kê dữ liệu Alumni:', error);

    return res.status(500).json({
      message: 'Không thể lấy thống kê dữ liệu cựu sinh viên.'
    });
  }
};


// Danh sách bài viết chờ Admin duyệt.
const danhSachBaiVietChoDuyet = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );

    const filter = { status: 'Pending' };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author_id', 'full_name email avatar roles')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Post.countDocuments(filter)
    ]);

    return res.json({
      message: 'Lấy danh sách bài viết chờ duyệt thành công.',
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Lỗi lấy bài viết chờ duyệt:', error);
    return res.status(500).json({
      message: 'Không thể lấy danh sách bài viết chờ duyệt.'
    });
  }
};


// Danh sách bài viết đã được Admin duyệt.
const danhSachBaiVietDaDuyet = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );

    const filter = { status: 'Approved' };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author_id', 'full_name email avatar roles')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Post.countDocuments(filter)
    ]);

    return res.json({
      message: 'Lấy danh sách bài viết đã duyệt thành công.',
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Lỗi lấy bài viết đã duyệt:', error);
    return res.status(500).json({
      message: 'Không thể lấy danh sách bài viết đã duyệt.'
    });
  }
};


// Admin duyệt hoặc từ chối bài viết.
const kiemDuyetBaiViet = async (req, res) => {
  try {
    const { postId } = req.params;
    const { status, rejection_reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: 'ID bài viết không hợp lệ.'
      });
    }

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Trạng thái duyệt không hợp lệ.'
      });
    }

    if (
      status === 'Rejected' &&
      (!rejection_reason || !rejection_reason.trim())
    ) {
      return res.status(400).json({
        message: 'Vui lòng nhập lý do từ chối bài viết.'
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: 'Không tìm thấy bài viết.'
      });
    }

    if (post.status !== 'Pending') {
      return res.status(400).json({
        message: 'Bài viết này không còn ở trạng thái chờ duyệt.'
      });
    }

    post.status = status;
    post.rejection_reason =
      status === 'Rejected' ? rejection_reason.trim() : '';
    post.moderated_by = req.user.id;
    post.moderated_at = new Date();

    await post.save();

    return res.json({
      message:
        status === 'Approved'
          ? 'Đã duyệt bài viết thành công.'
          : 'Đã từ chối bài viết.',
      data: post
    });
  } catch (error) {
    console.error('Lỗi kiểm duyệt bài viết:', error);
    return res.status(500).json({
      message: 'Không thể thực hiện kiểm duyệt bài viết.'
    });
  }
};


module.exports = {
  layThongKe,
  danhSachNguoiDung,
  capNhatTrangThaiTaiKhoan,

  danhSachRecruiterChoDuyet,
  kiemDuyetRecruiter,

  danhSachAlumniChoDuyet,
  kiemDuyetAlumni,

  danhSachBaoCao,
  capNhatTrangThaiBaoCao,

  // Quản lý dữ liệu cựu sinh viên
  danhSachDuLieuCuuSinhVien,
  capNhatDuLieuCuuSinhVien,
  thongKeDuLieuCuuSinhVien,

  danhSachBaiVietChoDuyet,
  danhSachBaiVietDaDuyet,
  kiemDuyetBaiViet,
};