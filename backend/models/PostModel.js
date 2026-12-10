
const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    author_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000
    },

        isAnonymous: {
      type: Boolean,
      default: false
    },

    images: {
      type: [String],
      default: []
    },

    category: {
      type: String,
      enum: [
        'Experience',
        'Career',
        'Study',
        'Recruitment',
        'Other'
      ],
      default: 'Other'
    },

    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Hidden'],
      default: 'Pending',
      index: true
    },

    rejection_reason: {
      type: String,
      trim: true,
      maxlength: 1000,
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

    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  {
    timestamps: true,
    collection: 'posts'
  }
);

postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ author_id: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
