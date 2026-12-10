
import React, { useEffect, useRef, useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useLocation
} from 'react-router-dom';

import useAuth from '../../hooks/useAuth';
import API from '../../services/api';

const pendingNotificationTargets = [
  { key: 'pendingAlumni', title: 'Xác minh cựu sinh viên', path: '/admin/alumni' },
  { key: 'pendingJobs', title: 'Quản lý việc làm', path: '/admin/jobs' },
  { key: 'pendingPosts', title: 'Duyệt bài viết cộng đồng', path: '/admin/posts' },
  { key: 'pendingRecruiters', title: 'Xác minh nhà tuyển dụng', path: '/admin/recruiters' },
  { key: 'pendingReports', title: 'Quản lý báo cáo', path: '/admin/reports' }
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingCounts, setPendingCounts] = useState({
    pendingAlumni: 0,
    pendingJobs: 0,
    pendingPosts: 0,
    pendingRecruiters: 0,
    pendingReports: 0
  });
  const [pendingNotification, setPendingNotification] = useState([]);
  const previousCountsRef = useRef(null);

  // Lấy thông tin tài khoản từ AuthContext
  const { user, logout } = useAuth();

  useEffect(() => {
    let isMounted = true;
    let isFetching = false;

    const refreshPendingCounts = async () => {
      if (isFetching) return;
      isFetching = true;

      try {
        const response = await API.get('/admin/dashboard');
        const data = response.data?.data;
        const countKeys = [
          'pendingAlumni',
          'pendingJobs',
          'pendingPosts',
          'pendingRecruiters',
          'pendingReports'
        ];
        const nextCounts = {};

        countKeys.forEach((key) => {
          const count = data?.[key];

          if (!Number.isInteger(count) || count < 0) {
            throw new Error(`Số lượng ${key} không hợp lệ.`);
          }

          nextCounts[key] = count;
        });

        if (isMounted) {
          setPendingCounts(nextCounts);

          const previousCounts = previousCountsRef.current;
          const newNotifications = pendingNotificationTargets
            .filter(({ key }) =>
              nextCounts[key] > (previousCounts?.[key] || 0)
            )
            .map((item) => ({
              ...item,
              isNew: previousCounts !== null,
              newCount: nextCounts[item.key] - (previousCounts?.[item.key] || 0),
              totalCount: nextCounts[item.key]
            }));

          previousCountsRef.current = nextCounts;

          if (newNotifications.length > 0) {
            setPendingNotification(newNotifications);
          }
        }
      } catch (error) {
        console.error('Không thể cập nhật số thông báo quản trị:', error);
      } finally {
        isFetching = false;
      }
    };

    void refreshPendingCounts();
    const intervalId = window.setInterval(refreshPendingCounts, 30000);
    window.addEventListener('focus', refreshPendingCounts);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshPendingCounts);
    };
  }, []);

  useEffect(() => {
    if (pendingNotification.length === 0) return undefined;

    const timeoutId = window.setTimeout(() => {
      setPendingNotification([]);
    }, 10000);

    return () => window.clearTimeout(timeoutId);
  }, [pendingNotification]);

  const menuItems = [
    {
      title: 'Tổng quan',
      path: '/admin',
      icon: '▦',
      end: true
    },
    {
      title: 'Quản lý người dùng',
      path: '/admin/users',
      icon: '♙'
    },
    {
      title: 'Xác minh cựu sinh viên',
      path: '/admin/alumni',
      icon: '🎓',
      badgeKey: 'pendingAlumni'
    },
    {
      title: 'Quản lý việc làm',
      path: '/admin/jobs',
      icon: '▣',
      badgeKey: 'pendingJobs'
    },
    {
      title: 'Duyệt bài viết cộng đồng',
      path: '/admin/posts',
      icon: '✎',
      badgeKey: 'pendingPosts'
    },
    {
      title: 'Xác minh nhà tuyển dụng',
      path: '/admin/recruiters',
      icon: '▤',
      badgeKey: 'pendingRecruiters'
    },
    {
      title: 'Quản lý báo cáo',
      path: '/admin/reports',
      icon: '⚑',
      badgeKey: 'pendingReports'
    },
    {
      title: 'Dữ liệu cựu sinh viên',
      path: '/admin/alumni-data',
      icon: '▧'
    }
  ];

  const currentMenu = menuItems.find((item) =>
    item.end
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path)
  );

  const pageTitle = currentMenu?.title || 'Quản trị hệ thống';

  const handleLogout = () => {
  logout();
  navigate('/login', { replace: true });
};

  const handleNavigate = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="admin-layout">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-layout {
          display: flex;
          min-height: 100vh;
          background: #f6f7fb;
          color: #25243a;
          font-family: Inter, Arial, sans-serif;
        }

        .admin-sidebar {
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          width: 260px;
          height: 100vh;
          background: #172b4d;
          color: #fff;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          min-height: 100vh;
          overflow-y: auto;
          transition: transform 0.25s ease;
          z-index: 1000;
        }

        .admin-brand {
          height: 78px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 22px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .admin-brand-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          background: #356eae;
          font-size: 21px;
        }

        .admin-brand-name {
          font-size: 17px;
          font-weight: 750;
          letter-spacing: -0.4px;
        }

        .admin-brand-subtitle {
          font-size: 11px;
          color: #bdcce0;
          margin-top: 4px;
        }

        .admin-menu-label {
          padding: 25px 22px 12px;
          color: #9fb3ca;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.3px;
        }

        .admin-menu {
          padding: 0 12px;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .admin-menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 9px;
          color: #c9d7e8;
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .admin-menu-item:hover {
          background: rgba(255,255,255,0.09);
          color: #fff;
        }

        .admin-menu-item.active {
          background: #356eae;
          color: #fff;
          box-shadow: 0 5px 15px rgba(36,74,120,0.25);
        }

        .admin-menu-icon {
          width: 22px;
          text-align: center;
          font-size: 17px;
        }

        .admin-menu-item-title {
          flex: 1;
          min-width: 0;
        }

        .admin-menu-badge {
          min-width: 21px;
          height: 21px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-left: auto;
          padding: 0 6px;
          border-radius: 999px;
          background: #e65361;
          color: #fff;
          font-size: 11px;
          font-weight: 750;
          line-height: 1;
        }

        .admin-notification-toast {
          position: fixed;
          top: 94px;
          right: 24px;
          z-index: 1101;
          width: min(390px, calc(100vw - 32px));
          padding: 16px;
          border: 1px solid #e6eaf0;
          border-radius: 14px;
          background: #fff;
          color: #25243a;
          box-shadow: 0 14px 40px rgba(23,43,77,0.2);
          animation: admin-toast-in 0.25s ease-out;
        }

        .admin-notification-toast-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 10px;
          font-size: 14px;
          font-weight: 750;
        }

        .admin-notification-toast-close {
          border: 0;
          background: transparent;
          color: #767b86;
          cursor: pointer;
          font-size: 20px;
          line-height: 1;
        }

        .admin-notification-toast-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          padding: 10px 0;
          border: 0;
          border-top: 1px solid #edf0f4;
          background: transparent;
          color: #34445d;
          cursor: pointer;
          font: inherit;
          text-align: left;
        }

        .admin-notification-toast-item:hover {
          color: #245c98;
        }

        .admin-notification-toast-count {
          flex-shrink: 0;
          color: #d94352;
          font-size: 12px;
          font-weight: 700;
        }

        @keyframes admin-toast-in {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .admin-sidebar-bottom {
          margin-top: auto;
          padding: 16px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }

        .admin-account {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 4px 16px;
        }

        .admin-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #356eae;
          font-weight: 700;
          color: white;
        }

        .admin-account-name {
          font-size: 13px;
          font-weight: 650;
        }

        .admin-account-role {
          font-size: 11px;
          color: #bdcce0;
          margin-top: 4px;
        }

        .admin-profile-link {
          display: inline-block;
          margin: 0 0 14px 52px;
          color: #bdcce0;
          font-size: 12px;
          text-decoration: none;
        }

        .admin-profile-link:hover {
          color: #fff;
          text-decoration: underline;
        }

        .admin-logout {
          width: 100%;
          border: 1px solid rgba(255,255,255,0.16);
          border-radius: 8px;
          padding: 11px;
          background: transparent;
          color: #dceaf8;
          cursor: pointer;
          font-size: 13px;
          text-align: left;
        }

        .admin-logout:hover {
          background: rgba(255,255,255,0.1);
        }

        .admin-main {
          flex: 1;
          min-width: 0;
          margin-left: 260px;
          display: flex;
          flex-direction: column;
        }

        .admin-topbar {
          height: 78px;
          padding: 0 30px;
          background: #fff;
          border-bottom: 1px solid #ececf2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .admin-topbar-title {
          font-size: 18px;
          font-weight: 700;
          color: #29263d;
        }

        .admin-topbar-subtitle {
          margin-top: 4px;
          font-size: 12px;
          color: #9291a2;
        }

        .admin-topbar-right {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #686579;
          font-size: 13px;
        }

        .admin-status {
          display: flex;
          align-items: center;
          gap: 7px;
          background: #edf9f1;
          color: #23834c;
          padding: 8px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 650;
        }

        .admin-status-dot {
          width: 7px;
          height: 7px;
          background: #2ca65d;
          border-radius: 50%;
        }

        .admin-content {
          flex: 1;
          padding: 28px 30px;
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
        }

        .admin-mobile-toggle {
          display: none;
          border: none;
          background: transparent;
          font-size: 24px;
          cursor: pointer;
          color: #29263d;
        }

        .admin-overlay {
          display: none;
        }

        @media (max-width: 900px) {
          .admin-sidebar {
            transform: translateX(-100%);
          }

          .admin-main {
            margin-left: 0;
          }

          .admin-sidebar.open {
            transform: translateX(0);
          }

          .admin-mobile-toggle {
            display: block;
          }

          .admin-overlay.visible {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.4);
            z-index: 999;
          }

          .admin-topbar {
            padding: 0 18px;
          }

          .admin-content {
            padding: 20px 16px;
          }
        }

        @media (max-width: 480px) {
          .admin-notification-toast {
            top: 86px;
            right: 16px;
          }

          .admin-topbar-title {
            font-size: 15px;
          }

          .admin-status {
            padding: 7px;
            font-size: 10px;
          }

          .admin-topbar-subtitle {
            display: none;
          }
        }
      `}</style>

      {/* Lớp phủ trên thiết bị di động */}
      <div
        className={`admin-overlay ${sidebarOpen ? 'visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {pendingNotification.length > 0 && (
        <div
          className="admin-notification-toast"
          role="alert"
          aria-live="assertive"
        >
          <div className="admin-notification-toast-header">
            <span>
              🔔 {pendingNotification.some((item) => item.isNew)
                ? 'Có yêu cầu mới cần xử lý'
                : 'Yêu cầu đang chờ xử lý'}
            </span>
            <button
              type="button"
              className="admin-notification-toast-close"
              onClick={() => setPendingNotification([])}
              aria-label="Đóng thông báo"
            >
              ×
            </button>
          </div>

          {pendingNotification.map((item) => (
            <button
              key={item.key}
              type="button"
              className="admin-notification-toast-item"
              onClick={() => {
                setPendingNotification([]);
                navigate(item.path);
              }}
            >
              <span>{item.title}</span>
              <span className="admin-notification-toast-count">
                {item.isNew
                  ? `+${item.newCount} mới · ${item.totalCount} đang chờ`
                  : `${item.totalCount} đang chờ xử lý`}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">🎓</div>

          <div>
            <div className="admin-brand-name">
              Alumni Connect
            </div>
            <div className="admin-brand-subtitle">
              Hệ thống quản trị
            </div>
          </div>
        </div>

        <div className="admin-menu-label">
          MENU QUẢN TRỊ
        </div>

        <nav className="admin-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={handleNavigate}
              className={({ isActive }) =>
                `admin-menu-item ${isActive ? 'active' : ''}`
              }
            >
              <span className="admin-menu-icon">
                {item.icon}
              </span>

              <span className="admin-menu-item-title">{item.title}</span>

              {item.badgeKey && pendingCounts[item.badgeKey] > 0 && (
                <span
                  className="admin-menu-badge"
                  aria-label={`${pendingCounts[item.badgeKey]} mục đang chờ xử lý`}
                >
                  {pendingCounts[item.badgeKey] > 99
                    ? '99+'
                    : pendingCounts[item.badgeKey]}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-account">
            <div className="admin-avatar">
              {(user.full_name || 'A').charAt(0).toUpperCase()}
            </div>

            <div>
              <div className="admin-account-name">
                {user.full_name || 'Quản trị viên'}
              </div>

              <div className="admin-account-role">
                Quản trị viên hệ thống
              </div>
            </div>
          </div>

          <Link to="/profile/edit" className="admin-profile-link">
            Chỉnh sửa hồ sơ cá nhân
          </Link>

          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
          >
            ↪ &nbsp; Đăng xuất
          </button>
        </div>
      </aside>

      {/* Nội dung chính */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 13
          }}>
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu quản trị"
            >
              ☰
            </button>

            <div>
              <div className="admin-topbar-title">
                {pageTitle}
              </div>

              <div className="admin-topbar-subtitle">
                Chào mừng bạn đến với hệ thống quản trị Alumni Connect
              </div>
            </div>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-status">
              <span className="admin-status-dot" />
              Đang hoạt động
            </div>
          </div>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
