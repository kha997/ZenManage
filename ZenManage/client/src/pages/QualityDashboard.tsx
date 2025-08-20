import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Shield, Clock, TrendingUp, Plus, ClipboardCheck, Award, FileCheck, Edit, Trash2 } from 'lucide-react';
import { getQualityInspections, deleteQualityInspection, createQualityInspection, updateQualityInspection } from '@/api/qualityInspections';
import { getUsers } from '@/api/users';
import { QualityInspection, User } from '@/types';
import { useToast } from '@/hooks/useToast';
import { format } from 'date-fns';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

export function QualityDashboard() {
  const [inspections, setInspections] = useState<QualityInspection[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [inspectionToDelete, setInspectionToDelete] = useState<QualityInspection | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [inspectionToEdit, setInspectionToEdit] = useState<QualityInspection | null>(null);
  const [formData, setFormData] = useState({
    title: '', description: '', productDetails: { name: '', category: '', specifications: '' },
    inspector: '', scheduledDate: '', priority: 'medium', notes: ''
  });
  const [editFormData, setEditFormData] = useState({
    title: '', description: '', productDetails: { name: '', category: '', specifications: '' },
    inspector: '', scheduledDate: '', priority: 'medium', status: 'pending', overallResult: 'pending', notes: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    loadQualityInspections();
    loadUsers();
  }, []);

  const loadQualityInspections = async () => {
    try {
      setLoading(true);
      const response = await getQualityInspections();
      setInspections(response.inspections);
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to load quality inspections", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await getUsers() as { users: User[] };
      setUsers(response.users);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  };

  const handleCreateInspection = async () => {
    try {
      setCreating(true);
      if (!formData.title || !formData.description || !formData.productDetails.name || !formData.productDetails.category || !formData.inspector || !formData.scheduledDate) {
        toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" });
        return;
      }
      await createQualityInspection(formData);
      toast({ title: "Success", description: "Quality inspection created successfully" });
      setFormData({ title: '', description: '', productDetails: { name: '', category: '', specifications: '' }, inspector: '', scheduledDate: '', priority: 'medium', notes: '' });
      setCreateDialogOpen(false);
      await loadQualityInspections();
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to create inspection", variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const handleEditInspection = (inspection: QualityInspection) => {
    setInspectionToEdit(inspection);
    const scheduledDate = new Date(inspection.scheduledDate);
    const formattedDate = scheduledDate.toISOString().slice(0, 16);
    setEditFormData({
      title: inspection.title, description: inspection.description,
      productDetails: { name: inspection.productDetails.name, category: inspection.productDetails.category, specifications: inspection.productDetails.specifications || '' },
      inspector: inspection.inspector._id, scheduledDate: formattedDate, priority: inspection.priority,
      status: inspection.status, overallResult: inspection.overallResult, notes: inspection.notes || ''
    });
    setEditDialogOpen(true);
  };

  const handleUpdateInspection = async () => {
    if (!inspectionToEdit) return;
    try {
      setEditing(true);
      if (!editFormData.title || !editFormData.description || !editFormData.productDetails.name || !editFormData.productDetails.category || !editFormData.inspector || !editFormData.scheduledDate) {
        toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" });
        return;
      }
      await updateQualityInspection(inspectionToEdit._id, editFormData);
      toast({ title: "Success", description: "Quality inspection updated successfully" });
      setEditDialogOpen(false);
      setInspectionToEdit(null);
      await loadQualityInspections();
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to update inspection", variant: "destructive" });
    } finally {
      setEditing(false);
    }
  };

  const handleDeleteInspection = async () => {
    if (!inspectionToDelete) return;
    try {
      setDeleting(true);
      await deleteQualityInspection(inspectionToDelete._id);
      toast({ title: "Success", description: "Quality inspection deleted successfully" });
      await loadQualityInspections();
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to delete inspection", variant: "destructive" });
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setInspectionToDelete(null);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = { completed: 'bg-green-100 text-green-800 border-green-200', 'in-progress': 'bg-blue-100 text-blue-800 border-blue-200', pending: 'bg-yellow-100 text-yellow-800 border-yellow-200', failed: 'bg-red-100 text-red-800 border-red-200', 'on-hold': 'bg-gray-100 text-gray-800 border-gray-200' };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getResultColor = (result: string) => {
    const colors = { passed: 'bg-green-100 text-green-800 border-green-200', failed: 'bg-red-100 text-red-800 border-red-200', conditional: 'bg-yellow-100 text-yellow-800 border-yellow-200', pending: 'bg-gray-100 text-gray-800 border-gray-200' };
    return colors[result] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const stats = {
    totalInspections: inspections.length,
    activeInspections: inspections.filter(i => i.status === 'in-progress').length,
    completedInspections: inspections.filter(i => i.status === 'completed').length,
    pendingInspections: inspections.filter(i => i.status === 'pending').length,
  };

  const qualityData = [
    { name: 'Passed', value: inspections.filter(i => i.overallResult === 'passed').length, color: '#10B981' },
    { name: 'Failed', value: inspections.filter(i => i.overallResult === 'failed').length, color: '#EF4444' },
    { name: 'Pending', value: inspections.filter(i => i.overallResult === 'pending').length, color: '#F59E0B' },
  ];

  const statusData = inspections.reduce((acc, inspection) => {
    const existing = acc.find(item => item.name === inspection.status);
    if (existing) { existing.count += 1; } else { acc.push({ name: inspection.status, count: 1 }); }
    return acc;
  }, [] as { name: string; count: number }[]);

  const recentInspections = inspections.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 6);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading quality dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-xl p-6 text-white">
        <div className="flex items-center space-x-3">
          <Shield className="h-8 w-8" />
          <div>
            <h1 className="text-2xl font-bold">Quality Control Dashboard 🛡️</h1>
            <p className="text-green-100 mt-1">Ensure excellence through comprehensive quality inspections</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inspections</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalInspections}</div>
            <p className="text-xs text-muted-foreground">Quality checks</p>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.activeInspections}</div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pendingInspections}</div>
            <p className="text-xs text-muted-foreground">Awaiting start</p>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Award className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.completedInspections}</div>
            <p className="text-xs text-muted-foreground">Quality assured</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileCheck className="h-5 w-5 text-green-500" />
            <span>Quality Control Actions</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 h-auto p-4" onClick={() => setCreateDialogOpen(true)}>
              <div className="text-center">
                <Plus className="h-6 w-6 mx-auto mb-2" />
                <div className="font-medium">New Inspection</div>
                <div className="text-xs opacity-90">Start quality check</div>
              </div>
            </Button>
            <Button variant="outline" className="h-auto p-4">
              <div className="text-center">
                <ClipboardCheck className="h-6 w-6 mx-auto mb-2" />
                <div className="font-medium">Checklists</div>
                <div className="text-xs text-muted-foreground">Quality standards</div>
              </div>
            </Button>
            <Button variant="outline" className="h-auto p-4">
              <div className="text-center">
                <Award className="h-6 w-6 mx-auto mb-2" />
                <div className="font-medium">Certifications</div>
                <div className="text-xs text-muted-foreground">Quality certificates</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardHeader><CardTitle>Inspection Status Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardHeader><CardTitle>Quality Results</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={qualityData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={(entry) => entry.name + ': ' + entry.value}>
                  {qualityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Quality Inspections</CardTitle>
            <Button variant="outline" size="sm">View All</Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentInspections.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No quality inspections yet</h3>
              <p className="text-muted-foreground mb-4">Start ensuring quality with your first inspection</p>
              <Button className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700" onClick={() => setCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />Create Quality Inspection
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentInspections.map((inspection) => (
                <Card key={inspection._id} className="border border-gray-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate">{inspection.title}</CardTitle>
                        <p className="text-sm text-muted-foreground truncate mt-1">{inspection.productDetails.name}</p>
                      </div>
                      <div className="flex items-center space-x-1 ml-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditInspection(inspection)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => { setInspectionToDelete(inspection); setDeleteDialogOpen(true); }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge className={getStatusColor(inspection.status)}>{inspection.status}</Badge>
                        <Badge className={getResultColor(inspection.overallResult)}>{inspection.overallResult}</Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Inspector:</span>
                          <span className="font-medium truncate ml-2">{inspection.inspector.name}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Scheduled:</span>
                          <span className="font-medium">{format(new Date(inspection.scheduledDate), 'MMM dd, yyyy')}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Category:</span>
                          <span className="font-medium truncate ml-2">{inspection.productDetails.category}</span>
                        </div>
                      </div>
                      {inspection.checklist && inspection.checklist.length > 0 && (
                        <div className="pt-2 border-t">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Checklist Progress:</span>
                            <span className="font-medium">{inspection.checklist.filter(item => item.status === 'passed').length}/{inspection.checklist.length}</span>
                          </div>
                          <Progress value={(inspection.checklist.filter(item => item.status === 'passed').length / inspection.checklist.length) * 100} className="h-2 mt-1" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. This will permanently delete the quality inspection "{inspectionToDelete?.title}" and remove all associated data.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteInspection} disabled={deleting} className="bg-red-600 hover:bg-red-700">{deleting ? 'Deleting...' : 'Delete'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Quality Inspection</DialogTitle>
            <DialogDescription>Fill in the details below to create a new quality inspection.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">Title *</Label>
              <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="col-span-3" placeholder="Enter inspection title" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">Description *</Label>
              <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="col-span-3" placeholder="Enter inspection description" rows={3} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="productName" className="text-right">Product Name *</Label>
              <Input id="productName" value={formData.productDetails.name} onChange={(e) => setFormData({ ...formData, productDetails: { ...formData.productDetails, name: e.target.value } })} className="col-span-3" placeholder="Enter product name" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="productCategory" className="text-right">Product Category *</Label>
              <Input id="productCategory" value={formData.productDetails.category} onChange={(e) => setFormData({ ...formData, productDetails: { ...formData.productDetails, category: e.target.value } })} className="col-span-3" placeholder="Enter product category" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="specifications" className="text-right">Specifications</Label>
              <Textarea id="specifications" value={formData.productDetails.specifications} onChange={(e) => setFormData({ ...formData, productDetails: { ...formData.productDetails, specifications: e.target.value } })} className="col-span-3" placeholder="Enter product specifications" rows={2} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="inspector" className="text-right">Inspector *</Label>
              <Select value={formData.inspector} onValueChange={(value) => setFormData({ ...formData, inspector: value })}>
                <SelectTrigger className="col-span-3"><SelectValue placeholder="Select an inspector" /></SelectTrigger>
                <SelectContent>{users.map((user) => (<SelectItem key={user._id} value={user._id}>{user.name} ({user.email})</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="scheduledDate" className="text-right">Scheduled Date *</Label>
              <Input id="scheduledDate" type="datetime-local" value={formData.scheduledDate} onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="priority" className="text-right">Priority</Label>
              <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="notes" className="text-right">Notes</Label>
              <Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="col-span-3" placeholder="Enter any additional notes" rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)} disabled={creating}>Cancel</Button>
            <Button onClick={handleCreateInspection} disabled={creating} className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700">{creating ? 'Creating...' : 'Create Inspection'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Quality Inspection</DialogTitle>
            <DialogDescription>Update the inspection details below.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editTitle" className="text-right">Title *</Label>
              <Input id="editTitle" value={editFormData.title} onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })} className="col-span-3" placeholder="Enter inspection title" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editDescription" className="text-right">Description *</Label>
              <Textarea id="editDescription" value={editFormData.description} onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })} className="col-span-3" placeholder="Enter inspection description" rows={3} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editStatus" className="text-right">Status</Label>
              <Select value={editFormData.status} onValueChange={(value) => setEditFormData({ ...editFormData, status: value })}>
                <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="pending">Pending</SelectItem><SelectItem value="in-progress">In Progress</SelectItem><SelectItem value="completed">Completed</SelectItem><SelectItem value="failed">Failed</SelectItem><SelectItem value="on-hold">On Hold</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editResult" className="text-right">Overall Result</Label>
              <Select value={editFormData.overallResult} onValueChange={(value) => setEditFormData({ ...editFormData, overallResult: value })}>
                <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="pending">Pending</SelectItem><SelectItem value="passed">Passed</SelectItem><SelectItem value="failed">Failed</SelectItem><SelectItem value="conditional">Conditional</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} disabled={editing}>Cancel</Button>
            <Button onClick={handleUpdateInspection} disabled={editing} className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700">{editing ? 'Updating...' : 'Update Inspection'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}