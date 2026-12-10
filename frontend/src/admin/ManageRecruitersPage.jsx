
import React, { useEffect, useState } from 'react';
import API from '../services/api';

export default function ManageRecruitersPage() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchRecruiters = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/admin/recruiters/pending', {
        params: { page: 1, limit: 100 }
      });

      setRecruiters(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách nhà tuyển dụng.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruiters();
  }, []);

  const handleDecision = async (userId, status, reason = '') => {
    try {
      setProcessing(true);
      setError('');

      await API.patch(
        `/admin/recruiters/${userId}/verification`,
        {
          status,
          rejection_reason: reason
        }
      );

      setSelectedUser(null);
      setRejectionReason('');

      await fetchRecruiters();

      alert(
        status === 'Verified'
          ? 'Đã xác minh nhà tuyển dụng thành công!'
          : 'Đã từ chối yêu cầu xác minh.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể xử lý yêu cầu xác minh.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      setError('Vui lòng nhập lý do từ chối.');
      return;
    }

    if (!selectedUser) return;

    handleDecision(
      selectedUser._id,
      'Rejected',
      rejectionReason.trim()
    );
  };

  const handleApprove = (user) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xác minh nhà tuyển dụng ${user.company_name || user.email}?`
    );

    if (confirmed) {
      handleDecision(user._id, 'Verified');
    }
  };

  return (
    <div className="recruiter-admin-page">
      <style>{`
        .recruiter-admin-page {
          color: #29243d;
        }

        .recruiter-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 24px;
        }

        .recruiter-heading h2 {
          margin: 0 0 7px;
          font-size: 23px;
        }

        .recruiter-heading p {
          margin: 0;
          color: #858397;
          font-size: 13px;
        }

        .recruiter-refresh {
          border: 0;
          border-radius: 12px;
          padding: 11px 18px;
          background: #eaf2fb;
          color: #356eae;
          cursor: pointer;
          font-size: 14px;
          font-weight: 650;
          box-shadow: 0 5px 14px rgba(36, 74, 120, 0.12);
          transition: background 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
        }

        .recruiter-refresh:hover:not(:disabled) {
          background: #dceaf8;
          box-shadow: 0 7px 18px rgba(36, 74, 120, 0.18);
          transform: translateY(-1px);
        }

        .recruiter-refresh:focus-visible {
          outline: 3px solid rgba(36, 74, 120, 0.28);
          outline-offset: 2px;
        }

        .recruiter-refresh:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .recruiter-summary {
          background: white;
          border: 1px solid #e3ebf3;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
        }

        .recruiter-summary span {
          display: block;
          color: #858397;
          font-size: 13px;
          margin-bottom: 8px;
        }

        .recruiter-summary strong {
          font-size: 27px;
          color: #356eae;
        }

        .recruiter-table-wrap {
          overflow-x: auto;
          background: white;
          border: 1px solid #e3ebf3;
          border-radius: 12px;
        }

        .recruiter-table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
        }

        .recruiter-table th,
        .recruiter-table td {
          padding: 15px;
          text-align: left;
          border-bottom: 1px solid #f0eff5;
          font-size: 13px;
        }

        .recruiter-table th {
          color: #504a62;
          background: #f6f9fc;
          font-size: 14px;
          font-weight: 700;
        }

        .recruiter-company {
          font-weight: 700;
          color: #302a4c;
        }

        .recruiter-email {
          color: #858397;
          margin-top: 5px;
        }

        .recruiter-link {
          color: #356eae;
          text-decoration: none;
          overflow-wrap: anywhere;
        }

        .recruiter-pending {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          background: #fff5df;
          color: #a56a00;
          font-size: 11px;
          font-weight: 700;
        }

        .recruiter-actions {
          display: flex;
          gap: 7px;
        }

        .recruiter-btn {
          border: 0;
          border-radius: 7px;
          padding: 8px 11px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 650;
        }

        .recruiter-btn:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .recruiter-approve {
          color: #187b45;
          background: #e9f8ef;
        }

        .recruiter-reject {
          color: #b42335;
          background: #fff0f1;
        }

        .recruiter-message {
          padding: 16px;
          border-radius: 9px;
          margin-bottom: 16px;
          font-size: 13px;
        }

        .recruiter-error {
          background: #fff0f0;
          color: #b42335;
        }

        .recruiter-empty {
          text-align: center !important;
          padding: 45px 20px !important;
          color: #858397;
        }

        .recruiter-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2000;
          background: rgba(20, 17, 35, .5);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .recruiter-modal {
          width: 100%;
          max-width: 480px;
          background: white;
          padding: 25px;
          border-radius: 14px;
          box-shadow: 0 15px 50px rgba(0,0,0,.15);
        }

        .recruiter-modal h3 {
          margin: 0 0 10px;
        }

        .recruiter-modal p {
          color: #858397;
          font-size: 13px;
          line-height: 1.6;
        }

        .recruiter-modal textarea {
          width: 100%;
          min-height: 110px;
          padding: 12px;
          border: 1px solid #ddd9e8;
          border-radius: 8px;
          resize: vertical;
          font: inherit;
          box-sizing: border-box;
        }

        .recruiter-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 18px;
        }

        @media (max-width: 600px) {
          .recruiter-heading h2 {
            font-size: 20px;
          }
        }
      `}</style>

      <div className="recruiter-heading">
        <div>
          <h2>Xác minh nhà tuyển dụng</h2>
          <p>
            Kiểm tra thông tin doanh nghiệp và phê duyệt
            yêu cầu tham gia hệ thống.
          </p>
        </div>

        <button
          className="recruiter-refresh"
          onClick={fetchRecruiters}
          disabled={loading}
        >
          ↻ Làm mới
        </button>
      </div>

      <div className="recruiter-summary">
        <span>Nhà tuyển dụng đang chờ xác minh</span>
        <strong>{recruiters.length}</strong>
      </div>

      {error && (
        <div className="recruiter-message recruiter-error">
          {error}
        </div>
      )}

      <div className="recruiter-table-wrap">
        <table className="recruiter-table">
          <thead>
            <tr>
              <th>Doanh nghiệp / Email</th>
              <th>Điện thoại</th>
              <th>Website</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="recruiter-empty">
                  Đang tải danh sách...
                </td>
              </tr>
            ) : recruiters.length === 0 ? (
              <tr>
                <td colSpan="5" className="recruiter-empty">
                  Hiện chưa có nhà tuyển dụng nào chờ xác minh.
                </td>
              </tr>
            ) : (
              recruiters.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="recruiter-company">
                      {user.company_name || 'Chưa cập nhật tên doanh nghiệp'}
                    </div>
                    <div className="recruiter-email">
                      {user.email}
                    </div>
                  </td>

                  <td>{user.phone || 'Chưa cập nhật'}</td>

                  <td>
                    {user.company_website ? (
                      <a
                        className="recruiter-link"
                        href={user.company_website}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {user.company_website}
                      </a>
                    ) : (
                      'Chưa cập nhật'
                    )}
                  </td>

                  <td>
                    <span className="recruiter-pending">
                      Chờ xác minh
                    </span>
                  </td>

                  <td>
                    <div className="recruiter-actions">
                      <button
                        className="recruiter-btn recruiter-approve"
                        disabled={processing}
                        onClick={() => handleApprove(user)}
                      >
                        Duyệt
                      </button>

                      <button
                        className="recruiter-btn recruiter-reject"
                        disabled={processing}
                        onClick={() => {
                          setError('');
                          setSelectedUser(user);
                          setRejectionReason('');
                        }}
                      >
                        Từ chối
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <div className="recruiter-modal-backdrop">
          <div className="recruiter-modal">
            <h3>Từ chối xác minh</h3>

            <p>
              Nhà tuyển dụng:{' '}
              <strong>
                {selectedUser.company_name || selectedUser.email}
              </strong>
            </p>

            <label htmlFor="recruiter-reason">
              Lý do từ chối
            </label>

            <textarea
              id="recruiter-reason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              maxLength={1000}
              placeholder="Nhập lý do từ chối xác minh..."
            />

            <div className="recruiter-modal-actions">
              <button
                className="recruiter-btn"
                onClick={() => setSelectedUser(null)}
                disabled={processing}
              >
                Hủy
              </button>

              <button
                className="recruiter-btn recruiter-reject"
                onClick={handleReject}
                disabled={processing}
              >
                {processing ? 'Đang xử lý...' : 'Xác nhận từ chối'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
