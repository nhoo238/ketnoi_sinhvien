
import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export default function RoleGuard({ allowedRoles = [], children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const roles = Array.isArray(user?.roles)
    ? user.roles
    : [user?.role].filter(Boolean);

  const normalizedRoles = roles.map(role =>
    String(role).trim().toLowerCase()
  );

  const hasPermission = allowedRoles.some(role =>
    normalizedRoles.includes(String(role).trim().toLowerCase())
  );

  if (!hasPermission) {
    return <Navigate to="/" replace />;
  }

  return children;
}
