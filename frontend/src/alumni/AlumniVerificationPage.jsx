
import React, { useEffect, useState } from 'react';
import './AlumniVerificationPage.css';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const initialForm = {
  student_code: '',
  full_name: '',
  major: '',
  cohort: ''
};

function AlumniVerificationPage() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const token = sessionStorage.getItem('token');

  const fetchStatus = async () => {
    if (!token) {
      setMessage('Vui lòng đăng nhập để xác minh tài khoản.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/alumni/my-verification`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Không thể tải trạng thái xác minh.');
      }

      setStatus(data.data || data);
    } catch (error) {
      setMessage(error.message || 'Không thể kết nối đến máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!token) {
      setMessage('Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.');
      return;
    }

    if (
      !form.student_code.trim() ||
      !form.full_name.trim() ||
      !form.major.trim() ||
      !form.cohort.trim()
    ) {
      setMessage('Vui lòng điền đầy đủ tất cả thông tin.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/alumni/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          student_code: form.student_code.trim(),
          full_name: form.full_name.trim(),
          major: form.major.trim(),
          cohort: form.cohort.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gửi yêu cầu xác minh thất bại.');
      }

      setMessage(
        data.message ||
          'Yêu cầu xác minh đã được tiếp nhận thành công.'
      );

      setForm(initialForm);
      await fetchStatus();
    } catch (error) {
      setMessage(error.message || 'Đã xảy ra lỗi khi gửi yêu cầu.');
    } finally {
      setSubmitting(false);
    }
  };

  const verificationStatus =
    status?.alumni_verification?.status ||
    status?.verification?.status ||
    status?.status ||
    'NotSubmitted';

  const statusInfo = {
    Verified: {
      title: 'Tài khoản đã được xác minh',
      description:
        'Thông tin của bạn đã được xác nhận. Bạn đã đủ điều kiện sử dụng quyền dành cho cựu sinh viên.',
      className: 'verified'
    },
    Pending: {
      title: 'Yêu cầu đang chờ xét duyệt',
      description:
        'Thông tin của bạn chưa được xác minh tự động. Quản trị viên sẽ kiểm tra yêu cầu.',
      className: 'pending'
    },
    Rejected: {
      title: 'Yêu cầu chưa được chấp thuận',
      description:
        'Yêu cầu xác minh trước đó chưa được chấp thuận. Bạn có thể kiểm tra lại thông tin và gửi yêu cầu mới.',
      className: 'rejected'
    },
    NotSubmitted: {
      title: 'Bạn chưa xác minh cựu sinh viên',
      description:
        'Hãy điền thông tin bên dưới để đối chiếu với dữ liệu cựu sinh viên của nhà trường.',
      className: 'not-submitted'
    }
  };

  const currentStatus =
    statusInfo[verificationStatus] || statusInfo.NotSubmitted;

  return (
    <div className="alumni-verification-page">
      <div className="verification-container">
        <div className="verification-heading">
          <span className="verification-label">
            ALUMNICONNECT · XÁC MINH TÀI KHOẢN
          </span>

          <h1>Xác minh cựu sinh viên</h1>

          <p>
            Kết nối với cộng đồng cựu sinh viên và mở rộng cơ hội
            nghề nghiệp của bạn.
          </p>
        </div>

        <div className={`verification-status ${currentStatus.className}`}>
          <div className="status-icon">
            {verificationStatus === 'Verified' ? '✓' : '✦'}
          </div>

          <div>
            <h3>{currentStatus.title}</h3>
            <p>{currentStatus.description}</p>
          </div>
        </div>

        {message && (
          <div className="verification-message" role="alert">
            {message}
          </div>
        )}

        {loading ? (
          <div className="verification-loading">
            Đang tải thông tin xác minh...
          </div>
        ) : verificationStatus === 'Verified' ? (
          <div className="verification-success">
            <h2>Chúc mừng bạn!</h2>
            <p>
              Tài khoản của bạn đã được xác minh là cựu sinh viên.
              Hãy tiếp tục khám phá các cơ hội việc làm trên hệ thống.
            </p>
          </div>
        ) : verificationStatus === 'Pending' ? (
          <div className="verification-waiting">
            <h2>Vui lòng chờ xét duyệt</h2>
            <p>
              Bạn không cần gửi lại yêu cầu khi yêu cầu hiện tại
              vẫn đang chờ quản trị viên xử lý.
            </p>
          </div>
        ) : (
          <form className="verification-form" onSubmit={handleSubmit}>
            <div className="form-title">
              <h2>Thông tin cựu sinh viên</h2>
              <p>
                Vui lòng nhập chính xác thông tin đã sử dụng khi còn học
                tại trường.
              </p>
            </div>

            <div className="verification-field">
              <label htmlFor="student_code">Mã sinh viên</label>
              <input
                id="student_code"
                name="student_code"
                value={form.student_code}
                onChange={handleChange}
                placeholder="Ví dụ: 40201708"
                autoComplete="off"
                required
              />
            </div>

            <div className="verification-field">
              <label htmlFor="full_name">Họ và tên</label>
              <input
                id="full_name"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Nhập họ và tên đầy đủ"
                required
              />
            </div>

            <div className="verification-field">
              <label htmlFor="major">Ngành học</label>
              <input
                id="major"
                name="major"
                value={form.major}
                onChange={handleChange}
                placeholder="Ví dụ: Quản trị kinh doanh"
                required
              />
            </div>

            <div className="verification-field">
              <label htmlFor="cohort">Khóa học</label>
              <input
                id="cohort"
                name="cohort"
                value={form.cohort}
                onChange={handleChange}
                placeholder="Ví dụ: K40"
                required
              />
            </div>

            <div className="verification-note">
              <strong>Lưu ý bảo mật</strong>
              <p>
                Thông tin được sử dụng để đối chiếu với dữ liệu
                của nhà trường, không được công khai trên trang web.
              </p>
            </div>

            <button
              type="submit"
              className="verification-submit"
              disabled={submitting}
            >
              {submitting
                ? 'Đang gửi yêu cầu...'
                : 'Gửi yêu cầu xác minh'}
            </button>
          </form>
        )}

        <button
          type="button"
          className="verification-refresh"
          onClick={fetchStatus}
          disabled={loading}
        >
          Làm mới trạng thái
        </button>
      </div>
    </div>
  );
}

export default AlumniVerificationPage;
