
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import useAuth from '../hooks/useAuth';
import JobForm from '../components/jobs/JobForm';
import jobService from '../services/jobService';

export default function CreateJobPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const roles = Array.isArray(user?.roles)
    ? user.roles
    : [user?.role].filter(Boolean);

  const normalizedRoles = roles.map((role) =>
    String(role).trim().toLowerCase()
  );

  const isAlumni = normalizedRoles.includes('alumni');
  const isRecruiter = normalizedRoles.includes('recruiter');

  const recruiterStatus =
    user?.recruiter_verification?.status || 'NotRequested';

  const rejectionReason =
    user?.recruiter_verification?.rejection_reason || '';

  // Alumni vẫn được đăng tin theo quy tắc hiện tại.
  // Recruiter chỉ được đăng tin sau khi Admin xác minh.
  const canCreateJob =
    isAlumni || (isRecruiter && recruiterStatus === 'Verified');

  const handleCreateJob = async (jobData) => {
    try {
      setSubmitting(true);
      setMessage('');

      const response = await jobService.createJob(jobData);

      navigate('/jobs/my-jobs', {
        state: {
          successMessage:
            response?.message ||
            'Tin tuyển dụng đã được đăng công khai thành công.'
        }
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Không thể đăng tin tuyển dụng.'
      );
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="job-create-page">
      <div className="job-create-container">
        <div className="job-create-heading">
          <span className="section-eyebrow">
            DÀNH CHO NHÀ TUYỂN DỤNG VÀ CỰU SINH VIÊN
          </span>

          <h1>Đăng tin tuyển dụng</h1>

          <p>
            Chia sẻ cơ hội nghề nghiệp và kết nối với những ứng viên
            phù hợp trong cộng đồng Alumni Connect.
          </p>
        </div>

        {isRecruiter && !canCreateJob && (
          <div className="job-create-notice" role="status">
            {recruiterStatus === 'Rejected' ? (
              <>
                <strong>Tài khoản chưa được xác minh.</strong>
                <p>
                  Yêu cầu xác minh doanh nghiệp của bạn chưa được
                  Admin chấp thuận. Bạn vui lòng liên hệ Admin để
                  được hỗ trợ.
                </p>

                {rejectionReason && (
                  <p>
                    <strong>Lý do:</strong> {rejectionReason}
                  </p>
                )}
              </>
            ) : (
              <>
                <strong>Tài khoản đang chờ xác minh.</strong>
                <p>
                  Bạn chưa thể đăng tin tuyển dụng cho đến khi
                  tài khoản doanh nghiệp được Admin xác minh.
                  Sau khi xác minh thành công, bạn có thể quay lại
                  trang này để đăng tin.
                </p>
              </>
            )}

            <p>
              Trong thời gian chờ, bạn vẫn có thể xem các cơ hội
              việc làm trên Alumni Connect.
            </p>

            <Link to="/jobs">Xem danh sách việc làm →</Link>
          </div>
        )}

        {canCreateJob && (
          <>
            {message && (
              <div role="alert" className="job-form-error">
                {message}
              </div>
            )}

            <div className="job-create-notice">
              <strong>Lưu ý:</strong> Tin tuyển dụng sẽ được công khai
              ngay sau khi đăng thành công nếu thông tin hợp lệ.
            </div>

            <JobForm
              onSubmit={handleCreateJob}
              submitting={submitting}
              submitLabel="Đăng tin tuyển dụng"
            />
          </>
        )}

        <div className="job-create-footer">
          <Link to="/jobs">← Quay lại danh sách việc làm</Link>
        </div>
      </div>
    </div>
  );
}
