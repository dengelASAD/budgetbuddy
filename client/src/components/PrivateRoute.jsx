import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoadingScreen = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#F6F6F4]">
    <div className="flex flex-col items-center gap-3">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#141413] border-t-transparent" />
      <p className="text-[13px] font-medium text-[#5C5C57]">Loading workspace…</p>
    </div>
  </div>
);

export const PrivateRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export const PublicRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
};
