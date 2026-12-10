
import api from './api';

// Lấy danh sách tin tuyển dụng đang công khai.
export const getJobs = async (params = {}) => {
  const response = await api.get('/jobs', { params });
  return response.data;
};

// Lấy chi tiết một tin tuyển dụng.
export const getJobById = async (jobId) => {
  if (!jobId) {
    throw new Error('Không tìm thấy mã tin tuyển dụng.');
  }

  const response = await api.get(`/jobs/${jobId}`);
  return response.data;
};

// Đăng tin tuyển dụng.
// Backend tự kiểm tra vai trò và trạng thái xác minh.
export const createJob = async (jobData) => {
  const response = await api.post('/jobs', jobData);
  return response.data;
};

// Người đăng chỉnh sửa và gửi lại tin mà Admin đã yêu cầu sửa.
export const resubmitJob = async (jobId, jobData) => {
  if (!jobId) {
    throw new Error('Không tìm thấy mã tin tuyển dụng.');
  }

  const response = await api.put(
    `/jobs/${jobId}/resubmit`,
    jobData
  );

  return response.data;
};
// Lấy danh sách tin của người dùng hiện tại.
export const getMyJobs = async (params = {}) => {
  const response = await api.get('/jobs/my-jobs', { params });
  return response.data;
};

// Đóng tin tuyển dụng của chính người đăng.
export const closeJob = async (jobId) => {
  if (!jobId) {
    throw new Error('Không tìm thấy mã tin tuyển dụng.');
  }

  const response = await api.put(`/jobs/${jobId}/close`);
  return response.data;
};

// Admin ẩn, gỡ hoặc khôi phục tin.
export const updateJobStatus = async (jobId, status, reason = '') => {
  if (!jobId) {
    throw new Error('Không tìm thấy mã tin tuyển dụng.');
  }

  const response = await api.put(`/jobs/admin/${jobId}/status`, {
    status,
    reason
  });

  return response.data;
};

const jobService = {
  getJobs,
  getJobById,
  createJob,
  resubmitJob,
  getMyJobs,
  closeJob,
  updateJobStatus
};

export default jobService;
