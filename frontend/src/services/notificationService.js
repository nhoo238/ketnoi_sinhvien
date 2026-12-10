
import API from './api';

const notificationService = {
  // Lấy danh sách thông báo
  getNotifications: async () => {
    const response = await API.get('/notifications');
    return response.data;
  },

  // Đếm số thông báo chưa đọc
  getUnreadCount: async () => {
    const response = await API.get('/notifications/unread-count');
    return response.data;
  },

  // Đánh dấu một thông báo đã đọc
  markAsRead: async (notificationId) => {
    const response = await API.patch(
      `/notifications/${notificationId}/read`
    );
    return response.data;
  },

  // Đánh dấu tất cả thông báo đã đọc
  markAllAsRead: async () => {
    const response = await API.patch('/notifications/read-all');
    return response.data;
  }
};

export default notificationService;
