import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';

import ProtectedRoute from './routes/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import TrainerLayout from './layouts/TrainerLayout';
import CustomerLayout from './layouts/CustomerLayout';

// Auth
import Login from './pages/Login';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import TrainerManagement from './pages/admin/TrainerManagement';
import CustomerManagement from './pages/admin/CustomerManagement';
import SubscriptionManagement from './pages/admin/SubscriptionManagement';
import BroadcastPage from './pages/admin/BroadcastPage';

// Trainer pages
import TrainerDashboard from './pages/trainer/TrainerDashboard';
import MyCustomers from './pages/trainer/MyCustomers';
import DietPlans from './pages/trainer/DietPlans';
import WorkoutPlans from './pages/trainer/WorkoutPlans';
import CustomerProgress from './pages/trainer/CustomerProgress';
import Attendance from './pages/trainer/Attendance';

// Customer pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import DietPlan from './pages/customer/DietPlan';
import WorkoutPlan from './pages/customer/WorkoutPlan';
import Progress from './pages/customer/Progress';

const ROLE_HOME = { admin: '/admin', trainer: '/trainer', customer: '/customer' };

function RoleRedirect() {
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[user?.role] || '/login'} replace />;
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: 'rgba(17,17,24,0.95)', color: '#f8fafc', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#052e16' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#450a0a' } },
        }}
      />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Root redirect */}
        <Route path="/" element={<RoleRedirect />} />

        {/* Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/trainers" element={<TrainerManagement />} />
            <Route path="/admin/customers" element={<CustomerManagement />} />
            <Route path="/admin/subscription" element={<SubscriptionManagement />} />
            <Route path="/admin/broadcast" element={<BroadcastPage />} />
          </Route>
        </Route>

        {/* Trainer routes */}
        <Route element={<ProtectedRoute allowedRoles={['trainer', 'admin']} />}>
          <Route element={<TrainerLayout />}>
            <Route path="/trainer" element={<TrainerDashboard />} />
            <Route path="/trainer/customers" element={<MyCustomers />} />
            <Route path="/trainer/diets" element={<DietPlans />} />
            <Route path="/trainer/workouts" element={<WorkoutPlans />} />
            <Route path="/trainer/progress" element={<CustomerProgress />} />
            <Route path="/trainer/attendance" element={<Attendance />} />
          </Route>
        </Route>

        {/* Customer routes */}
        <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
          <Route element={<CustomerLayout />}>
            <Route path="/customer" element={<CustomerDashboard />} />
            <Route path="/customer/diet" element={<DietPlan />} />
            <Route path="/customer/workout" element={<WorkoutPlan />} />
            <Route path="/customer/progress" element={<Progress />} />
          </Route>
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<RoleRedirect />} />
      </Routes>
    </>
  );
}
