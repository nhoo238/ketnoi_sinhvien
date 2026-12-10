
import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import './AuthPages.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);

      const user = await login(email, password);

      const roles = Array.isArray(user?.roles)
        ? user.roles
        : [user?.role].filter(Boolean);

      const isAdmin = roles.some(
        role => String(role).trim().toLowerCase() === 'admin'
      );

      const previousPage = location.state?.from?.pathname;

      if (isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        navigate(previousPage || '/', { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Đăng nhập thất bại!'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <section className="auth-brand-panel">
          <div className="auth-brand-content">
            <div className="auth-brand-logo">✦</div>

            <h1>Alumni Connect</h1>

            <p>
              Kết nối sinh viên, cựu sinh viên và nhà tuyển dụng.
              Cùng chia sẻ tri thức, mở rộng cơ hội và phát triển
              sự nghiệp.
            </p>

            <div className="auth-brand-note">
              Kết nối hôm nay – Đồng hành tương lai.
              <br />
              Một cộng đồng, nhiều cơ hội phát triển.
            </div>
          </div>
        </section>

        <section className="auth-form-panel">
          <div className="auth-heading">
            <h2>Chào mừng trở lại!</h2>
            <p>Đăng nhập để tiếp tục hành trình kết nối của bạn.</p>
          </div>

          {error && (
            <div className="auth-message auth-error">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="auth-field">
              <label htmlFor="login-email">Địa chỉ email</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email của bạn"
                required
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Mật khẩu</label>

              <div className="auth-password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  required
                  autoComplete="current-password"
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

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <p className="auth-switch">
            Chưa có tài khoản?{' '}
            <Link to="/register">Đăng ký ngay</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
