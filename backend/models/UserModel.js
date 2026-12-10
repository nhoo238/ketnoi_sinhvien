
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },

    password_hash: {
      type: String,
      required: true,
      select: false
    },

    // Thông tin hồ sơ cá nhân
    full_name: {
      type: String,
      trim: true,
      maxlength: 150,
      default: ''
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 20,
      default: ''
    },

    avatar: {
      type: String,
      trim: true,
      default: ''
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },

    address: {
      type: String,
      trim: true,
      maxlength: 250,
      default: ''
    },

    // Thông tin dành cho tài khoản nhà tuyển dụng
    company_name: {
      type: String,
      trim: true,
      maxlength: 200,
      default: ''
    },

    company_website: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ''
    },

    company_description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ''
    },

    account_status: {
      type: String,
      enum: ['Active', 'Locked', 'Unverified'],
      default: 'Active'
    },

    roles: {
      type: [{
        type: String,
        enum: ['Student', 'Alumni', 'Recruiter', 'Admin']
      }],
      default: ['Student'],
      validate: {
        validator: function (roles) {
          return Array.isArray(roles) && roles.length > 0;
        },
        message: 'Tài khoản phải có ít nhất một vai trò.'
      }
    },

    // Giữ lại để tương thích mã nguồn cũ.
    // Không dùng trường này làm căn cứ xác minh Alumni.
    is_verified: {
      type: Boolean,
      default: false
    },

    alumni_verification: {
      status: {
        type: String,
        enum: ['NotRequested', 'Pending', 'Verified', 'Rejected'],
        default: 'NotRequested'
      },
      verified_at: Date,
      verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    },

    recruiter_verification: {
      status: {
        type: String,
        enum: ['NotRequested', 'Pending', 'Verified', 'Rejected'],
        default: 'NotRequested'
      },
      verified_at: Date,
      verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rejection_reason: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: ''
      }
    }
  },
  {
    timestamps: true
  }
);

userSchema.index({ roles: 1 });
userSchema.index({ account_status: 1 });

module.exports = mongoose.model('User', userSchema);
