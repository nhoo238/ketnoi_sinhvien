
import api from './api';

// Nộp hồ sơ kèm CV và thư giới thiệu.
const submitApplication = async (formData) => {
  const response = await api.post('/applications', formData);
  return response.data;
};

// Lấy danh sách hồ sơ ứng tuyển của người dùng.
const getMyApplications = async () => {
  const response = await api.get('/applications/my-applications');
  return response.data;
};

// Lấy danh sách ứng viên của một tin tuyển dụng.
const getApplicationsByJob = async (jobId) => {
  const response = await api.get(`/applications/job/${jobId}`);
  return response.data;
};

// Cập nhật trạng thái hồ sơ ứng tuyển.
const updateApplicationStatus = async (applicationId, status) => {
  const response = await api.put(
    `/applications/${applicationId}/status`,
    { status }
  );
  return response.data;
};

// Tải CV ứng viên.
const downloadCV = async (applicationId) => {
  const response = await api.get(
    `/applications/${applicationId}/cv`,
    { responseType: 'blob' }
  );

  return response.data;
};

const applicationService = {
  submitApplication,
  getMyApplications,
  getApplicationsByJob,
  updateApplicationStatus,
  downloadCV
};

export default applicationService;
