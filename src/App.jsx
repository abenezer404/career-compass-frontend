import { Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import MainLayout from "./layouts/MainLayout.jsx";

// Public
import HomePage from "./pages/public/HomePage.jsx";
import LoginPage from "./pages/public/LoginPage.jsx";
import RegisterPage from "./pages/public/RegisterPage.jsx";
import PublicJobs from "./pages/public/PublicJobs.jsx";

// Job Seeker
import JobsPage from "./pages/jobseeker/JobsPage.jsx";
import DashboardPage from "./pages/jobseeker/DashboardPage.jsx";
import ApplicationsPage from "./pages/jobseeker/ApplicationsPage.jsx";
import CVBuilderPage from "./pages/jobseeker/CVBuilderPage.jsx";
import AccountPage from "./pages/jobseeker/AccountPage.jsx";

// Employer
import EmployerDashboard from "./pages/employer/EmployerDashboard.jsx";
import PostJobPage from "./pages/employer/PostJobPage.jsx";
import ManageJobsPage from "./pages/employer/ManageJobsPage.jsx";
import ViewApplicationsPage from "./pages/employer/ViewApplicationsPage.jsx";
import EmployerAccountPage from "./pages/employer/EmployerAccountPage.jsx";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import UsersPage from "./pages/admin/UsersPage.jsx";
import ApproveEmployersPage from "./pages/admin/ApproveEmployersPage.jsx";
import CVTemplatePage from "./pages/admin/CVTemplatePage.jsx";
import AboutPage from "./pages/public/AboutPage.jsx";


function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {/* Public */}
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="/public-jobs" element={<PublicJobs />} />
        <Route path="/about" element={<AboutPage />} />
        

        {/* Job Seeker */}
        <Route
          path="jobs"
          element={
            <ProtectedRoute allowedRoles={["JOB_SEEKER", "EMPLOYER", "ADMIN"]}>
              <JobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute allowedRoles={["JOB_SEEKER"]}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="applications"
          element={
            <ProtectedRoute allowedRoles={["JOB_SEEKER"]}>
              <ApplicationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="cv"
          element={
            <ProtectedRoute allowedRoles={["JOB_SEEKER"]}>
              <CVBuilderPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="account"
          element={
            <ProtectedRoute allowedRoles={["JOB_SEEKER"]}>
              <AccountPage />
            </ProtectedRoute>
          }
        />

        {/* Employer */}
        <Route
          path="employer/dashboard"
          element={
            <ProtectedRoute allowedRoles={["EMPLOYER"]}>
              <EmployerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="employer/post-job"
          element={
            <ProtectedRoute allowedRoles={["EMPLOYER"]}>
              <PostJobPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="employer/manage-jobs"
          element={
            <ProtectedRoute allowedRoles={["EMPLOYER"]}>
              <ManageJobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="employer/applications"
          element={
            <ProtectedRoute allowedRoles={["EMPLOYER"]}>
              <ViewApplicationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="employer/account"
          element={
            <ProtectedRoute allowedRoles={["EMPLOYER"]}>
              <EmployerAccountPage />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/users"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/approve-employers"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <ApproveEmployersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/cv-templates"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <CVTemplatePage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
