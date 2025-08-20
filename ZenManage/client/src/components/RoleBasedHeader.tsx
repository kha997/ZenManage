import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/hooks/useRole';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, Settings, User } from 'lucide-react';
import { NotificationDropdown } from './NotificationDropdown';

export function RoleBasedHeader() {
  const { user, logout } = useAuth();
  const { isAdmin, isSuperAdmin } = useRole();

  console.log('=== ROLE BASED HEADER ANALYSIS ===');
  console.log('RoleBasedHeader - user object:', user);
  if (user) {
    console.log('RoleBasedHeader - user role:', user.role);
    console.log('RoleBasedHeader - role type:', typeof user.role);

    // Check what greeting text should be displayed
    let expectedGreeting = '';
    if (user.role === 'superadmin') {
      expectedGreeting = 'System Administrator';
    } else if (user.role === 'admin') {
      expectedGreeting = 'Project Manager';
    } else {
      expectedGreeting = 'User';
    }
    console.log('RoleBasedHeader - expected greeting:', expectedGreeting);
  }

  console.log('=== ROLE BASED HEADER RENDER START ===');

  console.log('RoleBasedHeader state:', {
    user: !!user,
    userDetails: user ? {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role
    } : null,
    isAdmin,
    isSuperAdmin
  });

  const handleLogout = () => {
    console.log('=== ROLE BASED HEADER LOGOUT START ===');
    console.log('User logging out:', user?.email);
    logout();
    console.log('✅ Logout completed');
  };

  if (!user) {
    console.log('RoleBasedHeader: No user found, not rendering header');
    return null;
  }

  console.log('RoleBasedHeader: Rendering header for user:', user.email);
  console.log('=== ROLE BASED HEADER RENDER END ===');

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900">
              Welcome back, {user.name}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <NotificationDropdown />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatar || undefined} alt={user.name} />
                    <AvatarFallback>
                      {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground capitalize">
                      Role: {user.role}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}