
import React, { useCallback, useEffect, useState } from 'react';
import API from '../services/api';

const statusLabels = {
  Published: 'Đang công khai',
  Hidden: 'Đang bị ẩn',
  Removed: 'Đã gỡ',
  Closed: 'Đã đóng',
  Pending: 'Chờ duyệt (dữ liệu cũ)',
  Approved: 'Đã duyệt (dữ liệu cũ)',
  Rejected: 'Bị từ chối (dữ liệu cũ)'
};

const statusClasses = {
  Published: 'published',
  Hidden: 'hidden',
  Removed: 'removed',
  Closed: 'closed',
  Pending: 'pending',
  Approved: 'published',
  Rejected: 'removed'
};

const filterOptions = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'Published', label: 'Đang công khai' },
  { value: 'Hidden', label: 'Đang bị ẩn' },
  { value: 'Removed', label: 'Đã gỡ' },
  { value: 'Closed', label: 'Đã đóng' },
  { value: 'Pending', label: 'Chờ duyệt (cũ)' },
  { value: 'Approved', label: 'Đã duyệt (cũ)' },
  { value: 'Rejected', label: 'Bị từ chối (cũ)' }
];

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [actionType, setActionType] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const params = filter ? { status: filter } : {};

      const response = await API.get('/jobs/admin/manage', { params });
      const rows = response.data?.data;

      setJobs(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách tin tuyển dụng.'
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const openActionModal = (job, action) => {
    setSelectedJob(job);
    setActionType(action);
    setReason('');
    setError('');
    setSuccess('');
  };

  const closeModal = () => {
    if (submitting) return;

    setSelectedJob(null);
    setActionType('');
    setReason('');
  };

  const handleModeration = async () => {
    if (!selectedJob) return;

    const jobId = selectedJob._id || selectedJob.id;

    if (!jobId) {
      setError('Không xác định được tin tuyển dụng cần xử lý.');
      return;
    }

    if (
      ['Hidden', 'Removed'].includes(actionType) &&
      !reason.trim()
    ) {
      setError('Vui lòng nhập lý do xử lý tin tuyển dụng.');
      return;
    }

    if (reason.trim().length > 1000) {
      setError('Lý do không được vượt quá 1000 ký tự.');
      return;
    }

    const actionMessages = {
  Hidden: 'Bạn có chắc muốn ẩn tin tuyển dụng này?',
  RequestRevision:
    'Bạn có chắc muốn yêu cầu người đăng chỉnh sửa tin này?',
  Removed: 'Bạn có chắc muốn gỡ tin tuyển dụng này?',
  Published: 'Bạn có chắc muốn khôi phục và công khai tin này?'
};

    if (!window.confirm(actionMessages[actionType])) return;

    try {
      setSubmitting(true);
      setError('');

      const status =
  actionType === 'RequestRevision'
    ? 'Hidden'
    : actionType;

const action =
  actionType === 'RequestRevision'
    ? 'RequestRevision'
    : actionType === 'Hidden'
      ? 'Hide'
      : undefined;

await API.put(`/jobs/admin/${jobId}/status`, {
  status,
  action,
  reason: reason.trim()
});

      setSelectedJob(null);
      setActionType('');
      setReason('');

      setSuccess(
  actionType === 'Published'
    ? 'Đã khôi phục và công khai tin tuyển dụng.'
    : actionType === 'Hidden'
      ? 'Đã ẩn tin tuyển dụng thành công.'
      : actionType === 'RequestRevision'
        ? 'Đã gửi yêu cầu chỉnh sửa cho người đăng.'
        : 'Đã gỡ tin tuyển dụng thành công.'
);

      await fetchJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể cập nhật trạng thái tin tuyển dụng.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getActionTitle = () => {
  if (actionType === 'Hidden') return 'Ẩn tin tuyển dụng';

  if (actionType === 'RequestRevision') {
    return 'Yêu cầu chỉnh sửa tin tuyển dụng';
  }

  if (actionType === 'Removed') return 'Gỡ tin tuyển dụng';

  return 'Khôi phục tin tuyển dụng';
};

const getActionDescription = () => {
  if (actionType === 'Hidden') {
    return 'Tin sẽ tạm thời không hiển thị công khai. Người đăng sẽ nhận được thông báo về việc ẩn tin.';
  }

  if (actionType === 'RequestRevision') {
    return 'Tin sẽ bị ẩn khỏi danh sách công khai. Người đăng nhận được thông báo, chỉnh sửa nội dung và gửi lại trước khi tin được công khai trở lại.';
  }

  if (actionType === 'Removed') {
    return 'Tin sẽ bị gỡ khỏi danh sách công khai và không thể khôi phục bằng chức năng hiện tại.';
  }

  return 'Tin đang bị ẩn thông thường sẽ được công khai trở lại. Tin đang chờ chỉnh sửa không thể khôi phục bằng thao tác này.';
};

  const getEmptyMessage = () => {
    if (filter === 'Published') return 'Không có tin tuyển dụng đang công khai.';
    if (filter === 'Hidden') return 'Không có tin tuyển dụng đang bị ẩn.';
    if (filter === 'Removed') return 'Không có tin tuyển dụng đã gỡ.';
    if (filter === 'Closed') return 'Không có tin tuyển dụng đã đóng.';

    return 'Chưa có tin tuyển dụng nào trong hệ thống.';
  };

  return (
    <div className="admin-page manage-jobs-page">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý tin tuyển dụng</h1>
          <p>
            Giám sát tin tuyển dụng sau khi công khai và xử lý nội dung vi phạm.
          </p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={fetchJobs}
          disabled={loading}
        >
          ↻ Làm mới
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}
      {success && <div className="admin-success">{success}</div>}

      <div className="job-filter-bar">
        <label htmlFor="job-status-filter">Lọc theo trạng thái</label>

        <select
          id="job-status-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {filterOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-heading">
          <h2>Danh sách tin tuyển dụng</h2>
          <span>{jobs.length} tin</span>
        </div>

        {loading ? (
          <div className="admin-empty">Đang tải dữ liệu...</div>
        ) : jobs.length === 0 ? (
          <div className="admin-empty">{getEmptyMessage()}</div>
        ) : (
          <div className="admin-job-list">
            {jobs.map((job) => (
              <article
                className="admin-job-card"
                key={job._id || job.id}
              >
                <div className="admin-job-top">
                  <div>
                    <h3>{job.title || 'Chưa có tiêu đề'}</h3>
                    <p>{job.position || 'Chưa cập nhật vị trí'}</p>
                  </div>

                  <span
                    className={`admin-status ${
                      statusClasses[job.status] || ''
                    }`}
                  >
                    {statusLabels[job.status] || job.status}
                  </span>
                </div>

                <div className="admin-job-meta">
                  <span>
                    Địa điểm: {job.location || 'Chưa cập nhật'}
                  </span>

                  <span>
                    Hình thức: {job.job_type || 'Chưa cập nhật'}
                  </span>

                  <span>
                    Người đăng: {job.creator_id?.email || 'Không rõ'}
                  </span>

                  <span>
                    Ngày đăng:{' '}
                    {job.createdAt
                      ? new Date(job.createdAt).toLocaleDateString('vi-VN')
                      : '—'}
                  </span>
                </div>

                <div className="admin-job-description">
                  <strong>Mô tả công việc</strong>
                  <p>{job.description || 'Chưa có mô tả.'}</p>
                </div>

                <div className="admin-job-description">
                  <strong>Yêu cầu ứng viên</strong>
                  <p>{job.requirements || 'Chưa cập nhật yêu cầu.'}</p>
                </div>

                {job.moderation_reason && (
                  <div className="job-moderation-reason">
                    <strong>Lý do xử lý gần nhất</strong>
                    <p>{job.moderation_reason}</p>
                  </div>
                )}

                <div className="admin-job-actions">
                  {job.status === 'Published' && (
  <>
    <button
      className="admin-action-btn hide"
      onClick={() => openActionModal(job, 'Hidden')}
    >
      Ẩn tin
    </button>

    <button
      className="admin-action-btn approve"
      onClick={() => openActionModal(job, 'RequestRevision')}
    >
      Yêu cầu chỉnh sửa
    </button>

    <button
      className="admin-action-btn reject"
      onClick={() => openActionModal(job, 'Removed')}
    >
      Gỡ tin
    </button>
  </>
)}

                  {job.status === 'Hidden' && (
  <>
    {job.moderation_action === 'RequestRevision' ? (
      <span className="job-no-action">
        Đang chờ người đăng chỉnh sửa và gửi lại.
      </span>
    ) : (
      <button
        className="admin-action-btn approve"
        onClick={() => openActionModal(job, 'Published')}
      >
        Khôi phục tin
      </button>
    )}

    <button
      className="admin-action-btn reject"
      onClick={() => openActionModal(job, 'Removed')}
    >
      Gỡ tin
    </button>
  </>
)}

                  {job.status === 'Removed' && (
                    <span className="job-no-action">
                      Tin đã được gỡ, không thể khôi phục.
                    </span>
                  )}

                  {job.status === 'Closed' && (
                    <span className="job-no-action">
                      Tin đã đóng tuyển dụng.
                    </span>
                  )}

                  {['Pending', 'Approved', 'Rejected'].includes(job.status) && (
                    <span className="job-no-action">
                      Tin thuộc quy trình cũ, không có thao tác kiểm duyệt mới.
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedJob && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <h2>{getActionTitle()}</h2>

            <p>
              Tin tuyển dụng: <strong>{selectedJob.title}</strong>
            </p>

            <p className="job-modal-description">
              {getActionDescription()}
            </p>

            {actionType !== 'Published' && (
              <>
                <label htmlFor="job-moderation-reason">
                  Lý do xử lý <span>*</span>
                </label>

                <textarea
                  id="job-moderation-reason"
                  rows={4}
                  maxLength={1000}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Nhập lý do để người đăng biết nội dung cần khắc phục..."
                />

                <div className="job-reason-counter">
                  {reason.length}/1000 ký tự
                </div>
              </>
            )}

            <div className="admin-modal-actions">
              <button
                className="admin-action-btn cancel"
                onClick={closeModal}
                disabled={submitting}
              >
                Hủy
              </button>

              <button
                className={`admin-action-btn ${
                  actionType === 'Published' ? 'approve' : 'reject'
                }`}
                onClick={handleModeration}
                disabled={submitting}
              >
                {submitting ? 'Đang xử lý...' : 'Xác nhận'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .manage-jobs-page {
          color: #29243d;
        }

        .admin-page-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }

        .admin-page-heading h1 {
          margin: 0 0 7px;
          font-size: 25px;
        }

        .admin-page-heading p {
          margin: 0;
          color: #777386;
          line-height: 1.6;
        }

        .admin-refresh-btn,
        .admin-action-btn {
          border: 0;
          border-radius: 8px;
          padding: 10px 14px;
          cursor: pointer;
          font-weight: 600;
        }

        .admin-refresh-btn {
          background: #eaf2fb;
          color: #356eae;
        }

        .admin-refresh-btn:disabled,
        .admin-action-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .job-filter-bar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 18px;
        }

        .job-filter-bar label {
          font-size: 14px;
          font-weight: 600;
        }

        .job-filter-bar select {
          min-width: 210px;
          padding: 10px 38px 10px 12px;
          border: 1px solid #ded9e8;
          border-radius: 8px;
          background: white;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236d6483' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 13px center;
          background-size: 12px;
          color: #29243d;
          font: inherit;
          appearance: none;
          -webkit-appearance: none;
          cursor: pointer;
        }

        .admin-table-card {
          background: white;
          border: 1px solid #e3ebf3;
          border-radius: 14px;
          overflow: hidden;
        }

        .admin-table-heading {
          display: flex;
          justify-content: space-between;
          padding: 18px 20px;
          align-items: center;
        }

        .admin-table-heading h2 {
          font-size: 17px;
          margin: 0;
        }

        .admin-table-heading span {
          color: #777386;
          font-size: 13px;
        }

        .admin-job-list {
          padding: 0 18px 18px;
        }

        .admin-job-card {
          border: 1px solid #e3ebf3;
          border-radius: 12px;
          padding: 18px;
          margin-top: 12px;
        }

        .admin-job-top {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          align-items: flex-start;
        }

        .admin-job-top h3 {
          margin: 0 0 5px;
          font-size: 17px;
        }

        .admin-job-top p {
          margin: 0;
          color: #777386;
        }

        .admin-job-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 20px;
          margin: 17px 0;
          color: #777386;
          font-size: 13px;
        }

        .admin-job-description {
          margin-top: 14px;
        }

        .admin-job-description p {
          color: #777386;
          line-height: 1.6;
          white-space: pre-line;
          margin-bottom: 0;
        }

        .admin-job-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          align-items: center;
          margin-top: 18px;
        }

        .admin-action-btn.approve {
          background: #e6f7ed;
          color: #16834c;
        }

        .admin-action-btn.hide {
          background: #fff4df;
          color: #a66c10;
        }

        .admin-action-btn.reject {
          background: #fff0f0;
          color: #bd3939;
        }

        .admin-action-btn.cancel {
          background: #f0eff4;
          color: #625d70;
        }

        .admin-status {
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 12px;
          white-space: nowrap;
          background: #f0eff4;
          color: #625d70;
        }

        .admin-status.published {
          background: #e6f7ed;
          color: #16834c;
        }

        .admin-status.hidden {
          background: #fff4df;
          color: #a66c10;
        }

        .admin-status.removed {
          background: #fff0f0;
          color: #bd3939;
        }

        .admin-status.closed {
          background: #eeeef2;
          color: #625d70;
        }

        .admin-status.pending {
          background: #fff4df;
          color: #a66c10;
        }

        .job-moderation-reason {
          margin-top: 15px;
          padding: 12px 14px;
          border-radius: 9px;
          background: #fff8e9;
          color: #805b16;
        }

        .job-moderation-reason p {
          margin: 6px 0 0;
          line-height: 1.5;
          white-space: pre-line;
        }

        .job-no-action {
          color: #888395;
          font-size: 13px;
        }

        .admin-empty {
          padding: 35px;
          text-align: center;
          color: #888;
        }

        .admin-error,
        .admin-success {
          padding: 12px 15px;
          border-radius: 9px;
          margin-bottom: 15px;
        }

        .admin-error {
          background: #fff0f0;
          color: #bd3939;
        }

        .admin-success {
          background: #e6f7ed;
          color: #16834c;
        }

        .admin-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: #17132680;
          display: grid;
          place-items: center;
          padding: 20px;
        }

        .admin-modal {
          width: 100%;
          max-width: 450px;
          max-height: 90vh;
          overflow-y: auto;
          background: white;
          border-radius: 15px;
          padding: 24px;
        }

        .admin-modal h2 {
          margin-top: 0;
          font-size: 20px;
        }

        .admin-modal p {
          color: #777386;
          line-height: 1.5;
        }

        .admin-modal label {
          display: block;
          margin: 15px 0 8px;
          font-size: 14px;
          font-weight: 600;
        }

        .admin-modal label span {
          color: #bd3939;
        }

        .admin-modal textarea {
          box-sizing: border-box;
          width: 100%;
          padding: 12px;
          border: 1px solid #ded9e8;
          border-radius: 9px;
          resize: vertical;
          font: inherit;
        }

        .job-reason-counter {
          margin-top: 5px;
          text-align: right;
          color: #888395;
          font-size: 12px;
        }

        .admin-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 18px;
        }

        @media (max-width: 600px) {
          .admin-page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .admin-job-top {
            flex-direction: column;
          }

          .admin-modal-actions {
            flex-wrap: wrap;
          }
        }
      `}</style>
    </div>
  );
}
