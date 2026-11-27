import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import StudentLayout from './components/StudentLayout';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import LandingPage from './pages/LandingPage';
import HowItWorksPage from './pages/HowItWorksPage';
import StudentLogin from './pages/auth/StudentLogin';
import StudentRegister from './pages/auth/StudentRegister';
import AdminLogin from './pages/auth/AdminLogin';

// Student Portal Pages
import StudentDashboard from './pages/student/StudentDashboard';
import ExploreSkills from './pages/student/ExploreSkills';
import ManageSkills from './pages/student/ManageSkills';
import AddEditSkill from './pages/student/AddEditSkill';
import BookSessions from './pages/student/BookSessions';
import Messages from './pages/student/Messages';
import TimeCreditWallet from './pages/student/TimeCreditWallet';
import Certificates from './pages/student/Certificates';
import Profile from './pages/student/Profile';
import Settings from './pages/student/Settings';

// Admin Portal Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStudents from './pages/admin/ManageStudents';
import ManageSkillsAdmin from './pages/admin/ManageSkillsAdmin';
import ReviewSkills from './pages/admin/ReviewSkills';
import ManageBookingsAdmin from './pages/admin/ManageBookingsAdmin';
import ManageSessionsAdmin from './pages/admin/ManageSessionsAdmin';
import ManageCreditsAdmin from './pages/admin/ManageCreditsAdmin';
import ReportsAnalytics from './pages/admin/ReportsAnalytics';
import FeedbackManagement from './pages/admin/FeedbackManagement';
import AdminSettings from './pages/admin/AdminSettings';

function PublicLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
      <Route path="/explore" element={<PublicLayout><div style={{ maxWidth: '1280px', margin: '40px auto', padding: '0 24px' }}><ExploreSkills /></div></PublicLayout>} />
      <Route path="/how-it-works" element={<PublicLayout><HowItWorksPage /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><StudentLogin /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><StudentRegister /></PublicLayout>} />
      <Route path="/admin/login" element={<PublicLayout><AdminLogin /></PublicLayout>} />

      {/* Student Portal (Protected: student only) */}
      <Route
        path="/app"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="explore" element={<ExploreSkills />} />
        <Route path="my-skills" element={<ManageSkills />} />
        <Route path="my-skills/new" element={<AddEditSkill />} />
        <Route path="my-skills/edit/:id" element={<AddEditSkill />} />
        <Route path="sessions" element={<BookSessions />} />
        <Route path="messages" element={<Messages />} />
        <Route path="wallet" element={<TimeCreditWallet />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Admin Portal (Protected: admin only) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="students" element={<ManageStudents />} />
        <Route path="skills" element={<ManageSkillsAdmin />} />
        <Route path="review-skills" element={<ReviewSkills />} />
        <Route path="bookings" element={<ManageBookingsAdmin />} />
        <Route path="sessions" element={<ManageSessionsAdmin />} />
        <Route path="credits" element={<ManageCreditsAdmin />} />
        <Route path="reports" element={<ReportsAnalytics />} />
        <Route path="feedback" element={<FeedbackManagement />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
