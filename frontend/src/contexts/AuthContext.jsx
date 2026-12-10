
import React, {
  createContext,
  useCallback,
  useEffect,
  useState
} from 'react';

import authService from '../services/authService';

export const AuthContext = createContext(null);

function layThongTinNguoiDung(response) {
  if (!response) return null;

  // Hỗ trợ các dạng phản hồi API phổ biến
  return (
    response.user ||
    response.data?.user ||
    response.data?.data ||
    response.data ||
    response
  );
}

function layToken(response) {
  return response?.token || response?.data?.token || null;
}

function docNguoiDungLocal() {
  try {
    return JSON.parse(sessionStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(docNguoiDungLocal);
  const [token, setToken] = useState(
    () => sessionStorage.getItem('token')
  );
  const [loading, setLoading] = useState(true);

  const capNhatNguoiDung = useCallback((userData) => {
    if (!userData) return;

    setUser(userData);
    sessionStorage.setItem('user', JSON.stringify(userData));
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await authService.login({ email, password });

    const newToken = layToken(response);
    let userData = layThongTinNguoiDung(response);

    if (!newToken) {
      throw new Error('Máy chủ không trả về token đăng nhập.');
    }

    if (!userData || !userData.roles) {
      throw new Error('Không nhận được thông tin vai trò tài khoản.');
    }

    sessionStorage.setItem('token', newToken);
    sessionStorage.setItem('user', JSON.stringify(userData));

    setToken(newToken);
    setUser(userData);

    // Lấy hồ sơ đầy đủ để bổ sung họ tên, ảnh đại diện...
    try {
      const profileResponse = await authService.getProfile();
      const profile = layThongTinNguoiDung(profileResponse);

      if (profile && typeof profile === 'object') {
        userData = { ...userData, ...profile };
        capNhatNguoiDung(userData);
      }
    } catch (error) {
      // Nếu lấy hồ sơ thất bại, vẫn giữ phiên đăng nhập.
      console.warn('Không thể tải hồ sơ người dùng:', error.message);
    }

    return userData;
  }, [capNhatNguoiDung]);

  const register = useCallback(async (userData) => {
  return authService.register(userData);
}, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');

    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!sessionStorage.getItem('token')) {
      setUser(null);
      setToken(null);
      return null;
    }

    const profileResponse = await authService.getProfile();
    const profile = layThongTinNguoiDung(profileResponse);

    if (profile && typeof profile === 'object') {
      capNhatNguoiDung(profile);
      return profile;
    }

    return null;
  }, [capNhatNguoiDung]);

  useEffect(() => {
    let isMounted = true;

    const khoiTaoPhien = async () => {
      const savedToken = sessionStorage.getItem('token');

      if (!savedToken) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const meResponse = await authService.getMe();
        let currentUser = layThongTinNguoiDung(meResponse);

        // Nếu /auth/me chưa trả đủ thông tin, lấy thêm hồ sơ.
        try {
          const profileResponse = await authService.getProfile();
          const profile = layThongTinNguoiDung(profileResponse);

          if (profile && typeof profile === 'object') {
            currentUser = { ...currentUser, ...profile };
          }
        } catch (error) {
          console.warn('Không thể tải hồ sơ:', error.message);
        }

        if (isMounted && currentUser) {
          setToken(savedToken);
          setUser(currentUser);
          sessionStorage.setItem('user', JSON.stringify(currentUser));
        }
      } catch (error) {
        // Token hết hạn hoặc không hợp lệ.
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');

        if (isMounted) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    khoiTaoPhien();

    return () => {
      isMounted = false;
    };
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
    refreshUser,
    updateUser: capNhatNguoiDung
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
