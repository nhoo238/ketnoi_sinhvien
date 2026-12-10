
import React, { useState } from 'react';

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const initialForm = {
  title: '',
  position: '',
  description: '',
  requirements: '',
  job_type: 'Internship',
  location: '',
  benefits: '',
  application_method: '',
  deadline: ''
};

export default function JobForm({
  onSubmit,
  submitting = false,
  initialData = {},
  submitLabel = 'Đăng tin tuyển dụng'
}) {
  const [form, setForm] = useState(() => ({
    ...initialForm,
    ...initialData,
    deadline: initialData.deadline
      ? String(initialData.deadline).slice(0, 10)
      : ''
  }));

  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.deadline < getToday()) {
      setError('Hạn nộp hồ sơ không được là ngày trong quá khứ.');
      return;
    }

    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        position: form.position.trim(),
        description: form.description.trim(),
        requirements: form.requirements.trim(),
        location: form.location.trim(),
        benefits: form.benefits.trim(),
        application_method: form.application_method.trim(),
        deadline: new Date(`${form.deadline}T23:59:59`).toISOString()
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Không thể gửi thông tin tuyển dụng.'
      );
    }
  };

  return (
    <form className="job-form" onSubmit={handleSubmit}>
      {error && (
        <div className="job-form-error" role="alert">
          {error}
        </div>
      )}

      <div className="job-form-grid">
        <div className="job-form-field">
          <label htmlFor="title">Tiêu đề tin tuyển dụng *</label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={200}
            placeholder="Ví dụ: Tuyển thực tập sinh lập trình"
            required
          />
        </div>

        <div className="job-form-field">
          <label htmlFor="position">Vị trí tuyển dụng *</label>
          <input
            id="position"
            name="position"
            value={form.position}
            onChange={handleChange}
            placeholder="Ví dụ: Frontend Developer"
            required
          />
        </div>

        <div className="job-form-field">
          <label htmlFor="job_type">Hình thức làm việc *</label>
          <select
            id="job_type"
            name="job_type"
            value={form.job_type}
            onChange={handleChange}
            required
          >
            <option value="Internship">Thực tập</option>
            <option value="Full-time">Toàn thời gian</option>
            <option value="Part-time">Bán thời gian</option>
          </select>
        </div>

        <div className="job-form-field">
          <label htmlFor="location">Địa điểm làm việc *</label>
          <input
            id="location"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Ví dụ: TP. Hồ Chí Minh hoặc Remote"
            required
          />
        </div>

        <div className="job-form-field job-form-full">
          <label htmlFor="description">Mô tả công việc *</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            placeholder="Mô tả công việc, nhiệm vụ và trách nhiệm..."
            required
          />
        </div>

        <div className="job-form-field job-form-full">
          <label htmlFor="requirements">Yêu cầu ứng viên *</label>
          <textarea
            id="requirements"
            name="requirements"
            value={form.requirements}
            onChange={handleChange}
            rows={5}
            placeholder="Trình độ, kỹ năng và kinh nghiệm cần thiết..."
            required
          />
        </div>

        <div className="job-form-field job-form-full">
          <label htmlFor="benefits">Quyền lợi</label>
          <textarea
            id="benefits"
            name="benefits"
            value={form.benefits}
            onChange={handleChange}
            rows={3}
            placeholder="Mức hỗ trợ, phụ cấp, chế độ và quyền lợi..."
          />
        </div>

        <div className="job-form-field job-form-full">
          <label htmlFor="application_method">
            Cách thức ứng tuyển *
          </label>
          <textarea
            id="application_method"
            name="application_method"
            value={form.application_method}
            onChange={handleChange}
            rows={3}
            placeholder="Hướng dẫn ứng viên gửi CV hoặc liên hệ ứng tuyển..."
            required
          />
        </div>

        <div className="job-form-field">
          <label htmlFor="deadline">Hạn nộp hồ sơ *</label>
          <input
            id="deadline"
            name="deadline"
            type="date"
            value={form.deadline}
            min={getToday()}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="job-form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Đang xử lý...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
