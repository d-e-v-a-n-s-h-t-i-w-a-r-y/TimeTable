import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

/**
 * AuthGuard - Handles redirects based on auth state
 */
const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, token, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // If on login page and already authenticated, redirect to dashboard
    if (location.pathname === '/login' && isAuthenticated && token && user) {
      navigate('/dashboard', { replace: true });
    }
    // If not authenticated and trying to access protected route, redirect to login
    else if (location.pathname !== '/login' && !isAuthenticated && !token) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, token, user, location.pathname, navigate]);

  return <>{children}</>;
};

export default AuthGuard;
