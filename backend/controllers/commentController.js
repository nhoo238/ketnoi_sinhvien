
const mongoose = require('mongoose');
const Comment = require('../models/CommentModel');
const Post = require('../models/PostModel');

// Chuẩn hóa bình luận theo quyền của người đang xem.
const chuanHoaBinhLuanCongKhai = (comment, currentUser = null) => {
  const binhLuan = comment.toObject();

  const authorId = binhLuan.author_id?._id
    ? binhLuan.author_id._id.toString()
    : binhLuan.author_id?.toString();

  const laChuBinhLuan = Boolean(
    currentUser && authorId === currentUser.id
  );

  const laAdmin = Boolean(
    currentUser?.roles?.includes('Admin')
  );

  // Người dùng thông thường không được biết danh tính
  // thật của người viết bình luận ẩn danh.
  if (binhLuan.isAnonymous && !laAdmin && binhLuan.author_id) {
    const vaiTro = Array.isArray(binhLuan.author_id.roles)
      ? binhLuan.author_id.roles
      : [];

    binhLuan.author_id = {
      full_name: 'Thành viên ẩn danh',
      roles: vaiTro
    };
  }

  // Chỉ là cờ quyền sở hữu, không tiết lộ danh tính.
  binhLuan.isMine = laChuBinhLuan;

  return binhLuan;
};

// Lấy danh sách bình luận của một bài viết.
const layDanhSachBinhLuan = async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({
        message: 'ID bài viết không hợp lệ.'
      });
    }

    const post = await Post.findOne({
      _id: postId,
      status: 'Approved'
    });

    if (!post) {
      return res.status(404).json({
        message: 'Không tìm thấy bài viết.'
      });
    }

    const comments = await Comment.find({
      post_id: postId,
      status: 'Active'
    })
      .populate('author_id', 'full_name avatar roles')
      .sort({ createdAt: 1 });

    return res.json({
      data: comments.map((comment) =>
        chuanHoaBinhLuanCongKhai(comment, req.user)
      )
    });
  } catch (error) {
    console.error('Lỗi lấy bình luận:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách bình luận.'
    });
  }
};

// Tạo bình luận hoặc trả lời bình luận.
const taoBinhLuan = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, isAnonymous, parent_id } = req.body;

    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({
        message: 'ID bài viết không hợp lệ.'
      });
    }

    const post = await Post.findOne({
      _id: postId,
      status: 'Approved'
    });

    if (!post) {
      return res.status(404).json({
        message: 'Không tìm thấy bài viết hoặc bài viết chưa được duyệt.'
      });
    }

    if (!content || !String(content).trim()) {
      return res.status(400).json({
        message: 'Vui lòng nhập nội dung bình luận.'
      });
    }

    if (String(content).trim().length > 3000) {
      return res.status(400).json({
        message: 'Bình luận không được vượt quá 3.000 ký tự.'
      });
    }

    if (
      isAnonymous !== undefined &&
      typeof isAnonymous !== 'boolean'
    ) {
      return res.status(400).json({
        message: 'Lựa chọn ẩn danh không hợp lệ.'
      });
    }

    let parentCommentId = null;

    if (parent_id) {
      if (!mongoose.isValidObjectId(parent_id)) {
        return res.status(400).json({
          message: 'ID bình luận gốc không hợp lệ.'
        });
      }

      const parentComment = await Comment.findOne({
        _id: parent_id,
        post_id: postId,
        status: 'Active'
      });

      if (!parentComment) {
        return res.status(404).json({
          message: 'Không tìm thấy bình luận cần trả lời.'
        });
      }

      parentCommentId = parentComment._id;
    }

    const comment = await Comment.create({
      post_id: postId,
      author_id: req.user.id,
      content: String(content).trim(),
      isAnonymous: isAnonymous === true,
      parent_id: parentCommentId,
      status: 'Active'
    });

    const commentWithAuthor = await Comment.findById(comment._id)
      .populate('author_id', 'full_name avatar roles');

    return res.status(201).json({
      message: 'Đã đăng bình luận thành công.',
      data: chuanHoaBinhLuanCongKhai(commentWithAuthor, req.user)
    });
  } catch (error) {
    console.error('Lỗi tạo bình luận:', error);

    return res.status(500).json({
      message: 'Không thể đăng bình luận.'
    });
  }
};

// Xóa bình luận của mình hoặc ẩn bình luận với quyền Admin.
// Lấy toàn bộ bình luận con, kể cả nhiều cấp trả lời.
const layTatCaBinhLuanCon = async (commentId) => {
  const danhSachId = [commentId];
  let idCha = [commentId];

  while (idCha.length > 0) {
    const binhLuanCon = await Comment.find({
      parent_id: { $in: idCha }
    }).select('_id');

    const idMoi = binhLuanCon.map((item) => item._id);

    if (idMoi.length === 0) break;

    danhSachId.push(...idMoi);
    idCha = idMoi;
  }

  return danhSachId;
};

// Xóa bình luận của mình hoặc ẩn bình luận với quyền Admin.
const xoaBinhLuan = async (req, res) => {
  try {
    const { commentId } = req.params;

    if (!mongoose.isValidObjectId(commentId)) {
      return res.status(400).json({
        message: 'ID bình luận không hợp lệ.'
      });
    }

    const comment = await Comment.findById(commentId);

    if (!comment || comment.status !== 'Active') {
      return res.status(404).json({
        message: 'Không tìm thấy bình luận đang hoạt động.'
      });
    }

    const laAdmin = req.user.roles.includes('Admin');
    const laTacGia = comment.author_id.toString() === req.user.id;

    if (!laAdmin && !laTacGia) {
      return res.status(403).json({
        message: 'Bạn không có quyền xóa bình luận này.'
      });
    }

    const tatCaId = await layTatCaBinhLuanCon(comment._id);

    if (laAdmin) {
      await Comment.updateMany(
        { _id: { $in: tatCaId } },
        {
          $set: {
            status: 'Hidden',
            moderated_by: req.user.id,
            moderated_at: new Date()
          }
        }
      );

      return res.json({
        message: 'Admin đã ẩn bình luận và các câu trả lời thành công.'
      });
    }

    await Comment.deleteMany({
      _id: { $in: tatCaId }
    });

    return res.json({
      message: 'Đã xóa bình luận và các câu trả lời thành công.'
    });
  } catch (error) {
    console.error('Lỗi xóa bình luận:', error);

    return res.status(500).json({
      message: 'Không thể xóa bình luận.'
    });
  }
};

module.exports = {
  layDanhSachBinhLuan,
  taoBinhLuan,
  xoaBinhLuan
};
