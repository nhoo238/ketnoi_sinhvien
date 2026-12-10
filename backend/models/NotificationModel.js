const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    sender_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    type: {
      type: String,
         enum: [
        'ApplicationStatus',
        'NewApplication',
        'JobModeration',
        'System'
      ],
      default: 'System',
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    related_application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null
    },

    related_job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobPosting',
      default: null
    },

    is_read: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.index({
  recipient_id: 1,
  is_read: 1,
  createdAt: -1
});

module.exports = mongoose.model(
  'Notification',
  notificationSchema
);