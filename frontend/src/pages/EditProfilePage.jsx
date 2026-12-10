import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import authService from '../services/authService';

const roleLabels = {
  Admin: 'Quản trị viên',
  Student: 'Sinh viên',
  Alumni: 'Cựu sinh viên',
  Recruiter: 'Nhà tuyển dụng'
};

function createProfileForm(user) {
  return {
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    avatar: user?.avatar || '',
    address: user?.address || '',
    bio: user?.bio || '',
    company_name: user?.company_name || '',
    company_website: user?.company_website || '',
    company_description: user?.company_description || ''
  };
}

export default function EditProfilePage() {
  const navigate = useNavigate();
  const { user, loading, updateUser } = useAuth();
  const [form, setForm] = useState(() => createProfileForm(user));
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm(createProfileForm(user));
    }
  }, [user]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreviewUrl('');
      return undefined;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  if (loading) {
    return <div className="profile-loading" role="status">Đang tải hồ sơ...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roles = Array.isArray(user.roles)
    ? user.roles
    : [user.role].filter(Boolean);
  const displayRoles = roles
    .map((role) => roleLabels[role] || role)
    .join(', ') || 'Sinh viên';
  const isRecruiter = roles.includes('Recruiter');
  const previewName = form.full_name.trim() || 'Tài khoản của bạn';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');

    if (name === 'avatar') {
      setAvatarFailed(false);
      setAvatarFile(null);
    }
  };

  const handleAvatarFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setAvatarFile(null);
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setAvatarFile(null);
      event.target.value = '';
      setError('Ảnh đại diện chỉ hỗ trợ JPG, PNG hoặc WEBP.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarFile(null);
      event.target.value = '';
      setError('Ảnh đại diện không được lớn hơn 2 MB.');
      return;
    }

    setAvatarFile(file);
    setAvatarFailed(false);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const phone = form.phone.trim();
    if (phone && !/^[0-9+\-\s().]{8,20}$/.test(phone)) {
      setError('Số điện thoại phải có từ 8 đến 20 ký tự hợp lệ.');
      return;
    }

    const companyWebsite = form.company_website.trim();
    if (isRecruiter && companyWebsite) {
      try {
        const website = new URL(companyWebsite);
        if (!['http:', 'https:'].includes(website.protocol)) {
          throw new Error('Invalid protocol');
        }
      } catch {
        setError('Website công ty cần có địa chỉ hợp lệ, ví dụ https://example.com.');
        return;
      }
    }

    const profileFields = {
      full_name: form.full_name,
      phone,
      avatar: form.avatar,
      address: form.address,
      bio: form.bio
    };

    if (isRecruiter) {
      profileFields.company_name = form.company_name;
      profileFields.company_website = companyWebsite;
      profileFields.company_description = form.company_description;
    }

    try {
      setSaving(true);
      const profileData = new FormData();
      Object.entries(profileFields).forEach(([key, value]) => {
        profileData.append(key, value);
      });

      if (avatarFile) {
        profileData.append('avatarFile', avatarFile);
      }

      const response = await authService.updateProfile(profileData);
      const updatedProfile = response?.data;

      if (!updatedProfile || typeof updatedProfile !== 'object') {
        throw new Error('Máy chủ không trả về hồ sơ sau khi cập nhật.');
      }

      updateUser(updatedProfile);
      navigate('/profile', {
        replace: true,
        state: { profileUpdated: true }
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Không thể cập nhật hồ sơ cá nhân.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page profile-edit-page">
      <section className="profile-header">
        <span className="section-eyebrow">TÀI KHOẢN CỦA BẠN</span>
        <h1>Chỉnh sửa hồ sơ cá nhân</h1>
        <p>Cập nhật thông tin để cộng đồng hiểu thêm về bạn.</p>
      </section>

      <section className="profile-edit-layout">
        <aside className="profile-edit-summary">
          <div className="profile-edit-avatar">
            {(avatarPreviewUrl || form.avatar) && !avatarFailed ? (
              <img
                src={avatarPreviewUrl || form.avatar}
                alt={`Ảnh đại diện ${previewName}`}
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              previewName.charAt(0).toUpperCase()
            )}
          </div>
          <h2>{previewName}</h2>
          <p>{user.email}</p>
          <span className="profile-role">{displayRoles}</span>
          <div className="profile-edit-readonly">
            <strong>Email đăng nhập</strong>
            <span>{user.email || 'Chưa cập nhật'}</span>
            <small>Email và vai trò được quản lý riêng, không thể sửa tại đây.</small>
          </div>
        </aside>

        <form className="profile-edit-form" onSubmit={handleSubmit}>
          <div className="profile-edit-form-heading">
            <div>
              <span className="section-eyebrow">THÔNG TIN CÁ NHÂN</span>
              <h2>Thông tin hồ sơ</h2>
            </div>
              <Link to="/profile" className="profile-edit-back">
                Xem hồ sơ
              </Link>
          </div>

          {error && (
            <div className="profile-edit-message error" role="alert">
              {error}
            </div>
          )}

          <div className="profile-edit-grid">
            <label className="profile-edit-field">
              Họ và tên
              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                maxLength={150}
                autoComplete="name"
                placeholder="Nhập họ và tên"
              />
            </label>

            <label className="profile-edit-field">
              Số điện thoại
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                maxLength={20}
                autoComplete="tel"
                placeholder="Ví dụ: 0901234567"
              />
            </label>

            <label className="profile-edit-field profile-edit-field-wide">
              Tải ảnh đại diện từ thiết bị
              <input
                type="file"
                name="avatarFile"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarFileChange}
                disabled={saving}
              />
              <small>Chọn ảnh JPG, PNG hoặc WEBP, tối đa 2 MB.</small>
            </label>

            <label className="profile-edit-field profile-edit-field-wide">
              Hoặc nhập đường dẫn ảnh
              <input
                type="text"
                inputMode="url"
                name="avatar"
                value={form.avatar}
                onChange={handleChange}
                maxLength={500}
                placeholder="https://example.com/avatar.jpg"
              />
              <small>Dán đường dẫn ảnh công khai để cập nhật ảnh đại diện.</small>
            </label>

            <label className="profile-edit-field profile-edit-field-wide">
              Địa chỉ
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                maxLength={250}
                autoComplete="street-address"
                placeholder="Nhập địa chỉ của bạn"
              />
            </label>

            <label className="profile-edit-field profile-edit-field-wide">
              Giới thiệu về bạn
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                maxLength={1000}
                rows={4}
                placeholder="Chia sẻ ngắn về bản thân, kinh nghiệm hoặc mục tiêu nghề nghiệp"
              />
              <small>{form.bio.length}/1000 ký tự</small>
            </label>

            {isRecruiter && (
              <>
                <div className="profile-edit-section-title profile-edit-field-wide">
                  Thông tin nhà tuyển dụng
                </div>

                <label className="profile-edit-field">
                  Tên công ty
                  <input
                    type="text"
                    name="company_name"
                    value={form.company_name}
                    onChange={handleChange}
                    maxLength={200}
                    autoComplete="organization"
                    placeholder="Nhập tên công ty"
                  />
                </label>

                <label className="profile-edit-field">
                  Website công ty
                  <input
                    type="url"
                    name="company_website"
                    value={form.company_website}
                    onChange={handleChange}
                    maxLength={300}
                    placeholder="https://example.com"
                  />
                </label>

                <label className="profile-edit-field profile-edit-field-wide">
                  Giới thiệu công ty
                  <textarea
                    name="company_description"
                    value={form.company_description}
                    onChange={handleChange}
                    maxLength={2000}
                    rows={5}
                    placeholder="Giới thiệu lĩnh vực hoạt động và môi trường làm việc"
                  />
                  <small>{form.company_description.length}/2000 ký tự</small>
                </label>
              </>
            )}
          </div>

          <div className="profile-edit-actions">
            <Link to="/profile" className="secondary-button">
              Hủy
            </Link>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
