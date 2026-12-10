
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import JobForm from '../components/jobs/JobForm';
import jobService from '../services/jobService';

export default function EditJobPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await jobService.getMyJobs();

        const jobs = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];

        const currentJob = jobs.find(
          (item) => String(item._id) === String(jobId)
        );

        if (!currentJob) {
          setError('Không tìm thấy tin tuyển dụng của bạn.');
          return;
        }

        if (
          currentJob.status !== 'Hidden' ||
          currentJob.moderation_action !== 'RequestRevision'
        ) {
          setError(
            'Tin này không ở trạng thái chờ chỉnh sửa theo yêu cầu của Admin.'
          );
          return;
        }

        setJob(currentJob);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Không thể tải thông tin tin tuyển dụng.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  const handleResubmit = async (jobData) => {
    try {
      setSubmitting(true);
      setError('');

      const response = await jobService.resubmitJob(jobId, jobData);

      navigate('/jobs/my-jobs', {
        state: {
          successMessage:
            response?.message ||
            'Tin tuyển dụng đã được chỉnh sửa và công khai trở lại.'
        }
      });
    } catch (err) {
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="job-create-page">
      <div className="job-create-container">
        <div className="job-create-heading">
          <span className="section-eyebrow">
            QUẢN LÝ TUYỂN DỤNG
          </span>

          <h1>Chỉnh sửa tin tuyển dụng</h1>

          <p>
            Cập nhật thông tin theo yêu cầu của Admin và gửi lại
            tin để được công khai trở lại trên Alumni Connect.
          </p>
        </div>

        {loading && (
          <div className="job-create-notice">
            Đang tải thông tin tin tuyển dụng...
          </div>
        )}

        {!loading && error && (
          <div className="job-create-notice" role="alert">
            <strong>Không thể chỉnh sửa tin tuyển dụng.</strong>
            <p>{error}</p>
            <Link to="/jobs/my-jobs">
              Quay lại tin tuyển dụng của tôi
            </Link>
          </div>
        )}

        {!loading && job && (
          <>
            <div className="job-create-notice" role="status">
              <strong>Admin yêu cầu bạn chỉnh sửa tin này.</strong>
              <p>
                <strong>Lý do:</strong>{' '}
                {job.moderation_reason ||
                  'Admin chưa cung cấp lý do cụ thể.'}
              </p>
              <p>
                Sau khi gửi lại thành công, tin sẽ được công khai
                trở lại.
              </p>
            </div>

            <JobForm
              initialData={job}
              onSubmit={handleResubmit}
              submitting={submitting}
              submitLabel="Lưu chỉnh sửa và gửi lại"
            />
          </>
        )}

        <div className="job-create-footer">
          <Link to="/jobs/my-jobs">
            ← Quay lại tin tuyển dụng của tôi
          </Link>
        </div>
      </div>
    </div>
  );
}
