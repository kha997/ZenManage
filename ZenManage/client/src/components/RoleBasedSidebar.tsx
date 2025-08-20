import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Home, 
  FolderOpen, 
  CheckSquare, 
  Calendar,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  BarChart3,
  Users,
  Palette,
  Hammer,
  Shield,
  DollarSign,
  UserCog
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/hooks/useRole';
import { NotificationDropdown } from './NotificationDropdown';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function RoleBasedSidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuth();
  const { isAdmin, isSuperAdmin } = useRole();

  console.log('=== ROLE BASED SIDEBAR RENDER ===');
  console.log('User role:', user?.role);
  console.log('Is admin:', isAdmin);
  console.log('Is superadmin:', isSuperAdmin);

  // Define navigation items based on user role
  const getNavigationItems = () => {
    const baseItems = [
      {
        name: 'Dashboard',
        href: '/',
        icon: Home,
        description: 'Overview and statistics'
      }
    ];

    if (user?.role === 'user') {
      // Regular users only see their assigned projects and tasks
      return [
        ...baseItems,
        {
          name: 'My Projects',
          href: '/projects',
          icon: FolderOpen,
          description: 'Projects assigned to you'
        },
        {
          name: 'My Tasks',
          href: '/tasks',
          icon: CheckSquare,
          description: 'Your assigned tasks'
        },
        {
          name: 'Calendar',
          href: '/calendar',
          icon: Calendar,
          description: 'Deadlines and schedule'
        },
        {
          name: 'Settings',
          href: '/settings',
          icon: Settings,
          description: 'Personal settings'
        }
      ];
    } else if (user?.role === 'admin') {
      // Admins see all management features
      return [
        ...baseItems,
        {
          name: 'All Projects',
          href: '/projects',
          icon: FolderOpen,
          description: 'Manage all projects'
        },
        {
          name: 'Tasks',
          href: '/tasks',
          icon: CheckSquare,
          description: 'Task management'
        },
        {
          name: 'Calendar',
          href: '/calendar',
          icon: Calendar,
          description: 'Schedule overview'
        },
        {
          name: 'Design',
          href: '/design',
          icon: Palette,
          description: 'Design projects'
        },
        {
          name: 'Construction',
          href: '/construction',
          icon: Hammer,
          description: 'Construction projects'
        },
        {
          name: 'Quality Control',
          href: '/quality',
          icon: Shield,
          description: 'Quality inspections'
        },
        {
          name: 'Sales',
          href: '/sales',
          icon: DollarSign,
          description: 'Sales opportunities'
        },
        {
          name: 'Team',
          href: '/team',
          icon: Users,
          description: 'Team management'
        },
        {
          name: 'Settings',
          href: '/settings',
          icon: Settings,
          description: 'System settings'
        }
      ];
    } else if (user?.role === 'superadmin') {
      // Superadmins see everything including admin panel
      return [
        ...baseItems,
        {
          name: 'All Projects',
          href: '/projects',
          icon: FolderOpen,
          description: 'Manage all projects'
        },
        {
          name: 'Tasks',
          href: '/tasks',
          icon: CheckSquare,
          description: 'Task management'
        },
        {
          name: 'Calendar',
          href: '/calendar',
          icon: Calendar,
          description: 'Schedule overview'
        },
        {
          name: 'Design',
          href: '/design',
          icon: Palette,
          description: 'Design projects'
        },
        {
          name: 'Construction',
          href: '/construction',
          icon: Hammer,
          description: 'Construction projects'
        },
        {
          name: 'Quality Control',
          href: '/quality',
          icon: Shield,
          description: 'Quality inspections'
        },
        {
          name: 'Sales',
          href: '/sales',
          icon: DollarSign,
          description: 'Sales opportunities'
        },
        {
          name: 'Team',
          href: '/team',
          icon: Users,
          description: 'Team management'
        },
        {
          name: 'Admin Panel',
          href: '/admin',
          icon: UserCog,
          description: 'System administration'
        },
        {
          name: 'Settings',
          href: '/settings',
          icon: Settings,
          description: 'System settings'
        }
      ];
    }

    return baseItems;
  };

  const getQuickActions = () => {
    if (user?.role === 'user') {
      // Users can only create tasks, not projects
      return [];
    } else if (user?.role === 'admin' || user?.role === 'superadmin') {
      // Admins and superadmins can create projects
      return [
        {
          name: 'New Project',
          href: '/projects/new',
          icon: Plus,
          description: 'Create a new project'
        }
      ];
    }
    return [];
  };

  const navigationItems = getNavigationItems();
  const quickActions = getQuickActions();

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className={`bg-white border-r border-gray-200 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {!collapsed && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900">ZenManage</h2>
                <p className="text-xs text-gray-500 capitalize">{user?.role || 'User'} Panel</p>
              </div>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggle}
              className="p-2"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto">
          <nav className="p-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  title={collapsed ? item.description : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {!collapsed && <span>{item.name}</span>}
                </Link>
              );
            })}
          </nav>

          {/* Quick Actions */}
          {quickActions.length > 0 && (
            <>
              <Separator className="mx-4" />
              <div className="p-4">
                {!collapsed && (
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Quick Actions
                  </h3>
                )}
                <div className="space-y-2">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Link
                        key={action.name}
                        to={action.href}
                        className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                        title={collapsed ? action.description : undefined}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        {!collapsed && <span>{action.name}</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          {!collapsed && (
            <div className="text-xs text-gray-500">
              <p>Logged in as:</p>
              <p className="font-medium text-gray-700">{user?.name}</p>
              <p className="text-gray-500">{user?.email}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}