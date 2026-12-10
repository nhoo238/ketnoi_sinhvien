
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import notificationService from '../../services/notificationService';

function NotificationBell() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Lấy số lượng thông báo chưa đọc
  const loadUnreadCount = useCallback(async () => {
    try {
      const response = await notificationService.getUnreadCount();
      setUnreadCount(response.unread_count || 0);
    } catch (error) {
      console.error(
        'Không thể tải số thông báo chưa đọc:',
        error
      );
    }
  }, []);

  // Lấy danh sách thông báo
  const loadNotifications = useCallback(async () => {
    setLoading(true);

    try {
      const response = await notificationService.getNotifications();

      setNotifications(response.notifications || []);

      setUnreadCount(
        (response.notifications || []).filter(
          (item) => !item.is_read
        ).length
      );
    } catch (error) {
      console.error(
        'Không thể tải danh sách thông báo:',
        error
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Tự động cập nhật số thông báo mỗi 30 giây
  useEffect(() => {
    loadUnreadCount();

    const intervalId = setInterval(
      loadUnreadCount,
      30000
    );

    return () => clearInterval(intervalId);
  }, [loadUnreadCount]);

  // Đóng/mở bảng thông báo
  const handleToggle = async () => {
    const nextOpen = !isOpen;

    setIsOpen(nextOpen);

    if (nextOpen) {
      await loadNotifications();
    }
  };

  // Đánh dấu đã đọc và điều hướng theo loại thông báo
  const handleMarkAsRead = async (notification) => {
    if (!notification.is_read) {
      try {
        await notificationService.markAsRead(
          notification._id
        );

        setNotifications((previous) =>
          previous.map((item) =>
            item._id === notification._id
              ? { ...item, is_read: true }
              : item
          )
        );

        setUnreadCount((previous) =>
          Math.max(0, previous - 1)
        );
      } catch (error) {
        console.error(
          'Không thể đánh dấu thông báo đã đọc:',
          error
        );
      }
    }

    setIsOpen(false);

    // Thông báo về trạng thái hồ sơ ứng tuyển
    // Chuyển đến trang theo dõi hồ sơ ứng tuyển
    if (notification.type === 'ApplicationStatus') {
  navigate('/applications/my-applications');
  return;
}

// Thông báo Admin xử lý tin tuyển dụng:
// chuyển đến danh sách tin của người đăng để xem lý do
// và chỉnh sửa nếu Admin yêu cầu.
if (notification.type === 'JobModeration') {
  navigate('/jobs/my-jobs');
  return;
}


    // Các thông báo khác có liên quan đến công việc
    // Chuyển đến trang chi tiết công việc
    const jobId =
      notification.related_job?._id ||
      notification.related_job;

    if (jobId) {
      navigate(`/jobs/${jobId}`);
    }
  };

  // Đánh dấu tất cả thông báo đã đọc
  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error(
        'Không thể đánh dấu tất cả đã đọc:',
        error
      );
    }
  };

  // Định dạng ngày giờ thông báo
  const formatDate = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="notification-wrapper">
      {/* Nút chuông thông báo */}
      <button
        type="button"
        className="notification-bell"
        onClick={handleToggle}
        aria-label="Thông báo"
        aria-expanded={isOpen}
      >
        <span className="notification-bell-icon">
          ♧
        </span>

        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Bảng danh sách thông báo */}
      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <h3>Thông báo</h3>

              <span>
                {unreadCount} thông báo chưa đọc
              </span>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                className="notification-read-all"
                onClick={handleMarkAllAsRead}
              >
                Đọc tất cả
              </button>
            )}
          </div>

          <div className="notification-list">
            {loading ? (
              <div className="notification-empty">
                Đang tải thông báo...
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <span className="notification-empty-icon">
                  ♧
                </span>

                <p>Bạn chưa có thông báo nào</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification._id}
                  className={`notification-item ${
                    notification.is_read ? '' : 'unread'
                  }`}
                  onClick={() =>
                    handleMarkAsRead(notification)
                  }
                >
                  <span className="notification-item-dot" />

                  <span className="notification-item-content">
                    <strong>
                      {notification.title}
                    </strong>

                    <span>
                      {notification.message}
                    </span>

                    <small>
                      {formatDate(notification.createdAt)}
                    </small>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
