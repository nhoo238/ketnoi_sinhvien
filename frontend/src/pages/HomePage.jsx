
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import heroVideo from '../assets/homepage-career-video.mp4';

const roleNames = {
  Student: 'Sinh viên',
  Alumni: 'Cựu sinh viên',
  Recruiter: 'Nhà tuyển dụng',
  Admin: 'Quản trị viên'
};

function HomePage() {
  const { user, isAuthenticated, loading } = useAuth();
  const [jobKeyword, setJobKeyword] = useState('');
  const navigate = useNavigate();

  const handleJobSearch = (event) => {
    event.preventDefault();
    const keyword = jobKeyword.trim();

    navigate(
      keyword
        ? `/jobs?keyword=${encodeURIComponent(keyword)}`
        : '/jobs'
    );
  };

  const roles = Array.isArray(user?.roles)
    ? user.roles
    : [user?.role].filter(Boolean);

  const normalizedRoles = roles.map((role) =>
    String(role).trim().toLowerCase()
  );

  const isAdmin = normalizedRoles.includes('admin');
  const isAlumni = normalizedRoles.includes('alumni');
  const isRecruiter = normalizedRoles.includes('recruiter');
  const isStudent = normalizedRoles.includes('student');

  const displayName =
    user?.full_name || user?.name || user?.email || 'bạn';

  const roleLabel = isAdmin
    ? roleNames.Admin
    : isAlumni
      ? roleNames.Alumni
      : isRecruiter
        ? roleNames.Recruiter
        : isStudent
          ? roleNames.Student
          : 'Thành viên Alumni Connect';

  const dashboardItems = isAlumni
    ? [
        {
          icon: '➕',
          title: 'Đăng tin tuyển dụng',
          description: 'Chia sẻ cơ hội nghề nghiệp với cộng đồng sinh viên.',
          link: '/jobs/create',
          action: 'Đăng tin ngay'
        },
        {
          icon: '📋',
          title: 'Tin tuyển dụng của tôi',
          description: 'Theo dõi và quản lý những tin bạn đã đăng.',
          link: '/jobs/my-jobs',
          action: 'Quản lý tin'
        },
        {
          icon: '🎓',
          title: 'Kết nối sinh viên',
          description: 'Khám phá mạng lưới sinh viên và cựu sinh viên.',
          link: '/alumni',
          action: 'Khám phá ngay'
        },
        {
          icon: '💼',
          title: 'Cơ hội việc làm',
          description: 'Theo dõi các cơ hội nghề nghiệp trên hệ thống.',
          link: '/jobs',
          action: 'Xem việc làm'
        }
      ]
    
: isRecruiter
  ? [
      {
        icon: '➕',
        title: 'Đăng tin tuyển dụng',
        description: 'Đưa cơ hội việc làm đến gần hơn với ứng viên.',
        link: '/jobs/create',
        action: 'Đăng tin ngay'
      },
      {
        icon: '📋',
        title: 'Tin tuyển dụng của tôi',
        description: 'Theo dõi trạng thái những tin đã đăng.',
        link: '/jobs/my-jobs',
        action: 'Quản lý tin'
      }
    ]

      : isStudent
        ? [
            {
              icon: '💼',
              title: 'Tìm việc làm',
              description: 'Khám phá các vị trí thực tập và việc làm phù hợp.',
              link: '/jobs',
              action: 'Tìm cơ hội'
            },
            {
              icon: '🎓',
              title: 'Kết nối cựu sinh viên',
              description: 'Học hỏi kinh nghiệm từ những người đi trước.',
              link: '/alumni',
              action: 'Tìm cựu sinh viên'
            },
            {
              icon: '🤝',
              title: 'Cộng đồng',
              description: 'Giao lưu và chia sẻ cùng các thành viên.',
              link: '/community',
              action: 'Tham gia'
            }
          ]
        : [
            {
              icon: '🛠️',
              title: 'Quản trị hệ thống',
              description: 'Truy cập khu vực quản lý và giám sát hệ thống.',
              link: '/admin',
              action: 'Mở trang quản trị'
            }
          ];

  if (loading) {
    return (
      <div className="home-page">
        <div className="my-jobs-empty">
          Đang tải thông tin tài khoản...
        </div>
      </div>
    );
  }

  // Trang giới thiệu dành cho khách chưa đăng nhập.
  if (!isAuthenticated) {
    return (
      <div className="home-page">
        <section className="hero-section">
          <video
            className="hero-background-video"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          >
            <source src={heroVideo} type="video/mp4" />
          </video>

          <div className="hero-content">
            <div className="hero-label">
              <span className="hero-label-dot"></span>
              NƠI KẾT NỐI NHỮNG THẾ HỆ
            </div>

            <h1>
              Kết nối hôm nay,
              <br />
              <span>kiến tạo tương lai.</span>
            </h1>

            <p className="hero-description">
              Một cộng đồng nơi sinh viên, cựu sinh viên và nhà tuyển dụng
              gặp gỡ, chia sẻ kinh nghiệm và cùng mở ra những cơ hội mới.
            </p>

            <form className="hero-job-search" onSubmit={handleJobSearch}>
              <label htmlFor="home-job-search">
                Tìm cơ hội nghề nghiệp
              </label>

              <div className="hero-job-search-controls">
                <div className="hero-job-search-input">
                  <span aria-hidden="true">⌕</span>
                  <input
                    id="home-job-search"
                    type="search"
                    value={jobKeyword}
                    onChange={(event) => setJobKeyword(event.target.value)}
                    placeholder="Vị trí, kỹ năng hoặc địa điểm"
                  />
                </div>

                <button type="submit">
                  Tìm việc <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>

            <div className="hero-actions">
              <Link to="/register" className="primary-button">
                Tham gia cộng đồng <span>↗</span>
              </Link>

              <Link to="/jobs" className="secondary-button">
                Khám phá việc làm
              </Link>
            </div>

            <div className="hero-note">
              <span className="hero-note-icon">✦</span>
              Kết nối tri thức – Lan tỏa cơ hội – Phát triển tương lai
            </div>
          </div>
        </section>

        <section className="features-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                KHÁM PHÁ ALUMNI CONNECT
              </span>
              <h2>Mọi điều bạn cần, trong một cộng đồng</h2>
              <p>
                Kết nối con người, tri thức và cơ hội nghề nghiệp.
              </p>
            </div>
          </div>

          <div className="features-grid">
            <article className="feature-card feature-purple">
              <div className="feature-icon">💼</div>
              <h3>Cơ hội nghề nghiệp</h3>
              <p>Khám phá các vị trí thực tập và việc làm.</p>
              <Link to="/jobs" className="feature-link">
                Khám phá việc làm →
              </Link>
            </article>

            <article className="feature-card feature-orange">
              <div className="feature-icon">🤝</div>
              <h3>Kết nối cộng đồng</h3>
              <p>Chia sẻ kiến thức và kinh nghiệm.</p>
              <Link to="/community" className="feature-link">
                Khám phá cộng đồng →
              </Link>
            </article>

            <article className="feature-card feature-blue">
              <div className="feature-icon">🎓</div>
              <h3>Mạng lưới cựu sinh viên</h3>
              <p>Kết nối với các thế hệ cựu sinh viên.</p>
              <Link to="/alumni" className="feature-link">
                Tìm cựu sinh viên →
              </Link>
            </article>
          </div>
        </section>
      </div>
    );
  }

  // Trang chủ riêng cho người dùng đã đăng nhập.
  return (
    <div className="home-page member-home">
      <section className="member-welcome">
        <div className="member-welcome-content">
          <span className="section-eyebrow">
            KHÔNG GIAN THÀNH VIÊN ALUMNI CONNECT
          </span>

          <h1>
            Xin chào, {displayName}!
          </h1>

          <p>
            Chào mừng bạn quay trở lại. Hãy tiếp tục kết nối,
            khám phá và phát triển cùng cộng đồng Alumni Connect.
          </p>

          <span className="member-role-label">
            {roleLabel}
          </span>
        </div>

        <div className="member-welcome-icon">
          {isAlumni ? '🎓' : isRecruiter ? '🏢' : isStudent ? '📚' : '⚙️'}
        </div>
      </section>

      <section className="member-dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              KHÔNG GIAN CỦA BẠN
            </span>
            <h2>
              {isAlumni
                ? 'Đồng hành và chia sẻ cơ hội'
                : isRecruiter
                  ? 'Quản lý hoạt động tuyển dụng'
                  : isStudent
                    ? 'Khám phá hành trình nghề nghiệp'
                    : 'Quản lý Alumni Connect'}
            </h2>
            <p>
              Những chức năng phù hợp với vai trò của bạn.
            </p>
          </div>
        </div>

        <div className="member-dashboard-grid">
          {dashboardItems.map((item) => (
            <article className="member-dashboard-card" key={item.title}>
              <div className="member-dashboard-icon">
                {item.icon}
              </div>

              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <Link to={item.link} className="feature-link">
                {item.action} →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
