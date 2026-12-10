
import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link
} from 'react-router-dom';

import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleGuard from './components/auth/RoleGuard';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/layout/AdminLayout';

import AdminDashboard from './admin/AdminDashboard';
import ManageUsersPage from './admin/ManageUsersPage';
import ManageAlumniPage from './admin/ManageAlumniPage';
import ManageJobsPage from './admin/ManageJobsPage';
import ManageReportsPage from './admin/ManageReportsPage';
import ManageRecruitersPage from './admin/ManageRecruitersPage';
import AlumniDataPage from './admin/AlumniDataPage';
import ManagePostsPage from './admin/ManagePostsPage';

import JobsPage from './jobs/JobsPage';
import JobDetailPage from './jobs/JobDetailPage';
import CreateJobPage from './jobs/CreateJobPage';
import MyJobsPage from './jobs/MyJobsPage';
import EditJobPage from './jobs/EditJobPage';
import MyApplicationsPage from './applications/MyApplicationsPage';
import ApplicantsPage from './applications/ApplicantsPage';

import CommunityPage from './community/CommunityPage';
import PostDetailPage from './community/PostDetailPage';

import AlumniListPage from './alumni/AlumniListPage';
import AlumniVerificationPage from './alumni/AlumniVerificationPage';

import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';

import './App.css';

function AboutPage() {
  return (
    <div className="simple-page">
      <section className="simple-page-hero">
        <span className="section-eyebrow">VỀ CHÚNG TÔI</span>
        <h1>Alumni Connect</h1>
        <p>
          Kết nối sinh viên, cựu sinh viên và nhà tuyển dụng,
          cùng chia sẻ tri thức và mở rộng cơ hội nghề nghiệp.
        </p>
      </section>

      <section className="simple-page-content">
        <h2>Mục tiêu của dự án</h2>
        <p>
          Alumni Connect hướng đến xây dựng một môi trường kết nối
          giữa các thế hệ sinh viên và cựu sinh viên. Nền tảng hỗ trợ
          chia sẻ cơ hội thực tập, việc làm, kinh nghiệm học tập
          và phát triển nghề nghiệp.
        </p>

        <h2>Giá trị cộng đồng</h2>
        <p>
          Chúng tôi mong muốn tạo điều kiện để sinh viên tiếp cận
          kinh nghiệm thực tế, cựu sinh viên chia sẻ hành trình
          nghề nghiệp và nhà tuyển dụng tìm kiếm nhân sự phù hợp.
        </p>

        <Link to="/register" className="primary-button">
          Tham gia cộng đồng <span>→</span>
        </Link>
      </section>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="not-found-page">
      <span>404</span>
      <h1>Không tìm thấy trang</h1>
      <p>
        Trang bạn đang tìm kiếm không tồn tại hoặc đã được thay đổi.
      </p>

      <Link to="/" className="primary-button">
        Quay về trang chủ
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* KHU VỰC NGƯỜI DÙNG */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />

            <Route path="/jobs" element={<JobsPage />} />

<Route
  path="/jobs/create"
  element={
    <RoleGuard allowedRoles={['Alumni', 'Recruiter']}>
      <CreateJobPage />
    </RoleGuard>
  }
/>

<Route
  path="/jobs/my-jobs"
  element={
    <RoleGuard allowedRoles={['Alumni', 'Recruiter']}>
      <MyJobsPage />
    </RoleGuard>
  }
/>

<Route
  path="/jobs/:jobId/edit"
  element={
    <RoleGuard allowedRoles={['Alumni', 'Recruiter']}>
      <EditJobPage />
    </RoleGuard>
  }
/>

<Route
  path="/jobs/:jobId/applicants"
  element={
    <RoleGuard allowedRoles={['Alumni', 'Recruiter']}>
      <ApplicantsPage />
    </RoleGuard>
  }
/>

<Route
  path="/jobs/:jobId"
  element={<JobDetailPage />}
/>
            <Route path="/community" element={<CommunityPage />} />
            <Route
              path="/community/:postId"
              element={<PostDetailPage />}
            />

            <Route path="/alumni" element={<AlumniListPage />} />

            <Route
              path="/alumni/verification"
              element={
                <ProtectedRoute>
                  <AlumniVerificationPage />
                </ProtectedRoute>
              }
            />

            <Route
            path="/applications/my-applications"
            element={
              <RoleGuard allowedRoles={['Student', 'Alumni']}>
                <MyApplicationsPage />
              </RoleGuard>
            }
          />

            <Route
              path="/profile/edit"
              element={
                <ProtectedRoute>
                  <EditProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route path="/about" element={<AboutPage />} />
          </Route>

          {/* KHU VỰC QUẢN TRỊ */}
          <Route
            path="/admin"
            element={
              <RoleGuard allowedRoles={['Admin']}>
                <AdminLayout />
              </RoleGuard>
            }
          >
            <Route index element={<AdminDashboard />} />

            <Route path="users" element={<ManageUsersPage />} />

            <Route path="alumni" element={<ManageAlumniPage />} />

            <Route path="alumni-data" element={<AlumniDataPage />} />

            <Route path="recruiters" element={<ManageRecruitersPage />} />

            <Route path="jobs" element={<ManageJobsPage />} />

            <Route path="posts" element={<ManagePostsPage />} />

            <Route path="reports" element={<ManageReportsPage />} />
          </Route>

          {/* TRANG XÁC THỰC */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* TRANG KHÔNG TỒN TẠI */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
