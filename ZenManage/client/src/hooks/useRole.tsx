import { useAuth } from '@/contexts/AuthContext';

export function useRole() {
  const { user, loading } = useAuth();

  console.log('=== USE ROLE HOOK ANALYSIS ===');
  console.log('useRole - user object:', user);
  if (user) {
    console.log('useRole - user role:', user.role);
    console.log('useRole - role type:', typeof user.role);
    console.log('useRole - role length:', user.role?.length);
  }

  console.log('useRole state:', {
    user: !!user,
    loading,
    userRole: user?.role || 'none'
  });

  const isAdmin = user?.role === 'admin';
  const isSuperAdmin = user?.role === 'superadmin';
  const isUser = user?.role === 'user';

  console.log('useRole computed values:', {
    isAdmin,
    isSuperAdmin,
    isUser
  });

  console.log('=== USE ROLE HOOK END ===');

  return {
    user,
    loading,
    isAdmin,
    isSuperAdmin,
    isUser,
    role: user?.role || null,
  };
}

// Helper functions for role checking
export const hasRole = (user: any, role: string) => {
  console.log('=== HAS ROLE CHECK ===');
  console.log('Checking if user has role:', role);
  console.log('User role:', user?.role);

  const result = user?.role === role;
  console.log('Has role result:', result);

  return result;
};

export const hasAnyRole = (user: any, roles: string[]) => {
  console.log('=== HAS ANY ROLE CHECK ===');
  console.log('Checking if user has any of roles:', roles);
  console.log('User role:', user?.role);

  const result = roles.includes(user?.role);
  console.log('Has any role result:', result);

  return result;
};

export const isAdminOrSuperAdmin = (user: any) => {
  console.log('=== IS ADMIN OR SUPERADMIN CHECK ===');
  console.log('User role:', user?.role);

  const result = user?.role === 'admin' || user?.role === 'superadmin';
  console.log('Is admin or superadmin result:', result);

  return result;
};