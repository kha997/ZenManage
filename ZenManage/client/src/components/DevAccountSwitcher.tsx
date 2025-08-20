import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/useToast';

const DEV_ACCOUNTS = [
  {
    email: 'admin@zenmanage.com',
    password: 'admin123456',
    role: 'superadmin',
    name: 'System Administrator',
    description: 'Full system access'
  },
  {
    email: 'manager@zenmanage.com',
    password: 'manager123456',
    role: 'admin',
    name: 'Project Manager',
    description: 'Project management access'
  },
  {
    email: 'user@zenmanage.com',
    password: 'user123456',
    role: 'user',
    name: 'Regular User',
    description: 'Basic user access'
  }
];

export function DevAccountSwitcher() {
  const { login } = useAuth();
  const { toast } = useToast();

  // Only show in development mode
  if (import.meta.env.PROD) {
    return null;
  }

  const handleQuickLogin = async (email: string, password: string, name: string) => {
    try {
      console.log('=== DEV ACCOUNT SWITCHER LOGIN ===');
      console.log('Quick login for:', email);
      
      await login(email, password);
      
      toast({
        title: "Quick Login Successful",
        description: `Logged in as ${name}`,
      });
    } catch (error) {
      console.error('Quick login error:', error);
      toast({
        title: "Quick Login Failed",
        description: error instanceof Error ? error.message : "Login failed",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="mt-6 bg-yellow-50 border-yellow-200">
      <CardHeader>
        <CardTitle className="text-sm text-yellow-800">Development Mode</CardTitle>
        <CardDescription className="text-xs text-yellow-600">
          Quick login with test accounts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {DEV_ACCOUNTS.map((account) => (
          <Button
            key={account.email}
            variant="outline"
            size="sm"
            className="w-full justify-start text-left h-auto p-2"
            onClick={() => handleQuickLogin(account.email, account.password, account.name)}
          >
            <div className="flex flex-col items-start">
              <div className="font-medium text-xs">
                {account.name} ({account.role})
              </div>
              <div className="text-xs text-gray-500">
                {account.email}
              </div>
              <div className="text-xs text-gray-400">
                {account.description}
              </div>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}