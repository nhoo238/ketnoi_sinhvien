
import React, { useEffect, useState } from 'react';
import API from '../services/api';

export default function AlumniDataPage() {
  const [records, setRecords] = useState([]);
  const [statistics, setStatistics] = useState({
    totalRecords: 0,
    activeRecords: 0,
    inactiveRecords: 0,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingRecord, setEditingRecord] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    student_code: '',
    full_name: '',
    major: '',
    cohort: '',
    is_active: true,
  });

  // Lấy thống kê
  const fetchStatistics = async () => {
    try {
      const response = await API.get(
        '/admin/alumni-data/statistics'
      );

      setStatistics(response.data.data);
    } catch (err) {
      console.error('Lỗi lấy thống kê:', err);
    }
  };

  // Lấy danh sách dữ liệu
  const fetchRecords = async (page = 1) => {
    try {
      setLoading(true);
      setError('');

      const params = {
        page,
        limit: 20,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (statusFilter !== '') {
        params.is_active = statusFilter;
      }

      const response = await API.get('/admin/alumni-data', {
        params,
      });

      setRecords(response.data.data || []);
      setPagination(
        response.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      console.error('Lỗi lấy danh sách:', err);

      setError(
        err.response?.data?.message ||
        'Không thể tải dữ liệu cựu sinh viên. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Tải dữ liệu lần đầu
  useEffect(() => {
    fetchStatistics();
    fetchRecords(1);
  }, []);

  // Tìm kiếm
  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  // Tải lại danh sách khi thay đổi điều kiện lọc
  useEffect(() => {
    fetchRecords(1);
  }, [search, statusFilter]);

  // Mở form chỉnh sửa
  const handleEdit = (record) => {
    setEditingRecord(record);

    setFormData({
      student_code: record.student_code || '',
      full_name: record.full_name || '',
      major: record.major || '',
      cohort: record.cohort || '',
      is_active: record.is_active ?? true,
    });

    setError('');
    setSuccess('');
  };

  // Đóng form
  const handleCloseModal = () => {
    setEditingRecord(null);
  };

  // Thay đổi dữ liệu form
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Cập nhật thông tin
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingRecord) return;

    if (
      !formData.student_code.trim() ||
      !formData.full_name.trim()
    ) {
      setError('Mã sinh viên và họ tên không được để trống.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await API.patch(
        `/admin/alumni-data/${editingRecord._id}`,
        {
          student_code: formData.student_code.trim(),
          full_name: formData.full_name.trim(),
          major: formData.major.trim(),
          cohort: formData.cohort.trim(),
          is_active: formData.is_active,
        }
      );

      setEditingRecord(null);
      setSuccess('Cập nhật dữ liệu cựu sinh viên thành công!');

      await Promise.all([
        fetchRecords(pagination.page),
        fetchStatistics(),
      ]);
    } catch (err) {
      console.error('Lỗi cập nhật:', err);

      setError(
        err.response?.data?.message ||
        'Cập nhật thất bại. Vui lòng kiểm tra lại thông tin.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Chuyển trang
  const handleChangePage = (newPage) => {
    if (
      newPage < 1 ||
      newPage > pagination.totalPages ||
      newPage === pagination.page
    ) {
      return;
    }

    fetchRecords(newPage);
  };

  const styles = {
    page: {
      padding: '28px',
      color: '#29243d',
      minHeight: '100%',
    },
    heading: {
      marginBottom: '24px',
    },
    title: {
      fontSize: '26px',
      fontWeight: '750',
      margin: '0 0 8px',
    },
    description: {
      color: '#77738a',
      margin: 0,
      fontSize: '14px',
    },
    statistics: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
      gap: '16px',
      marginBottom: '24px',
    },
    statCard: {
      background: '#fff',
      padding: '22px',
      borderRadius: '14px',
      border: '1px solid #e3ebf3',
      boxShadow: '0 3px 12px rgba(36, 54, 79, 0.04)',
    },
    statLabel: {
      color: '#77738a',
      fontSize: '13px',
      marginBottom: '12px',
    },
    statNumber: {
      fontSize: '28px',
      fontWeight: '750',
      color: '#252944',
    },
    toolbar: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '18px',
      alignItems: 'center',
    },
    input: {
      height: '42px',
      boxSizing: 'border-box',
      padding: '0 14px',
      border: '1px solid #ddd8e8',
      borderRadius: '9px',
      outline: 'none',
      fontSize: '14px',
      lineHeight: '20px',
      minWidth: '220px',
      background: '#fff',
      color: '#29243d',
    },
    select: {
      height: '42px',
      boxSizing: 'border-box',
      padding: '0 36px 0 14px',
      border: '1px solid #ddd8e8',
      borderRadius: '9px',
      fontSize: '14px',
      lineHeight: '20px',
      background: '#fff',
      color: '#29243d',
    },
    button: {
      height: '42px',
      boxSizing: 'border-box',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 17px',
      border: 'none',
      borderRadius: '9px',
      background: '#356eae',
      color: '#fff',
      fontSize: '14px',
      fontWeight: '600',
      lineHeight: '20px',
      cursor: 'pointer',
    },
    secondaryButton: {
      height: '42px',
      boxSizing: 'border-box',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '7px',
      padding: '0 14px',
      border: '1px solid #ddd8e8',
      borderRadius: '8px',
      background: '#fff',
      color: '#335c91',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      lineHeight: '20px',
    },
    tableContainer: {
      background: '#fff',
      border: '1px solid #e3ebf3',
      borderRadius: '14px',
      overflowX: 'auto',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: '850px',
    },
    th: {
      padding: '15px 14px',
      textAlign: 'left',
      fontSize: '13px',
      color: '#706b80',
      background: '#f4f7fb',
      borderBottom: '1px solid #e3ebf3',
      whiteSpace: 'nowrap',
    },
    td: {
      padding: '15px 14px',
      fontSize: '14px',
      borderBottom: '1px solid #e8edf3',
    },
    badge: {
      display: 'inline-block',
      padding: '5px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '650',
    },
    pagination: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      padding: '18px',
    },
    alert: {
      padding: '12px 15px',
      borderRadius: '9px',
      marginBottom: '16px',
      fontSize: '14px',
    },
    overlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(25, 20, 40, 0.55)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      zIndex: 1000,
    },
    modal: {
      width: '100%',
      maxWidth: '520px',
      background: '#fff',
      borderRadius: '16px',
      padding: '25px',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 15px 50px rgba(0,0,0,0.18)',
    },
    field: {
      marginBottom: '16px',
    },
    fieldLabel: {
      display: 'block',
      fontSize: '13px',
      fontWeight: '650',
      marginBottom: '7px',
    },
    fieldInput: {
      width: '100%',
      boxSizing: 'border-box',
      padding: '11px 12px',
      border: '1px solid #ddd8e8',
      borderRadius: '8px',
      fontSize: '14px',
      color: '#29243d',
    },
  };

  const renderPagination = () => (
    <div style={styles.pagination}>
      <div style={{ color: '#77738a', fontSize: '13px' }}>
        Tổng cộng {pagination.total.toLocaleString('vi-VN')} bản ghi
        {' '}· Trang {pagination.page}/{pagination.totalPages}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          style={styles.secondaryButton}
          disabled={loading || pagination.page <= 1}
          onClick={() => handleChangePage(pagination.page - 1)}
        >
          <span aria-hidden="true">←</span>
          <span>Trước</span>
        </button>

        <button
          type="button"
          style={styles.secondaryButton}
          disabled={loading || pagination.page >= pagination.totalPages}
          onClick={() => handleChangePage(pagination.page + 1)}
        >
          <span>Tiếp</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.page}>
      {/* Tiêu đề */}
      <div style={styles.heading}>
        <h1 style={styles.title}>
          Quản lý dữ liệu cựu sinh viên
        </h1>

        <p style={styles.description}>
          Quản lý danh sách cựu sinh viên được đồng bộ từ dữ liệu của nhà trường.
        </p>
      </div>

      {/* Thông báo */}
      {error && (
        <div
          style={{
            ...styles.alert,
            background: '#fff0f0',
            color: '#c0392b',
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            ...styles.alert,
            background: '#eaf8ef',
            color: '#21864b',
          }}
        >
          {success}
        </div>
      )}

      {/* Thống kê */}
      <div style={styles.statistics}>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>
            Tổng số bản ghi
          </div>
          <div style={styles.statNumber}>
            {statistics.totalRecords.toLocaleString('vi-VN')}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>
            Đang hoạt động
          </div>
          <div style={{ ...styles.statNumber, color: '#23965b' }}>
            {statistics.activeRecords.toLocaleString('vi-VN')}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>
            Ngừng hoạt động
          </div>
          <div style={{ ...styles.statNumber, color: '#d97736' }}>
            {statistics.inactiveRecords.toLocaleString('vi-VN')}
          </div>
        </div>
      </div>

      {/* Tìm kiếm và lọc */}
      <form onSubmit={handleSearch} style={styles.toolbar}>
        <input
          type="text"
          placeholder="Tìm mã sinh viên, họ tên, ngành học..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{
            ...styles.input,
            flex: '1',
          }}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={styles.select}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="true">Đang hoạt động</option>
          <option value="false">Ngừng hoạt động</option>
        </select>

        <button type="submit" style={styles.button}>
          Tìm kiếm
        </button>

        <button
          type="button"
          style={styles.secondaryButton}
          onClick={() => {
            setSearchInput('');
            setSearch('');
            setStatusFilter('');
          }}
        >
          Xóa bộ lọc
        </button>
      </form>

      {/* Bảng dữ liệu */}
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>STT</th>
              <th style={styles.th}>Mã sinh viên</th>
              <th style={styles.th}>Họ và tên</th>
              <th style={styles.th}>Ngành học</th>
              <th style={styles.th}>Khóa học</th>
              <th style={styles.th}>Trạng thái</th>
              <th style={styles.th}>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ ...styles.td, textAlign: 'center' }}>
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ ...styles.td, textAlign: 'center' }}>
                  Không tìm thấy dữ liệu phù hợp.
                </td>
              </tr>
            ) : (
              records.map((record, index) => (
                <tr key={record._id}>
                  <td style={styles.td}>
                    {(pagination.page - 1) * pagination.limit + index + 1}
                  </td>

                  <td style={{ ...styles.td, fontWeight: '650' }}>
                    {record.student_code}
                  </td>

                  <td style={styles.td}>
                    {record.full_name}
                  </td>

                  <td style={styles.td}>
                    {record.major || '—'}
                  </td>

                  <td style={styles.td}>
                    {record.cohort || '—'}
                  </td>

                  <td style={styles.td}>
                    {record.is_active ? (
                      <span
                        style={{
                          ...styles.badge,
                          background: '#e8f7ee',
                          color: '#21864b',
                        }}
                      >
                        Đang hoạt động
                      </span>
                    ) : (
                      <span
                        style={{
                          ...styles.badge,
                          background: '#fff0e6',
                          color: '#c16a28',
                        }}
                      >
                        Ngừng hoạt động
                      </span>
                    )}
                  </td>

                  <td style={styles.td}>
                    <button
                      type="button"
                      style={styles.secondaryButton}
                      onClick={() => handleEdit(record)}
                    >
                      Chỉnh sửa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Phân trang */}
        {!loading && renderPagination()}
      </div>

      {/* Modal chỉnh sửa */}
      {editingRecord && (
        <div
          style={styles.overlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseModal();
            }
          }}
        >
          <div style={styles.modal}>
            <h2 style={{ marginTop: 0, marginBottom: '22px', fontSize: '21px' }}>
              Chỉnh sửa dữ liệu cựu sinh viên
            </h2>

            <form onSubmit={handleUpdate}>
              <div style={styles.field}>
                <label style={styles.fieldLabel}>
                  Mã sinh viên
                </label>

                <input
                  name="student_code"
                  value={formData.student_code}
                  onChange={handleChange}
                  style={styles.fieldInput}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>
                  Họ và tên
                </label>

                <input
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  style={styles.fieldInput}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>
                  Ngành học
                </label>

                <input
                  name="major"
                  value={formData.major}
                  onChange={handleChange}
                  style={styles.fieldInput}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>
                  Khóa học
                </label>

                <input
                  name="cohort"
                  value={formData.cohort}
                  onChange={handleChange}
                  style={styles.fieldInput}
                />
              </div>

              <div style={{ ...styles.field, display: 'flex', gap: '10px' }}>
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  id="alumni-active"
                />

                <label htmlFor="alumni-active" style={{ fontSize: '14px' }}>
                  Bản ghi đang hoạt động
                </label>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  marginTop: '22px',
                }}
              >
                <button
                  type="button"
                  style={styles.secondaryButton}
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  style={{
                    ...styles.button,
                    opacity: saving ? 0.7 : 1,
                  }}
                  disabled={saving}
                >
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
