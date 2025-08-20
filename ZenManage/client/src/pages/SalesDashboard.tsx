// Add this at the very top of the file to check if it's being read properly
console.log('=== SALES DASHBOARD FILE LOADING ===');
console.log('File timestamp:', new Date().toISOString());

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  CheckCircle,
  Plus,
  Target,
  Edit,
  Trash2
} from 'lucide-react';
import { getSalesOpportunities, createSalesOpportunity, updateSalesOpportunity, deleteSalesOpportunity, getSalesOpportunityStats, SalesOpportunity } from '@/api/salesOpportunities';
import { getUsers } from '@/api/users';
import { User } from '@/types';
import { useToast } from '@/hooks/useToast';

export function SalesDashboard() {
  const [opportunities, setOpportunities] = useState<SalesOpportunity[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<SalesOpportunity | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    clientDetails: {
      companyName: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: ''
    },
    potentialValue: 0,
    currency: 'VND',
    status: 'prospect',
    priority: 'medium',
    source: 'other',
    expectedCloseDate: '',
    assignedTo: '',
    notes: '',
    tags: [] as string[]
  });

  useEffect(() => {
    loadSalesOpportunities();
    loadUsers();
  }, []);

  const loadSalesOpportunities = async () => {
    try {
      setLoading(true);
      const response = await getSalesOpportunities();
      setOpportunities(response.opportunities || []);
    } catch (error) {
      console.error('Error loading sales opportunities:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load sales opportunities",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await getUsers();
      setUsers(response.users || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const handleCreateOpportunity = async () => {
    try {
      await createSalesOpportunity(formData);
      toast({
        title: "Success",
        description: "Sales opportunity created successfully",
      });
      setIsCreateDialogOpen(false);
      resetForm();
      loadSalesOpportunities();
    } catch (error) {
      console.error('Create opportunity error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create sales opportunity",
        variant: "destructive",
      });
    }
  };

  const handleEditOpportunity = async () => {
    if (!selectedOpportunity) return;

    try {
      await updateSalesOpportunity(selectedOpportunity._id, formData);
      toast({
        title: "Success",
        description: "Sales opportunity updated successfully",
      });
      setIsEditDialogOpen(false);
      setSelectedOpportunity(null);
      resetForm();
      loadSalesOpportunities();
    } catch (error) {
      console.error('Update opportunity error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update sales opportunity",
        variant: "destructive",
      });
    }
  };

  const handleDeleteOpportunity = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sales opportunity?')) return;

    try {
      await deleteSalesOpportunity(id);
      toast({
        title: "Success",
        description: "Sales opportunity deleted successfully",
      });
      loadSalesOpportunities();
    } catch (error) {
      console.error('Delete opportunity error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete sales opportunity",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (opportunity: SalesOpportunity) => {
    setSelectedOpportunity(opportunity);
    setFormData({
      title: opportunity.title,
      description: opportunity.description || '',
      clientDetails: opportunity.clientDetails,
      potentialValue: opportunity.potentialValue,
      currency: opportunity.currency,
      status: opportunity.status,
      priority: opportunity.priority,
      source: opportunity.source,
      expectedCloseDate: opportunity.expectedCloseDate ? opportunity.expectedCloseDate.split('T')[0] : '',
      assignedTo: opportunity.assignedTo._id,
      notes: opportunity.notes || '',
      tags: opportunity.tags
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      clientDetails: {
        companyName: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: ''
      },
      potentialValue: 0,
      currency: 'VND',
      status: 'prospect',
      priority: 'medium',
      source: 'other',
      expectedCloseDate: '',
      assignedTo: '',
      notes: '',
      tags: []
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'prospect': return 'bg-gray-100 text-gray-800';
      case 'qualified': return 'bg-blue-100 text-blue-800';
      case 'proposal': return 'bg-yellow-100 text-yellow-800';
      case 'negotiation': return 'bg-orange-100 text-orange-800';
      case 'closed-won': return 'bg-green-100 text-green-800';
      case 'closed-lost': return 'bg-red-100 text-red-800';
      case 'on-hold': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'urgent': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const opportunityStats = {
    totalOpportunities: opportunities.length,
    activeDeals: opportunities.filter(o => ['qualified', 'proposal', 'negotiation'].includes(o.status)).length,
    closedWon: opportunities.filter(o => o.status === 'closed-won').length,
    totalValue: opportunities.reduce((sum, o) => sum + o.potentialValue, 0)
  };

  const statusData = [
    { name: 'Prospects', value: opportunities.filter(o => o.status === 'prospect').length, color: '#6B7280' },
    { name: 'Qualified', value: opportunities.filter(o => o.status === 'qualified').length, color: '#3B82F6' },
    { name: 'Proposal', value: opportunities.filter(o => o.status === 'proposal').length, color: '#F59E0B' },
    { name: 'Negotiation', value: opportunities.filter(o => o.status === 'negotiation').length, color: '#F97316' },
    { name: 'Closed Won', value: opportunities.filter(o => o.status === 'closed-won').length, color: '#10B981' },
    { name: 'Closed Lost', value: opportunities.filter(o => o.status === 'closed-lost').length, color: '#EF4444' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading sales dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-8 w-8" />
            <div>
              <h1 className="text-2xl font-bold">Sales Dashboard 📈</h1>
              <p className="text-purple-100 mt-1">Track leads, manage deals, and drive revenue growth</p>
            </div>
          </div>
          <Button 
            className="bg-white text-purple-600 hover:bg-gray-100"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            New Opportunity
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Opportunities</CardTitle>
            <Target className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{opportunityStats.totalOpportunities}</div>
            <p className="text-xs text-muted-foreground">Sales opportunities</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Deals</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{opportunityStats.activeDeals}</div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Closed Won</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{opportunityStats.closedWon}</div>
            <p className="text-xs text-muted-foreground">Won deals</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND'
              }).format(opportunityStats.totalValue)}
            </div>
            <p className="text-xs text-muted-foreground">Pipeline value</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sales Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData.filter(item => item.value > 0)}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData.filter(item => item.value > 0)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8B5CF6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Opportunities List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Sales Opportunities</CardTitle>
            <Badge variant="outline">{opportunities.length} total</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {opportunities.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No sales opportunities yet</h3>
              <p className="text-muted-foreground mb-4">Start tracking your first sales lead</p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Sales Opportunity
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {opportunities.map((opportunity) => (
                <div key={opportunity._id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-lg">{opportunity.title}</h3>
                        <Badge className={getStatusColor(opportunity.status)}>
                          {opportunity.status.replace('-', ' ')}
                        </Badge>
                        <Badge className={getPriorityColor(opportunity.priority)}>
                          {opportunity.priority}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Client:</span> {opportunity.clientDetails.companyName}
                        </div>
                        <div>
                          <span className="font-medium">Contact:</span> {opportunity.clientDetails.contactPerson}
                        </div>
                        <div>
                          <span className="font-medium">Value:</span> {opportunity.formattedPotentialValue}
                        </div>
                        <div>
                          <span className="font-medium">Assigned:</span> {opportunity.assignedTo.name}
                        </div>
                      </div>
                      {opportunity.expectedCloseDate && (
                        <div className="mt-2 text-sm text-muted-foreground">
                          <span className="font-medium">Expected Close:</span> {new Date(opportunity.expectedCloseDate).toLocaleDateString()}
                        </div>
                      )}
                      <div className="mt-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium">Probability:</span>
                          <Progress value={opportunity.probability} className="w-32" />
                          <span className="text-sm text-muted-foreground">{opportunity.probability}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(opportunity)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteOpportunity(opportunity._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Simple Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Sales Opportunity</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter opportunity title"
                />
              </div>
              <div>
                <Label htmlFor="potentialValue">Potential Value *</Label>
                <Input
                  id="potentialValue"
                  type="number"
                  value={formData.potentialValue}
                  onChange={(e) => setFormData({ ...formData, potentialValue: parseFloat(e.target.value) || 0 })}
                  placeholder="Enter potential value"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={formData.clientDetails.companyName}
                  onChange={(e) => setFormData({
                    ...formData,
                    clientDetails: { ...formData.clientDetails, companyName: e.target.value }
                  })}
                  placeholder="Enter company name"
                />
              </div>
              <div>
                <Label htmlFor="contactPerson">Contact Person *</Label>
                <Input
                  id="contactPerson"
                  value={formData.clientDetails.contactPerson}
                  onChange={(e) => setFormData({
                    ...formData,
                    clientDetails: { ...formData.clientDetails, contactPerson: e.target.value }
                  })}
                  placeholder="Enter contact person"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.clientDetails.email}
                onChange={(e) => setFormData({
                  ...formData,
                  clientDetails: { ...formData.clientDetails, email: e.target.value }
                })}
                placeholder="Enter email"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateOpportunity}>
                Create Opportunity
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Simple Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Sales Opportunity</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-title">Title *</Label>
                <Input
                  id="edit-title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter opportunity title"
                />
              </div>
              <div>
                <Label htmlFor="edit-potentialValue">Potential Value *</Label>
                <Input
                  id="edit-potentialValue"
                  type="number"
                  value={formData.potentialValue}
                  onChange={(e) => setFormData({ ...formData, potentialValue: parseFloat(e.target.value) || 0 })}
                  placeholder="Enter potential value"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditOpportunity}>
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}