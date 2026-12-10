
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reporter_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    target_type: {
      type: String,
      enum: ['Post', 'Comment', 'Job', 'User'],
      required: true
    },

    target_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },

    reason: {
      type: String,
      enum: [
        'Spam',
        'Fraud',
        'Inappropriate',
        'FalseInformation',
        'Other'
      ],
      required: true
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ''
    },

    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Resolved', 'Rejected'],
      default: 'Pending',
      index: true
    },

    admin_note: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ''
    },

    handled_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    handled_at: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    collection: 'reports'
  }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ target_type: 1, target_id: 1 });

module.exports = mongoose.model('Report', reportSchema);
