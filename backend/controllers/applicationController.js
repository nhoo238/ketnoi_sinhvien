const mongoose = require('mongoose');
const Application = require('../models/ApplicationModel');
const JobPosting = require('../models/JobModel');
const Notification = require('../models/NotificationModel');
const fs = require('fs');
const path = require('path');

// 1. Sinh viên hoặc Cựu sinh viên nộp hồ sơ.
const nopHoSo = async (req, res) => {
  try {
    const { job_id, cover_letter } = req.body;

    if (!mongoose.isValidObjectId(job_id)) {
      return res.status(400).json({
        message: 'Mã tin tuyển dụng không hợp lệ.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: 'Vui lòng chọn tệp CV để ứng tuyển.'
      });
    }

    const job = await JobPosting.findById(job_id);

    if (!job) {
      return res.status(404).json({
        message: 'Không tìm thấy tin tuyển dụng.'
      });
    }

    if (!['Published', 'Approved'].includes(job.status)) {
      return res.status(400).json({
        message: 'Tin tuyển dụng hiện không nhận hồ sơ ứng tuyển.'
      });
    }

    if (!job.deadline || new Date(job.deadline) <= new Date()) {
      return res.status(400).json({
        message: 'Tin tuyển dụng đã hết hạn ứng tuyển.'
      });
    }

    const daNop = await Application.findOne({
      job_id,
      student_id: req.user.id
    });

    if (daNop) {
      return res.status(409).json({
        message: 'Bạn đã nộp hồ sơ vào vị trí này rồi.'
      });
    }

    const hoSoMoi = await Application.create({
      job_id,
      student_id: req.user.id,
      cv_url: `uploads/cvs/${req.file.filename}`,
      cover_letter: cover_letter
        ? String(cover_letter).trim()
        : '',
      status: 'Submitted'
    });

    return res.status(201).json({
      message: 'Nộp hồ sơ ứng tuyển thành công!',
      application: hoSoMoi
    });

  } catch (error) {
    console.error('Lỗi nộp hồ sơ:', error);

    // Xóa CV nếu tải lên thành công nhưng lưu hồ sơ thất bại.
    if (req.file) {
      fs.unlink(
        req.file.path,
        (unlinkError) => {
          if (unlinkError) {
            console.error('Không thể xóa CV:', unlinkError);
          }
        }
      );
    }

    return res.status(500).json({
      message: 'Không thể nộp hồ sơ ứng tuyển.'
    });
  }
};

    

// 2. Sinh viên hoặc Cựu sinh viên xem hồ sơ đã nộp.
const layHoSoCuaToi = async (req, res) => {
  try {
    const danhSach = await Application.find({
      student_id: req.user.id
    })
      .populate(
        'job_id',
        'title position location job_type status deadline'
      )
      .sort({ createdAt: -1 });

    return res.json({
      data: danhSach
    });

  } catch (error) {
    console.error('Lỗi lấy hồ sơ của người dùng:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách hồ sơ ứng tuyển.'
    });
  }
};

// 3. Người đăng tin hoặc Admin xem hồ sơ theo tin tuyển dụng.
const layHoSoTheoTinTuyenDung = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: 'Mã tin tuyển dụng không hợp lệ.'
      });
    }

    const job = await JobPosting.findById(jobId);

    if (!job) {
      return res.status(404).json({
        message: 'Không tìm thấy tin tuyển dụng.'
      });
    }

    const laChuTin =
      job.creator_id.toString() === req.user.id;

    const laAdmin =
      Array.isArray(req.user.roles) &&
      req.user.roles.includes('Admin');

    if (!laChuTin && !laAdmin) {
      return res.status(403).json({
        message: 'Bạn không có quyền xem hồ sơ của tin này.'
      });
    }

    const danhSachHoSo = await Application.find({
      job_id: jobId
    })
     .populate('student_id', 'full_name email roles')
      .populate('job_id', 'title position location')
      .sort({ createdAt: -1 });

    return res.json({
      job,
      data: danhSachHoSo
    });

  } catch (error) {
    console.error('Lỗi lấy hồ sơ theo tin:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách ứng viên.'
    });
  }
};


// 4. Cập nhật trạng thái hồ sơ và gửi thông báo cho ứng viên.
const capNhatTrangThaiHoSo = async (req, res) => {
  try {
    const { appId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(appId)) {
      return res.status(400).json({
        message: 'Mã hồ sơ ứng tuyển không hợp lệ.'
      });
    }

    const cacTrangThaiXuLy = [
      'Reviewing',
      'Accepted',
      'Rejected'
    ];

    if (![...cacTrangThaiXuLy, 'Withdrawn'].includes(status)) {
      return res.status(400).json({
        message: 'Trạng thái hồ sơ không hợp lệ.'
      });
    }

    const hoSo = await Application.findById(appId)
      .populate('job_id');

    if (!hoSo || !hoSo.job_id) {
      return res.status(404).json({
        message: 'Không tìm thấy hồ sơ ứng tuyển.'
      });
    }

    const laUngVien =
      hoSo.student_id.toString() === req.user.id;

    const laChuTin =
      hoSo.job_id.creator_id.toString() === req.user.id;

    // Ứng viên chỉ được rút hồ sơ của chính mình.
    if (status === 'Withdrawn') {
      if (!laUngVien) {
        return res.status(403).json({
          message: 'Bạn không có quyền rút hồ sơ này.'
        });
      }

      if (['Accepted', 'Rejected'].includes(hoSo.status)) {
        return res.status(400).json({
          message: 'Hồ sơ đã có kết quả xử lý, không thể rút.'
        });
      }
    } else {
      // Chỉ chủ tin được quyết định kết quả ứng tuyển.
      if (!laChuTin) {
        return res.status(403).json({
          message: 'Chỉ người đăng tin mới có quyền xử lý hồ sơ này.'
        });
      }

      if (hoSo.status === 'Withdrawn') {
        return res.status(400).json({
          message: 'Hồ sơ đã được ứng viên rút.'
        });
      }
    }

    // Lưu trạng thái cũ để tránh gửi thông báo trùng.
    const trangThaiCu = hoSo.status;

    hoSo.status = status;
    await hoSo.save();

    // Chỉ tạo thông báo khi chủ tin thực sự thay đổi trạng thái.
    if (
      status !== 'Withdrawn' &&
      status !== trangThaiCu
    ) {
      const thongBaoTheoTrangThai = {
        Reviewing: {
          title: 'Hồ sơ đang được xem xét',
          message: `Hồ sơ ứng tuyển vị trí "${hoSo.job_id.title}" của bạn đang được nhà tuyển dụng xem xét.`
        },
        Accepted: {
          title: 'Chúc mừng! Hồ sơ được chấp nhận',
          message: `Hồ sơ ứng tuyển vị trí "${hoSo.job_id.title}" của bạn đã được chấp nhận.`
        },
        Rejected: {
          title: 'Cập nhật kết quả ứng tuyển',
          message: `Rất tiếc, hồ sơ ứng tuyển vị trí "${hoSo.job_id.title}" của bạn chưa được nhà tuyển dụng lựa chọn.`
        }
      };

      const noiDung = thongBaoTheoTrangThai[status];

      // Lỗi tạo thông báo không làm mất kết quả cập nhật hồ sơ.
      try {
        await Notification.create({
          recipient_id: hoSo.student_id,
          sender_id: req.user.id,
          type: 'ApplicationStatus',
          title: noiDung.title,
          message: noiDung.message,
          related_application: hoSo._id,
          related_job: hoSo.job_id._id,
          is_read: false
        });
      } catch (notificationError) {
        console.error(
          'Lỗi tạo thông báo ứng tuyển:',
          notificationError
        );
      }
    }

    return res.json({
      message: 'Cập nhật trạng thái hồ sơ thành công.',
      application: hoSo
    });

  } catch (error) {
    console.error('Lỗi cập nhật trạng thái hồ sơ:', error);

    return res.status(500).json({
      message: 'Không thể cập nhật trạng thái hồ sơ.'
    });
  }
};


// 5. Người nộp hồ sơ hoặc chủ tin tuyển dụng được tải CV.
const taiCVUngVien = async (req, res) => {
  try {
    const { appId } = req.params;

    if (!mongoose.isValidObjectId(appId)) {
      return res.status(400).json({
        message: 'Mã hồ sơ không hợp lệ.'
      });
    }

    const hoSo = await Application.findById(appId)
      .populate('job_id', 'creator_id');

    if (!hoSo || !hoSo.job_id) {
      return res.status(404).json({
        message: 'Không tìm thấy hồ sơ ứng tuyển.'
      });
    }

    const laUngVien =
      hoSo.student_id.toString() === req.user.id;

    const laChuTin =
      hoSo.job_id.creator_id.toString() === req.user.id;

    if (!laUngVien && !laChuTin) {
      return res.status(403).json({
        message: 'Bạn không có quyền tải CV này.'
      });
    }

    const fileName = path.basename(hoSo.cv_url || '');

    if (!fileName) {
      return res.status(404).json({
        message: 'Không tìm thấy tệp CV.'
      });
    }

    const cvDirectory = path.resolve(
      __dirname,
      '../uploads/cvs'
    );

    const filePath = path.resolve(cvDirectory, fileName);

    if (!filePath.startsWith(cvDirectory + path.sep)) {
      return res.status(403).json({
        message: 'Đường dẫn tệp không hợp lệ.'
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: 'Tệp CV không còn tồn tại trên máy chủ.'
      });
    }

    return res.download(filePath, fileName);

  } catch (error) {
    console.error('Lỗi tải CV:', error);

    return res.status(500).json({
      message: 'Không thể tải CV.'
    });
  }
};

module.exports = {
  nopHoSo,
  layHoSoCuaToi,
  layHoSoTheoTinTuyenDung,
  capNhatTrangThaiHoSo,
  taiCVUngVien
};