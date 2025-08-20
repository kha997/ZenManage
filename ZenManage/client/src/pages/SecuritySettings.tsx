```typescript
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Key, Lock, Eye, EyeOff, AlertTriangle, CheckCircle, X, Plus, Edit, Trash2, RefreshCw, Download, Upload } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

interface SecurityLog {
  _id: string;
  timestamp: string;
  event: string;
  user: string;
  ip: string;
  status: 'success' | 'failed' | 'warning';
  details: string;
}

interface ApiKey {
  _id: string;
  name: string;
  key: string;
  permissions: string[];
  createdAt: string;
  lastUsed: string;
  isActive: boolean;
}

interface SecurityPolicy {
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireLowercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSymbols: boolean;
  sessionTimeout: number;
  maxLoginAttempts: number;
  lockoutDuration: number;
  twoFactorRequired: boolean;
  ipWhitelist: string[];
}

export function SecuritySettings() {
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [securityPolicy, setSecurityPolicy] = useState<SecurityPolicy>({
    passwordMinLength: 8,
    passwordRequireUppercase: true,
    passwordRequireLowercase: true,
    passwordRequireNumbers: true,
    passwordRequireSymbols: false,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
    twoFactorRequired: false,
    ipWhitelist: []
  });
  const [loading, setLoading] = useState(false);
  const [isCreateApiKeyDialogOpen, setIsCreateApiKeyDialogOpen] = useState(false);
  const [isEditApiKeyDialogOpen, setIsEditApiKeyDialogOpen] = useState(false);
  const [isDeleteApiKeyDialogOpen, setIsDeleteApiKeyDialogOpen] = useState(false);
  const [selectedApiKey, setSelectedApiKey] = useState<ApiKey | null>(null);
  const [apiKeyToDelete, setApiKeyToDelete] = useState<ApiKey | null>(null);
  const [isCreatingApiKey, setIsCreatingApiKey] = useState(false);
  const [isUpdatingApiKey, setIsUpdatingApiKey] = useState(false);
  const [isDeletingApiKey, setIsDeletingApiKey] = useState(false);
  const [isSavingPolicy, setIsSavingPolicy] = useState(false);
  const [showApiKeys, setShowApiKeys] = useState<{ [key: string]: boolean }>({});
  const [newApiKeyData, setNewApiKeyData] = useState({
    name: '',
    permissions: [] as string[]
  });
  const [editApiKeyData, setEditApiKeyData] = useState({
    name: '',
    permissions: [] as string[]
  });
  const [newIpAddress, setNewIpAddress] = useState('');
  const { toast } = useToast();

  console.log('=== SECURITY SETTINGS RENDER ===');
  console.log('Security logs count:', securityLogs.length);
  console.log('API keys count:', apiKeys.length);

  useEffect(() => {
    console.log('=== SECURITY SETTINGS USEEFFECT ===');
    loadSecurityData();
  }, []);

  const loadSecurityData = async () => {
    try {
      console.log('=== SECURITY SETTINGS LOAD DATA START ===');
      setLoading(true);

      // Mock data for demonstration
      const mockSecurityLogs: SecurityLog[] = [
        {
          _id: '1',
          timestamp: new Date().toISOString(),
          event: 'User Login',
          user: 'admin@example.com',
          ip: '192.168.1.100',
          status: 'success',
          details: 'Successful login from admin panel'
        },
        {
          _id: '2',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          event: 'Failed Login Attempt',
          user: 'unknown@example.com',
          ip: '192.168.1.200',
          status: 'failed',
          details: 'Invalid credentials provided'
        },
        {
          _id: '3',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          event: 'API Key Created',
          user: 'admin@example.com',
          ip: '192.168.1.100',
          status: 'success',
          details: 'New API key generated for integration'
        }
      ];

      const mockApiKeys: ApiKey[] = [
        {
          _id: '1',
          name: 'Production API',
          key: 'sk_prod_1234567890abcdef',
          permissions: ['read', 'write'],
          createdAt: new Date().toISOString(),
          lastUsed: new Date().toISOString(),
          isActive: true
        },
        {
          _id: '2',
          name: 'Development API',
          key: 'sk_dev_abcdef1234567890',
          permissions: ['read'],
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          lastUsed: new Date(Date.now() - 3600000).toISOString(),
          isActive: true
        }
      ];

      console.log('✅ Security data loaded');
      console.log('Security logs loaded:', mockSecurityLogs.length);
      console.log('API keys loaded:', mockApiKeys.length);

      setSecurityLogs(mockSecurityLogs);
      setApiKeys(mockApiKeys);
    } catch (error) {
      console.error('❌ Failed to load security data:', error);
      toast({
        title: "Error",
        description: "Failed to load security data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateApiKey = async () => {
    try {
      console.log('=== CREATE API KEY START ===');
      console.log('New API key data:', newApiKeyData);

      if (!newApiKeyData.name || newApiKeyData.permissions.length === 0) {
        toast({
          title: "Validation Error",
          description: "Please provide a name and select at least one permission",
          variant: "destructive",
        });
        return;
      }

      setIsCreatingApiKey(true);

      // Mock API key creation
      const newApiKey: ApiKey = {
        _id: Date.now().toString(),
        name: newApiKeyData.name,
        key: `sk_${Date.now()}_${Math.random().toString(36).substring(2)}`,
        permissions: newApiKeyData.permissions,
        createdAt: new Date().toISOString(),
        lastUsed: '',
        isActive: true
      };

      console.log('✅ API key created successfully:', newApiKey.name);

      setApiKeys([newApiKey, ...apiKeys]);
      setIsCreateApiKeyDialogOpen(false);
      setNewApiKeyData({ name: '', permissions: [] });

      toast({
        title: "Success",
        description: "API key created successfully",
      });
    } catch (error) {
      console.error('❌ Failed to create API key:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create API key",
        variant: "destructive",
      });
    } finally {
      setIsCreatingApiKey(false);
    }
  };

  const handleEditApiKey = (apiKey: ApiKey) => {
    console.log('=== EDIT API KEY CLICKED ===');
    console.log('API key to edit:', apiKey.name);

    setSelectedApiKey(apiKey);
    setEditApiKeyData({
      name: apiKey.name,
      permissions: apiKey.permissions
    });
    setIsEditApiKeyDialogOpen(true);
  };

  const handleUpdateApiKey = async () => {
    if (!selectedApiKey) return;

    try {
      console.log('=== UPDATE API KEY START ===');
      console.log('API key to update:', selectedApiKey.name);
      console.log('Update data:', editApiKeyData);

      setIsUpdatingApiKey(true);

      const updatedApiKey: ApiKey = {
        ...selectedApiKey,
        name: editApiKeyData.name,
        permissions: editApiKeyData.permissions
      };

      console.log('✅ API key updated successfully:', updatedApiKey.name);

      setApiKeys(apiKeys.map(k => k._id === selectedApiKey._id ? updatedApiKey : k));
      setIsEditApiKeyDialogOpen(false);
      setSelectedApiKey(null);

      toast({
        title: "Success",
        description: "API key updated successfully",
      });
    } catch (error) {
      console.error('❌ Failed to update API key:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update API key",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingApiKey(false);
    }
  };

  const handleDeleteApiKey = (apiKey: ApiKey) => {
    console.log('=== DELETE API KEY CLICKED ===');
    console.log('API key to delete:', apiKey.name);

    setApiKeyToDelete(apiKey);
    setIsDeleteApiKeyDialogOpen(true);
  };

  const handleConfirmDeleteApiKey = async () => {
    if (!apiKeyToDelete) return;

    try {
      console.log('=== CONFIRM DELETE API KEY START ===');
      console.log('Deleting API key:', apiKeyToDelete.name);

      setIsDeletingApiKey(true);

      console.log('✅ API key deleted successfully:', apiKeyToDelete.name);

      setApiKeys(apiKeys.filter(k => k._id !== apiKeyToDelete._id));
      setIsDeleteApiKeyDialogOpen(false);
      setApiKeyToDelete(null);

      toast({
        title: "Success",
        description: "API key deleted successfully",
      });
    } catch (error) {
      console.error('❌ Failed to delete API key:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete API key",
        variant: "destructive",
      });
    } finally {
      setIsDeletingApiKey(false);
    }
  };

  const handleToggleApiKeyVisibility = (keyId: string) => {
    console.log('=== TOGGLE API KEY VISIBILITY ===');
    console.log('Key ID:', keyId);

    setShowApiKeys({
      ...showApiKeys,
      [keyId]: !showApiKeys[keyId]
    });
  };

  const handleSaveSecurityPolicy = async () => {
    try {
      console.log('=== SAVE SECURITY POLICY START ===');
      console.log('Security policy:', securityPolicy);

      setIsSavingPolicy(true);

      // Mock save operation
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('✅ Security policy saved successfully');

      toast({
        title: "Success",
        description: "Security policy updated successfully",
      });
    } catch (error) {
      console.error('❌ Failed to save security policy:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save security policy",
        variant: "destructive",
      });
    } finally {
      setIsSavingPolicy(false);
    }
  };

  const handleAddIpToWhitelist = () => {
    if (!newIpAddress) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid IP address",
        variant: "destructive",
      });
      return;
    }

    console.log('=== ADD IP TO WHITELIST ===');
    console.log('New IP:', newIpAddress);

    setSecurityPolicy({
      ...securityPolicy,
      ipWhitelist: [...securityPolicy.ipWhitelist, newIpAddress]
    });
    setNewIpAddress('');

    toast({
      title: "Success",
      description: "IP address added to whitelist",
    });
  };

  const handleRemoveIpFromWhitelist = (ip: string) => {
    console.log('=== REMOVE IP FROM WHITELIST ===');
    console.log('IP to remove:', ip);

    setSecurityPolicy({
      ...securityPolicy,
      ipWhitelist: securityPolicy.ipWhitelist.filter(i => i !== ip)
    });

    toast({
      title: "Success",
      description: "IP address removed from whitelist",
    });
  };

  const handleExportSecurityLogs = () => {
    console.log('=== EXPORT SECURITY LOGS ===');
    
    const csvContent = [
      'Timestamp,Event,User,IP,Status,Details',
      ...securityLogs.map(log => 
        `${log.timestamp},${log.event},${log.user},${log.ip},${log.status},${log.details}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: "Security logs exported successfully",
    });
  };

  const availablePermissions = ['read', 'write', 'delete', 'admin'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading security settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center">
            <Shield className="mr-3 h-8 w-8" />
            Security Settings
          </h1>
          <p className="text-muted-foreground">Manage system security and access controls</p>
        </div>
      </div>

      {/* Security Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="policies">Security Policies</TabsTrigger>
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="logs">Security Logs</TabsTrigger>
          <TabsTrigger value="access">Access Control</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Security Status</CardTitle>
                <Shield className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Secure</div>
                <p className="text-xs text-muted-foreground">All systems operational</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active API Keys</CardTitle>
                <Key className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{apiKeys.filter(k => k.isActive).length}</div>
                <p className="text-xs text-muted-foreground">Out of {apiKeys.length} total</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Failed Logins</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{securityLogs.filter(l => l.status === 'failed').length}</div>
                <p className="text-xs text-muted-foreground">Last 24 hours</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">2FA Enabled</CardTitle>
                <Lock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{securityPolicy.twoFactorRequired ? 'Yes' : 'No'}</div>
                <p className="text-xs text-muted-foreground">Two-factor authentication</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Security Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {securityLogs.slice(0, 5).map((log) => (
                    <div key={log._id} className="flex items-center space-x-4">
                      <div className={`w-2 h-2 rounded-full ${
                        log.status === 'success' ? 'bg-green-500' : 
                        log.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{log.event}</p>
                        <p className="text-xs text-muted-foreground">{log.user} - {log.ip}</p>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Strong Password Policy</p>
                      <p className="text-xs text-muted-foreground">Password requirements are properly configured</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Enable Two-Factor Authentication</p>
                      <p className="text-xs text-muted-foreground">Consider requiring 2FA for all users</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">API Key Management</p>
                      <p className="text-xs text-muted-foreground">API keys are properly managed and monitored</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Password Policy</CardTitle>
              <CardDescription>Configure password requirements for all users</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="minLength">Minimum Password Length</Label>
                  <Input
                    id="minLength"
                    type="number"
                    value={securityPolicy.passwordMinLength}
                    onChange={(e) => setSecurityPolicy({
                      ...securityPolicy,
                      passwordMinLength: parseInt(e.target.value) || 8
                    })}
                    min="6"
                    max="50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={securityPolicy.sessionTimeout}
                    onChange={(e) => setSecurityPolicy({
                      ...securityPolicy,
                      sessionTimeout: parseInt(e.target.value) || 30
                    })}
                    min="5"
                    max="480"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Require Uppercase Letters</Label>
                    <p className="text-sm text-muted-foreground">Password must contain at least one uppercase letter</p>
                  </div>
                  <Switch
                    checked={securityPolicy.passwordRequireUppercase}
                    onCheckedChange={(checked) => setSecurityPolicy({
                      ...securityPolicy,
                      passwordRequireUppercase: checked
                    })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Require Lowercase Letters</Label>
                    <p className="text-sm text-muted-foreground">Password must contain at least one lowercase letter</p>
                  </div>
                  <Switch
                    checked={securityPolicy.passwordRequireLowercase}
                    onCheckedChange={(checked) => setSecurityPolicy({
                      ...securityPolicy,
                      passwordRequireLowercase: checked
                    })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Require Numbers</Label>
                    <p className="text-sm text-muted-foreground">Password must contain at least one number</p>
                  </div>
                  <Switch
                    checked={securityPolicy.passwordRequireNumbers}
                    onCheckedChange={(checked) => setSecurityPolicy({
                      ...securityPolicy,
                      passwordRequireNumbers: checked
                    })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Require Special Characters</Label>
                    <p className="text-sm text-muted-foreground">Password must contain at least one special character</p>
                  </div>
                  <Switch
                    checked={securityPolicy.passwordRequireSymbols}
                    onCheckedChange={(checked) => setSecurityPolicy({
                      ...securityPolicy,
                      passwordRequireSymbols: checked
                    })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Require Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">Force all users to enable 2FA</p>
                  </div>
                  <Switch
                    checked={securityPolicy.twoFactorRequired}
                    onCheckedChange={(checked) => setSecurityPolicy({
                      ...securityPolicy,
                      twoFactorRequired: checked
                    })}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="maxAttempts">Max Login Attempts</Label>
                  <Input
                    id="maxAttempts"
                    type="number"
                    value={securityPolicy.maxLoginAttempts}
                    onChange={(e) => setSecurityPolicy({
                      ...securityPolicy,
                      maxLoginAttempts: parseInt(e.target.value) || 5
                    })}
                    min="3"
                    max="10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lockoutDuration">Lockout Duration (minutes)</Label>
                  <Input
                    id="lockoutDuration"
                    type="number"
                    value={securityPolicy.lockoutDuration}
                    onChange={(e) => setSecurityPolicy({
                      ...securityPolicy,
                      lockoutDuration: parseInt(e.target.value) || 15
                    })}
                    min="5"
                    max="60"
                  />
                </div>
              </div>

              <Button
                onClick={handleSaveSecurityPolicy}
                disabled={isSavingPolicy}
                className="w-full"
              >
                {isSavingPolicy ? 'Saving...' : 'Save Security Policy'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-keys" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>API Key Management</CardTitle>
                  <CardDescription>Manage API keys for system integrations</CardDescription>
                </div>
                <Dialog open={isCreateApiKeyDialogOpen} onOpenChange={setIsCreateApiKeyDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Create API Key
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Create New API Key</DialogTitle>
                      <DialogDescription>Generate a new API key for system integration</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="keyName">Key Name *</Label>
                        <Input
                          id="keyName"
                          value={newApiKeyData.name}
                          onChange={(e) => setNewApiKeyData({ ...newApiKeyData, name: e.target.value })}
                          placeholder="Enter API key name"
                          disabled={isCreatingApiKey}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label>Permissions *</Label>
                        <div className="space-y-2">
                          {availablePermissions.map((permission) => (
                            <div key={permission} className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id={`perm-${permission}`}
                                checked={newApiKeyData.permissions.includes(permission)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setNewApiKeyData({
                                      ...newApiKeyData,
                                      permissions: [...newApiKeyData.permissions, permission]
                                    });
                                  } else {
                                    setNewApiKeyData({
                                      ...newApiKeyData,
                                      permissions: newApiKeyData.permissions.filter(p => p !== permission)
                                    });
                                  }
                                }}
                                disabled={isCreatingApiKey}
                              />
                              <Label htmlFor={`perm-${permission}`} className="capitalize">
                                {permission}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsCreateApiKeyDialogOpen(false);
                          setNewApiKeyData({ name: '', permissions: [] });
                        }}
                        disabled={isCreatingApiKey}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleCreateApiKey}
                        disabled={isCreatingApiKey}
                      >
                        {isCreatingApiKey ? 'Creating...' : 'Create API Key'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Last Used</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>