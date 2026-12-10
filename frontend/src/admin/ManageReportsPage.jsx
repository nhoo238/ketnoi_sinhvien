
import React, { useCallback, useEffect, useState } from 'react';
import API from '../services/api';

const statusLabels = {
  Pending: 'Chờ xử lý',
  Processing: 'Đang xử lý',
  Resolved: 'Đã xử lý',
  Rejected: 'Không vi phạm'
};

export default function ManageReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params = {};
      if (filter) params.status = filter;

      const response = await API.get('/admin/reports', { params });
      const rows = response.data?.data;

      setReports(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách báo cáo.'
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const updateReport = async (report, status) => {
    const id = report._id || report.id;

    const confirmed = window.confirm(
      `Bạn có chắc muốn chuyển báo cáo sang trạng thái "${statusLabels[status]}"?`
    );

    if (!confirmed) return;

    try {
      await API.patch(`/admin/reports/${id}/status`, { status });
      await fetchReports();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể cập nhật trạng thái báo cáo.'
      );
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý báo cáo</h1>
          <p>Tiếp nhận và xử lý các báo cáo vi phạm từ cộng đồng.</p>
        </div>

        <button
          type="button"
          className="admin-refresh-btn"
          onClick={fetchReports}
          disabled={loading}
        >
          <span aria-hidden="true">↻</span>
          <span>Làm mới</span>
        </button>
      </div>

      <div className="admin-filter-panel">
        <label htmlFor="report-status">Lọc theo trạng thái</label>

        <select
          id="report-status"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="Pending">Chờ xử lý</option>
        <option value="Processing">Đang xử lý</option>
        <option value="Resolved">Đã xử lý</option>
        <option value="Rejected">Không vi phạm</option>
        </select>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <div className="admin-table-card">
        <div className="admin-table-heading">
          <h2>Danh sách báo cáo</h2>
          <span>{reports.length} báo cáo</span>
        </div>

        {loading ? (
          <div className="admin-empty">Đang tải dữ liệu...</div>
        ) : reports.length === 0 ? (
          <div className="admin-empty">Chưa có báo cáo nào.</div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Người báo cáo</th>
                  <th>Đối tượng bị báo cáo</th>
                  <th>Lý do</th>
                  <th>Ngày gửi</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {reports.map((report) => (
                  <tr key={report._id || report.id}>
                    <td>
                      {report.reporter_id?.email ||
                        report.reporter?.email ||
                        'Không rõ'}
                    </td>

                    <td>
                      {report.target_type || '—'}
                      <small>
                        {report.target_id?._id ||
                          report.target_id ||
                          'Không rõ'}
                      </small>
                    </td>

                    <td>
                      <strong>{report.reason || 'Không có tiêu đề'}</strong>
                      <small>{report.description || ''}</small>
                    </td>

                    <td>
                      {report.createdAt
                        ? new Date(report.createdAt).toLocaleDateString('vi-VN')
                        : '—'}
                    </td>

                    <td>
                      <span className={`admin-status ${report.status}`}>
                        {statusLabels[report.status] || report.status || '—'}
                      </span>
                    </td>

                    <td>
                      <select
                        className="admin-report-select"
                        value={report.status || 'Pending'}
                        onChange={(e) => updateReport(report, e.target.value)}
                        disabled={['Resolved', 'Rejected'].includes(report.status)}
                      >
                        <option value="Pending">Chờ xử lý</option>
                        <option value="Reviewing">Đang xem xét</option>
                        <option value="Resolved">Đã xử lý</option>
                        <option value="Rejected">Không vi phạm</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .admin-page { color: #29243d; }
        .admin-page-heading {
          display: flex; justify-content: space-between;
          align-items: center; gap: 16px; margin-bottom: 24px;
        }
        .admin-page-heading h1 { margin: 0 0 7px; font-size: 25px; }
        .admin-page-heading p { margin: 0; color: #777386; }
        .admin-refresh-btn {
          display: inline-flex; align-items: center; justify-content: center;
          gap: 7px; border: 0; border-radius: 12px; padding: 11px 18px;
          background: #eaf2fb; color: #356eae;
          cursor: pointer; font-size: 14px; font-weight: 650;
          box-shadow: 0 5px 14px rgba(36, 74, 120, .12);
          transition: background .2s ease, box-shadow .2s ease, transform .2s ease;
        }
        .admin-refresh-btn:hover:not(:disabled) {
          background: #dceaf8;
          box-shadow: 0 7px 18px rgba(36, 74, 120, .18);
          transform: translateY(-1px);
        }
        .admin-refresh-btn:disabled {
          cursor: not-allowed; opacity: .6;
        }
        .admin-refresh-btn:focus-visible {
          outline: 3px solid rgba(36, 74, 120, .28);
          outline-offset: 2px;
        }
        .admin-filter-panel {
          display: flex; align-items: center; gap: 14px;
          background: white; border: 1px solid #e3ebf3;
          padding: 16px; border-radius: 12px; margin-bottom: 18px;
          color: #777386; font-size: 14px;
        }
        .admin-filter-panel select, .admin-report-select {
          box-sizing: border-box; height: 42px;
          padding: 0 34px 0 12px; border: 1px solid #e5e1ed;
          border-radius: 8px; background: white; color: #373247;
          font-size: 14px; line-height: 20px;
        }
        .admin-table-card {
          background: white; border: 1px solid #e3ebf3;
          border-radius: 14px; overflow: hidden;
        }
        .admin-table-heading {
          display: flex; justify-content: space-between;
          padding: 18px 20px;
        }
        .admin-table-heading h2 { font-size: 17px; margin: 0; }
        .admin-table-heading span { color: #777386; font-size: 13px; }
        .admin-table-scroll { overflow-x: auto; }
        .admin-table { width: 100%; border-collapse: collapse; min-width: 850px; }
        .admin-table th, .admin-table td {
          padding: 14px; border-top: 1px solid #e8edf3;
          text-align: left; font-size: 13px; vertical-align: top;
        }
        .admin-table th { background: #f6f9fc; color: #777386; }
        .admin-table td small {
          display: block; margin-top: 5px; color: #858092;
          max-width: 220px; overflow-wrap: anywhere;
        }
        .admin-status {
          display: inline-block; padding: 6px 9px;
          border-radius: 20px; font-size: 12px; white-space: nowrap;
          background: #f0f0f2; color: #666;
        }
        .admin-status.Pending { background: #fff4df; color: #a66c10; }
        .admin-status.Processing { background: #eaf2fb; color: #356eae; }
        .admin-status.Resolved { background: #e6f7ed; color: #16834c; }
        .admin-status.Rejected { background: #ffeded; color: #bd3939; }
        .admin-report-select:disabled {
          opacity: .65; cursor: not-allowed;
        }
        .admin-empty { padding: 35px; text-align: center; color: #888; }
        .admin-error {
          padding: 12px 15px; border-radius: 9px;
          margin-bottom: 15px; background: #fff0f0; color: #bd3939;
        }
        @media (max-width: 600px) {
          .admin-page-heading { align-items: flex-start; flex-direction: column; }
          .admin-filter-panel { align-items: flex-start; flex-direction: column; }
        }
      `}</style>
    </div>
  );
}
