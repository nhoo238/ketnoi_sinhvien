
const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    post_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
      index: true
    },

    author_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },

    // Mỗi bình luận có chế độ ẩn danh riêng.
    isAnonymous: {
      type: Boolean,
      default: false
    },

    // Bình luận trả lời bình luận khác sẽ có parent_id.
    parent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      default: null
    },

    // Bình luận hiển thị ngay sau khi gửi.
    status: {
      type: String,
      enum: ['Active', 'Hidden'],
      default: 'Active',
      index: true
    },

    moderated_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    moderated_at: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    collection: 'comments'
  }
);

commentSchema.index({
  post_id: 1,
  status: 1,
  createdAt: 1
});

commentSchema.index({
  author_id: 1,
  createdAt: -1
});

module.exports = mongoose.model('Comment', commentSchema);
