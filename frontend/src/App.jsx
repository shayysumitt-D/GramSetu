import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import CitizenLayout from './layouts/CitizenLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Announcements from './pages/Announcements';
import AnnouncementDetail from './pages/AnnouncementDetail';
import GovernmentSchemes from './pages/GovernmentSchemes';
import SchemeDetails from './pages/SchemeDetails';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

// Citizen Pages
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import CitizenProfile from './pages/citizen/CitizenProfile';
import ServiceApplications from './pages/citizen/ServiceApplications';
import NewApplication from './pages/citizen/NewApplication';
import ApplicationDetails from './pages/citizen/ApplicationDetails';
import MyGrievances from './pages/citizen/MyGrievances';
import SubmitGrievance from './pages/citizen/SubmitGrievance';
import GrievanceDetails from './pages/citizen/GrievanceDetails';
import Notifications from './pages/citizen/Notifications';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageCitizens from './pages/admin/ManageCitizens';
import ManageApplications from './pages/admin/ManageApplications';
import ManageGrievances from './pages/admin/ManageGrievances';
import ManageSchemes from './pages/admin/ManageSchemes';
import ManageAnnouncements from './pages/admin/ManageAnnouncements';
import AdminProfile from './pages/admin/AdminProfile';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/announcements/:slug" element={<AnnouncementDetail />} />
            <Route path="/schemes" element={<GovernmentSchemes />} />
            <Route path="/schemes/:slug" element={<SchemeDetails />} />
          </Route>

          {/* Auth Pages (no layout wrapper) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Citizen Routes */}
          <Route
            element={
              <ProtectedRoute role="citizen">
                <CitizenLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/citizen/dashboard" element={<CitizenDashboard />} />
            <Route path="/citizen/applications" element={<ServiceApplications />} />
            <Route path="/citizen/applications/new" element={<NewApplication />} />
            <Route path="/citizen/applications/:id" element={<ApplicationDetails />} />
            <Route path="/citizen/grievances" element={<MyGrievances />} />
            <Route path="/citizen/grievances/new" element={<SubmitGrievance />} />
            <Route path="/citizen/grievances/:id" element={<GrievanceDetails />} />
            <Route path="/citizen/notifications" element={<Notifications />} />
            <Route path="/citizen/profile" element={<CitizenProfile />} />
            {/* Citizen-scoped public content views (reuse public pages) */}
            <Route path="/citizen/schemes" element={<GovernmentSchemes />} />
            <Route path="/citizen/announcements" element={<Announcements />} />
          </Route>

          {/* Admin Routes */}
          <Route
            element={
              <ProtectedRoute role="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/citizens" element={<ManageCitizens />} />
            <Route path="/admin/applications" element={<ManageApplications />} />
            <Route path="/admin/grievances" element={<ManageGrievances />} />
            <Route path="/admin/schemes" element={<ManageSchemes />} />
            <Route path="/admin/announcements" element={<ManageAnnouncements />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

