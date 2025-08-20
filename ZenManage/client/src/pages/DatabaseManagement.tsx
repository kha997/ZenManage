```typescript
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Database, Server, HardDrive, Activity, Download, Upload, RefreshCw, Trash2, Settings, FileText, AlertTriangle, CheckCircle, Clock, Zap } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

interface DatabaseStats {
  totalSize: string;
  collections: number;
  documents: number;
  indexes: number;
  avgObjSize: string;
  storageSize: string;
  dataSize: string;
  indexSize: string;
}

interface BackupInfo {
  id: string;
  name: string;
  size: string;
  createdAt: string;
  status: 'completed' | 'in-progress' | 'failed';
  type: 'manual' | 'automatic';
}

interface CollectionInfo {
  name: string;
  documents: number;
  size: string;
  avgObjSize: string;
  indexes: number;
  storageSize: string;
}

export function DatabaseManagement() {
  const [loading, setLoading] = useState(false);
  const [databaseStats, setDatabaseStats] = useState<DatabaseStats>({
    totalSize: '24.5 MB',
    collections: 8,
    documents: 1247,
    indexes: 12,
    avgObjSize: '2.1 KB',
    storageSize: '28.3 MB',
    dataSize: '24.5 MB',
    indexSize: '3.8 MB'
  });
  const [backups, setBackups] = useState<BackupInfo[]>([
    {
      id: '1',
      name: 'backup_2024_01_15_14_30',
      size: '23.2 MB',
      createdAt: '2024-01-15T14:30:00Z',
      status: 'completed',
      type: 'automatic'
    },
    {
      id: '2',
      name: 'backup_2024_01_14_14_30',
      size: '22.8 MB',
      createdAt: '2024-01-14T14:30:00Z',
      status: 'completed',
      type: 'automatic'
    },
    {
      id: '3',
      name: 'manual_backup_2024_01_13',
      size: '22.5 MB',
      createdAt: '2024-01-13T10:15:00Z',
      status: 'completed',
      type: 'manual'
    }
  ]);
  const [collections, setCollections] = useState<CollectionInfo[]>([
    {
      name: 'users',
      documents: 156,
      size: '3.2 MB',
      avgObjSize: '21.5 KB',
      indexes: 3,
      storageSize: '3.8 MB'
    },
    {
      name: 'projects',
      documents: 89,
      size: '12.1 MB',
      avgObjSize: '142.7 KB',
      indexes: 4,
      storageSize: '14.2 MB'
    },
    {
      name: 'tasks',
      documents: 432,
      size: '5.8 MB',
      avgObjSize: '14.1 KB',
      indexes: 2,
      storageSize: '6.4 MB'
    },
    {
      name: 'files',
      documents: 234,
      size: '2.1 MB',
      avgObjSize: '9.4 KB',
      indexes: 2,
      storageSize: '2.5 MB'
    },
    {
      name: 'notifications',
      documents: 336,
      size: '1.3 MB',
      avgObjSize: '4.1 KB',
      indexes: 1,
      storageSize: '1.4 MB'
    }
  ]);
  const [isBackupDialogOpen, setIsBackupDialogOpen] = useState(false);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
  const [isOptimizeDialogOpen, setIsOptimizeDialogOpen] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<BackupInfo | null>(null);
  const [backupName, setBackupName] = useState('');
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connected');
  const [performanceData, setPerformanceData] = useState([
    { time: '00:00', queries: 45, connections: 12 },
    { time: '04:00', queries: 23, connections: 8 },
    { time: '08:00', queries: 78, connections: 15 },
    { time: '12:00', queries: 92, connections: 18 },
    { time: '16:00', queries: 67, connections: 14 },
    { time: '20:00', queries: 54, connections: 11 }
  ]);
  const { toast } = useToast();

  console.log('=== DATABASE MANAGEMENT RENDER ===');
  console.log('Connection status:', connectionStatus);
  console.log('Collections count:', collections.length);
  console.log('Backups count:', backups.length);

  useEffect(() => {
    console.log('=== DATABASE MANAGEMENT USEEFFECT ===');
    loadDatabaseInfo();
  }, []);

  const loadDatabaseInfo = async () => {
    try {
      console.log('=== LOADING DATABASE INFO START ===');
      setLoading(true);

      // Simulate API call to get database information
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('✅ Database info loaded successfully');
      console.log('Database stats:', databaseStats);
    } catch (error) {
      console.error('❌ Failed to load database info:', error);
      toast({
        title: "Error",
        description: "Failed to load database information",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    try {
      console.log('=== CREATE BACKUP START ===');
      console.log('Backup name:', backupName);

      if (!backupName.trim()) {
        toast({
          title: "Validation Error",
          description: "Please enter a backup name",
          variant: "destructive",
        });
        return;
      }

      setIsCreatingBackup(true);

      // Simulate backup creation
      await new Promise(resolve => setTimeout(resolve, 3000));

      const newBackup: BackupInfo = {
        id: Date.now().toString(),
        name: backupName,
        size: databaseStats.totalSize,
        createdAt: new Date().toISOString(),
        status: 'completed',
        type: 'manual'
      };

      console.log('✅ Backup created successfully:', newBackup.name);

      setBackups([newBackup, ...backups]);
      setIsBackupDialogOpen(false);
      setBackupName('');

      toast({
        title: "Success",
        description: "Database backup created successfully",
      });
    } catch (error) {
      console.error('❌ Failed to create backup:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create backup",
        variant: "destructive",
      });
    } finally {
      setIsCreatingBackup(false);
    }
  };

  const handleRestoreBackup = async () => {
    if (!selectedBackup) return;

    try {
      console.log('=== RESTORE BACKUP START ===');
      console.log('Restoring backup:', selectedBackup.name);

      setIsRestoring(true);

      // Simulate restore process
      await new Promise(resolve => setTimeout(resolve, 5000));

      console.log('✅ Backup restored successfully:', selectedBackup.name);

      setIsRestoreDialogOpen(false);
      setSelectedBackup(null);

      toast({
        title: "Success",
        description: "Database restored successfully",
      });
    } catch (error) {
      console.error('❌ Failed to restore backup:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to restore backup",
        variant: "destructive",
      });
    } finally {
      setIsRestoring(false);
    }
  };

  const handleOptimizeDatabase = async () => {
    try {
      console.log('=== OPTIMIZE DATABASE START ===');

      setIsOptimizing(true);

      // Simulate optimization process
      await new Promise(resolve => setTimeout(resolve, 4000));

      console.log('✅ Database optimized successfully');

      setIsOptimizeDialogOpen(false);

      toast({
        title: "Success",
        description: "Database optimization completed",
      });
    } catch (error) {
      console.error('❌ Failed to optimize database:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to optimize database",
        variant: "destructive",
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleDeleteBackup = async (backup: BackupInfo) => {
    try {
      console.log('=== DELETE BACKUP START ===');
      console.log('Deleting backup:', backup.name);

      // Simulate deletion
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('✅ Backup deleted successfully:', backup.name);

      setBackups(backups.filter(b => b.id !== backup.id));

      toast({
        title: "Success",
        description: "Backup deleted successfully",
      });
    } catch (error) {
      console.error('❌ Failed to delete backup:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete backup",
        variant: "destructive",
      });
    }
  };

  const handleTestConnection = async () => {
    try {
      console.log('=== TEST CONNECTION START ===');

      setConnectionStatus('connecting');

      // Simulate connection test
      await new Promise(resolve => setTimeout(resolve, 2000));

      setConnectionStatus('connected');

      console.log('✅ Database connection test successful');

      toast({
        title: "Success",
        description: "Database connection is healthy",
      });
    } catch (error) {
      console.error('❌ Database connection test failed:', error);
      setConnectionStatus('disconnected');
      toast({
        title: "Error",
        description: "Database connection failed",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading database information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Database Management</h1>
          <p className="text-muted-foreground">Monitor and manage your database</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={connectionStatus === 'connected' ? 'default' : connectionStatus === 'connecting' ? 'secondary' : 'destructive'}>
            {connectionStatus === 'connected' && <CheckCircle className="mr-1 h-3 w-3" />}
            {connectionStatus === 'connecting' && <Clock className="mr-1 h-3 w-3" />}
            {connectionStatus === 'disconnected' && <AlertTriangle className="mr-1 h-3 w-3" />}
            {connectionStatus}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleTestConnection}
            disabled={connectionStatus === 'connecting'}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Test Connection
          </Button>
        </div>
      </div>

      {/* Database Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Size</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{databaseStats.totalSize}</div>
            <p className="text-xs text-muted-foreground">
              Data: {databaseStats.dataSize}, Index: {databaseStats.indexSize}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collections</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{databaseStats.collections}</div>
            <p className="text-xs text-muted-foreground">
              {databaseStats.indexes} indexes total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{databaseStats.documents.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Avg size: {databaseStats.avgObjSize}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{databaseStats.storageSize}</div>
            <p className="text-xs text-muted-foreground">
              Including overhead
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Management Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="collections">Collections</TabsTrigger>
          <TabsTrigger value="backups">Backups</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Database Performance</CardTitle>
                <CardDescription>Query and connection metrics over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="queries" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="connections" stroke="#10b981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common database operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Dialog open={isBackupDialogOpen} onOpenChange={setIsBackupDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full justify-start" onClick={() => {
                      console.log('=== CREATE BACKUP BUTTON CLICKED ===');
                      setIsBackupDialogOpen(true);
                    }}>
                      <Download className="mr-2 h-4 w-4" />
                      Create Backup
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Database Backup</DialogTitle>
                      <DialogDescription>Create a manual backup of the database</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="backup-name">Backup Name</Label>
                        <Input
                          id="backup-name"
                          value={backupName}
                          onChange={(e) => {
                            console.log('Backup name changed:', e.target.value);
                            setBackupName(e.target.value);
                          }}
                          placeholder="Enter backup name"
                          disabled={isCreatingBackup}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          console.log('Create backup dialog cancelled');
                          setIsBackupDialogOpen(false);
                          setBackupName('');
                        }}
                        disabled={isCreatingBackup}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleCreateBackup}
                        disabled={isCreatingBackup}
                      >
                        {isCreatingBackup ? 'Creating...' : 'Create Backup'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <AlertDialog open={isOptimizeDialogOpen} onOpenChange={setIsOptimizeDialogOpen}>
                  <Button
                    className="w-full justify-start"
                    variant="outline"
                    onClick={() => {
                      console.log('=== OPTIMIZE DATABASE BUTTON CLICKED ===');
                      setIsOptimizeDialogOpen(true);
                    }}
                  >
                    <Zap className="mr-2 h-4 w-4" />
                    Optimize Database
                  </Button>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Optimize Database</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will optimize database performance by rebuilding indexes and compacting data. 
                        This operation may take several minutes and could temporarily affect performance.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={isOptimizing}>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleOptimizeDatabase}
                        disabled={isOptimizing}
                      >
                        {isOptimizing ? 'Optimizing...' : 'Optimize'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => {
                    console.log('=== VIEW LOGS CLICKED ===');
                    toast({
                      title: "Database Logs",
                      description: "Opening database logs viewer",
                    });
                  }}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  View Database Logs
                </Button>

                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => {
                    console.log('=== EXPORT DATA CLICKED ===');
                    toast({
                      title: "Export Started",
                      description: "Database export has been initiated",
                    });
                  }}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Export Data
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="collections" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Database Collections</CardTitle>
              <CardDescription>Overview of all collections in the database</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Collection</TableHead>
                    <TableHead>Documents</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Avg Object Size</TableHead>
                    <TableHead>Indexes</TableHead>
                    <TableHead>Storage Size</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {collections.map((collection) => (
                    <TableRow key={collection.name}>
                      <TableCell className="font-medium">{collection.name}</TableCell>
                      <TableCell>{collection.documents.toLocaleString()}</TableCell>
                      <TableCell>{collection.size}</TableCell>
                      <TableCell>{collection.avgObjSize}</TableCell>
                      <TableCell>{collection.indexes}</TableCell>
                      <TableCell>{collection.storageSize}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              console.log('View collection clicked:', collection.name);
                              toast({
                                title: "Collection Details",
                                description: `Viewing details for ${collection.name}`,
                              });
                            }}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              console.log('Optimize collection clicked:', collection.name);
                              toast({
                                title: "Collection Optimization",
                                description: `Optimizing ${collection.name} collection`,
                              });
                            }}
                          >
                            <Zap className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="backups" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Database Backups</CardTitle>
                  <CardDescription>Manage database backups and restore points</CardDescription>
                </div>
                <Dialog open={isBackupDialogOpen} onOpenChange={setIsBackupDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => {
                      console.log('=== CREATE BACKUP BUTTON CLICKED ===');
                      setIsBackupDialogOpen(true);
                    }}>
                      <Download className="mr-2 h-4 w-4" />
                      Create Backup
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Database Backup</DialogTitle>
                      <DialogDescription>Create a manual backup of the database</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="backup-name">Backup Name</Label>
                        <Input
                          id="backup-name"
                          value={backupName}
                          onChange={(e) => {
                            console.log('Backup name changed:', e.target.value);
                            setBackupName(e.target.value);
                          }}
                          placeholder="Enter backup name"
                          disabled={isCreatingBackup}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          console.log('Create backup dialog cancelled');
                          setIsBackupDialogOpen(false);
                          setBackupName('');
                        }}
                        disabled={isCreatingBackup}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleCreateBackup}
                        disabled={isCreatingBackup}
                      >
                        {isCreatingBackup ? 'Creating...' : 'Create Backup'}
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
                    <TableHead>Size</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {backups.map((backup) => (
                    <TableRow key={backup.id}>
                      <TableCell className="font-medium">{backup.name}</TableCell>
                      <TableCell>{backup.size}</TableCell>
                      <TableCell>
                        <Badge variant={backup.type === 'automatic' ? 'default' : 'secondary'}>
                          {backup.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={backup.status === 'completed' ? 'default' : backup.status === 'in-progress' ? 'secondary' : 'destructive'}>
                          {backup.status === 'completed' && <CheckCircle className="mr-1 h-3 w-3" />}
                          {backup.status === 'in-progress' && <Clock className="mr-1 h-3 w-3" />}
                          {backup.status === 'failed' && <AlertTriangle className="mr-1 h-3 w-3" />}
                          {backup.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(backup.createdAt).toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              console.log('Restore backup clicked:', backup.name);
                              setSelectedBackup(backup);
                              setIsRestoreDialogOpen(true);
                            }}
                            disabled={backup.status !== 'completed'}
                          >
                            <Upload className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              console.log('Download backup clicked:', backup.name);
                              toast({
                                title: "Download Started",
                                description: `Downloading ${backup.name}`,
                              });
                            }}
                            disabled={backup.status !== 'completed'}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              console.log('Delete backup clicked:', backup.name);
                              handleDeleteBackup(backup);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Restore Dialog */}
          <AlertDialog open={isRestoreDialogOpen} onOpenChange={setIsRestoreDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Restore Database</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to restore the database from backup "{selectedBackup?.name}"? 
                  This will replace all current data and cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isRestoring}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleRestoreBackup}
                  disabled={isRestoring}
                >
                  {isRestoring ? 'Restoring...' : 'Restore'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Query Performance</CardTitle>
                <CardDescription>Database query metrics over time</CardDescription>
              </CardHeader>
              <CardContent>