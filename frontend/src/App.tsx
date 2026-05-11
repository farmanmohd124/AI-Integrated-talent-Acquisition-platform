import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, GuestRoute } from './context/AuthContext'
import { ProtectedRoute } from './components/common/ProtectedRoute'

// Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import AuthCallbackPage from './pages/AuthCallbackPage'
import EmailVerificationPage from './pages/EmailVerificationPage'
import ProfileSetupPage from './pages/ProfileSetupPage'

// Candidate pages
import CandidateDashboard from './pages/candidate/Dashboard'
import JobsPage from './pages/candidate/Jobs'
import JobDetailPage from './pages/candidate/JobDetail'
import MyApplications from './pages/candidate/MyApplications'
import InterviewRoom from './pages/candidate/InterviewRoom'
import InterviewResult from './pages/candidate/InterviewResult'
import CandidateProfile from './pages/candidate/Profile'

// HR pages
import HrDashboard from './pages/hr/Dashboard'
import HrJobs from './pages/hr/Jobs'
import CreateJob from './pages/hr/CreateJob'
import HrApplications from './pages/hr/Applications'
import CandidateScorecard from './pages/hr/CandidateScorecard'
import HrProfile from './pages/hr/Profile'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '14px',
              borderRadius: '12px',
              background: '#1a1a2e',
              color: 'rgba(255,255,255,0.9)',
              border: '1px solid rgba(255,255,255,0.1)',
            },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/register/candidate" element={<GuestRoute><RegisterPage role="candidate" /></GuestRoute>} />
          <Route path="/register/hr" element={<GuestRoute><RegisterPage role="hr" /></GuestRoute>} />
          <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
          <Route path="/reset-password" element={<GuestRoute><ResetPasswordPage /></GuestRoute>} />
          <Route path="/verify-email" element={<EmailVerificationPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/profile-setup" element={<ProfileSetupPage />} />

          {/* Candidate routes */}
          <Route path="/candidate" element={<ProtectedRoute role="CANDIDATE" />}>
            <Route index element={<CandidateDashboard />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="jobs/:id" element={<JobDetailPage />} />
            <Route path="applications" element={<MyApplications />} />
            <Route path="interview/:applicationId" element={<InterviewRoom />} />
            <Route path="interview/:interviewId/result" element={<InterviewResult />} />
            <Route path="profile" element={<CandidateProfile />} />
          </Route>

          {/* HR routes */}
          <Route path="/hr" element={<ProtectedRoute role="HR" />}>
            <Route index element={<HrDashboard />} />
            <Route path="jobs" element={<HrJobs />} />
            <Route path="jobs/create" element={<CreateJob />} />
            <Route path="applications" element={<HrApplications />} />
            <Route path="scorecard/:interviewId" element={<CandidateScorecard />} />
            <Route path="profile" element={<HrProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
