
const mongoose = require('mongoose');
const Notification = require('../models/NotificationModel');

// 1. Lấy danh sách thông báo của người dùng.
const layDanhSachThongBao = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient_id: req.user.id
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('sender_id', 'full_name')
      .populate('related_job', 'title');

    return res.json({
      message: 'Lấy danh sách thông báo thành công.',
      notifications
    });
  } catch (error) {
    console.error('Lỗi lấy thông báo:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách thông báo.'
    });
  }
};

// 2. Đếm thông báo chưa đọc.
const demThongBaoChuaDoc = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient_id: req.user.id,
      is_read: false
    });

    return res.json({
      unread_count: count
    });
  } catch (error) {
    console.error('Lỗi đếm thông báo:', error);

    return res.status(500).json({
      message: 'Không thể đếm thông báo chưa đọc.'
    });
  }
};

// 3. Đánh dấu một thông báo đã đọc.
const danhDauDaDoc = async (req, res) => {
  try {
    const { notificationId } = req.params;

    if (!mongoose.isValidObjectId(notificationId)) {
      return res.status(400).json({
        message: 'Mã thông báo không hợp lệ.'
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        recipient_id: req.user.id
      },
      {
        is_read: true
      },
      {
        new: true
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: 'Không tìm thấy thông báo.'
      });
    }

    return res.json({
      message: 'Đã đánh dấu thông báo là đã đọc.',
      notification
    });
  } catch (error) {
    console.error('Lỗi cập nhật thông báo:', error);

    return res.status(500).json({
      message: 'Không thể cập nhật thông báo.'
    });
  }
};

// 4. Đánh dấu tất cả thông báo đã đọc.
const danhDauTatCaDaDoc = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient_id: req.user.id,
        is_read: false
      },
      {
        is_read: true
      }
    );

    return res.json({
      message: 'Đã đánh dấu tất cả thông báo là đã đọc.'
    });
  } catch (error) {
    console.error('Lỗi cập nhật tất cả thông báo:', error);

    return res.status(500).json({
      message: 'Không thể cập nhật thông báo.'
    });
  }
};

module.exports = {
  layDanhSachThongBao,
  demThongBaoChuaDoc,
  danhDauDaDoc,
  danhDauTatCaDaDoc
};
