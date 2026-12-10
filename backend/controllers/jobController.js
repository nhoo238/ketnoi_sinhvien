const mongoose = require('mongoose');
const JobPosting = require('../models/JobModel');
const Notification = require('../models/NotificationModel');

// Kiểm tra người dùng có đủ điều kiện đăng tin hay không.
const kiemTraQuyenDangTin = (user) => {
  if (!user || !Array.isArray(user.roles)) {
    return false;
  }

  const laAlumni =
    user.roles.includes('Alumni') &&
    user.alumni_verification?.status === 'Verified';

  const laRecruiter =
    user.roles.includes('Recruiter') &&
    user.recruiter_verification?.status === 'Verified';

  return laAlumni || laRecruiter;
};

// Kiểm tra dữ liệu tin tuyển dụng.
const kiemTraDuLieuTin = (data = {}) => {
  const fields = [
    'title',
    'position',
    'description',
    'requirements',
    'job_type',
    'location',
    'application_method',
    'deadline'
  ];

  for (const field of fields) {
    if (
      data[field] === undefined ||
      data[field] === null ||
      String(data[field]).trim() === ''
    ) {
      return `Vui lòng nhập đầy đủ thông tin: ${field}.`;
    }
  }

  if (!['Internship', 'Full-time', 'Part-time'].includes(data.job_type)) {
    return 'Loại công việc không hợp lệ.';
  }

  const deadline = new Date(data.deadline);

  if (Number.isNaN(deadline.getTime())) {
    return 'Ngày hết hạn ứng tuyển không hợp lệ.';
  }

  if (deadline <= new Date()) {
    return 'Hạn ứng tuyển phải là một thời điểm trong tương lai.';
  }

  if (String(data.title).trim().length > 200) {
    return 'Tiêu đề không được vượt quá 200 ký tự.';
  }

  return null;
};

// Các trường được phép nhận từ biểu mẫu đăng tin.
const layDuLieuTin = (data) => ({
  title: String(data.title).trim(),
  position: String(data.position).trim(),
  description: String(data.description).trim(),
  requirements: String(data.requirements).trim(),
  job_type: data.job_type,
  location: String(data.location).trim(),
  benefits: data.benefits ? String(data.benefits).trim() : '',
  application_method: String(data.application_method).trim(),
  deadline: new Date(data.deadline)
});

// 1. Đăng tin tuyển dụng.
// Tin được công khai ngay sau khi kiểm tra hợp lệ.
const dangTinTuyenDung = async (req, res) => {
  try {
    if (!kiemTraQuyenDangTin(req.user)) {
      return res.status(403).json({
        message:
          'Bạn cần được xác minh là cựu sinh viên hoặc nhà tuyển dụng trước khi đăng tin.'
      });
    }

    const loiDuLieu = kiemTraDuLieuTin(req.body);

    if (loiDuLieu) {
      return res.status(400).json({ message: loiDuLieu });
    }

    const tinMoi = await JobPosting.create({
      creator_id: req.user.id,
      ...layDuLieuTin(req.body),
      status: 'Published'
    });

    return res.status(201).json({
      message: 'Đăng tin tuyển dụng thành công. Tin của bạn đã được công khai.',
      job: tinMoi
    });

  } catch (error) {
    console.error('Lỗi đăng tin tuyển dụng:', error);

    return res.status(500).json({
      message: 'Không thể đăng tin tuyển dụng.'
    });
  }
};

// 2. Danh sách tin đang công khai.
const layDanhSachTin = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      100
    );

    const filter = {
      status: { $in: ['Published', 'Approved'] },
      deadline: { $gt: new Date() }
    };

    const [jobs, total] = await Promise.all([
      JobPosting.find(filter)
        .populate('creator_id', 'email roles')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      JobPosting.countDocuments(filter)
    ]);

    return res.json({
      data: jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Lỗi lấy danh sách tin:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách việc làm.'
    });
  }
};

// 3. Chi tiết tin đang công khai.
const layChiTietTin = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: 'ID tin tuyển dụng không hợp lệ.'
      });
    }

    const job = await JobPosting.findOne({
      _id: jobId,
      status: { $in: ['Published', 'Approved'] },
      deadline: { $gt: new Date() }
    }).populate('creator_id', 'email roles');

    if (!job) {
      return res.status(404).json({
        message: 'Tin tuyển dụng không tồn tại, đã hết hạn hoặc không còn công khai.'
      });
    }

    return res.json({ job });

  } catch (error) {
    console.error('Lỗi lấy chi tiết tin:', error);

    return res.status(500).json({
      message: 'Không thể lấy chi tiết tin tuyển dụng.'
    });
  }
};

// 4. Người đăng xem các tin của mình.
const layTinCuaToi = async (req, res) => {
  try {
    const jobs = await JobPosting.find({
      creator_id: req.user.id
    }).sort({ createdAt: -1 });

    return res.json({ data: jobs });

  } catch (error) {
    console.error('Lỗi lấy tin của người dùng:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách tin của bạn.'
    });
  }
};

// 5. Admin xem danh sách tin để giám sát.
// Có thể lọc theo trạng thái bằng query ?status=Hidden
const layDanhSachTinQuanLy = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const cacTrangThaiHopLe = [
      'Published',
      'Hidden',
      'Removed',
      'Closed',
      'Pending',
      'Approved',
      'Rejected'
    ];

    const filter = {};

    if (req.query.status) {
      if (!cacTrangThaiHopLe.includes(req.query.status)) {
        return res.status(400).json({
          message: 'Trạng thái lọc không hợp lệ.'
        });
      }

      filter.status = req.query.status;
    }

    const [jobs, total] = await Promise.all([
      JobPosting.find(filter)
        .populate('creator_id', 'email roles')
        .populate('moderated_by', 'email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      JobPosting.countDocuments(filter)
    ]);

    return res.json({
      data: jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Lỗi lấy danh sách tin quản lý:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách tin tuyển dụng.'
    });
  }
};

// 6. Admin giám sát: ẩn, gỡ hoặc khôi phục tin.

// 6. Admin ẩn, yêu cầu chỉnh sửa, gỡ hoặc khôi phục tin.
const capNhatTrangThaiTin = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { status, reason, action } = req.body;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: 'ID tin tuyển dụng không hợp lệ.'
      });
    }

    if (!['Published', 'Hidden', 'Removed'].includes(status)) {
      return res.status(400).json({
        message: 'Thao tác quản lý tin không hợp lệ.'
      });
    }

    if (
      status === 'Hidden' &&
      !['Hide', 'RequestRevision'].includes(action)
    ) {
      return res.status(400).json({
        message: 'Vui lòng chọn ẩn tin hoặc yêu cầu chỉnh sửa.'
      });
    }

    const lyDo = String(reason || '').trim();

    if (['Hidden', 'Removed'].includes(status) && !lyDo) {
      return res.status(400).json({
        message: 'Vui lòng nhập lý do xử lý tin tuyển dụng.'
      });
    }

    if (lyDo.length > 1000) {
      return res.status(400).json({
        message: 'Lý do xử lý không được vượt quá 1000 ký tự.'
      });
    }

    const job = await JobPosting.findById(jobId);

    if (!job) {
      return res.status(404).json({
        message: 'Không tìm thấy tin tuyển dụng.'
      });
    }

    if (job.status === 'Removed') {
      return res.status(400).json({
        message: 'Tin đã bị gỡ và không thể khôi phục.'
      });
    }

    if (status === 'Published') {
      if (job.status !== 'Hidden') {
        return res.status(400).json({
          message: 'Chỉ có thể khôi phục tin đang bị ẩn.'
        });
      }

      if (job.moderation_action === 'RequestRevision') {
        return res.status(400).json({
          message:
            'Tin đang được yêu cầu chỉnh sửa. Người đăng phải chỉnh sửa và gửi lại trước khi công khai.'
        });
      }
    }

    job.status = status;
    job.moderation_reason = status === 'Published' ? '' : lyDo;
    job.moderation_action =
      status === 'Hidden' ? action : null;
    job.moderated_by = req.user.id;
    job.moderated_at = new Date();
    job.version += 1;

    await job.save();
    console.log('=== KIỂM TRA XỬ LÝ TIN ===');
    console.log({
      jobId: String(job._id),
      creatorId: String(job.creator_id),
      status: job.status,
      action: action,
      moderation_action: job.moderation_action
    });

    let message = 'Đã cập nhật tin tuyển dụng thành công.';

    if (status === 'Hidden' && action === 'Hide') {
      message = 'Đã tạm ẩn tin tuyển dụng để kiểm tra.';
    } else if (
      status === 'Hidden' &&
      action === 'RequestRevision'
    ) {
      message = 'Đã yêu cầu người đăng chỉnh sửa tin tuyển dụng.';
    } else if (status === 'Removed') {
      message = 'Đã gỡ tin tuyển dụng khỏi hệ thống công khai.';
    } else if (status === 'Published') {
      message = 'Đã khôi phục và công khai tin tuyển dụng.';
    }

    // Gửi thông báo cho người đăng.
    try {
      let title = '';
      let notificationMessage = '';

      if (status === 'Hidden' && action === 'Hide') {
        title = 'Tin tuyển dụng đã bị ẩn';
        notificationMessage =
          `Tin "${job.title}" đã tạm thời bị ẩn. Lý do: ${lyDo}`;
      } else if (
        status === 'Hidden' &&
        action === 'RequestRevision'
      ) {
        title = 'Tin tuyển dụng cần được chỉnh sửa';
        notificationMessage =
          `Tin "${job.title}" cần được chỉnh sửa và gửi lại. Lý do: ${lyDo}`;
      } else if (status === 'Removed') {
        title = 'Tin tuyển dụng đã bị gỡ';
        notificationMessage =
          `Tin "${job.title}" đã bị gỡ khỏi hệ thống. Lý do: ${lyDo}`;
      } else if (status === 'Published') {
        title = 'Tin tuyển dụng đã được khôi phục';
        notificationMessage =
          `Tin "${job.title}" đã được Admin khôi phục và công khai trở lại.`;
      }

      if (title) {
        const newNotification = await Notification.create({
          recipient_id: job.creator_id,
          sender_id: req.user.id,
          type: 'JobModeration',
          title,
          message: notificationMessage,
          related_job: job._id,
          is_read: false
        });

        console.log('ĐÃ TẠO THÔNG BÁO:', {
          notificationId: String(newNotification._id),
          recipientId: String(newNotification.recipient_id),
          type: newNotification.type
        });
      }
    } catch (notificationError) {
      // Không để lỗi thông báo làm ảnh hưởng thao tác quản lý tin.
      console.error(
        'Không thể tạo thông báo xử lý tin tuyển dụng:',
        notificationError
      );
    }

    return res.json({ message, job });

  } catch (error) {
    console.error('Lỗi cập nhật trạng thái tin:', error);

    return res.status(500).json({
      message: 'Không thể cập nhật trạng thái tin tuyển dụng.'
    });
  }
};


// 7. Người đăng chỉnh sửa và gửi lại tin được Admin yêu cầu.
const guiTinYeuCauChinhSua = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: 'ID tin tuyển dụng không hợp lệ.'
      });
    }

    const loiDuLieu = kiemTraDuLieuTin(req.body);

    if (loiDuLieu) {
      return res.status(400).json({
        message: loiDuLieu
      });
    }

    const job = await JobPosting.findOne({
      _id: jobId,
      creator_id: req.user.id
    });

    if (!job) {
      return res.status(404).json({
        message: 'Không tìm thấy tin tuyển dụng thuộc tài khoản của bạn.'
      });
    }

    if (
      job.status !== 'Hidden' ||
      job.moderation_action !== 'RequestRevision'
    ) {
      return res.status(400).json({
        message:
          'Tin này không ở trạng thái được yêu cầu chỉnh sửa.'
      });
    }

    Object.assign(job, layDuLieuTin(req.body));

    job.status = 'Published';
    job.moderation_action = null;
    job.moderation_reason = '';
    job.version += 1;

    await job.save();
         
    return res.json({
      message:
        'Tin đã được cập nhật và công khai trở lại thành công.',
      job
    });

  } catch (error) {
    console.error('Lỗi gửi lại tin tuyển dụng:', error);

    return res.status(500).json({
      message: 'Không thể gửi lại tin tuyển dụng.'
    });
  }
};

// 7. Người đăng chủ động đóng tin của mình.
const dongTinTuyenDung = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: 'ID tin tuyển dụng không hợp lệ.'
      });
    }

    const job = await JobPosting.findOne({
      _id: jobId,
      creator_id: req.user.id
    });

    if (!job) {
      return res.status(404).json({
        message: 'Không tìm thấy tin tuyển dụng thuộc tài khoản của bạn.'
      });
    }

    if (!['Published', 'Approved'].includes(job.status)) {
      return res.status(400).json({
        message: 'Tin tuyển dụng hiện không thể đóng.'
      });
    }

    job.status = 'Closed';
    job.version += 1;

    await job.save();

    return res.json({
      message: 'Bạn đã đóng tin tuyển dụng thành công.',
      job
    });

  } catch (error) {
    console.error('Lỗi đóng tin tuyển dụng:', error);

    return res.status(500).json({
      message: 'Không thể đóng tin tuyển dụng.'
    });
  }
};

module.exports = {
  dangTinTuyenDung,
  layDanhSachTin,
  layChiTietTin,
  layTinCuaToi,
  layDanhSachTinQuanLy,
    capNhatTrangThaiTin,
  guiTinYeuCauChinhSua,
  dongTinTuyenDung,

  // Giữ alias tạm thời để tránh lỗi nếu nơi khác còn import tên cũ.
  layDanhSachChoDuyet: layDanhSachTinQuanLy
};