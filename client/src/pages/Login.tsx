import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Link, useNavigate } from 'react-router-dom';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  console.log('=== LOGIN PAGE RENDER ===');
  console.log('Current form state:', { email, password: password ? '***' : '', loading });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== LOGIN FORM SUBMIT START ===');
    console.log('Email:', email);
    console.log('Password length:', password.length);
    console.log('Password provided:', !!password);

    if (!email || !password) {
      console.log('❌ Validation failed - missing email or password');
      toast({
        title: "Validation Error",
        description: "Please enter both email and password",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      console.log('🔄 Attempting manual login...');
      console.log('Login credentials:', { email, passwordLength: password.length });

      await login(email, password);

      console.log('✅ Manual login successful, navigating to dashboard');
      toast({
        title: "Success",
        description: "Login successful",
      });
      navigate('/');
    } catch (error) {
      console.error('❌ Manual login failed:', error);
      console.error('Error type:', typeof error);
      console.error('Error message:', error instanceof Error ? error.message : String(error));

      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      console.log('🔄 Manual login attempt completed, loading set to false');
    }
  };

  const handleQuickLogin = async (testEmail: string, testPassword: string, accountType: string) => {
    console.log('=== QUICK LOGIN ATTEMPT ===');
    console.log('Quick login type:', accountType);
    console.log('Quick login email:', testEmail);
    console.log('Quick login password length:', testPassword.length);

    // Prevent multiple simultaneous login attempts
    if (loading) {
      console.log('❌ Login already in progress, ignoring click');
      return;
    }

    setEmail(testEmail);
    setPassword(testPassword);

    try {
      setLoading(true);
      console.log(`🔄 Quick login attempting for ${accountType}...`);

      await login(testEmail, testPassword);

      console.log(`✅ Quick login successful for ${accountType}`);
      toast({
        title: "Success",
        description: `Login successful as ${accountType}`,
      });
      navigate('/');
    } catch (error) {
      console.error(`❌ Quick login failed for ${accountType}:`, error);
      console.error('Quick login error message:', error instanceof Error ? error.message : String(error));

      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      console.log(`🔄 Quick login completed for ${accountType}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Sign in to ZenManage
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Project management made simple
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => {
                    console.log('📧 Email input changed:', e.target.value);
                    setEmail(e.target.value);
                  }}
                  disabled={loading}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    console.log('🔒 Password input changed, length:', e.target.value.length);
                    setPassword(e.target.value);
                  }}
                  disabled={loading}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            <Separator className="my-6" />

            <div className="space-y-4">
              <p className="text-sm text-gray-600 text-center">
                Quick login for testing:
              </p>
              <div className="grid gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleQuickLogin('admin@zenmanage.com', 'admin123', 'Admin')}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? 'Logging in...' : 'Login as Admin'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleQuickLogin('user@zenmanage.com', 'user123', 'User')}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? 'Logging in...' : 'Login as User'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleQuickLogin('superadmin@zenmanage.com', 'superadmin123', 'Superadmin')}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? 'Logging in...' : 'Login as Superadmin'}
                </Button>
              </div>
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
                  Sign up
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}