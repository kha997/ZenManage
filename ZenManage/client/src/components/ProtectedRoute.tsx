import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  console.log('=== PROTECTED ROUTE RENDER START ===');
  
  const { user, loading } = useAuth();
  
  console.log('ProtectedRoute state:', {
    user: !!user,
    loading,
    userDetails: user ? {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role
    } : null
  });

  if (loading) {
    console.log('ProtectedRoute: Still loading, showing loading state');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    console.log('ProtectedRoute: No user found, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  console.log('ProtectedRoute: User authenticated, rendering children');
  console.log('=== PROTECTED ROUTE RENDER END ===');
  
  return <>{children}</>;
}