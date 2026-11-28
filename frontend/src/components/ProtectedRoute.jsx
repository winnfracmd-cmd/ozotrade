import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080B12]" data-testid="auth-loading">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-[#243244] border-t-[#00D68F]"></div>
      </div>
    );
  }

  // If user data passed from AuthCallback, render immediately
  if (location.state?.user) {
    return children;
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return children;
};

export default ProtectedRoute;