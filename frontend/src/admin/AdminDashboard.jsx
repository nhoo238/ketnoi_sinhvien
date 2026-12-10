
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

const initialStats = {
  totalUsers: 0,
  totalStudents: 0,
  totalAlumni: 0,
  totalRecruiters: 0,

  totalJobs: 0,
  publishedJobs: 0,
  hiddenJobs: 0,
  removedJobs: 0,
  pendingJobs: 0,

  pendingAlumni: 0,
  pendingRecruiters: 0,

  totalApplications: 0,
  totalPosts: 0,
  totalReports: 0
};

const formatNumber = (value) => {
  return Number(value || 0).toLocaleString('vi-VN');
};

const statGroups = [
  {
    title: 'Tổng số tài khoản',
    key: 'totalUsers',
    icon: '👥',
    color: 'purple',
    description: 'Tất cả tài khoản trong hệ thống'
  },
  {
    title: 'Sinh viên',
    key: 'totalStudents',
    icon: '🎓',
    color: 'blue',
    description: 'Tài khoản sinh viên'
  },
  {
    title: 'Cựu sinh viên',
    key: 'totalAlumni',
    icon: '🏅',
    color: 'green',
    description: 'Tài khoản cựu sinh viên'
  },
  {
    title: 'Nhà tuyển dụng',
    key: 'totalRecruiters',
    icon: '🏢',
    color: 'orange',
    description: 'Tài khoản nhà tuyển dụng'
  },
  {
    title: 'Tin tuyển dụng',
    key: 'totalJobs',
    icon: '💼',
    color: 'cyan',
    description: 'Tổng số tin tuyển dụng'
  },
  {
    title: 'Hồ sơ ứng tuyển',
    key: 'totalApplications',
    icon: '📄',
    color: 'pink',
    description: 'Tổng số lượt ứng tuyển'
  },
  {
    title: 'Bài viết cộng đồng',
    key: 'totalPosts',
    icon: '📰',
    color: 'indigo',
    description: 'Tổng số bài viết'
  },
  {
    title: 'Báo cáo vi phạm',
    key: 'totalReports',
    icon: '🚩',
    color: 'red',
    description: 'Tổng số báo cáo'
  }
];

const pendingGroups = [
  {
    title: 'Tin tuyển dụng cần kiểm tra',
    key: 'hiddenJobs',
    icon: '💼',
    link: '/admin/jobs',
    color: 'orange'
  },
  {
    title: 'Xác minh cựu sinh viên',
    key: 'pendingAlumni',
    icon: '🎓',
    link: '/admin/alumni',
    color: 'blue'
  },
  {
    title: 'Xác minh nhà tuyển dụng',
    key: 'pendingRecruiters',
    icon: '🏢',
    link: '/admin/recruiters',
    color: 'purple'
  }
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboardStats = async () => {
    try {
      setError('');
      setLoading(true);

      const response = await API.get('/admin/dashboard');

      // Backend trả về dữ liệu trong thuộc tính data.
      const dashboardData = response.data?.data;

      if (!dashboardData || typeof dashboardData !== 'object') {
        throw new Error('Dữ liệu thống kê trả về không hợp lệ.');
      }

      setStats({
        ...initialStats,
        ...dashboardData
      });

      setLastUpdated(new Date());
    } catch (err) {
      console.error('Lỗi tải thống kê Admin:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Không thể tải dữ liệu thống kê. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  return (
    <div className="admin-dashboard">
      <style>{`
        .admin-dashboard {
          width: 100%;
          color: #29243d;
        }

        .dashboard-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 28px;
        }

        .dashboard-heading h1 {
          margin: 0 0 8px;
          font-size: 27px;
          font-weight: 750;
          color: #29243d;
        }

        .dashboard-heading p {
          margin: 0;
          color: #817c91;
          font-size: 14px;
          line-height: 1.6;
        }

        .dashboard-refresh {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 9px;
          padding: 10px 14px;
          background: #eaf2fb;
          color: #356eae;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
          white-space: nowrap;
        }

        .dashboard-refresh:hover:not(:disabled) {
          background: #dceaf8;
          transform: translateY(-1px);
        }

        .dashboard-refresh:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .dashboard-refresh:focus-visible {
          outline: 3px solid rgba(36, 74, 120, 0.28);
          outline-offset: 2px;
        }

        .dashboard-section {
          margin-bottom: 30px;
        }

        .dashboard-section-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }

        .dashboard-section-title h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 750;
          color: #332d49;
        }

        .dashboard-section-title span {
          color: #9993a8;
          font-size: 12px;
        }

        .dashboard-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .dashboard-stat-card {
          min-width: 0;
          padding: 20px;
          background: #ffffff;
          border: 1px solid #e3ebf3;
          border-radius: 15px;
          box-shadow: 0 3px 12px rgba(36, 54, 79, 0.035);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .dashboard-stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(36, 54, 79, 0.08);
        }

        .stat-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 18px;
        }

        .stat-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 43px;
          height: 43px;
          border-radius: 12px;
          font-size: 21px;
        }

        .stat-icon.purple {
          background: #eaf2fb;
        }

        .stat-icon.blue {
          background: #eaf3ff;
        }

        .stat-icon.green {
          background: #e9f8f0;
        }

        .stat-icon.orange {
          background: #fff3e8;
        }

        .stat-icon.cyan {
          background: #e8f8fb;
        }

        .stat-icon.pink {
          background: #fff0f5;
        }

        .stat-icon.indigo {
          background: #eaf2fb;
        }

        .stat-icon.red {
          background: #fff0ef;
        }

        .stat-card-value {
          margin-bottom: 5px;
          color: #29243d;
          font-size: 27px;
          font-weight: 800;
          line-height: 1.2;
          overflow-wrap: anywhere;
        }

        .stat-card-title {
          margin-bottom: 5px;
          color: #514b63;
          font-size: 13px;
          font-weight: 700;
        }

        .stat-card-description {
          color: #9993a8;
          font-size: 11px;
          line-height: 1.5;
        }

        .pending-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .pending-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 19px;
          background: #ffffff;
          border: 1px solid #e3ebf3;
          border-radius: 14px;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .pending-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 18px rgba(36, 54, 79, 0.07);
        }

        .pending-card-icon {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          width: 45px;
          height: 45px;
          border-radius: 12px;
          font-size: 21px;
        }

        .pending-card-icon.orange {
          background: #fff3e8;
        }

        .pending-card-icon.blue {
          background: #eaf3ff;
        }

        .pending-card-icon.purple {
          background: #eaf2fb;
        }

        .pending-card-content {
          flex: 1;
          min-width: 0;
        }

        .pending-card-title {
          margin-bottom: 5px;
          color: #514b63;
          font-size: 12px;
          font-weight: 650;
          line-height: 1.5;
        }

        .pending-card-value {
          color: #29243d;
          font-size: 24px;
          font-weight: 800;
        }

        .pending-card-arrow {
          color: #a49db5;
          font-size: 20px;
        }

        .dashboard-error {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          padding: 15px 17px;
          border: 1px solid #f3caca;
          border-radius: 10px;
          background: #fff5f5;
          color: #a33a3a;
          font-size: 13px;
        }

        .dashboard-error button {
          border: 0;
          background: transparent;
          color: #a33a3a;
          font-weight: 700;
          cursor: pointer;
        }

        .dashboard-loading {
          padding: 28px;
          border: 1px solid #e3ebf3;
          border-radius: 14px;
          background: #ffffff;
          color: #817c91;
          text-align: center;
          font-size: 14px;
        }

        .dashboard-updated {
          margin-top: 4px;
          color: #9993a8;
          font-size: 11px;
          text-align: right;
        }

        @media (max-width: 1100px) {
          .dashboard-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .dashboard-heading {
            flex-direction: column;
          }

          .dashboard-heading h1 {
            font-size: 23px;
          }

          .dashboard-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .dashboard-stat-card {
            padding: 15px;
          }

          .stat-card-value {
            font-size: 23px;
          }

          .pending-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }
        }

        @media (max-width: 380px) {
          .dashboard-stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="dashboard-heading">
        <div>
          <h1>Tổng quan hệ thống</h1>
          <p>
            Theo dõi tình hình hoạt động và quản lý Alumni Connect.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh"
          onClick={fetchDashboardStats}
          disabled={loading}
        >
          {loading ? 'Đang tải...' : '↻ Làm mới dữ liệu'}
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          <span>{error}</span>
          <button type="button" onClick={fetchDashboardStats}>
            Thử lại
          </button>
        </div>
      )}

      {loading ? (
        <div className="dashboard-loading">
          Đang tải dữ liệu thống kê từ hệ thống...
        </div>
      ) : (
        <>
          <section className="dashboard-section">
            <div className="dashboard-section-title">
              <h2>Thống kê tổng quan</h2>
              <span>Dữ liệu từ cơ sở dữ liệu</span>
            </div>

            <div className="dashboard-stats-grid">
              {statGroups.map((item) => (
                <div className="dashboard-stat-card" key={item.key}>
                  <div className="stat-card-top">
                    <div className={`stat-icon ${item.color}`}>
                      {item.icon}
                    </div>
                  </div>

                  <div className="stat-card-value">
                    {formatNumber(stats[item.key])}
                  </div>

                  <div className="stat-card-title">
                    {item.title}
                  </div>

                  <div className="stat-card-description">
                    {item.description}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-title">
              <h2>Công việc cần xử lý</h2>
<span>Các yêu cầu xác minh và tin tuyển dụng cần kiểm tra</span>
            </div>

            <div className="pending-grid">
              {pendingGroups.map((item) => (
                <Link
                  to={item.link}
                  className="pending-card"
                  key={item.key}
                >
                  <div className={`pending-card-icon ${item.color}`}>
                    {item.icon}
                  </div>

                  <div className="pending-card-content">
                    <div className="pending-card-title">
                      {item.title}
                    </div>

                    <div className="pending-card-value">
                      {formatNumber(stats[item.key])}
                    </div>
                  </div>

                  <div className="pending-card-arrow">›</div>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      {lastUpdated && !loading && (
        <div className="dashboard-updated">
          Cập nhật lần cuối:{' '}
          {lastUpdated.toLocaleString('vi-VN')}
        </div>
      )}
    </div>
  );
}
