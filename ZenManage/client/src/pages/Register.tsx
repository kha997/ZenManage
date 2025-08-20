import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, Database, UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('=== REAL REGISTRATION FORM SUBMISSION ===');
    console.log('User attempting to register with:', { name, email });
    console.log('✅ This will create a real database entry in MongoDB!');
    console.log('✅ This will make API call to /api/auth/register');
    console.log('✅ User will be saved to ZenManage.users collection');

    // Validate all fields are filled
    if (!name.trim() || !email.trim() || !password.trim()) {
      toast({
        title: "Error",
        description: "All fields are required",
        variant: "destructive",
      });
      return;
    }

    // Validate password confirmation
    if (password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    // Validate password length
    if (password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await register(name.trim(), email.trim(), password);
      navigate('/');
      toast({
        title: "Success",
        description: "Account created successfully and saved to database",
      });
      console.log('=== REGISTRATION SUCCESS ===');
      console.log('✅ User account created and saved to MongoDB database!');
      console.log('✅ Check MongoDB Compass at ZenManage.users collection');
    } catch (error) {
      console.error('=== REGISTRATION ERROR ===');
      console.error('❌ Registration failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Registration failed",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Database Info Card */}
        <Card className="bg-green-50/80 backdrop-blur-xl border-green-200 shadow-xl">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 bg-green-100 rounded-full">
                <Database className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-lg text-center text-green-800">
              ✅ Real Database Registration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="bg-white/80 rounded-lg p-3 text-sm">
              <div className="font-medium text-green-800 mb-2">Your account will be saved to:</div>
              <div className="font-mono text-xs bg-green-100 p-2 rounded border">
                <div><strong>Database:</strong> ZenManage</div>
                <div><strong>Collection:</strong> users</div>
                <div><strong>Full Path:</strong> ZenManage.users</div>
                <div><strong>Connection:</strong> mongodb://localhost:27017/ZenManage</div>
              </div>
            </div>
            <div className="bg-green-100 border border-green-300 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <UserPlus className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-green-800">
                  <div className="font-medium mb-1">✅ Registration Benefits:</div>
                  <div>• Account persists across server restarts</div>
                  <div>• Visible in MongoDB Compass</div>
                  <div>• Full database functionality</div>
                  <div>• Real authentication testing</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Registration Card */}
        <Card className="bg-white/80 backdrop-blur-xl border-gray-200/50 shadow-xl">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-4">
              <span className="text-white font-bold text-xl">Z</span>
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Create Account
            </CardTitle>
            <p className="text-muted-foreground">
              Join Z.E.N.A project management platform
            </p>
            <Badge className="bg-green-100 text-green-800 border-green-300">
              Saved to MongoDB Database
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </Button>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
                disabled={isLoading}
              >
                {isLoading ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="text-blue-600 hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-800">
                  <div className="font-medium mb-1">💡 After Registration:</div>
                  <div>• Your account will be saved to MongoDB</div>
                  <div>• You can login using the main login form</div>
                  <div>• Check MongoDB Compass to verify your account</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}