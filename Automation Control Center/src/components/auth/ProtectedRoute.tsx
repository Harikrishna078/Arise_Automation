import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, canAccessPath } from '@/stores/auth.store';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const role = useAuthStore((s) => s.role);

  if (!canAccessPath(location.pathname, role)) {
    return <Navigate to="/" replace state={{ forbidden: location.pathname }} />;
  }

  return <>{children}</>;
}
