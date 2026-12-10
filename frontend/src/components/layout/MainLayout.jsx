
import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import NotificationBell from '../common/NotificationBell';

function MainLayout() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState('');

  const handleLogout = () => {
    const confirmed = window.confirm('Bạn có chắc chắn muốn đăng xuất không?');

    if (!confirmed) return;

    logout();
    navigate('/', { replace: true });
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

const navClass = ({ isActive }) =>
  `main-nav-link${isActive ? ' active' : ''}`;

  return (
    <div className="site-layout">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-icon">✦</span>
            <span>
              Alumni<span className="brand-highlight">Connect</span>
            </span>
          </Link>

         
<nav className="main-navigation">
  <NavLink to="/" end className={navClass}>
    Trang chủ
  </NavLink>

  {!isAdmin && (
    <>
      <NavLink to="/jobs" end className={navClass}>
        Việc làm
      </NavLink>

        {!isRecruiter && (
        <>
          <NavLink to="/alumni" end className={navClass}>
            Cựu sinh viên
          </NavLink>

          <NavLink to="/community" className={navClass}>
            Cộng đồng
          </NavLink>
        </>
      )}
    </>
  )}

  {(isAlumni || isRecruiter) && (
    <>
      <NavLink to="/jobs/create" className={navClass}>
        Đăng tin tuyển dụng
      </NavLink>

      <NavLink to="/jobs/my-jobs" className={navClass}>
        Tin của tôi
      </NavLink>
    </>
  )}

  {(isStudent || isAlumni) && (
  <NavLink to="/applications/my-applications" className={navClass}>
    Hồ sơ ứng tuyển
  </NavLink>
)}

{isStudent && (
  <NavLink to="/alumni/verification" className={navClass}>
    Xác minh cựu sinh viên
  </NavLink>
)}

  {isAdmin && (
    <NavLink to="/admin" className={navClass}>
      Quản trị hệ thống
    </NavLink>
  )}

  {!isAuthenticated && (
    <NavLink to="/about" className={navClass}>
      Giới thiệu
    </NavLink>
  )}
</nav>


          <div className="header-account">
            {isAuthenticated ? (
  <>
    <NotificationBell />

    <Link to="/profile" className="account-profile">
      <span className="account-avatar">
        {user?.avatar && failedAvatarUrl !== user.avatar ? (
          <img
            src={user.avatar}
            alt=""
            onError={() => setFailedAvatarUrl(user.avatar)}
          />
        ) : (
          (user?.full_name || user?.email || 'U')
            .charAt(0)
            .toUpperCase()
        )}
                  </span>

                  <span className="account-name">
                    {user?.full_name || user?.email || 'Tài khoản'}
                  </span>
                </Link>

                <button
                  type="button"
                  className="header-login-button"
                  onClick={handleLogout}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="header-signin">
                  Đăng nhập
                </Link>

                <Link to="/register" className="header-register">
                  Tham gia ngay
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Link to="/" className="brand footer-logo">
              <span className="brand-icon">✦</span>
              <span>
                Alumni<span className="brand-highlight">Connect</span>
              </span>
            </Link>

            <p>
              Kết nối thế hệ, chia sẻ cơ hội và cùng nhau phát triển
              tương lai nghề nghiệp.
            </p>
          </div>

                    <div className="footer-column">
            <h3>Khám phá</h3>
            <Link to="/jobs">Cơ hội việc làm</Link>

            {!isRecruiter && (
              <>
                <Link to="/community">Cộng đồng</Link>
                <Link to="/alumni">Cựu sinh viên</Link>
              </>
            )}

            {isStudent && (
              <Link to="/alumni/verification">
                Xác minh cựu sinh viên
              </Link>
            )}
          </div>
          <div className="footer-column">
            <h3>Alumni Connect</h3>
            <Link to="/about">Về dự án</Link>

            {!isAuthenticated && (
              <>
                <Link to="/login">Đăng nhập</Link>
                <Link to="/register">Đăng ký</Link>
              </>
            )}

            {isAuthenticated && (
              <Link to="/profile">Hồ sơ của tôi</Link>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Alumni Connect. Kết nối để cùng phát triển.
        </div>
      </footer>
    </div>
  );
}

export default MainLayout;
