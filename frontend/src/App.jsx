import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AppShell from "./layout/AppShell";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import DashboardPage from "./pages/DashboardPage";
import UploadPage from "./pages/UploadPage";
import ReviewPage from "./pages/ReviewPage";
import TemplatesPage from "./pages/TemplatesPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminOverviewPage from "./pages/AdminOverviewPage";
import AdminInstitutionsPage from "./pages/AdminInstitutionsPage";
import AdminQualityPage from "./pages/AdminQualityPage";
import AdminSecurityPage from "./pages/AdminSecurityPage";
import PipelinesPage from "./pages/PipelinesPage";
import ValidationPage from "./pages/ValidationPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";
import JobDetailPage from "./pages/JobDetailPage";

function RequireAuth({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="review" element={<ReviewPage />} />
        <Route path="pipelines" element={<PipelinesPage />} />
        <Route path="pipelines/:jobId" element={<JobDetailPage />} />
        <Route path="validation" element={<ValidationPage />} />
        <Route path="templates" element={<TemplatesPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="admin/overview" element={<AdminOverviewPage />} />
        <Route path="admin/institutions" element={<AdminInstitutionsPage />} />
        <Route path="admin/quality" element={<AdminQualityPage />} />
        <Route path="admin/security" element={<AdminSecurityPage />} />
        <Route path="admin/users" element={<AdminUsersPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
