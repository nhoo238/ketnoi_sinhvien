const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  creator_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },

  position: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    required: true
  },

  requirements: {
    type: String,
    required: true
  },

  job_type: {
    type: String,
    enum: ['Internship', 'Full-time', 'Part-time'],
    required: true
  },

  location: {
    type: String,
    required: true
  },

  benefits: {
    type: String,
    default: ''
  },

  application_method: {
    type: String,
    required: true
  },

  deadline: {
    type: Date,
    required: true
  },

  // Published: công khai
  // Hidden: Admin tạm ẩn để kiểm tra
  // Removed: Admin gỡ do vi phạm
  // Closed: người đăng chủ động đóng tin
  // Các trạng thái cũ được giữ để tương thích dữ liệu.
  status: {
    type: String,
    enum: [
      'Published',
      'Hidden',
      'Removed',
      'Closed',
      'Pending',
      'Approved',
      'Rejected'
    ],
    default: 'Published'
  },

  // Phân biệt Admin chỉ ẩn tin hay yêu cầu người đăng chỉnh sửa.
moderation_action: {
  type: String,
  enum: ['Hide', 'RequestRevision', null],
  default: null
},

// Thông tin xử lý vi phạm của Admin.
moderation_reason: {
  type: String,
  default: ''
},

  moderated_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  moderated_at: {
    type: Date,
    default: null
  },

  // Giữ lại các trường cũ để tương thích dữ liệu.
  rejection_reason: {
    type: String,
    default: ''
  },

  approved_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  version: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('JobPosting', jobSchema);