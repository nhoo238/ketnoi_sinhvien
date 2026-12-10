
import API from './api';

const postService = {
  // Lấy danh sách bài viết đã được duyệt
  getPosts: async (params = {}) => {
    const response = await API.get('/posts', {
      params
    });

    return response.data;
  },

  // Lấy chi tiết một bài viết
  getPostById: async (postId) => {
    const response = await API.get(`/posts/${postId}`);

    return response.data;
  },

  // Tạo bài viết mới
  createPost: async (postData) => {
    const response = await API.post('/posts', postData);

    return response.data;
  },

  // Lấy danh sách bài viết của người dùng hiện tại
  getMyPosts: async () => {
    const response = await API.get('/posts/my-posts');

    return response.data;
  },

  // Thích hoặc bỏ thích bài viết
  toggleLike: async (postId) => {
    const response = await API.post(`/posts/${postId}/like`);

    return response.data;
  },

  // Lấy danh sách bình luận
  getComments: async (postId) => {
    const response = await API.get(`/posts/${postId}/comments`);

    return response.data;
  },

  // Đăng bình luận hoặc trả lời
  createComment: async (postId, commentData) => {
    const response = await API.post(
      `/posts/${postId}/comments`,
      commentData
    );

    return response.data;
  },

  // Xóa bình luận
  deleteComment: async (commentId) => {
    const response = await API.delete(`/comments/${commentId}`);

    return response.data;
  }
};

export default postService;
