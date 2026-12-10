
const mongoose = require('mongoose');
const Post = require('../models/PostModel');

// Loại bỏ thông tin nhận dạng của tác giả khi bài viết được đăng ẩn danh.
const chuanHoaBaiVietCongKhai = (post) => {
  const baiViet = post.toObject();

  if (baiViet.isAnonymous && baiViet.author_id) {
    const vaiTro = Array.isArray(baiViet.author_id.roles)
      ? baiViet.author_id.roles
      : [];

    baiViet.author_id = {
      full_name: 'Thành viên ẩn danh',
      roles: vaiTro
    };
  }

  return baiViet;
};

// Danh sách bài viết công khai.
const layDanhSachBaiViet = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );

    const filter = { status: 'Approved' };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author_id', 'full_name avatar roles')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Post.countDocuments(filter)
    ]);

    return res.json({
  data: posts.map(chuanHoaBaiVietCongKhai),
  pagination: {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  }
});

  } catch (error) {
    console.error('Lỗi lấy bài viết:', error);

    return res.status(500).json({
      message: 'Không thể lấy danh sách bài viết.'
    });
  }
};

// Chi tiết bài viết đã duyệt.
const layChiTietBaiViet = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.postId)) {
      return res.status(400).json({
        message: 'ID bài viết không hợp lệ.'
      });
    }

    const post = await Post.findOne({
      _id: req.params.postId,
      status: 'Approved'
    }).populate('author_id', 'full_name avatar roles');

    if (!post) {
      return res.status(404).json({
        message: 'Không tìm thấy bài viết.'
      });
    }

    return res.json({
  data: chuanHoaBaiVietCongKhai(post)
});

  } catch (error) {
    console.error('Lỗi chi tiết bài viết:', error);

    return res.status(500).json({
      message: 'Không thể lấy chi tiết bài viết.'
    });
  }
};

// Tạo bài viết.
const taoBaiViet = async (req, res) => {
  try {
    const {
  title,
  content,
  category,
  images,
  isAnonymous
} = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: 'Vui lòng nhập tiêu đề và nội dung.'
      });
    }

    if (String(title).trim().length > 200) {
      return res.status(400).json({
        message: 'Tiêu đề không được vượt quá 200 ký tự.'
      });
    }

    if (String(content).trim().length > 10000) {
      return res.status(400).json({
        message: 'Nội dung không được vượt quá 10.000 ký tự.'
      });
    }

    const allowedCategories = [
      'Experience',
      'Career',
      'Study',
      'Recruitment',
      'Other'
    ];

    const selectedCategory = category || 'Other';

    if (!allowedCategories.includes(selectedCategory)) {
      return res.status(400).json({
        message: 'Danh mục bài viết không hợp lệ.'
      });
    }

    if (images !== undefined && !Array.isArray(images)) {
      return res.status(400).json({
        message: 'Danh sách hình ảnh không hợp lệ.'
      });
    }

    if (
  isAnonymous !== undefined &&
  typeof isAnonymous !== 'boolean'
) {
  return res.status(400).json({
    message: 'Lựa chọn chế độ ẩn danh không hợp lệ.'
  });
}

const post = await Post.create({
  author_id: req.user.id,
  title: String(title).trim(),
  content: String(content).trim(),
  category: selectedCategory,
  images: images || [],
  isAnonymous: isAnonymous === true,
  status: 'Pending'
});
    return res.status(201).json({
      message: 'Bài viết đã được gửi và đang chờ Admin duyệt.',
      data: post
    });

  } catch (error) {
    console.error('Lỗi tạo bài viết:', error);

    return res.status(500).json({
      message: 'Không thể tạo bài viết.'
    });
  }
};

// Người đăng xem bài viết của mình.
const layBaiVietCuaToi = async (req, res) => {
  try {
    const posts = await Post.find({
      author_id: req.user.id
    }).sort({ createdAt: -1 });

    return res.json({ data: posts });

  } catch (error) {
    console.error('Lỗi lấy bài viết cá nhân:', error);

    return res.status(500).json({
      message: 'Không thể lấy bài viết của bạn.'
    });
  }
};

// Sửa bài viết bị từ chối và gửi duyệt lại.
const capNhatBaiVietBiTuChoi = async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({
        message: 'ID bài viết không hợp lệ.'
      });
    }

    const post = await Post.findOne({
      _id: postId,
      author_id: req.user.id,
      status: 'Rejected'
    });

    if (!post) {
      return res.status(404).json({
        message: 'Không tìm thấy bài viết bị từ chối của bạn.'
      });
    }

const {
  title,
  content,
  category,
  images,
  isAnonymous
} = req.body;
    if (!title || !content) {
      return res.status(400).json({
        message: 'Vui lòng nhập tiêu đề và nội dung.'
      });
    }

    if (
      String(title).trim().length > 200 ||
      String(content).trim().length > 10000
    ) {
      return res.status(400).json({
        message: 'Tiêu đề hoặc nội dung vượt quá giới hạn cho phép.'
      });
    }

    // Kiểm tra lựa chọn ẩn danh
if (
  isAnonymous !== undefined &&
  typeof isAnonymous !== 'boolean'
) {
  return res.status(400).json({
    message: 'Lựa chọn chế độ ẩn danh không hợp lệ.'
  });
}

    if (category !== undefined) {
      const allowedCategories = [
        'Experience',
        'Career',
        'Study',
        'Recruitment',
        'Other'
      ];

      if (!allowedCategories.includes(category)) {
        return res.status(400).json({
          message: 'Danh mục bài viết không hợp lệ.'
        });
      }

      post.category = category;
    }

    if (images !== undefined && !Array.isArray(images)) {
      return res.status(400).json({
        message: 'Danh sách hình ảnh không hợp lệ.'
      });
    }

    post.title = String(title).trim();
    post.content = String(content).trim();
    if (isAnonymous !== undefined) {
  post.isAnonymous = isAnonymous;
}

    if (images !== undefined) {
      post.images = images;
    }

    post.status = 'Pending';
    post.rejection_reason = '';
    post.moderated_by = null;
    post.moderated_at = null;

    await post.save();

    return res.json({
      message: 'Đã cập nhật bài viết và gửi duyệt lại.',
      data: post
    });

  } catch (error) {
    console.error('Lỗi sửa bài viết:', error);

    return res.status(500).json({
      message: 'Không thể cập nhật bài viết.'
    });
  }
};

// Xóa bài viết của chính người đăng.
const xoaBaiViet = async (req, res) => {
  try {
    const post = await Post.findOne({
      _id: req.params.postId,
      author_id: req.user.id
    });

    if (!post) {
      return res.status(404).json({
        message: 'Không tìm thấy bài viết của bạn.'
      });
    }

    await post.deleteOne();

    return res.json({
      message: 'Đã xóa bài viết.'
    });

  } catch (error) {
    console.error('Lỗi xóa bài viết:', error);

    return res.status(500).json({
      message: 'Không thể xóa bài viết.'
    });
  }
};

// Thích hoặc bỏ thích bài viết.
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findOne({
      _id: req.params.postId,
      status: 'Approved'
    });

    if (!post) {
      return res.status(404).json({
        message: 'Không tìm thấy bài viết.'
      });
    }

    const userId = req.user.id;

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userId
    );

    if (alreadyLiked) {
      post.likes.pull(userId);
    } else {
      post.likes.addToSet(userId);
    }

    await post.save();

    return res.json({
      message: alreadyLiked
        ? 'Đã bỏ thích bài viết.'
        : 'Đã thích bài viết.',
      liked: !alreadyLiked,
      totalLikes: post.likes.length
    });

  } catch (error) {
    console.error('Lỗi tương tác bài viết:', error);

    return res.status(500).json({
      message: 'Không thể thực hiện tương tác.'
    });
  }
};

module.exports = {
  layDanhSachBaiViet,
  layChiTietBaiViet,
  taoBaiViet,
  layBaiVietCuaToi,
  capNhatBaiVietBiTuChoi,
  xoaBaiViet,
  toggleLike
};
