import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { RoleBasedSidebar } from './RoleBasedSidebar';
import { RoleBasedHeader } from './RoleBasedHeader';
import { useToast } from '@/hooks/useToast';

export function RoleBasedLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user, getCurrentUser } = useAuth();
  const { toast } = useToast();

  console.log('=== ROLE BASED LAYOUT RENDER ===');
  console.log('Current user:', user);
  console.log('Loading state:', loading);

  useEffect(() => {
    const initializeUser = async () => {
      try {
        console.log('=== ROLE BASED LAYOUT: INITIALIZING USER ===');
        if (!user) {
          console.log('No user found, fetching current user...');
          await getCurrentUser();
        }
      } catch (error) {
        console.error('❌ Failed to get current user:', error);
        toast({
          title: "Error",
          description: "Failed to load user information",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    initializeUser();
  }, [user, getCurrentUser, toast]);

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">Unable to load user information</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <RoleBasedSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={handleSidebarToggle} 
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <RoleBasedHeader />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}