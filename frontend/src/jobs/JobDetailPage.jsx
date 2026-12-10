
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import jobService from '../services/jobService';
import applicationService from '../services/applicationService';
import useAuth from '../hooks/useAuth';

export default function JobDetailPage() {
  const { jobId } = useParams();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cv, setCv] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [applicationError, setApplicationError] = useState('');
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const roles = Array.isArray(user?.roles)
    ? user.roles
    : [user?.role].filter(Boolean);

  const normalizedRoles = roles.map(role =>
    String(role).trim().toLowerCase()
  );

  const canApply =
    normalizedRoles.includes('student') ||
    normalizedRoles.includes('alumni');

  useEffect(() => {
    let isMounted = true;

    const fetchJobDetail = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await jobService.getJobById(jobId);
        const jobData =
          response?.data?.job ||
          response?.job ||
          response?.data ||
          response;

        if (!jobData || typeof jobData !== 'object') {
          throw new Error('Không tìm thấy thông tin tin tuyển dụng.');
        }

        if (isMounted) setJob(jobData);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            'Không thể tải thông tin tuyển dụng.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (jobId) {
      fetchJobDetail();
    } else {
      setError('Mã tin tuyển dụng không hợp lệ.');
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [jobId]);
  // Kiểm tra người dùng đã ứng tuyển vị trí này chưa.
useEffect(() => {
  if (!isAuthenticated || !canApply || !job?._id) {
    return;
  }

  let isMounted = true;

  const checkExistingApplication = async () => {
    try {
      const response = await applicationService.getMyApplications();

      const applications = Array.isArray(response?.data)
        ? response.data
        : [];

      const currentApplication = applications.find((application) => {
        const appliedJobId =
          application.job_id?._id ||
          application.job_id;

        return String(appliedJobId) === String(job._id);
      });

      if (isMounted && currentApplication) {
        setApplicationSubmitted(true);
        setApplicationMessage('Bạn đã nộp hồ sơ vào vị trí này.');
      }
    } catch (error) {
      console.error('Không thể kiểm tra hồ sơ đã nộp:', error);
    }
  };

  checkExistingApplication();

  return () => {
    isMounted = false;
  };
}, [job?._id, isAuthenticated, canApply]);

  const formatDate = (date) => {
    if (!date) return 'Chưa cập nhật';

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return 'Chưa cập nhật';

    return parsedDate.toLocaleDateString('vi-VN');
  };

  const getJobType = (type) => {
    const types = {
      Internship: 'Thực tập',
      'Full-time': 'Toàn thời gian',
      'Part-time': 'Bán thời gian'
    };

    return types[type] || type || 'Chưa cập nhật';
  };

  const handleCVChange = (event) => {
    const selectedFile = event.target.files?.[0];

    setApplicationError('');
    setApplicationMessage('');

    if (!selectedFile) {
      setCv(null);
      return;
    }

    const allowedExtensions = /\.(pdf|doc|docx)$/i;

    if (!allowedExtensions.test(selectedFile.name)) {
      setCv(null);
      setApplicationError('CV chỉ hỗ trợ định dạng PDF, DOC hoặc DOCX.');
      event.target.value = '';
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setCv(null);
      setApplicationError('Dung lượng CV không được vượt quá 5 MB.');
      event.target.value = '';
      return;
    }

    setCv(selectedFile);
  };

  const handleApply = async (event) => {
    event.preventDefault();

    setApplicationError('');
    setApplicationMessage('');

    if (!cv) {
      setApplicationError('Vui lòng chọn tệp CV trước khi nộp.');
      return;
    }

    const formData = new FormData();
    formData.append('job_id', job._id || job.id);
    formData.append('cv', cv);
    formData.append('cover_letter', coverLetter);

    try {
      setSubmitting(true);

      const response = await applicationService.submitApplication(formData);

     setApplicationMessage(
  response.message || 'Nộp hồ sơ ứng tuyển thành công!'
);

      setApplicationSubmitted(true);
      setCv(null);
      setCoverLetter('');

      const fileInput = document.getElementById('application-cv');
      if (fileInput) fileInput.value = '';

    } catch (err) {
      if (err.response?.status === 409) {
  setApplicationSubmitted(true);
  setApplicationMessage(
    err.response?.data?.message ||
    'Bạn đã nộp hồ sơ vào vị trí này rồi.'
  );
} else {
  setApplicationError(
    err.response?.data?.message ||
    'Không thể nộp hồ sơ. Vui lòng thử lại.'
  );
}
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="job-detail-state">
        <div className="job-detail-spinner"></div>
        <p>Đang tải thông tin tuyển dụng...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-detail-state">
        <div className="job-detail-state-icon">📭</div>
        <h2>Không tìm thấy tin tuyển dụng</h2>
        <p>{error || 'Tin tuyển dụng không tồn tại hoặc đã bị xóa.'}</p>
        <Link to="/jobs" className="job-detail-back-button">
          ← Quay lại danh sách việc làm
        </Link>
      </div>
    );
  }

  const title = job.title || 'Chưa có tiêu đề';
  const position = job.position || title;
  const company = job.company_name || job.company || 'Nhà tuyển dụng';
  const location = job.location || 'Chưa cập nhật';
  const description = job.description || 'Chưa có mô tả công việc.';
  const requirements = job.requirements || 'Chưa cập nhật yêu cầu.';
  const benefits = job.benefits || 'Chưa cập nhật quyền lợi.';
  const deadline = job.deadline;

  const isExpired =
    !deadline || new Date(deadline).getTime() <= Date.now();

  return (
    <div className="job-detail-page">
      <div className="job-detail-container">
        <Link to="/jobs" className="job-detail-back">
          ← Quay lại danh sách việc làm
        </Link>

        <section className="job-detail-header">
          <div className="job-detail-company-icon">
            {company.charAt(0).toUpperCase()}
          </div>

          <div className="job-detail-heading">
            <span className="job-detail-eyebrow">
              CƠ HỘI NGHỀ NGHIỆP
            </span>
            <h1>{title}</h1>
            <p className="job-detail-company">{company}</p>

            <div className="job-detail-tags">
              <span>📍 {location}</span>
              <span>💼 {getJobType(job.job_type)}</span>
            </div>
          </div>
        </section>

        <div className="job-detail-layout">
          <main className="job-detail-main">
            <section className="job-detail-card">
              <h2>Giới thiệu công việc</h2>
              <p className="job-detail-position">
                Vị trí: <strong>{position}</strong>
              </p>
              <div className="job-detail-text">{description}</div>
            </section>

            <section className="job-detail-card">
              <h2>Yêu cầu công việc</h2>
              <div className="job-detail-text">{requirements}</div>
            </section>

            <section className="job-detail-card">
              <h2>Quyền lợi</h2>
              <div className="job-detail-text">{benefits}</div>
            </section>

            {isAuthenticated && canApply && (
              <section className="job-detail-card application-form-card">
                <h2>Ứng tuyển vị trí này</h2>
                <p>
                  Tải lên CV của bạn để nhà tuyển dụng xem xét hồ sơ.
                  Chấp nhận PDF, DOC hoặc DOCX, tối đa 5 MB.
                </p>

                {applicationMessage && (
                  <div className="application-success">
                    {applicationMessage}
                    <p>
                      Bạn có thể theo dõi kết quả tại{' '}
                      <Link to="/applications/my-applications">
                        Hồ sơ đã ứng tuyển
                      </Link>.
                    </p>
                  </div>
                )}

                {applicationError && (
                  <div className="application-error">
                    {applicationError}
                  </div>
                )}

                {applicationSubmitted ? (
                    <div className="application-success">
                      <h3>✓ Bạn đã ứng tuyển thành công</h3>
                      <p>{applicationMessage}</p>
                      <Link to="/applications/my-applications">
                        Xem hồ sơ đã ứng tuyển →
                      </Link>
                    </div>
                  ) : !isExpired ? (
                    <form onSubmit={handleApply}>
                    <div className="application-form-group">
                      <label htmlFor="application-cv">
                        CV của bạn <span>*</span>
                      </label>
                      <input
                        id="application-cv"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleCVChange}
                      />
                      {cv && (
                        <small>Tệp đã chọn: {cv.name}</small>
                      )}
                    </div>

                    <div className="application-form-group">
                      <label htmlFor="application-cover-letter">
                        Thư giới thiệu (không bắt buộc)
                      </label>
                      <textarea
                        id="application-cover-letter"
                        rows="5"
                        value={coverLetter}
                        onChange={(event) =>
                          setCoverLetter(event.target.value)
                        }
                        placeholder="Giới thiệu ngắn gọn về bản thân và lý do bạn phù hợp với vị trí này..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={submitting}
                    >
                      {submitting ? 'Đang gửi hồ sơ...' : 'Nộp hồ sơ ứng tuyển'}
                    </button>
                  </form>
                ) : (
                  <p>Tin tuyển dụng đã hết hạn nhận hồ sơ.</p>
                )}
              </section>
            )}

            {!isAuthenticated && (
              <section className="job-detail-card">
                <h2>Bạn muốn ứng tuyển vị trí này?</h2>
                <p>Vui lòng đăng nhập bằng tài khoản Sinh viên hoặc Cựu sinh viên.</p>
                <Link to="/login" className="primary-button">
                  Đăng nhập để ứng tuyển
                </Link>
              </section>
            )}
          </main>

          <aside className="job-detail-sidebar">
            <div className="job-detail-card job-detail-summary">
              <h2>Thông tin tuyển dụng</h2>

              <div className="job-summary-item">
                <span>📍 Địa điểm</span>
                <strong>{location}</strong>
              </div>

              <div className="job-summary-item">
                <span>💼 Hình thức</span>
                <strong>{getJobType(job.job_type)}</strong>
              </div>

              <div className="job-summary-item">
                <span>📅 Hạn ứng tuyển</span>
                <strong>{formatDate(deadline)}</strong>
              </div>

              {job.createdAt && (
                <div className="job-summary-item">
                  <span>🕒 Ngày đăng</span>
                  <strong>{formatDate(job.createdAt)}</strong>
                </div>
              )}

              <div className="job-detail-deadline">
                Hãy đọc kỹ thông tin và yêu cầu trước khi ứng tuyển.
              </div>

              {job.application_method && (
                <div className="job-application-method">
                  <h3>Cách thức ứng tuyển</h3>
                  <p>{job.application_method}</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
