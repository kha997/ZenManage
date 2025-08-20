import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Server, Settings, Database, Mail, Shield, Clock, HardDrive, Cpu, MemoryStick, Activity } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

interface SystemConfig {
  maintenanceMode: boolean;
  allowRegistration: boolean;
  emailNotifications: boolean;
  backupEnabled: boolean;
  logLevel: string;
  maxFileSize: number;
  sessionTimeout: number;
  passwordMinLength: number;
  enableTwoFactor: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  backupFrequency: string;
  maxBackupRetention: number;
  enableAuditLog: boolean;
  rateLimitEnabled: boolean;
  maxRequestsPerMinute: number;
}

interface SystemStats {
  uptime: string;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  activeConnections: number;
  totalRequests: number;
  errorRate: number;
}

export function SystemConfig() {
  const [config, setConfig] = useState<SystemConfig>({
    maintenanceMode: false,
    allowRegistration: true,
    emailNotifications: true,
    backupEnabled: true,
    logLevel: 'info',
    maxFileSize: 10,
    sessionTimeout: 30,
    passwordMinLength: 6,
    enableTwoFactor: false,
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    backupFrequency: 'daily',
    maxBackupRetention: 7,
    enableAuditLog: true,
    rateLimitEnabled: true,
    maxRequestsPerMinute: 100
  });

  const [stats, setStats] = useState<SystemStats>({
    uptime: '2 days, 14 hours',
    cpuUsage: 45,
    memoryUsage: 68,
    diskUsage: 32,
    activeConnections: 24,
    totalRequests: 15420,
    errorRate: 0.2
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  console.log('=== SYSTEM CONFIG RENDER ===');
  console.log('Current config:', config);

  useEffect(() => {
    console.log('=== SYSTEM CONFIG USEEFFECT ===');
    loadSystemConfig();
    loadSystemStats();
  }, []);

  const loadSystemConfig = async () => {
    try {
      console.log('=== LOADING SYSTEM CONFIG ===');
      setLoading(true);

      // Simulate API call - in real implementation, this would fetch from backend
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('✅ System config loaded successfully');
      
      toast({
        title: "Config Loaded",
        description: "System configuration loaded successfully",
      });
    } catch (error) {
      console.error('❌ Failed to load system config:', error);
      toast({
        title: "Error",
        description: "Failed to load system configuration",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadSystemStats = async () => {
    try {
      console.log('=== LOADING SYSTEM STATS ===');
      
      // Simulate API call - in real implementation, this would fetch from backend
      await new Promise(resolve => setTimeout(resolve, 500));

      // Simulate dynamic stats
      setStats({
        uptime: '2 days, 14 hours',
        cpuUsage: Math.floor(Math.random() * 30) + 30,
        memoryUsage: Math.floor(Math.random() * 40) + 50,
        diskUsage: Math.floor(Math.random() * 20) + 25,
        activeConnections: Math.floor(Math.random() * 20) + 15,
        totalRequests: 15420 + Math.floor(Math.random() * 100),
        errorRate: Math.random() * 0.5
      });

      console.log('✅ System stats loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load system stats:', error);
    }
  };

  const handleConfigChange = (key: keyof SystemConfig, value: any) => {
    console.log('=== CONFIG CHANGE ===');
    console.log('Key:', key);
    console.log('Value:', value);

    setConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSaveConfig = async () => {
    try {
      console.log('=== SAVING SYSTEM CONFIG ===');
      console.log('Config to save:', config);

      setSaving(true);

      // Simulate API call - in real implementation, this would save to backend
      await new Promise(resolve => setTimeout(resolve, 2000));

      console.log('✅ System config saved successfully');

      toast({
        title: "Success",
        description: "System configuration saved successfully",
      });
    } catch (error) {
      console.error('❌ Failed to save system config:', error);
      toast({
        title: "Error",
        description: "Failed to save system configuration",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    try {
      console.log('=== TESTING EMAIL CONFIGURATION ===');
      
      if (!config.smtpHost || !config.smtpUser) {
        toast({
          title: "Validation Error",
          description: "Please configure SMTP settings first",
          variant: "destructive",
        });
        return;
      }

      // Simulate email test
      await new Promise(resolve => setTimeout(resolve, 3000));

      console.log('✅ Email test successful');

      toast({
        title: "Email Test Successful",
        description: "Test email sent successfully",
      });
    } catch (error) {
      console.error('❌ Email test failed:', error);
      toast({
        title: "Email Test Failed",
        description: "Failed to send test email",
        variant: "destructive",
      });
    }
  };

  const handleBackupNow = async () => {
    try {
      console.log('=== MANUAL BACKUP TRIGGERED ===');

      // Simulate backup process
      await new Promise(resolve => setTimeout(resolve, 5000));

      console.log('✅ Manual backup completed');

      toast({
        title: "Backup Completed",
        description: "Manual backup completed successfully",
      });
    } catch (error) {
      console.error('❌ Manual backup failed:', error);
      toast({
        title: "Backup Failed",
        description: "Manual backup failed",
        variant: "destructive",
      });
    }
  };

  const handleRestartSystem = async () => {
    try {
      console.log('=== SYSTEM RESTART TRIGGERED ===');

      // Simulate system restart
      await new Promise(resolve => setTimeout(resolve, 2000));

      console.log('✅ System restart initiated');

      toast({
        title: "System Restart",
        description: "System restart has been initiated",
      });
    } catch (error) {
      console.error('❌ System restart failed:', error);
      toast({
        title: "Restart Failed",
        description: "Failed to restart system",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading system configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Configuration</h1>
          <p className="text-muted-foreground">Configure system-wide settings and monitor performance</p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={() => {
              console.log('=== REFRESH STATS CLICKED ===');
              loadSystemStats();
            }}
          >
            <Activity className="mr-2 h-4 w-4" />
            Refresh Stats
          </Button>
          <Button
            onClick={() => {
              console.log('=== SAVE CONFIG CLICKED ===');
              handleSaveConfig();
            }}
            disabled={saving}
          >
            <Settings className="mr-2 h-4 w-4" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </div>
      </div>

      {/* System Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.uptime}</div>
            <p className="text-xs text-muted-foreground">Since last restart</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.cpuUsage}%</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${stats.cpuUsage}%` }}
              ></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
            <MemoryStick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.memoryUsage}%</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ width: `${stats.memoryUsage}%` }}
              ></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disk Usage</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.diskUsage}%</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-yellow-600 h-2 rounded-full" 
                style={{ width: `${stats.diskUsage}%` }}
              ></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Server className="mr-2 h-5 w-5" />
              General Settings
            </CardTitle>
            <CardDescription>Basic system configuration options</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Maintenance Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Enable maintenance mode to prevent user access
                </p>
              </div>
              <Switch
                checked={config.maintenanceMode}
                onCheckedChange={(checked) => {
                  console.log('=== MAINTENANCE MODE TOGGLE ===');
                  console.log('New value:', checked);
                  handleConfigChange('maintenanceMode', checked);
                }}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Allow Registration</Label>
                <p className="text-sm text-muted-foreground">
                  Allow new users to register accounts
                </p>
              </div>
              <Switch
                checked={config.allowRegistration}
                onCheckedChange={(checked) => {
                  console.log('=== ALLOW REGISTRATION TOGGLE ===');
                  console.log('New value:', checked);
                  handleConfigChange('allowRegistration', checked);
                }}
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Log Level</Label>
              <Select
                value={config.logLevel}
                onValueChange={(value) => {
                  console.log('=== LOG LEVEL CHANGE ===');
                  console.log('New value:', value);
                  handleConfigChange('logLevel', value);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="error">Error</SelectItem>
                  <SelectItem value="warn">Warning</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="debug">Debug</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Max File Size (MB)</Label>
              <Input
                type="number"
                value={config.maxFileSize}
                onChange={(e) => {
                  console.log('=== MAX FILE SIZE CHANGE ===');
                  console.log('New value:', e.target.value);
                  handleConfigChange('maxFileSize', parseInt(e.target.value) || 0);
                }}
                min="1"
                max="100"
              />
            </div>

            <div className="space-y-2">
              <Label>Session Timeout (minutes)</Label>
              <Input
                type="number"
                value={config.sessionTimeout}
                onChange={(e) => {
                  console.log('=== SESSION TIMEOUT CHANGE ===');
                  console.log('New value:', e.target.value);
                  handleConfigChange('sessionTimeout', parseInt(e.target.value) || 0);
                }}
                min="5"
                max="480"
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              Security Settings
            </CardTitle>
            <CardDescription>Configure security and authentication options</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Password Minimum Length</Label>
              <Input
                type="number"
                value={config.passwordMinLength}
                onChange={(e) => {
                  console.log('=== PASSWORD MIN LENGTH CHANGE ===');
                  console.log('New value:', e.target.value);
                  handleConfigChange('passwordMinLength', parseInt(e.target.value) || 0);
                }}
                min="4"
                max="20"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Two-Factor Authentication</Label>
                <p className="text-sm text-muted-foreground">
                  Enable 2FA for enhanced security
                </p>
              </div>
              <Switch
                checked={config.enableTwoFactor}
                onCheckedChange={(checked) => {
                  console.log('=== TWO FACTOR TOGGLE ===');
                  console.log('New value:', checked);
                  handleConfigChange('enableTwoFactor', checked);
                }}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Rate Limiting</Label>
                <p className="text-sm text-muted-foreground">
                  Enable API rate limiting
                </p>
              </div>
              <Switch
                checked={config.rateLimitEnabled}
                onCheckedChange={(checked) => {
                  console.log('=== RATE LIMIT TOGGLE ===');
                  console.log('New value:', checked);
                  handleConfigChange('rateLimitEnabled', checked);
                }}
              />
            </div>

            {config.rateLimitEnabled && (
              <div className="space-y-2">
                <Label>Max Requests Per Minute</Label>
                <Input
                  type="number"
                  value={config.maxRequestsPerMinute}
                  onChange={(e) => {
                    console.log('=== MAX REQUESTS CHANGE ===');
                    console.log('New value:', e.target.value);
                    handleConfigChange('maxRequestsPerMinute', parseInt(e.target.value) || 0);
                  }}
                  min="10"
                  max="1000"
                />
              </div>
            )}

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Audit Logging</Label>
                <p className="text-sm text-muted-foreground">
                  Log all user actions for security auditing
                </p>
              </div>
              <Switch
                checked={config.enableAuditLog}
                onCheckedChange={(checked) => {
                  console.log('=== AUDIT LOG TOGGLE ===');
                  console.log('New value:', checked);
                  handleConfigChange('enableAuditLog', checked);
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Email Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Mail className="mr-2 h-5 w-5" />
              Email Configuration
            </CardTitle>
            <CardDescription>Configure SMTP settings for email notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Send email notifications for system events
                </p>
              </div>
              <Switch
                checked={config.emailNotifications}
                onCheckedChange={(checked) => {
                  console.log('=== EMAIL NOTIFICATIONS TOGGLE ===');
                  console.log('New value:', checked);
                  handleConfigChange('emailNotifications', checked);
                }}
              />
            </div>

            {config.emailNotifications && (
              <>
                <Separator />

                <div className="space-y-2">
                  <Label>SMTP Host</Label>
                  <Input
                    value={config.smtpHost}
                    onChange={(e) => {
                      console.log('=== SMTP HOST CHANGE ===');
                      console.log('New value:', e.target.value);
                      handleConfigChange('smtpHost', e.target.value);
                    }}
                    placeholder="smtp.gmail.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label>SMTP Port</Label>
                  <Input
                    type="number"
                    value={config.smtpPort}
                    onChange={(e) => {
                      console.log('=== SMTP PORT CHANGE ===');
                      console.log('New value:', e.target.value);
                      handleConfigChange('smtpPort', parseInt(e.target.value) || 0);
                    }}
                    placeholder="587"
                  />
                </div>

                <div className="space-y-2">
                  <Label>SMTP Username</Label>
                  <Input
                    value={config.smtpUser}
                    onChange={(e) => {
                      console.log('=== SMTP USER CHANGE ===');
                      console.log('New value:', e.target.value);
                      handleConfigChange('smtpUser', e.target.value);
                    }}
                    placeholder="your-email@gmail.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label>SMTP Password</Label>
                  <Input
                    type="password"
                    value={config.smtpPassword}
                    onChange={(e) => {
                      console.log('=== SMTP PASSWORD CHANGE ===');
                      handleConfigChange('smtpPassword', e.target.value);
                    }}
                    placeholder="Your app password"
                  />
                </div>

                <Button
                  variant="outline"
                  onClick={() => {
                    console.log('=== TEST EMAIL CLICKED ===');
                    handleTestEmail();
                  }}
                  className="w-full"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Test Email Configuration
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Backup Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="mr-2 h-5 w-5" />
              Backup Configuration
            </CardTitle>
            <CardDescription>Configure automatic backup settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Automatic Backup</Label>
                <p className="text-sm text-muted-foreground">
                  Enable automatic database backups
                </p>
              </div>
              <Switch
                checked={config.backupEnabled}
                onCheckedChange={(checked) => {
                  console.log('=== BACKUP ENABLED TOGGLE ===');
                  console.log('New value:', checked);
                  handleConfigChange('backupEnabled', checked);
                }}
              />
            </div>

            {config.backupEnabled && (
              <>
                <Separator />

                <div className="space-y-2">
                  <Label>Backup Frequency</Label>
                  <Select
                    value={config.backupFrequency}
                    onValueChange={(value) => {
                      console.log('=== BACKUP FREQUENCY CHANGE ===');
                      console.log('New value:', value);
                      handleConfigChange('backupFrequency', value);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Max Backup Retention (days)</Label>
                  <Input
                    type="number"
                    value={config.maxBackupRetention}
                    onChange={(e) => {
                      console.log('=== BACKUP RETENTION CHANGE ===');
                      console.log('New value:', e.target.value);
                      handleConfigChange('maxBackupRetention', parseInt(e.target.value) || 0);
                    }}
                    min="1"
                    max="365"
                  />
                </div>
              </>
            )}

            <Separator />

            <Button
              variant="outline"
              onClick={() => {
                console.log('=== BACKUP NOW CLICKED ===');
                handleBackupNow();
              }}
              className="w-full"
            >
              <Database className="mr-2 h-4 w-4" />
              Backup Now
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* System Actions */}
      <Card>
        <CardHeader>
          <CardTitle>System Actions</CardTitle>
          <CardDescription>Perform system-level operations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button
              variant="outline"
              onClick={() => {
                console.log('=== CLEAR CACHE CLICKED ===');
                toast({
                  title: "Cache Cleared",
                  description: "System cache has been cleared",
                });
              }}
            >
              <Settings className="mr-2 h-4 w-4" />
              Clear Cache
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                console.log('=== OPTIMIZE DATABASE CLICKED ===');
                toast({
                  title: "Database Optimized",
                  description: "Database optimization completed",
                });
              }}
            >
              <Database className="mr-2 h-4 w-4" />
              Optimize Database
            </Button>

            <Button
              variant="destructive"
              onClick={() => {
                console.log('=== RESTART SYSTEM CLICKED ===');
                handleRestartSystem();
              }}
            >
              <Server className="mr-2 h-4 w-4" />
              Restart System
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
          <CardDescription>Current system information and statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Active Connections</Label>
              <div className="text-2xl font-bold">{stats.activeConnections}</div>
            </div>
            <div className="space-y-2">
              <Label>Total Requests</Label>
              <div className="text-2xl font-bold">{stats.totalRequests.toLocaleString()}</div>
            </div>
            <div className="space-y-2">
              <Label>Error Rate</Label>
              <div className="text-2xl font-bold">{stats.errorRate.toFixed(2)}%</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}