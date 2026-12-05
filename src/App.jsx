import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ExploreProjectsPage } from './pages/public/ExploreProjectsPage';
import { ProjectDetailPage } from './pages/public/ProjectDetailPage';
import { StudentProfilePage } from './pages/public/StudentProfilePage';
import { TeamDetailPage } from './pages/public/TeamDetailPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Common User Profile
import { UserProfilePage } from './pages/common/UserProfilePage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentPortfolioPage } from './pages/student/StudentPortfolioPage';
import { StudentApplicationsPage } from './pages/student/StudentApplicationsPage';
import { StudentTeamsPage } from './pages/student/StudentTeamsPage';
import { CreateTeamPage } from './pages/student/CreateTeamPage';
import { FindTeammatesPage } from './pages/student/FindTeammatesPage';
import { StudentNotificationsPage } from './pages/student/StudentNotificationsPage';
import { StudentSettingsPage } from './pages/student/StudentSettingsPage';

// Business Pages
import { BusinessDashboard } from './pages/business/BusinessDashboard';
import { BusinessProjectsPage } from './pages/business/BusinessProjectsPage';
import { PostProjectWizard } from './pages/business/PostProjectWizard';
import { BusinessApplicantsPage } from './pages/business/BusinessApplicantsPage';
import { BusinessNotificationsPage } from './pages/business/BusinessNotificationsPage';
import { BusinessProfilePage } from './pages/business/BusinessProfilePage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';

function ProfileRedirect() {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'business') return <Navigate to="/business/profile" replace />;
  if (currentUser.role === 'admin') return <Navigate to="/admin/profile" replace />;
  return <Navigate to="/student/profile" replace />;
}

function ProjectsLayout() {
  const { currentUser } = useApp();
  if (currentUser?.role === 'student') {
    return <DashboardLayout role="student" />;
  }
  return <PublicLayout />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          {/* Global Profile Redirection */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfileRedirect />
              </ProtectedRoute>
            }
          />

          {/* Explore Projects & Project Details: uses Student DashboardLayout when logged in as student, PublicLayout otherwise */}
          <Route element={<ProjectsLayout />}>
            <Route path="/projects" element={<ExploreProjectsPage />} />
            <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          </Route>

          {/* Standalone Public Student Portfolio (No Top Navbar) */}
          <Route path="/students/:studentId" element={<StudentProfilePage />} />

          {/* Public Routes with PublicLayout - accessible to all (including logged-in users) */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/teams/:teamId" element={<TeamDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Student Routes - protected for student role only */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRole="student">
                <DashboardLayout role="student" />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="profile" element={<UserProfilePage />} />
            <Route path="portfolio" element={<StudentPortfolioPage />} />
            <Route path="applications" element={<StudentApplicationsPage />} />
            <Route path="teams" element={<StudentTeamsPage />} />
            <Route path="teams/create" element={<CreateTeamPage />} />
            <Route path="teams/:teamId" element={<TeamDetailPage />} />
            <Route path="find-teammates" element={<FindTeammatesPage />} />
            <Route path="notifications" element={<StudentNotificationsPage />} />
            <Route path="settings" element={<StudentSettingsPage />} />
            <Route index element={<Navigate to="/student/dashboard" replace />} />
          </Route>

          {/* Redesigned Standalone Business Dashboard (Protected for business role) */}
          <Route
            path="/business/dashboard"
            element={
              <ProtectedRoute allowedRole="business">
                <BusinessDashboard />
              </ProtectedRoute>
            }
          />

          {/* Business Routes - protected for business role only */}
          <Route
            path="/business"
            element={
              <ProtectedRoute allowedRole="business">
                <DashboardLayout role="business" />
              </ProtectedRoute>
            }
          >
            <Route path="profile" element={<BusinessProfilePage />} />
            <Route path="projects" element={<BusinessProjectsPage />} />
            <Route path="projects/new" element={<PostProjectWizard />} />
            <Route path="applicants" element={<BusinessApplicantsPage />} />
            <Route path="projects/:projectId/applicants" element={<BusinessApplicantsPage />} />
            <Route path="notifications" element={<BusinessNotificationsPage />} />
            <Route index element={<Navigate to="/business/dashboard" replace />} />
          </Route>

          {/* Admin Routes - protected for admin role only */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <DashboardLayout role="admin" />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="profile" element={<UserProfilePage />} />
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          {/* Catch-all redirect to public home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}
