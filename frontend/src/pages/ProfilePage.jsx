import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const roleLabels = {
  Admin: 'Quản trị viên',
  Student: 'Sinh viên',
  Alumni: 'Cựu sinh viên',
  Recruiter: 'Nhà tuyển dụng'
};

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  if (loading) {
    return <div className="profile-loading" role="status">Đang tải hồ sơ...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const fullName = user.full_name || 'Chưa cập nhật';
  const roles = Array.isArray(user.roles)
    ? user.roles
    : [user.role].filter(Boolean);
  const displayRoles = roles
    .map((role) => roleLabels[role] || role)
    .join(', ') || 'Sinh viên';
  const isRecruiter = roles.includes('Recruiter');
  const accountStatus = user.account_status || 'Chưa xác định';
  const information = [
    ['Họ và tên', fullName],
    ['Địa chỉ email', user.email || 'Chưa cập nhật'],
    ['Số điện thoại', user.phone || 'Chưa cập nhật'],
    ['Địa chỉ', user.address || 'Chưa cập nhật'],
    ['Giới thiệu', user.bio || 'Chưa cập nhật'],
    ...(isRecruiter
      ? [
          ['Tên công ty', user.company_name || 'Chưa cập nhật'],
          ['Website công ty', user.company_website || 'Chưa cập nhật'],
          ['Giới thiệu công ty', user.company_description || 'Chưa cập nhật']
        ]
      : []),
    ['Vai trò', displayRoles],
    ['Trạng thái tài khoản', accountStatus]
  ];

  return (
    <div className="profile-page">
      <section className="profile-header">
        <span className="section-eyebrow">TÀI KHOẢN CỦA BẠN</span>
        <h1>Hồ sơ cá nhân</h1>
        <p>Quản lý thông tin và theo dõi tài khoản Alumni Connect.</p>
      </section>

      {location.state?.profileUpdated && (
        <div
          className="profile-edit-message success profile-saved-message"
          role="status"
        >
          Cập nhật hồ sơ thành công.
        </div>
      )}

      <section className="profile-container">
        <div className="profile-card">
          <div className="profile-avatar">
            {user.avatar && !avatarFailed ? (
              <img
                src={user.avatar}
                alt={`Ảnh đại diện ${fullName}`}
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              fullName.charAt(0).toUpperCase()
            )}
          </div>
          <h2>{fullName}</h2>
          <p>{user.email || 'Chưa cập nhật email'}</p>
          <span className="profile-role">{displayRoles}</span>
        </div>

        <div className="profile-information">
          <h2>Thông tin tài khoản</h2>

          {information.map(([label, value]) => (
            <div className="profile-info-row" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}

          <div className="profile-info-note">
            <span>💡</span>
            <p>
              Email, vai trò và trạng thái tài khoản không thể thay đổi tại
              trang này. Nhà tuyển dụng có thể chỉnh sửa thêm thông tin công ty.
            </p>
          </div>

          <div className="profile-actions">
            <Link to="/profile/edit" className="primary-button">
              Chỉnh sửa hồ sơ
            </Link>
            <Link to="/jobs" className="secondary-button">
              Khám phá việc làm
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
