
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import './AuthPages.css';

export default function RegisterPage() {
  const [registrationType, setRegistrationType] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    phone: '',
    student_code: '',
    major: '',
    cohort: '',
    company_name: '',
    company_website: '',
    company_description: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTypeChange = (type) => {
    setRegistrationType(type);
    setError('');
    setSuccess('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (form.password.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự!');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp!');
      return;
    }

    const userData = {
      registration_type: registrationType,
      email: form.email.trim(),
      password: form.password,
      full_name: form.full_name.trim()
    };

    if (registrationType === 'student') {
      userData.student_code = form.student_code.trim();
      userData.major = form.major.trim();
      userData.cohort = form.cohort.trim();
    } else {
      userData.phone = form.phone.trim();
      userData.company_name = form.company_name.trim();
      userData.company_website = form.company_website.trim();
      userData.company_description = form.company_description.trim();
    }

    try {
      setLoading(true);

      const response = await register(userData);

      setSuccess(
        response.message || 'Đăng ký tài khoản thành công!'
      );

      setTimeout(() => {
        navigate('/login');
      }, 2500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Không thể đăng ký tài khoản!'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container auth-register-container">

        {/* Khu vực giới thiệu */}
        <section className="auth-brand-panel">
          <div className="auth-brand-content">
            <div className="auth-brand-logo">✦</div>

            <h1>Gia nhập Alumni Connect</h1>

            <p>
              Trở thành một phần của cộng đồng kết nối sinh viên,
              cựu sinh viên và nhà tuyển dụng.
            </p>

            <div className="auth-brand-note">
              <strong>Cùng nhau tạo nên giá trị!</strong>
              <br />
              Chia sẻ kinh nghiệm, kết nối cơ hội nghề nghiệp
              và đồng hành trên hành trình phát triển.
            </div>
          </div>
        </section>

        {/* Khu vực biểu mẫu */}
        <section className="auth-form-panel auth-register-form">
          <div className="auth-heading">
            <h2>Tạo tài khoản mới</h2>
            <p>Điền thông tin bên dưới để tham gia cộng đồng.</p>
          </div>

          {error && (
            <div className="auth-message auth-error">
              {error}
            </div>
          )}

          {success && (
            <div className="auth-message auth-success">
              {success}
              <p style={{ margin: '5px 0 0' }}>
                Bạn sẽ được chuyển đến trang đăng nhập.
              </p>
            </div>
          )}

          <form onSubmit={handleRegister}>
            {/* Chọn vai trò */}
            <div className="auth-field">
              <label>Bạn muốn đăng ký với tư cách?</label>

              <div className="auth-role-options">
                <button
                  type="button"
                  className={`auth-role-button ${
                    registrationType === 'student' ? 'active' : ''
                  }`}
                  onClick={() => handleTypeChange('student')}
                >
                  🎓 Sinh viên / Cựu sinh viên
                </button>

                <button
                  type="button"
                  className={`auth-role-button ${
                    registrationType === 'recruiter' ? 'active' : ''
                  }`}
                  onClick={() => handleTypeChange('recruiter')}
                >
                  🏢 Nhà tuyển dụng
                </button>
              </div>
            </div>

            {/* Thông tin cá nhân */}
            <div className="auth-field">
              <label htmlFor="register-full-name">Họ và tên *</label>
              <input
                id="register-full-name"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Nhập họ và tên"
                required
                maxLength={150}
                autoComplete="name"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-email">Email *</label>
              <input
                id="register-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="example@email.com"
                required
                autoComplete="email"
              />
            </div>

            {/* Thông tin sinh viên */}
            {registrationType === 'student' && (
              <>
                <div className="auth-field">
                  <label htmlFor="student-code">Mã sinh viên *</label>
                  <input
                    id="student-code"
                    name="student_code"
                    value={form.student_code}
                    onChange={handleChange}
                    placeholder="Nhập mã sinh viên"
                    required
                    maxLength={30}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="student-major">Ngành học *</label>
                  <input
                    id="student-major"
                    name="major"
                    value={form.major}
                    onChange={handleChange}
                    placeholder="Nhập ngành học"
                    required
                    maxLength={150}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="student-cohort">Khóa học *</label>
                  <input
                    id="student-cohort"
                    name="cohort"
                    value={form.cohort}
                    onChange={handleChange}
                    placeholder="Ví dụ: K45, K46..."
                    required
                    maxLength={30}
                  />
                </div>
              </>
            )}

            {/* Thông tin nhà tuyển dụng */}
            {registrationType === 'recruiter' && (
              <>
                <div className="auth-field">
                  <label htmlFor="register-phone">
                    Số điện thoại liên hệ *
                  </label>
                  <input
                    id="register-phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Nhập số điện thoại"
                    required
                    maxLength={20}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="company-name">Tên công ty *</label>
                  <input
                    id="company-name"
                    name="company_name"
                    value={form.company_name}
                    onChange={handleChange}
                    placeholder="Nhập tên công ty"
                    required
                    maxLength={200}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="company-website">Website công ty</label>
                  <input
                    id="company-website"
                    type="url"
                    name="company_website"
                    value={form.company_website}
                    onChange={handleChange}
                    placeholder="https://example.com"
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="company-description">
                    Giới thiệu công ty
                  </label>
                  <textarea
                    id="company-description"
                    name="company_description"
                    value={form.company_description}
                    onChange={handleChange}
                    placeholder="Giới thiệu ngắn về công ty..."
                    maxLength={2000}
                    rows={4}
                  />
                </div>
              </>
            )}

            {/* Mật khẩu */}
            <div className="auth-field">
              <label htmlFor="register-password">Mật khẩu *</label>

              <div className="auth-password-wrap">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Ít nhất 8 ký tự"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? '◉' : '◎'}
                </button>
              </div>
            </div>

            {/* Xác nhận mật khẩu */}
            <div className="auth-field">
              <label htmlFor="confirm-password">
                Xác nhận mật khẩu *
              </label>

              <div className="auth-password-wrap">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Nhập lại mật khẩu"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowConfirmPassword(prev => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                  }
                >
                  {showConfirmPassword ? '◉' : '◎'}
                </button>
              </div>
            </div>

            {/* Hướng dẫn xác minh */}
            <div className="auth-info">
              {registrationType === 'student' ? (
                <>
                  <strong>📌 Lưu ý xác minh sinh viên / cựu sinh viên</strong>
                  <p>
                    Hệ thống sẽ đối chiếu mã sinh viên, họ tên,
                    ngành học và khóa học với dữ liệu của trường.
                    Nếu thông tin khớp, bạn được tự động xác minh
                    là cựu sinh viên. Nếu chưa khớp, tài khoản vẫn
                    là Sinh viên và có thể chờ Admin kiểm tra.
                  </p>
                </>
              ) : (
                <>
                  <strong>📌 Lưu ý xác minh nhà tuyển dụng</strong>
                  <p>
                    Bạn có thể truy cập giao diện nhà tuyển dụng
                    ngay sau khi đăng ký. Admin cần xác minh công ty
                    trước khi bạn được phép đăng tin tuyển dụng.
                  </p>
                </>
              )}
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
            </button>
          </form>

          <p className="auth-switch">
            Đã có tài khoản?{' '}
            <Link to="/login">Đăng nhập ngay</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
