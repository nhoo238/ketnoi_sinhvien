
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import postService from '../services/postService';
import useAuth from '../hooks/useAuth';

const categoryLabels = {
  Experience: 'Kinh nghiệm',
  Career: 'Nghề nghiệp',
  Study: 'Học tập',
  Recruitment: 'Tuyển dụng',
  Other: 'Khác'
};

const roleLabels = {
  Student: 'Sinh viên',
  Alumni: 'Cựu sinh viên',
  Recruiter: 'Nhà tuyển dụng',
  Admin: 'Quản trị viên'
};

export default function PostDetailPage() {
  const { postId } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [error, setError] = useState('');
  const [commentError, setCommentError] = useState('');

  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const formatDate = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const layDanhSachBinhLuan = async () => {
    try {
      setCommentsLoading(true);
      setCommentError('');

      const response = await postService.getComments(postId);
      setComments(response.data || []);
    } catch (err) {
      setCommentError(
        err.response?.data?.message ||
        'Không thể tải danh sách bình luận.'
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await postService.getPostById(postId);

        if (isMounted) {
          setPost(response.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Không thể tải nội dung bài viết.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPost();

    return () => {
      isMounted = false;
    };
  }, [postId]);

  useEffect(() => {
    if (post) {
      layDanhSachBinhLuan();
    }
  }, [post, postId]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      setCommentError('Vui lòng nhập nội dung bình luận.');
      return;
    }

    try {
      setSubmitting(true);
      setCommentError('');

      await postService.createComment(postId, {
        content: content.trim(),
        isAnonymous,
        parent_id: replyTo?._id || null
      });

      setContent('');
      setIsAnonymous(false);
      setReplyTo(null);

      await layDanhSachBinhLuan();
    } catch (err) {
      setCommentError(
        err.response?.data?.message ||
        'Không thể gửi bình luận. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
  const isAdmin = user?.roles?.includes('Admin');

  const message = isAdmin
    ? 'Bạn có chắc chắn muốn ẩn bình luận này và các câu trả lời bên dưới?'
    : 'Bạn có chắc chắn muốn xóa bình luận này và các câu trả lời bên dưới?';

  const confirmed = window.confirm(message);

  if (!confirmed) return;

  try {
    setDeletingId(commentId);
    setCommentError('');

    await postService.deleteComment(commentId);

    if (replyTo?._id === commentId) {
      setReplyTo(null);
    }

    await layDanhSachBinhLuan();
  } catch (err) {
    setCommentError(
      err.response?.data?.message ||
      'Không thể thực hiện thao tác.'
    );
  } finally {
    setDeletingId(null);
  }
};

  // Chuyển danh sách bình luận phẳng thành cây bình luận.
  const buildCommentTree = (items) => {
    const map = new Map();

    items.forEach((item) => {
      map.set(item._id, { ...item, replies: [] });
    });

    const roots = [];

    map.forEach((item) => {
      const parentId = item.parent_id?._id || item.parent_id;

      if (parentId && map.has(String(parentId))) {
        map.get(String(parentId)).replies.push(item);
      } else {
        roots.push(item);
      }
    });

    return roots;
  };

  const commentTree = buildCommentTree(comments);

  const renderComment = (comment, level = 0) => {
    const author = comment.author_id || {};
    const anonymous = comment.isAnonymous === true;
    const authorName = anonymous
      ? 'Thành viên ẩn danh'
      : author.full_name || 'Thành viên Alumni Connect';

    const authorRole = author.roles
      ?.map((role) => roleLabels[role] || role)
      .join(', ') || 'Thành viên';

    const isAdmin = user?.roles?.includes('Admin');
const canDelete = comment.isMine === true || isAdmin;

    return (
      <div className="comment-item" key={comment._id}>
        <div className="comment-main">
          <div className={`comment-avatar ${anonymous ? 'anonymous-avatar' : ''}`}>
            {!anonymous && author.avatar ? (
              <img src={author.avatar} alt={authorName} />
            ) : (
              anonymous ? 'Ẩ' : authorName.charAt(0).toUpperCase()
            )}
          </div>

          <div className="comment-body">
            <div className="comment-author-line">
              <strong>{authorName}</strong>
              <span className="comment-role">{authorRole}</span>
              <span className="comment-date">
                {formatDate(comment.createdAt)}
              </span>
            </div>

            <p className="comment-content">{comment.content}</p>

            <div className="comment-actions">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyTo(comment);
                    setContent('');
                    setCommentError('');
                  }}
                >
                  ↩ Trả lời
                </button>
              )}

              {canDelete && (
  <button
    type="button"
    className="comment-delete"
    disabled={deletingId === comment._id}
    onClick={() => handleDeleteComment(comment._id)}
  >
    {deletingId === comment._id
      ? 'Đang xử lý...'
      : isAdmin
        ? 'Ẩn bình luận'
        : 'Xóa'}
  </button>
)}
            </div>
          </div>
        </div>

        {comment.replies?.length > 0 && (
          <div className="comment-replies">
            {comment.replies.map((reply) =>
              renderComment(reply, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="detail-page">
        <div className="detail-container">
          <p>Đang tải bài viết...</p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="detail-page">
        <div className="detail-container">
          <Link to="/community" className="detail-back">
            ← Quay lại cộng đồng
          </Link>

          <div className="detail-empty">
            <h1>Không thể tải nội dung bài viết</h1>
            <p>{error || 'Không tìm thấy bài viết.'}</p>
            <Link to="/community" className="primary-button">
              Khám phá cộng đồng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const author = post.author_id || {};
  const isPostAnonymous = post.isAnonymous === true;

  const authorName = isPostAnonymous
    ? 'Thành viên ẩn danh'
    : author.full_name || 'Người dùng Alumni Connect';

  const authorRole = author.roles
    ?.map((role) => roleLabels[role] || role)
    .join(', ') || 'Thành viên';

  return (
    <div className="detail-page">
      <div className="detail-container">
        <Link to="/community" className="detail-back">
          ← Quay lại cộng đồng
        </Link>

        <article className="detail-post">
          <div className="detail-post-header">
            <div className="community-post-author">
              <div className={`community-avatar ${isPostAnonymous ? 'anonymous-avatar' : ''}`}>
                {isPostAnonymous
                  ? 'Ẩ'
                  : authorName.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{authorName}</strong>
                <small>
                  {authorRole} · {formatDate(post.createdAt)}
                </small>
              </div>
            </div>

            <span className="community-post-category">
              {categoryLabels[post.category] || 'Khác'}
            </span>
          </div>

          <h1>{post.title}</h1>

          <div className="detail-post-content">
            {post.content}
          </div>

          {post.images?.length > 0 && (
            <div className="community-post-images">
              {post.images.map((image, index) => (
                <img
                  key={`${post._id}-${index}`}
                  src={image}
                  alt={`Hình ảnh bài viết ${index + 1}`}
                  loading="lazy"
                />
              ))}
            </div>
          )}

          <div className="community-post-footer">
            <span>💬 {comments.length} bình luận</span>
          </div>
        </article>

        <section className="comment-section">
          <div className="comment-section-heading">
            <div>
              <span className="section-eyebrow">TRAO ĐỔI & KẾT NỐI</span>
              <h2>Bình luận</h2>
              <p>Cùng chia sẻ suy nghĩ và trao đổi với cộng đồng.</p>
            </div>
            <span className="comment-count">{comments.length}</span>
          </div>

          {commentError && (
            <div className="form-error">{commentError}</div>
          )}

          {isAuthenticated ? (
            <form className="comment-form" onSubmit={handleCommentSubmit}>
              {replyTo && (
                <div className="replying-notice">
                  Đang trả lời bình luận của{' '}
                  <strong>
                    {replyTo.isAnonymous
                      ? 'Thành viên ẩn danh'
                      : replyTo.author_id?.full_name || 'Thành viên'}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                  >
                    Hủy trả lời
                  </button>
                </div>
              )}

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  replyTo
                    ? 'Viết câu trả lời của bạn...'
                    : 'Bạn nghĩ gì về bài viết này?'
                }
                rows={4}
                maxLength={3000}
              />

              <div className="comment-form-footer">
                <label className="comment-anonymous-option">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                  />
                  <span>Bình luận ẩn danh</span>
                </label>

                <button
                  type="submit"
                  className="comment-submit"
                  disabled={submitting || !content.trim()}
                >
                  {submitting ? 'Đang gửi...' : 'Gửi bình luận →'}
                </button>
              </div>

              <small className="comment-privacy-note">
                {isAnonymous
                  ? 'Người đọc chỉ thấy vai trò của bạn, không thấy danh tính.'
                  : 'Tên và vai trò của bạn sẽ hiển thị cùng bình luận.'}
              </small>
            </form>
          ) : (
            <div className="comment-login-notice">
              <p>Đăng nhập để tham gia bình luận và chia sẻ ý kiến.</p>
              <Link to="/login" className="primary-button">
                Đăng nhập ngay
              </Link>
            </div>
          )}

          <div className="comment-list">
            {commentsLoading ? (
              <p className="comment-empty">Đang tải bình luận...</p>
            ) : commentTree.length > 0 ? (
              commentTree.map((comment) => renderComment(comment))
            ) : (
              <div className="comment-empty">
                <span>💬</span>
                <strong>Chưa có bình luận nào</strong>
                <p>Hãy là người đầu tiên chia sẻ suy nghĩ của bạn!</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
