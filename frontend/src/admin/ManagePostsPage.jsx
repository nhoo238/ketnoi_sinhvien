
import React, { useCallback, useEffect, useState } from 'react';
import API from '../services/api';
import { Link } from 'react-router-dom';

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

export default function ManagePostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);
  const [actionType, setActionType] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setPosts([]);

      const endpoint = activeTab === 'approved'
  ? '/admin/posts/approved'
  : '/admin/posts/pending';

const response = await API.get(endpoint);
      const result = response.data?.data;

      setPosts(Array.isArray(result?.posts) ? result.posts : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách bài viết chờ duyệt.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const openModal = (post, action) => {
    setSelectedPost(post);
    setActionType(action);
    setReason('');
    setError('');
    setSuccess('');
  };

  const closeModal = () => {
    if (submitting) return;

    setSelectedPost(null);
    setActionType('');
    setReason('');
  };

  const handleModeration = async () => {
    if (!selectedPost) return;

    if (actionType === 'Rejected' && !reason.trim()) {
      setError('Vui lòng nhập lý do từ chối bài viết.');
      return;
    }

    if (reason.trim().length > 1000) {
      setError('Lý do từ chối không được vượt quá 1000 ký tự.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      await API.patch(
        `/admin/posts/${selectedPost._id}/moderation`,
        {
          status: actionType,
          rejection_reason: reason.trim()
        }
      );

      setSuccess(
        actionType === 'Approved'
          ? 'Đã duyệt bài viết thành công.'
          : 'Đã từ chối bài viết.'
      );

      setSelectedPost(null);
      setActionType('');
      setReason('');

      await fetchPosts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể thực hiện kiểm duyệt bài viết.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Chưa xác định thời gian';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Chưa xác định thời gian';
    }

    return parsedDate.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAuthorRole = (author) => {
    const roles = author?.roles;

    if (!Array.isArray(roles) || roles.length === 0) {
      return 'Thành viên';
    }

    return roles
      .map((role) => roleLabels[role] || role)
      .join(', ');
  };

  return (
    <div className="admin-page manage-posts-page">
      <div className="admin-page-heading">
        <div>
          <h1>Duyệt bài viết cộng đồng</h1>
          <p>
            Kiểm tra và phê duyệt nội dung trước khi hiển thị
            công khai trên cộng đồng Alumni Connect.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-btn"
          onClick={fetchPosts}
          disabled={loading}
        >
          ↻ Làm mới
        </button>
      </div>

      {error && (
        <div className="admin-error">
          <span>!</span>
          {error}
        </div>
      )}

      {success && (
        <div className="admin-success">
          <span>✓</span>
          {success}
        </div>
      )}

      <div className="admin-post-tabs">
  <button
    type="button"
    className={activeTab === 'pending' ? 'active' : ''}
    onClick={() => setActiveTab('pending')}
  >
    Bài viết chờ duyệt
  </button>

  <button
    type="button"
    className={activeTab === 'approved' ? 'active' : ''}
    onClick={() => setActiveTab('approved')}
  >
    Bài viết đã duyệt
  </button>
</div>

      <div className="admin-post-overview">
        <div className="admin-post-overview-icon">
          <span>✎</span>
        </div>

        <div>
          <p>
  {activeTab === 'pending'
    ? 'Bài viết đang chờ duyệt'
    : 'Bài viết đã được duyệt'}
</p>
          <strong>{posts.length}</strong>
        </div>

        <div className="admin-post-overview-note">
          {activeTab === 'pending'
  ? 'Nội dung cần được Admin kiểm tra trước khi công khai.'
  : 'Các bài viết này đã được công khai trên cộng đồng.'}
        </div>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-heading">
          <div>
            <h2>Danh sách bài viết</h2>
            <p>Quản lý nội dung do thành viên gửi lên cộng đồng</p>
          </div>

          <span className="admin-post-count">
            {posts.length} bài viết
          </span>
        </div>

        {loading ? (
          <div className="admin-post-empty">
            <div className="admin-post-empty-icon">⌛</div>
            <h3>Đang tải dữ liệu</h3>
            <p>Vui lòng chờ trong giây lát...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="admin-post-empty">
            <div className="admin-post-empty-icon">✎</div>
            <h3>
              {activeTab === 'pending'
                ? 'Chưa có bài viết chờ duyệt'
                : 'Chưa có bài viết đã duyệt'}
            </h3>

            <p>
              {activeTab === 'pending'
                ? 'Hiện tại không có bài viết nào cần kiểm duyệt. Các bài viết mới gửi lên sẽ xuất hiện tại đây.'
                : 'Hiện tại chưa có bài viết nào được Admin phê duyệt.'}
            </p>

            <button
              type="button"
              className="admin-post-empty-button"
              onClick={fetchPosts}
            >
              ↻ Kiểm tra lại
            </button>
          </div>
        ) : (
          <div className="admin-post-list">
            {posts.map((post) => (
              <article
                className="admin-post-card"
                key={post._id}
              >
                <div className="admin-post-card-header">
                  <div className="admin-post-author">
                    <div className="admin-post-avatar">
                      {post.author_id?.full_name
                        ?.charAt(0)
                        ?.toUpperCase() || 'U'}
                    </div>

                    <div className="admin-post-author-info">
                      <strong>
                        {post.author_id?.full_name || 'Người dùng'}
                      </strong>

                      <span>
                        {getAuthorRole(post.author_id)}
                      </span>

                      <span>
                        {post.author_id?.email || 'Chưa có email'}
                      </span>
                    </div>
                  </div>

                  <span
  className={`admin-post-status ${
    activeTab === 'approved' ? 'approved' : ''
  }`}
>
                  <span className="admin-post-status-dot"></span>
                  {activeTab === 'pending' ? 'Chờ duyệt' : 'Đã duyệt'}
                </span>
                </div>

                <div className="admin-post-divider"></div>

                <div className="admin-post-body">
                  <div className="admin-post-category">
                    {categoryLabels[post.category] || 'Khác'}
                  </div>

                  <h3>{post.title || 'Chưa có tiêu đề'}</h3>

                  <p className="admin-post-content">
                    {post.content || 'Không có nội dung.'}
                  </p>
                </div>

                <div className="admin-post-footer">
                  <span className="admin-post-date">
                    <span>◷</span>
                    {formatDate(post.createdAt)}
                  </span>

                  <div className="admin-post-actions">
  {activeTab === 'pending' ? (
    <>
      <button
        type="button"
        className="admin-action-btn approve"
        onClick={() => openModal(post, 'Approved')}
      >
        ✓ Duyệt bài
      </button>

      <button
        type="button"
        className="admin-action-btn reject"
        onClick={() => openModal(post, 'Rejected')}
      >
        ✕ Từ chối
      </button>
    </>
  ) : (
    <Link
      to={`/community/${post._id}`}
      className="admin-action-btn approve"
    >
      💬 Xem chi tiết / Quản lý bình luận
    </Link>
  )}
</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedPost && (
        <div
          className="admin-post-modal-backdrop"
          onClick={closeModal}
        >
          <div
            className="admin-post-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-post-modal-icon">
              {actionType === 'Approved' ? '✓' : '!'}
            </div>

            <h2>
              {actionType === 'Approved'
                ? 'Xác nhận duyệt bài viết'
                : 'Từ chối bài viết'}
            </h2>

            <p className="admin-post-modal-description">
              {actionType === 'Approved'
                ? 'Bài viết sẽ được hiển thị công khai trong cộng đồng sau khi bạn xác nhận.'
                : 'Vui lòng cung cấp lý do để người đăng biết và chỉnh sửa bài viết.'}
            </p>

            <div className="admin-post-modal-preview">
              <span>NỘI DUNG BÀI VIẾT</span>
              <strong>{selectedPost.title}</strong>
            </div>

            {actionType === 'Rejected' && (
              <div className="admin-post-reason-field">
                <label htmlFor="post-rejection-reason">
                  Lý do từ chối <span>*</span>
                </label>

                <textarea
                  id="post-rejection-reason"
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Nhập lý do từ chối để người đăng có thể chỉnh sửa..."
                  maxLength={1000}
                />

                <div className="admin-post-reason-counter">
                  {reason.length}/1000 ký tự
                </div>
              </div>
            )}

            {error && (
              <div className="admin-error admin-post-modal-error">
                {error}
              </div>
            )}

            <div className="admin-post-modal-actions">
              <button
                type="button"
                className="admin-action-btn cancel"
                onClick={closeModal}
                disabled={submitting}
              >
                Hủy
              </button>

              <button
                type="button"
                className={`admin-action-btn ${
                  actionType === 'Approved' ? 'approve' : 'reject'
                }`}
                onClick={handleModeration}
                disabled={submitting}
              >
                {submitting
                  ? 'Đang xử lý...'
                  : actionType === 'Approved'
                    ? 'Xác nhận duyệt'
                    : 'Xác nhận từ chối'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .manage-posts-page {
          color: #29243d;
        }
          .manage-posts-page .admin-post-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          padding: 6px;
          width: fit-content;
          max-width: 100%;
          background: #eef4fa;
          border-radius: 11px;
        }

        .manage-posts-page .admin-post-tabs button {
          border: none;
          border-radius: 8px;
          padding: 11px 18px;
          background: transparent;
          color: #777386;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .manage-posts-page .admin-post-tabs button:hover {
          color: #356eae;
          background: #edf4fb;
        }

        .manage-posts-page .admin-post-tabs button.active {
          color: #356eae;
          background: white;
          box-shadow: 0 2px 7px rgba(36, 54, 79, 0.08);
        }

        .manage-posts-page .admin-page-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }

        .manage-posts-page .admin-page-heading h1 {
          margin: 0 0 7px;
          font-size: 25px;
        }

        .manage-posts-page .admin-page-heading p {
          margin: 0;
          color: #777386;
          line-height: 1.6;
        }

        .manage-posts-page .admin-refresh-btn,
        .manage-posts-page a.admin-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          background: #eaf2fb;
          color: #356eae;
          text-align: center;
        }

        .manage-posts-page a.admin-action-btn:hover {
          background: #dceaf8;
        }
        .manage-posts-page .admin-action-btn {
          border: 0;
          border-radius: 8px;
          padding: 10px 14px;
          cursor: pointer;
          font-weight: 600;
          transition: 0.2s ease;
        }

        .manage-posts-page .admin-refresh-btn {
          gap: 7px;
          padding: 11px 18px;
          border: 0;
          border-radius: 12px;
          background: #eaf2fb;
          color: #356eae;
          font-size: 14px;
          font-weight: 650;
          cursor: pointer;
          box-shadow: 0 5px 14px rgba(36, 74, 120, 0.12);
          transition: background 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
        }

        .manage-posts-page .admin-refresh-btn:hover {
          background: #dceaf8;
          box-shadow: 0 7px 18px rgba(36, 74, 120, 0.18);
          transform: translateY(-1px);
        }

        .manage-posts-page .admin-refresh-btn:focus-visible {
          outline: 3px solid rgba(36, 74, 120, 0.28);
          outline-offset: 2px;
        }

        .manage-posts-page button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .manage-posts-page .admin-error,
        .manage-posts-page .admin-success {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 12px 15px;
          border-radius: 9px;
          margin-bottom: 15px;
          line-height: 1.5;
        }

        .manage-posts-page .admin-error {
          background: #fff0f0;
          color: #bd3939;
        }

        .manage-posts-page .admin-success {
          background: #e6f7ed;
          color: #16834c;
        }

        .admin-post-overview {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 19px 22px;
          margin-bottom: 20px;
          border: 1px solid #e3ebf3;
          border-radius: 13px;
          background: white;
        }

        .admin-post-overview-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 12px;
          background: #eaf2fb;
          color: #356eae;
          font-size: 23px;
        }

        .admin-post-overview p {
          margin: 0 0 3px;
          color: #777386;
          font-size: 13px;
        }

        .admin-post-overview strong {
          font-size: 25px;
          color: #29243d;
        }

        .admin-post-overview-note {
          margin-left: auto;
          max-width: 360px;
          color: #888395;
          font-size: 14px;
          line-height: 1.5;
          text-align: left;
        }

        .manage-posts-page .admin-table-card {
          background: white;
          border: 1px solid #e3ebf3;
          border-radius: 14px;
          overflow: hidden;
        }

        .manage-posts-page .admin-table-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 20px;
          border-bottom: 1px solid #e8edf3;
        }

        .manage-posts-page .admin-table-heading h2 {
          margin: 0 0 5px;
          font-size: 17px;
        }

        .manage-posts-page .admin-table-heading p {
          margin: 0;
          color: #888395;
          font-size: 13px;
        }

        .admin-post-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 36px;
          padding: 8px 14px;
          border-radius: 20px;
          background: #eaf2fb;
          color: #356eae;
          font-size: 14px;
          font-weight: 700;
          white-space: nowrap;
        }

        .admin-post-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 18px;
        }

        .admin-post-card {
          padding: 19px;
          border: 1px solid #e3ebf3;
          border-radius: 12px;
          background: white;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .admin-post-card:hover {
          border-color: #e3ebf3;
          box-shadow: 0 5px 18px rgba(36, 54, 79, 0.045);
        }

        .admin-post-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
        }

        .admin-post-author {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .admin-post-avatar {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #eaf2fb;
          color: #356eae;
          font-size: 17px;
          font-weight: 700;
        }

        .admin-post-author-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .admin-post-author-info strong {
          color: #29243d;
          font-size: 14px;
        }

        .admin-post-author-info span {
          color: #888395;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .admin-post-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 11px;
          border-radius: 20px;
          background: #fff4df;
          color: #a66c10;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .admin-post-status.approved {
            background: #e6f7ed;
            color: #16834c;
          }

          .admin-post-status.approved .admin-post-status-dot {
            background: #20a464;
          }

        .admin-post-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #d99a2b;
        }

        .admin-post-divider {
          height: 1px;
          margin: 17px 0;
          background: #e8edf3;
        }

        .admin-post-category {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 6px;
          background: #eaf2fb;
          color: #356eae;
          font-size: 11px;
          font-weight: 650;
        }

        .admin-post-body h3 {
          margin: 11px 0 8px;
          color: #29243d;
          font-size: 17px;
          line-height: 1.45;
        }

        .admin-post-content {
          margin: 0;
          color: #777386;
          font-size: 14px;
          line-height: 1.75;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .admin-post-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 19px;
          padding-top: 15px;
          border-top: 1px solid #e8edf3;
        }

        .admin-post-date {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #888395;
          font-size: 12px;
        }

        .admin-post-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .manage-posts-page .admin-action-btn.approve {
          background: #e6f7ed;
          color: #16834c;
        }

        .manage-posts-page a.admin-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          line-height: 1.4;
        }

        .manage-posts-page .admin-action-btn.approve:hover {
          background: #d5f0e0;
        }

        .manage-posts-page .admin-action-btn.reject {
          background: #fff0f0;
          color: #bd3939;
        }

        .manage-posts-page .admin-action-btn.reject:hover {
          background: #ffe1e1;
        }

        .manage-posts-page .admin-action-btn.cancel {
          background: #f0eff4;
          color: #625d70;
        }

        .admin-post-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 270px;
          padding: 35px 22px;
          text-align: center;
        }

        .admin-post-empty-icon {
          width: 62px;
          height: 62px;
          display: grid;
          place-items: center;
          margin-bottom: 15px;
          border-radius: 18px;
          background: #eaf2fb;
          color: #356eae;
          font-size: 28px;
        }

        .admin-post-empty h3 {
          margin: 0 0 8px;
          color: #29243d;
          font-size: 17px;
        }

        .admin-post-empty p {
          max-width: 420px;
          margin: 0;
          color: #888395;
          font-size: 13px;
          line-height: 1.7;
        }

        .admin-post-empty-button {
          margin-top: 18px;
          padding: 9px 15px;
          border: 0;
          border-radius: 8px;
          background: #eaf2fb;
          color: #356eae;
          font-weight: 600;
          cursor: pointer;
        }

        .admin-post-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2000;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(23, 19, 38, 0.55);
        }

        .admin-post-modal {
          width: 100%;
          max-width: 470px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 25px;
          border-radius: 15px;
          background: white;
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.15);
        }

        .admin-post-modal-icon {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          margin-bottom: 15px;
          border-radius: 12px;
          background: #eaf2fb;
          color: #356eae;
          font-size: 21px;
          font-weight: 700;
        }

        .admin-post-modal h2 {
          margin: 0 0 9px;
          color: #29243d;
          font-size: 20px;
        }

        .admin-post-modal-description {
          margin: 0 0 17px;
          color: #777386;
          font-size: 13px;
          line-height: 1.65;
        }

        .admin-post-modal-preview {
          display: flex;
          flex-direction: column;
          gap: 7px;
          padding: 13px;
          border-radius: 9px;
          background: #f7f6fa;
        }

        .admin-post-modal-preview span {
          color: #888395;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .admin-post-modal-preview strong {
          color: #29243d;
          font-size: 14px;
          line-height: 1.5;
        }

        .admin-post-reason-field {
          margin-top: 18px;
        }

        .admin-post-reason-field label {
          display: block;
          margin-bottom: 8px;
          color: #29243d;
          font-size: 13px;
          font-weight: 650;
        }

        .admin-post-reason-field label span {
          color: #bd3939;
        }

        .admin-post-reason-field textarea {
          box-sizing: border-box;
          width: 100%;
          padding: 12px;
          border: 1px solid #ded9e8;
          border-radius: 9px;
          resize: vertical;
          font: inherit;
          font-size: 13px;
          outline: none;
        }

        .admin-post-reason-field textarea:focus {
          border-color: #356eae;
          box-shadow: 0 0 0 3px rgba(36, 74, 120, 0.1);
        }

        .admin-post-reason-counter {
          margin-top: 5px;
          text-align: right;
          color: #888395;
          font-size: 11px;
        }

        .admin-post-modal-error {
          margin-top: 14px;
        }

        .admin-post-modal-actions {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 22px;
        }

        @media (max-width: 700px) {
          .admin-post-overview {
            align-items: flex-start;
          }

          .admin-post-overview-note {
            display: none;
          }

          .admin-post-card-header {
            flex-direction: column;
          }

          .admin-post-footer {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (max-width: 600px) {
        .admin-post-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  padding: 6px;
  width: fit-content;
  max-width: 100%;
  border: 1px solid #e3ebf3;
  border-radius: 11px;
  background: #fff;
}

.admin-post-tabs button {
  padding: 11px 18px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #777386;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s ease;
}

.admin-post-tabs button:hover {
  background: #edf4fb;
  color: #356eae;
}

.admin-post-tabs button.active {
  background: #356eae;
  color: #fff;
  box-shadow: 0 3px 8px rgba(36, 74, 120, 0.18);
}
          .manage-posts-page .admin-page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .manage-posts-page .admin-table-heading {
            align-items: flex-start;
          }

          .admin-post-list {
            padding: 12px;
          }

          .admin-post-card {
            padding: 15px;
          }

          .admin-post-actions {
            width: 100%;
          }

          .admin-post-actions button {
            flex: 1;
          }

          .admin-post-modal {
            padding: 20px;
          }

          .admin-post-modal-actions button {
            flex: 1;
          }
        }
      `}</style>
    </div>
  );
}
