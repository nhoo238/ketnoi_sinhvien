
import React, { useEffect, useState } from 'react';
import applicationService from '../services/applicationService';

const statusLabels = {
  Submitted: 'Đã nộp',
  Reviewing: 'Đang xem xét',
  Accepted: 'Được chấp nhận',
  Rejected: 'Không được chọn',
  Withdrawn: 'Đã rút hồ sơ'
};

const statusClasses = {
  Submitted: 'submitted',
  Reviewing: 'reviewing',
  Accepted: 'accepted',
  Rejected: 'rejected',
  Withdrawn: 'withdrawn'
};

const jobTypeLabels = {
  Internship: 'Thực tập',
  'Full-time': 'Toàn thời gian',
  'Part-time': 'Bán thời gian'
};

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState('');
  const [processingId, setProcessingId] = useState('');
const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await applicationService.getMyApplications();

        const data = Array.isArray(response?.data)
          ? response.data
          : [];

        if (isMounted) {
          setApplications(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Không thể tải danh sách hồ sơ ứng tuyển.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (date) => {
    if (!date) return 'Chưa cập nhật';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return 'Chưa cập nhật';
    }

    return parsed.toLocaleDateString('vi-VN');
  };

  const handleDownloadCV = async (application) => {
    try {
      setDownloadingId(application._id);

      const blob = await applicationService.downloadCV(application._id);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'CV-ung-tuyen';

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Không thể tải CV. Vui lòng thử lại.'
      );
    } finally {
      setDownloadingId('');
    }
  };

  const handleWithdraw = async (application) => {
  const confirmed = window.confirm(
    'Bạn có chắc chắn muốn rút hồ sơ ứng tuyển này không?'
  );

  if (!confirmed) return;

  try {
    setProcessingId(application._id);
    setActionMessage('');

    const response = await applicationService.updateApplicationStatus(
      application._id,
      'Withdrawn'
    );

    setApplications((previous) =>
      previous.map((item) =>
        item._id === application._id
          ? { ...item, status: 'Withdrawn' }
          : item
      )
    );

    setActionMessage(
      response?.message || 'Đã rút hồ sơ ứng tuyển thành công.'
    );
  } catch (err) {
    setActionMessage(
      err.response?.data?.message ||
      'Không thể rút hồ sơ. Vui lòng thử lại.'
    );
  } finally {
    setProcessingId('');
  }
};

  if (loading) {
    return (
      <div className="my-applications-state">
        Đang tải danh sách hồ sơ ứng tuyển...
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-applications-state my-applications-error">
        {error}
      </div>
    );
  }

  return (
    <div className="my-applications-page">
      <div className="my-applications-container">
        <div className="my-applications-header">
          <span className="section-eyebrow">
            QUẢN LÝ ỨNG TUYỂN
          </span>

          <h1>Hồ sơ ứng tuyển của tôi</h1>

          <p>
            Theo dõi các vị trí bạn đã ứng tuyển và kết quả
            xử lý hồ sơ từ nhà tuyển dụng.
          </p>
        </div>

        <div className="my-applications-summary">
          <div>
            <strong>{applications.length}</strong>
            <span>Tổng hồ sơ đã nộp</span>
          </div>
          {actionMessage && (
          <div className="my-application-action-message" role="status">
            {actionMessage}
          </div>
        )}

          <div>
            <strong>
              {applications.filter(
                item => item.status === 'Reviewing'
              ).length}
            </strong>
            <span>Đang xem xét</span>
          </div>

          <div>
            <strong>
              {applications.filter(
                item => item.status === 'Accepted'
              ).length}
            </strong>
            <span>Được chấp nhận</span>
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="my-applications-empty">
            <div className="my-applications-empty-icon">📄</div>
            <h2>Bạn chưa có hồ sơ ứng tuyển nào</h2>
            <p>
              Hãy khám phá các cơ hội việc làm và gửi hồ sơ
              đến vị trí phù hợp với bạn.
            </p>

            <a href="/jobs" className="primary-button">
              Khám phá việc làm
            </a>
          </div>
        ) : (
          <div className="my-applications-list">
            {applications.map((application) => {
              const job = application.job_id || {};

              return (
                <article
                  className="my-application-card"
                  key={application._id}
                >
                  <div className="my-application-card-header">
                    <div>
                      <h2>
                        {job.title || 'Tin tuyển dụng không còn tồn tại'}
                      </h2>

                      <p>
                        {job.position || 'Chưa cập nhật vị trí'}
                      </p>
                    </div>

                    <span
                      className={`application-status status-${statusClasses[application.status] || 'submitted'}`}
                    >
                      {statusLabels[application.status] || application.status}
                    </span>
                  </div>

                  <div className="my-application-meta">
                    <span>
                      📍 {job.location || 'Chưa cập nhật'}
                    </span>

                    <span>
                      💼 {jobTypeLabels[job.job_type] || job.job_type || 'Chưa cập nhật'}
                    </span>

                    <span>
                      📅 Ngày nộp: {formatDate(application.createdAt)}
                    </span>
                  </div>

                  <div className="my-application-footer">
  <span>
    Hạn ứng tuyển: {formatDate(job.deadline)}
  </span>

  <div className="my-application-actions">
    <button
      type="button"
      className="application-download-button"
      onClick={() => handleDownloadCV(application)}
      disabled={downloadingId === application._id}
    >
      {downloadingId === application._id
        ? 'Đang tải...'
        : 'Tải CV đã nộp'}
    </button>

    {['Submitted', 'Reviewing'].includes(application.status) && (
      <button
        type="button"
        className="application-withdraw-button"
        onClick={() => handleWithdraw(application)}
        disabled={processingId === application._id}
      >
        {processingId === application._id
          ? 'Đang xử lý...'
          : 'Rút hồ sơ'}
      </button>
    )}
  </div>
</div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
