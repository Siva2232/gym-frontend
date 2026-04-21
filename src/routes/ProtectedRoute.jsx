import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ROLE_HOME = { admin: '/admin', trainer: '/trainer', customer: '/customer' };

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useSelector((s) => s.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={ROLE_HOME[user?.role] || '/login'} replace />;
  }

  return <Outlet />;
}
