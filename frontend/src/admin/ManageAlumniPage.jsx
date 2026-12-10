
import React, { useCallback, useEffect, useState } from 'react';
import API from '../services/api';

export default function ManageAlumniPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reason, setReason] = useState('');
  const [selected, setSelected] = useState(null);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/admin/alumni/pending');
      const rows = response.data?.data;

      setRequests(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách yêu cầu xác minh.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleDecision = async (request, status) => {
    const id = request._id || request.id;

    if (status === 'Rejected' && !reason.trim()) {
      setError('Vui lòng nhập lý do từ chối.');
      return;
    }

    const confirmed = window.confirm(
      status === 'Verified'
        ? 'Bạn có chắc muốn xác nhận cựu sinh viên này?'
        : 'Bạn có chắc muốn từ chối yêu cầu xác minh này?'
    );

    if (!confirmed) return;

    try {
      await API.patch(`/admin/alumni/${id}/decision`, {
        status,
        rejection_reason: status === 'Rejected' ? reason.trim() : ''
      });

      setSelected(null);
      setReason('');
      setError('');
      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể xử lý yêu cầu xác minh.'
      );
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý cựu sinh viên</h1>
          <p>Kiểm tra và xác minh thông tin cựu sinh viên từ dữ liệu nhà trường.</p>
        </div>

        <button className="admin-refresh-btn" onClick={fetchRequests}>
          ↻ Làm mới
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <div className="admin-table-card">
        <div className="admin-table-heading">
          <h2>Yêu cầu đang chờ xác minh</h2>
          <span>{requests.length} yêu cầu</span>
        </div>

        {loading ? (
          <div className="admin-empty">Đang tải dữ liệu...</div>
        ) : requests.length === 0 ? (
          <div className="admin-empty">Hiện không có yêu cầu nào đang chờ.</div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Thông tin tài khoản</th>
                  <th>Mã sinh viên</th>
                  <th>Họ và tên</th>
                  <th>Ngành học</th>
                  <th>Khóa học</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((item) => (
                  <tr key={item._id || item.id}>
                    <td>
                      {item.user_id?.email || item.email || '—'}
                    </td>
                    <td>{item.student_code || '—'}</td>
                    <td>{item.full_name || '—'}</td>
                    <td>{item.major || '—'}</td>
                    <td>{item.cohort || '—'}</td>
                    <td>
                      <div className="admin-actions">
                        <button
                          className="admin-action-btn approve"
                          onClick={() => handleDecision(item, 'Verified')}
                        >
                          Xác nhận
                        </button>

                        <button
                          className="admin-action-btn reject"
                          onClick={() => {
                            setSelected(item);
                            setReason('');
                            setError('');
                          }}
                        >
                          Từ chối
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <h2>Từ chối xác minh</h2>
            <p>
              Nhập lý do từ chối yêu cầu của{' '}
              <strong>{selected.full_name || selected.student_code}</strong>.
            </p>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Nhập lý do từ chối..."
              rows={4}
            />

            <div className="admin-modal-actions">
              <button
                className="admin-action-btn cancel"
                onClick={() => setSelected(null)}
              >
                Hủy
              </button>

              <button
                className="admin-action-btn reject"
                onClick={() => handleDecision(selected, 'Rejected')}
              >
                Xác nhận từ chối
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .admin-page { color: #29243d; }
        .admin-page-heading {
          display: flex; justify-content: space-between;
          align-items: center; gap: 16px; margin-bottom: 24px;
        }
        .admin-page-heading h1 { margin: 0 0 7px; font-size: 25px; }
        .admin-page-heading p { margin: 0; color: #777386; }
        .admin-refresh-btn, .admin-action-btn {
          border: 0; border-radius: 8px; padding: 10px 13px;
          cursor: pointer; font-weight: 600;
        }
        .admin-refresh-btn { background: #eaf2fb; color: #356eae; }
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
          text-align: left; font-size: 13px;
        }
        .admin-table th { background: #f6f9fc; color: #777386; }
        .admin-actions { display: flex; gap: 7px; }
        .admin-action-btn.approve { background: #e6f7ed; color: #16834c; }
        .admin-action-btn.reject { background: #fff0f0; color: #bd3939; }
        .admin-action-btn.cancel { background: #f0eff4; color: #625d70; }
        .admin-empty { padding: 35px; text-align: center; color: #888; }
        .admin-error {
          padding: 12px 15px; border-radius: 9px;
          margin-bottom: 15px; background: #fff0f0; color: #bd3939;
        }
        .admin-modal-backdrop {
          position: fixed; inset: 0; z-index: 1000;
          background: #17132680; display: grid; place-items: center;
          padding: 20px;
        }
        .admin-modal {
          width: 100%; max-width: 450px; background: white;
          border-radius: 15px; padding: 24px;
        }
        .admin-modal h2 { margin-top: 0; font-size: 20px; }
        .admin-modal p { color: #777386; }
        .admin-modal textarea {
          box-sizing: border-box; width: 100%; padding: 12px;
          border: 1px solid #ded9e8; border-radius: 9px;
          resize: vertical; font: inherit;
        }
        .admin-modal-actions {
          display: flex; justify-content: flex-end;
          gap: 9px; margin-top: 18px;
        }
      `}</style>
    </div>
  );
}
