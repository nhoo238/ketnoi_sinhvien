
const mongoose = require('mongoose');

const alumniVerificationSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    student_code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },

    full_name: {
      type: String,
      required: true,
      trim: true
    },

    major: {
      type: String,
      required: true,
      trim: true
    },

    cohort: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending',
      required: true
    },

    verification_method: {
      type: String,
      enum: ['Automatic', 'Manual'],
      default: null
    },

    alumni_record_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AlumniRecord',
      default: null
    },

    reviewed_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    reviewed_at: {
      type: Date,
      default: null
    },

    rejection_reason: {
      type: String,
      default: null,
      trim: true
    }
  },
  {
    timestamps: true,
    collection: 'alumni_verifications'
  }
);

// Mỗi tài khoản chỉ có một yêu cầu đang chờ xử lý.
alumniVerificationSchema.index(
  { user_id: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Pending' }
  }
);

// Một mã sinh viên chỉ được xác minh cho một tài khoản.
alumniVerificationSchema.index(
  { student_code: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Verified' }
  }
);

// Hỗ trợ tra cứu lịch sử theo tài khoản.
alumniVerificationSchema.index({ user_id: 1, createdAt: -1 });

module.exports = mongoose.model(
  'AlumniVerification',
  alumniVerificationSchema
);
