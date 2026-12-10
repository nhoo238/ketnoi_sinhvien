
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import applicationService from '../services/applicationService';

const statusConfig = {
  Submitted: {
    label: 'Mới nộp',
    className: 'submitted'
  },
  Reviewing: {
    label: 'Đang xem xét',
    className: 'reviewing'
  },
  Accepted: {
    label: 'Được chấp nhận',
    className: 'accepted'
  },
  Rejected: {
    label: 'Đã từ chối',
    className: 'rejected'
  },
  Withdrawn: {
    label: 'Đã rút hồ sơ',
    className: 'withdrawn'
  }
};

export default function ApplicantsPage() {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [success, setSuccess] = useState('');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');

      const response =
        await applicationService.getApplicationsByJob(jobId);

      setJob(response?.job || null);
      setApplications(
        Array.isArray(response?.data) ? response.data : []
      );
    } catch (err) {
      console.error('Lỗi tải danh sách ứng viên:', err);

      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách ứng viên.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [jobId]);

  const formatDate = (date) => {
    if (!date) return 'Chưa cập nhật';

    return new Date(date).toLocaleDateString('vi-VN');
  };

  const handleUpdateStatus = async (application, status) => {
    const statusText = statusConfig[status]?.label || status;

    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn chuyển hồ sơ này sang trạng thái "${statusText}" không?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(application._id);
      setError('');
      setSuccess('');

      const response =
        await applicationService.updateApplicationStatus(
          application._id,
          status
        );

      setApplications((previous) =>
        previous.map((item) =>
          item._id === application._id
            ? { ...item, status }
            : item
        )
      );

      setSuccess(
        response?.message ||
        'Cập nhật trạng thái hồ sơ thành công.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể cập nhật trạng thái hồ sơ.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleDownloadCV = async (application) => {
    try {
      setDownloadingId(application._id);
      setError('');

      const blob = await applicationService.downloadCV(
        application._id
      );

      const fileUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = fileUrl;
      link.download = `CV_ung_vien_${application._id}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileUrl);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải CV ứng viên.'
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const countByStatus = (status) =>
    applications.filter((item) => item.status === status).length;

  return (
    <div className="applicants-page">
      <div className="applicants-container">
        <Link to="/jobs/my-jobs" className="applicants-back-link">
          ← Quay lại tin tuyển dụng của tôi
        </Link>

        <header className="applicants-header">
          <span className="section-eyebrow">
            QUẢN LÝ TUYỂN DỤNG
          </span>

          <h1>Danh sách ứng viên</h1>

          <p>
            Theo dõi và xử lý hồ sơ ứng tuyển cho vị trí tuyển dụng của bạn.
          </p>

          {job && (
            <div className="applicants-job-info">
              <strong>{job.title}</strong>
              <span>{job.position}</span>
            </div>
          )}
        </header>

        {error && (
          <div className="applicants-alert error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="applicants-alert success" role="status">
            {success}
          </div>
        )}

        {!loading && !error && (
          <section className="applicants-statistics">
            <div className="applicants-stat-card">
              <strong>{applications.length}</strong>
              <span>Tổng hồ sơ</span>
            </div>

            <div className="applicants-stat-card">
              <strong>{countByStatus('Submitted')}</strong>
              <span>Mới nộp</span>
            </div>

            <div className="applicants-stat-card">
              <strong>{countByStatus('Reviewing')}</strong>
              <span>Đang xem xét</span>
            </div>

            <div className="applicants-stat-card">
              <strong>{countByStatus('Accepted')}</strong>
              <span>Được chấp nhận</span>
            </div>
          </section>
        )}

        {loading && (
          <div className="applicants-empty">
            Đang tải danh sách ứng viên...
          </div>
        )}

        {!loading && !error && applications.length === 0 && (
          <div className="applicants-empty">
            <div className="applicants-empty-icon">📄</div>
            <h3>Chưa có ứng viên nào</h3>
            <p>
              Khi có người nộp hồ sơ vào vị trí này,
              thông tin ứng viên sẽ xuất hiện tại đây.
            </p>
          </div>
        )}

        {!loading && applications.length > 0 && (
          <section className="applicants-list">
            {applications.map((application, index) => {
              const status =
                statusConfig[application.status] || {
                  label: application.status,
                  className: ''
                };

              const candidate = application.student_id || {};

              const canProcess = [
                'Submitted',
                'Reviewing'
              ].includes(application.status);

              return (
                <article
                  className="applicant-card"
                  key={application._id}
                >
                  <div className="applicant-avatar">
  {String(candidate.full_name || candidate.email || 'U')
    .charAt(0)
    .toUpperCase()}
</div>

<div className="applicant-main-info">
  <span className="applicant-number">
    Ứng viên #{index + 1}
  </span>

  <h3>
    {candidate.full_name || 'Chưa cập nhật họ tên'}
  </h3>

  <span>
    Email: {candidate.email || 'Chưa có email'}
  </span>

  <span>
    Vai trò: {candidate.roles?.join(', ') || 'Chưa xác định'}
  </span>

  <span>
    Ngày nộp: {formatDate(application.createdAt)}
  </span>
</div>

                  {application.cover_letter && (
                    <div className="applicant-cover-letter">
                      <strong>Thư giới thiệu</strong>
                      <p>{application.cover_letter}</p>
                    </div>
                  )}

                  <div className="applicant-actions">
                    <button
                      type="button"
                      className="applicant-download-button"
                      disabled={downloadingId === application._id}
                      onClick={() => handleDownloadCV(application)}
                    >
                      {downloadingId === application._id
                        ? 'Đang tải CV...'
                        : '↓ Tải CV ứng viên'}
                    </button>

                    {canProcess && (
                      <div className="applicant-status-actions">
                        {application.status === 'Submitted' && (
                          <button
                            type="button"
                            className="applicant-review-button"
                            disabled={processingId === application._id}
                            onClick={() =>
                              handleUpdateStatus(
                                application,
                                'Reviewing'
                              )
                            }
                          >
                            Đánh dấu đang xem xét
                          </button>
                        )}

                        <button
                          type="button"
                          className="applicant-accept-button"
                          disabled={processingId === application._id}
                          onClick={() =>
                            handleUpdateStatus(
                              application,
                              'Accepted'
                            )
                          }
                        >
                          Chấp nhận
                        </button>

                        <button
                          type="button"
                          className="applicant-reject-button"
                          disabled={processingId === application._id}
                          onClick={() =>
                            handleUpdateStatus(
                              application,
                              'Rejected'
                            )
                          }
                        >
                          Từ chối
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}
