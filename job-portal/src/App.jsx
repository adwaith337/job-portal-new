import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

// Pages
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import CandidateJobs from './pages/candidate/CandidateJobs';
import CandidateApplications from './pages/candidate/CandidateApplications';
import CandidateProfile from './pages/candidate/CandidateProfile';
import MockInterview from './pages/candidate/MockInterview';
import JobDetail from './pages/candidate/JobDetail';
import ApplicationStatus from './pages/candidate/ApplicationStatus';

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import JobPost from './pages/recruiter/JobPost';
import RecruiterApplications from './pages/recruiter/RecruiterApplications';
import RecruiterInterviews from './pages/recruiter/RecruiterInterviews';
import CompanyProfile from './pages/recruiter/CompanyProfile';
import MockQuestionManagement from './pages/recruiter/MockQuestionManagement';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCompanyApprovals from './pages/admin/AdminCompanyApprovals';
import UserManagement from './pages/admin/UserManagement';
import AdminSettings from './pages/admin/AdminSettings';
import Announcements from './pages/admin/Announcements';
import UserAnnouncements from './pages/UserAnnouncements';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Candidate Routes - Wrapped in DashboardLayout */}
          <Route 
            path="/dashboard" 
            element={<Navigate to="/candidate/dashboard" replace />} 
          />
          <Route 
            path="/candidate/*" 
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <DashboardLayout>
                   <Routes>
                      <Route path="dashboard" element={<CandidateDashboard />} />
                      <Route path="jobs" element={<CandidateJobs />} />
                      <Route path="jobs/:id" element={<JobDetail />} />
                      <Route path="applications" element={<CandidateApplications />} />
                      <Route path="applications/:id" element={<ApplicationStatus />} />
                      <Route path="profile" element={<CandidateProfile />} />
                      <Route path="interviews" element={<MockInterview />} />
                      <Route path="announcements" element={<UserAnnouncements />} />
                   </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Recruiter Routes */}
          <Route 
            path="/recruiter/*" 
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <DashboardLayout>
                   <Routes>
                      <Route path="dashboard" element={<RecruiterDashboard />} />
                      <Route path="jobs/new" element={<JobPost />} />
                      <Route path="jobs/:id" element={<JobPost />} />
                      <Route path="applications" element={<RecruiterApplications />} />
                      <Route path="interviews" element={<RecruiterInterviews />} />
                      <Route path="mock-questions" element={<MockQuestionManagement />} />
                      <Route path="announcements" element={<UserAnnouncements />} />
                      <Route path="company" element={<CompanyProfile />} />
                   </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin/*" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="approvals" element={<AdminCompanyApprovals />} />
                    <Route path="users" element={<UserManagement />} />
                    <Route path="announcements" element={<Announcements />} />
                    <Route path="settings" element={<AdminSettings />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
