
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

export default function CommunityPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user, isAuthenticated } = useAuth();

  const [showPostForm, setShowPostForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');

  const [postForm, setPostForm] = useState({
  title: '',
  content: '',
  category: 'Experience',
  isAnonymous: false
});


  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await postService.getPosts({
          page: 1,
          limit: 10
        });

        if (isMounted) {
          setPosts(response.data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Không thể tải bài viết. Vui lòng thử lại.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPosts();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const handlePostSubmit = async (e) => {
    e.preventDefault();

    setFormError('');
    setFormMessage('');

    if (!postForm.title.trim() || !postForm.content.trim()) {
      setFormError('Vui lòng nhập đầy đủ tiêu đề và nội dung.');
      return;
    }

    try {
      setSubmitting(true);

      const response = await postService.createPost({
  title: postForm.title.trim(),
  content: postForm.content.trim(),
  category: postForm.category,
  images: [],
  isAnonymous: postForm.isAnonymous
});

      setFormMessage(
        response.message || 'Bài viết đã được gửi và đang chờ Admin duyệt.'
      );

      setPostForm({
  title: '',
  content: '',
  category: 'Experience',
  isAnonymous: false
});

      setShowPostForm(false);
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
        'Không thể đăng bài viết. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="community-page">
      <section className="community-hero">
        <div className="community-hero-content">
          <span className="section-eyebrow">KHÔNG GIAN KẾT NỐI</span>

          <h1>
            Chia sẻ câu chuyện,
            <br />
            <span>lan tỏa giá trị.</span>
          </h1>

          <p>
            Nơi sinh viên và cựu sinh viên cùng trao đổi kiến thức,
            chia sẻ trải nghiệm học tập và truyền cảm hứng cho nhau.
          </p>

          <Link to="/alumni" className="primary-button">
            Khám phá cộng đồng <span>→</span>
          </Link>
        </div>

      </section>

      <section className="community-content">
      {isAuthenticated && (
  <div className="community-create-post">
    <div className="create-post-heading">
      <h2>Chia sẻ cùng cộng đồng</h2>
      <p>Chia sẻ kinh nghiệm, kiến thức và cơ hội nghề nghiệp của bạn.</p>
    </div>


      {formMessage && (
        <div className="form-success">
          <strong>✓ Gửi bài viết thành công!</strong>
          <p>{formMessage}</p>
        </div>
      )}

      {formError && (
        <div className="form-error">
          {formError}
        </div>
      )}


    {!showPostForm ? (
      <button
        type="button"
        className="create-post-toggle"
        onClick={() => {
  setFormMessage('');
  setFormError('');
  setShowPostForm(true);
}}
      >
        + Tạo bài viết mới
      </button>
    ) : (
      <form className="create-post-form" onSubmit={handlePostSubmit}>
        <input
          type="text"
          placeholder="Tiêu đề bài viết"
          value={postForm.title}
          onChange={(e) =>
            setPostForm({ ...postForm, title: e.target.value })
          }
          maxLength={200}
        />

        <select
          value={postForm.category}
          onChange={(e) =>
            setPostForm({ ...postForm, category: e.target.value })
          }
        >
          <option value="Experience">Kinh nghiệm</option>
          <option value="Career">Nghề nghiệp</option>
          <option value="Study">Học tập</option>
          <option value="Recruitment">Tuyển dụng</option>
          <option value="Other">Khác</option>
        </select>

        <textarea
          placeholder="Bạn muốn chia sẻ điều gì?"
          value={postForm.content}
          onChange={(e) =>
            setPostForm({ ...postForm, content: e.target.value })
          }
          rows={5}
          maxLength={10000}
        />

       
<div className="anonymous-post-option">
  <label className="anonymous-post-label">
    <input
      type="checkbox"
      checked={postForm.isAnonymous}
      onChange={(e) =>
        setPostForm({
          ...postForm,
          isAnonymous: e.target.checked
        })
      }
    />

    <span className="anonymous-post-content">
      <strong>Đăng bài viết ẩn danh</strong>
      <small>
        Khi bật, người đọc chỉ thấy vai trò của bạn,
        không thấy tên và ảnh đại diện.
      </small>
    </span>
  </label>

  <p className="anonymous-post-note">
    <strong>Lưu ý:</strong> Bài viết mặc định hiển thị tên và ảnh đại diện.
    Admin vẫn có thể xem danh tính thật để kiểm duyệt.
  </p>
</div>

        

        <div className="create-post-actions">
          <button
            type="button"
            onClick={() => setShowPostForm(false)}
            disabled={submitting}
          >
            Hủy
          </button>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Đang gửi...' : 'Đăng bài viết'}
          </button>
        </div>
      </form>
    )}
  </div>
)}
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">GÓC CỘNG ĐỒNG</span>
            <h2>Cùng nhau chia sẻ</h2>
            <p>
              Những câu chuyện và kinh nghiệm có thể tạo nên
              sự khác biệt cho hành trình của bạn.
            </p>
          </div>
        </div>

        {loading && (
          <div className="community-empty">
            <p>Đang tải bài viết...</p>
          </div>
        )}

        {!loading && error && (
          <div className="community-empty">
            <div className="community-empty-icon">⚠️</div>
            <h3>Không thể tải bài viết</h3>
            <p>{error}</p>
            <button
              type="button"
              className="primary-button"
              onClick={() => window.location.reload()}
            >
              Thử tải lại
            </button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="community-empty">
            <div className="community-empty-icon">📝</div>
            <h3>Chưa có bài viết nào</h3>
            <p>
              Hiện chưa có bài viết nào được phê duyệt.
              Hãy quay lại sau để khám phá những chia sẻ mới nhé!
            </p>
            <Link to="/register" className="primary-button">
              Tham gia cộng đồng
            </Link>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <div className="community-post-list">
            {posts.map((post) => (
              <article className="community-post-card" key={post._id}>
                <div className="community-post-header">
                  <div className="community-post-author">
  <div className={`community-avatar ${post.isAnonymous ? 'anonymous-avatar' : ''}`}>
    {post.isAnonymous
      ? 'Ẩ'
      : post.author_id?.full_name?.charAt(0)?.toUpperCase() || 'U'}
  </div>

  <div>
    <strong>
      {post.isAnonymous
        ? 'Thành viên ẩn danh'
        : post.author_id?.full_name || 'Người dùng Alumni Connect'}
    </strong>

    <small>
      {post.author_id?.roles
        ?.map((role) => roleLabels[role] || role)
        .join(', ') || 'Thành viên'}
      {' · '}
      {formatDate(post.createdAt)}
    </small>
  </div>
</div>

                  <span className="community-post-category">
                    {categoryLabels[post.category] || 'Khác'}
                  </span>
                </div>

                <h3>{post.title}</h3>

                <p className="community-post-content">
                  {post.content}
                </p>

                {post.images?.length > 0 && (
                  <div className="community-post-images">
                    {post.images.slice(0, 3).map((image, index) => (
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
  <Link to={`/community/${post._id}`}>
    Xem bài viết →
  </Link>
</div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="community-bottom">
        <div>
          <span className="section-eyebrow light-eyebrow">
            KẾT NỐI VÀ PHÁT TRIỂN
          </span>
          <h2>
            Mỗi chia sẻ đều có thể
            <br />
            mở ra một cơ hội mới.
          </h2>
          <p>
            Hãy cùng xây dựng một cộng đồng tích cực,
            nơi mọi thế hệ có thể học hỏi và hỗ trợ lẫn nhau.
          </p>
        </div>

        <Link to="/register" className="banner-button">
          Tham gia ngay →
        </Link>
      </section>
    </div>
  );
}
