
import React, { useEffect, useState, useCallback } from 'react';
import API from '../services/api';

const roleLabels = {
  Student: 'Sinh viên',
  Alumni: 'Cựu sinh viên',
  Recruiter: 'Nhà tuyển dụng',
  Admin: 'Quản trị viên'
};

const statusLabels = {
  Active: 'Đang hoạt động',
  Locked: 'Đã khóa',
  Unverified: 'Chưa xác minh'
};

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params = {};
      if (search.trim()) params.search = search.trim();
      if (role) params.role = role;
      if (status) params.status = status;

      const response = await API.get('/admin/users', { params });

      const rows = response.data?.data;
      setUsers(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách người dùng.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, role, status]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusChange = async (user) => {
    const id = user._id || user.id;
    const nextStatus =
      user.account_status === 'Locked' ? 'Active' : 'Locked';

    const confirmed = window.confirm(
      nextStatus === 'Locked'
        ? `Bạn có chắc muốn khóa tài khoản ${user.email}?`
        : `Bạn có chắc muốn mở khóa tài khoản ${user.email}?`
    );

    if (!confirmed) return;

    try {
      setMessage('');
      await API.patch(`/admin/users/${id}/status`, {
        account_status: nextStatus
      });

      setMessage(
        nextStatus === 'Locked'
          ? 'Đã khóa tài khoản thành công.'
          : 'Đã mở khóa tài khoản thành công.'
      );

      fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể cập nhật trạng thái tài khoản.'
      );
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý người dùng</h1>
          <p>Quản lý tài khoản và trạng thái hoạt động trên hệ thống.</p>
        </div>

        <button onClick={fetchUsers} className="admin-refresh-btn">
          ↻ Làm mới
        </button>
      </div>

      <div className="admin-filter-panel">
        <input
          type="text"
          placeholder="Tìm theo email, họ tên..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Tất cả vai trò</option>
          <option value="Student">Sinh viên</option>
          <option value="Alumni">Cựu sinh viên</option>
          <option value="Recruiter">Nhà tuyển dụng</option>
          <option value="Admin">Quản trị viên</option>
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          <option value="Active">Đang hoạt động</option>
          <option value="Locked">Đã khóa</option>
          <option value="Unverified">Chưa xác minh</option>
        </select>
      </div>

      {message && <div className="admin-success">{message}</div>}
      {error && <div className="admin-error">{error}</div>}

      <div className="admin-table-card">
        <div className="admin-table-heading">
          <h2>Danh sách tài khoản</h2>
          <span>{users.length} tài khoản</span>
        </div>

        {loading ? (
          <div className="admin-empty">Đang tải dữ liệu...</div>
        ) : users.length === 0 ? (
          <div className="admin-empty">Không tìm thấy tài khoản nào.</div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Người dùng</th>
                  <th>Vai trò</th>
                  <th>Ngày tạo</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id || user.id}>
                    <td>
                      <strong>{user.full_name || 'Chưa cập nhật'}</strong>
                      <small>{user.email}</small>
                    </td>

                    <td>
                      {(user.roles || []).map((item) => (
                        <span className="admin-tag" key={item}>
                          {roleLabels[item] || item}
                        </span>
                      ))}
                    </td>

                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString('vi-VN')
                        : '—'}
                    </td>

                    <td>
                      <span className={`admin-status ${user.account_status}`}>
                        {statusLabels[user.account_status] || user.account_status}
                      </span>
                    </td>

                    <td>
                      {!(user.roles || []).includes('Admin') && (
                        <button
                          className={
                            user.account_status === 'Locked'
                              ? 'admin-action-btn unlock'
                              : 'admin-action-btn lock'
                          }
                          onClick={() => handleStatusChange(user)}
                        >
                          {user.account_status === 'Locked'
                            ? 'Mở khóa'
                            : 'Khóa tài khoản'}
                        </button>
                      )}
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
        .admin-refresh-btn, .admin-action-btn {
          border: 0; border-radius: 9px; padding: 10px 14px;
          cursor: pointer; font-weight: 600;
        }
        .admin-refresh-btn { background: #eaf2fb; color: #356eae; }
        .admin-filter-panel {
          display: flex; gap: 12px; flex-wrap: wrap;
          padding: 18px; background: white; border-radius: 14px;
          margin-bottom: 18px; border: 1px solid #e3ebf3;
        }
        .admin-filter-panel input, .admin-filter-panel select {
          min-width: 170px; flex: 1; padding: 11px 12px;
          border: 1px solid #e5e1ed; border-radius: 8px;
          background: white; color: #373247;
        }
        .admin-table-card {
          background: white; border: 1px solid #e3ebf3;
          border-radius: 14px; overflow: hidden;
        }
        .admin-table-heading {
          display: flex; justify-content: space-between;
          padding: 18px 20px; align-items: center;
        }
        .admin-table-heading h2 { font-size: 17px; margin: 0; }
        .admin-table-heading span { color: #777386; font-size: 13px; }
        .admin-table-scroll { overflow-x: auto; }
        .admin-table { width: 100%; border-collapse: collapse; min-width: 700px; }
        .admin-table th, .admin-table td {
          padding: 14px 18px; text-align: left;
          border-top: 1px solid #e8edf3; font-size: 13px;
        }
        .admin-table th { color: #777386; background: #f6f9fc; }
        .admin-table td small { display: block; color: #858092; margin-top: 5px; }
        .admin-tag {
          display: inline-block; background: #eaf2fb; color: #356eae;
          padding: 5px 8px; border-radius: 6px; margin: 2px;
        }
        .admin-status {
          display: inline-block; padding: 6px 9px;
          border-radius: 20px; font-size: 12px;
          background: #f0f0f2; color: #666;
        }
        .admin-status.Active { background: #e6f7ed; color: #16834c; }
        .admin-status.Locked { background: #ffeded; color: #c43e3e; }
        .admin-status.Unverified { background: #fff4df; color: #a66c10; }
        .admin-action-btn.lock { background: #fff0f0; color: #c33d3d; }
        .admin-action-btn.unlock { background: #e8f8ee; color: #16834c; }
        .admin-empty { padding: 35px; text-align: center; color: #888; }
        .admin-success, .admin-error {
          padding: 12px 15px; border-radius: 9px; margin-bottom: 15px;
        }
        .admin-success { background: #e9f8ef; color: #187a47; }
        .admin-error { background: #fff0f0; color: #bd3939; }
        @media (max-width: 600px) {
          .admin-page-heading { align-items: flex-start; flex-direction: column; }
          .admin-filter-panel { flex-direction: column; }
          .admin-filter-panel input, .admin-filter-panel select { width: 100%; }
        }
      `}</style>
    </div>
  );
}
