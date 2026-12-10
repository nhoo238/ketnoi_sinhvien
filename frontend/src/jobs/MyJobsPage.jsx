
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import jobService from '../services/jobService';

const statusConfig = {
  Published: {
    label: 'Đang công khai',
    className: 'published'
  },
  Hidden: {
    label: 'Đang bị ẩn',
    className: 'hidden'
  },
  Removed: {
    label: 'Đã bị gỡ',
    className: 'removed'
  },
  Closed: {
    label: 'Đã đóng',
    className: 'closed'
  },
  Pending: {
    label: 'Chờ duyệt (dữ liệu cũ)',
    className: 'pending'
  },
  Approved: {
    label: 'Đã duyệt (dữ liệu cũ)',
    className: 'published'
  },
  Rejected: {
    label: 'Bị từ chối (dữ liệu cũ)',
    className: 'removed'
  }
};

export default function MyJobsPage() {
  const location = useLocation();

  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [closingId, setClosingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(
    location.state?.successMessage || ''
  );

  const fetchMyJobs = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await jobService.getMyJobs();

      const jobList = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : [];

      setJobs(jobList);
    } catch (err) {
      console.error('Lỗi tải tin tuyển dụng:', err);

      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách tin tuyển dụng của bạn.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    if (filter === 'All') return jobs;

    return jobs.filter((job) => job.status === filter);
  }, [jobs, filter]);

  const formatDate = (date) => {
    if (!date) return 'Chưa cập nhật';

    return new Date(date).toLocaleDateString('vi-VN');
  };

  const handleCloseJob = async (job) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn đóng tin tuyển dụng "${job.title}" không?`
    );

    if (!confirmed) return;

    try {
      setClosingId(job._id);
      setError('');
      setSuccess('');

      const response = await jobService.closeJob(job._id);

      setSuccess(
        response?.message ||
        'Đã đóng tin tuyển dụng thành công.'
      );

      await fetchMyJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể đóng tin tuyển dụng.'
      );
    } finally {
      setClosingId(null);
    }
  };

  const countByStatus = (status) => {
    if (status === 'All') return jobs.length;

    return jobs.filter((job) => job.status === status).length;
  };

  return (
    <div className="my-jobs-page">
      <div className="my-jobs-container">
        <section className="my-jobs-header">
          <div>
            <span className="section-eyebrow">
              QUẢN LÝ TUYỂN DỤNG
            </span>

            <h1>Tin tuyển dụng của tôi</h1>

            <p>
              Theo dõi và quản lý những cơ hội việc làm bạn đã đăng
              trên Alumni Connect.
            </p>
          </div>

          <Link to="/jobs/create" className="primary-button">
            + Đăng tin mới
          </Link>
        </section>

        {success && (
          <div className="my-jobs-success" role="status">
            {success}
          </div>
        )}

        {error && (
          <div className="my-jobs-error" role="alert">
            {error}
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Đóng thông báo"
            >
              ×
            </button>
          </div>
        )}

        <section className="my-jobs-filters">
          {[
            { value: 'All', label: 'Tất cả' },
            { value: 'Published', label: 'Đang công khai' },
            { value: 'Hidden', label: 'Đang bị ẩn' },
            { value: 'Removed', label: 'Đã bị gỡ' },
            { value: 'Closed', label: 'Đã đóng' }
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              className={
                filter === item.value
                  ? 'my-jobs-filter active'
                  : 'my-jobs-filter'
              }
              onClick={() => setFilter(item.value)}
            >
              {item.label}
              <span>{countByStatus(item.value)}</span>
            </button>
          ))}
        </section>

        {loading && (
          <div className="my-jobs-empty">
            Đang tải danh sách tin tuyển dụng...
          </div>
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <div className="my-jobs-empty">
            <div className="my-jobs-empty-icon">💼</div>

            <h3>
              {jobs.length === 0
                ? 'Bạn chưa đăng tin tuyển dụng nào'
                : 'Không có tin tuyển dụng ở trạng thái này'}
            </h3>

            <p>
              {jobs.length === 0
                ? 'Hãy chia sẻ cơ hội nghề nghiệp đầu tiên của bạn với cộng đồng.'
                : 'Bạn có thể chọn trạng thái khác để xem các tin tuyển dụng.'}
            </p>

            {jobs.length === 0 && (
              <Link to="/jobs/create" className="primary-button">
                Đăng tin tuyển dụng
              </Link>
            )}
          </div>
        )}

        {!loading && filteredJobs.length > 0 && (
          <section className="my-jobs-list">
            {filteredJobs.map((job) => {
              const status = statusConfig[job.status] || {
                label: job.status || 'Không xác định',
                className: ''
              };

              const canClose = ['Published', 'Approved'].includes(
                job.status
              );

              return (
                <article className="my-job-card" key={job._id}>
                  <div className="my-job-card-header">
                    <div>
                      <span className="my-job-type">
                        {job.job_type === 'Internship'
                          ? 'Thực tập'
                          : job.job_type === 'Full-time'
                            ? 'Toàn thời gian'
                            : job.job_type === 'Part-time'
                              ? 'Bán thời gian'
                              : job.job_type}
                      </span>

                      <h3>{job.title}</h3>

                      <h4>{job.position}</h4>
                    </div>

                    <span
                      className={`my-job-status ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="my-job-information">
                    <span>📍 {job.location || 'Chưa cập nhật'}</span>
                    <span>
                      📅 Ngày đăng: {formatDate(job.createdAt)}
                    </span>
                    <span>
                      ⏰ Hạn nộp: {formatDate(job.deadline)}
                    </span>
                  </div>

                  {job.description && (
                    <p className="my-job-description">
                      {job.description.length > 250
                        ? `${job.description.slice(0, 250)}...`
                        : job.description}
                    </p>
                  )}

                  {['Hidden', 'Removed'].includes(job.status) && (
  <div className="my-job-moderation">
    <strong>
      {job.status === 'Hidden'
        ? job.moderation_action === 'RequestRevision'
          ? 'Admin yêu cầu chỉnh sửa tin tuyển dụng'
          : 'Tin tuyển dụng đang bị ẩn'
        : 'Tin tuyển dụng đã bị gỡ'}
    </strong>

    <p>
      Lý do xử lý:{' '}
      {job.moderation_reason ||
        'Chưa có thông tin lý do.'}
    </p>

    {job.moderated_at && (
      <small>
        Thời gian xử lý:{' '}
        {formatDate(job.moderated_at)}
      </small>
    )}

    {job.status === 'Hidden' &&
      job.moderation_action === 'RequestRevision' && (
        <p>
          Vui lòng chỉnh sửa nội dung theo yêu cầu của Admin
          và gửi lại để tin được công khai.
        </p>
      )}
  </div>
)}

                  {job.status === 'Closed' && (
                    <div className="my-job-closed-notice">
                      Tin tuyển dụng này đã được đóng.
                    </div>
                  )}

                  <div className="my-job-actions">
                  {job.status === 'Hidden' &&
                    job.moderation_action === 'RequestRevision' && (
                      <Link
                        to={`/jobs/${job._id}/edit`}
                        className="primary-button"
                      >
                        Chỉnh sửa và gửi lại
                      </Link>
                    )}
                    {['Published', 'Approved'].includes(job.status) && (
                      <Link to={`/jobs/${job._id}`}>
                        Xem chi tiết
                      </Link>
                    )}

                    <Link to={`/jobs/${job._id}/applicants`}>
                      Xem ứng viên
                    </Link>
                    {canClose && (
                      <button
                        type="button"
                        className="my-job-close-button"
                        disabled={closingId === job._id}
                        onClick={() => handleCloseJob(job)}
                      >
                        {closingId === job._id
                          ? 'Đang xử lý...'
                          : 'Đóng tin tuyển dụng'}
                      </button>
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
