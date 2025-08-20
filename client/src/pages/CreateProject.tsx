console.log('=== CREATE PROJECT COMPONENT START ===');
console.log('Attempting to import CreateProject component');

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Plus, Users } from 'lucide-react';
import { createProject } from '@/api/projects';
import { getUsers } from '@/api/users';
import { User } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { useNavigate, Link } from 'react-router-dom';

console.log('=== CREATE PROJECT COMPONENT EXPORT ===');

export function CreateProject() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    module: '',
    status: 'planning',
    startDate: '',
    endDate: '',
    budget: '',
    teamMembers: [] as string[]
  });
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  console.log('=== CREATE PROJECT PAGE RENDER ===');
  console.log('Current user:', user);
  console.log('Form data:', formData);

  useEffect(() => {
    console.log('=== CREATE PROJECT: LOADING USERS ===');
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      console.log('=== CREATE PROJECT: LOAD USERS START ===');
      setLoadingUsers(true);
      const response = await getUsers() as { users: User[] };
      console.log('✅ Users loaded for project creation:', response.users?.length || 0);
      console.log('Users details:', response.users?.map(u => ({ id: u._id, email: u.email, name: u.name, role: u.role })));
      setUsers(response.users || []);
    } catch (error) {
      console.error('❌ Failed to load users:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load users",
        variant: "destructive",
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== CREATE PROJECT: FORM SUBMIT START ===');
    console.log('Form data being submitted:', formData);
    console.log('Selected team members:', formData.teamMembers);
    console.log('Team members details:', formData.teamMembers.map(memberId => {
      const user = users.find(u => u._id === memberId);
      return { id: memberId, email: user?.email, name: user?.name };
    }));

    if (!formData.name || !formData.module) {
      console.log('❌ Validation failed - missing required fields');
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      console.log('🔄 Creating project...');

      const projectData = {
        ...formData,
        budget: formData.budget ? parseFloat(formData.budget) : undefined,
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
      };

      console.log('Final project data:', projectData);

      const response = await createProject(projectData);
      console.log('✅ Project created successfully:', response);

      toast({
        title: "Success",
        description: "Project created successfully",
      });

      navigate('/projects');
    } catch (error) {
      console.error('❌ Project creation failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create project",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTeamMemberToggle = (userId: string) => {
    console.log('=== CREATE PROJECT: TEAM MEMBER TOGGLE ===');
    console.log('Toggling user:', userId);
    console.log('Current team members:', formData.teamMembers);

    setFormData(prev => ({
      ...prev,
      teamMembers: prev.teamMembers.includes(userId)
        ? prev.teamMembers.filter(id => id !== userId)
        : [...prev.teamMembers, userId]
    }));

    console.log('Updated team members:', formData.teamMembers.includes(userId)
      ? formData.teamMembers.filter(id => id !== userId)
      : [...formData.teamMembers, userId]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link to="/projects">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create New Project</h1>
          <p className="text-muted-foreground">
            Set up a new project with team members and timeline
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
          <CardDescription>
            Enter the basic information for your new project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter project name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="module">Module *</Label>
                <Select
                  value={formData.module}
                  onValueChange={(value) => setFormData({ ...formData, module: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select project module" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="design">Design</SelectItem>
                    <SelectItem value="construction">Construction</SelectItem>
                    <SelectItem value="quality">Quality Control</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter project description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            {/* Timeline and Budget */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="Enter budget amount"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">Planning</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Team Members */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <Label>Team Members</Label>
                {loadingUsers && <span className="text-sm text-muted-foreground">(Loading...)</span>}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {users.map((user) => (
                  <div key={user._id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`user-${user._id}`}
                      checked={formData.teamMembers.includes(user._id)}
                      onCheckedChange={() => handleTeamMemberToggle(user._id)}
                    />
                    <Label
                      htmlFor={`user-${user._id}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {user.name} ({user.email}) - {user.role}
                    </Label>
                  </div>
                ))}
              </div>
              {formData.teamMembers.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Selected {formData.teamMembers.length} team member(s)
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <Link to="/projects">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Project'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}