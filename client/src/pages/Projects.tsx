import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Search, Filter, Trash2, Eye, Calendar, Users, BarChart3 } from 'lucide-react';
import { ProjectCard } from '@/components/ProjectCard';
import { getProjects, deleteProject } from '@/api/projects';
import { Project } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/hooks/useRole';
import { useToast } from '@/hooks/useToast';
import { Link } from 'react-router-dom';

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { user } = useAuth();
  const { isAdmin, isSuperAdmin } = useRole();
  const { toast } = useToast();

  console.log('=== PROJECTS PAGE RENDER ===');
  console.log('Current user:', user);
  console.log('User role:', user?.role);
  console.log('Is admin:', isAdmin);
  console.log('Is superadmin:', isSuperAdmin);

  useEffect(() => {
    console.log('=== PROJECTS PAGE USEEFFECT ===');
    console.log('Loading projects for user:', user?.email);
    console.log('User role:', user?.role);
    loadProjects();
  }, [user]);

  useEffect(() => {
    console.log('=== PROJECTS FILTERING ===');
    console.log('Search term:', searchTerm);
    console.log('Status filter:', statusFilter);
    console.log('Module filter:', moduleFilter);
    console.log('Raw projects before filtering:', projects.length);

    let filtered = [...projects];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(project =>
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(project => project.status === statusFilter);
    }

    // Module filter
    if (moduleFilter !== 'all') {
      filtered = filtered.filter(project => project.module === moduleFilter);
    }

    console.log('Final filtered projects:', filtered.length);
    setFilteredProjects(filtered);
  }, [projects, searchTerm, statusFilter, moduleFilter]);

  const loadProjects = async () => {
    try {
      console.log('=== PROJECTS LOAD START ===');
      console.log('User role:', user?.role);

      setLoading(true);
      const response = await getProjects() as { projects: Project[] };
      console.log('✅ Projects loaded from API:', response.projects?.length || 0);

      // Backend already filters projects based on user role and access
      // No additional filtering needed on frontend
      const userProjects = response.projects || [];

      console.log('=== PROJECTS PAGE - FINAL PROJECTS ===');
      console.log('Total projects for user:', userProjects.length);
      userProjects.forEach((project, index) => {
        console.log(`Projects Page Project ${index + 1}:`, {
          id: project._id,
          name: project.name,
          createdBy: project.createdBy,
          teamMembers: project.teamMembers?.map(tm => tm.name || tm._id),
          assignedTo: project.assignedTo
        });
      });

      setProjects(userProjects);
    } catch (error) {
      console.error('❌ Failed to load projects:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load projects",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = (project: Project) => {
    console.log('=== DELETE PROJECT INITIATED ===');
    console.log('Project to delete:', project.name);
    console.log('User role:', user?.role);
    console.log('Can delete:', isAdmin || isSuperAdmin);

    // Only admins and superadmins can delete projects
    if (!isAdmin && !isSuperAdmin) {
      toast({
        title: "Access Denied",
        description: "Only administrators can delete projects",
        variant: "destructive",
      });
      return;
    }

    setProjectToDelete(project);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;

    // Double check permissions before deletion
    if (!isAdmin && !isSuperAdmin) {
      toast({
        title: "Access Denied",
        description: "Only administrators can delete projects",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('=== DELETING PROJECT ===');
      console.log('Project ID:', projectToDelete._id);

      setIsDeleting(true);
      await deleteProject(projectToDelete._id);

      toast({
        title: "Success",
        description: "Project deleted successfully",
      });

      setIsDeleteDialogOpen(false);
      setProjectToDelete(null);
      await loadProjects();
    } catch (error) {
      console.error('❌ Delete project failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete project",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Calculate statistics based on filtered projects
  const totalProjects = filteredProjects.length;
  const activeProjects = filteredProjects.filter(p => p.status === 'in-progress' || p.status === 'active').length;
  const completedProjects = filteredProjects.filter(p => p.status === 'completed').length;

  const getPageTitle = () => {
    if (user?.role === 'user') return 'My Projects';
    if (isAdmin) return 'Project Management';
    if (isSuperAdmin) return 'All Projects';
    return 'Projects';
  };

  const getPageDescription = () => {
    if (user?.role === 'user') return 'Projects assigned to you or where you are a team member';
    if (isAdmin) return 'Manage and oversee all projects';
    if (isSuperAdmin) return 'Complete project oversight and management';
    return 'View and manage projects';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{getPageTitle()}</h1>
          <p className="text-muted-foreground">{getPageDescription()}</p>
        </div>
        {(isAdmin || isSuperAdmin) && (
          <Link to="/projects/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Project
            </Button>
          </Link>
        )}
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {user?.role === 'user' ? 'My Projects' : 'Total Projects'}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProjects}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedProjects}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Projects</CardTitle>
          <CardDescription>Search and filter projects by various criteria</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="planning">Planning</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="on-hold">On Hold</SelectItem>
                <SelectItem value="review">Review</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={moduleFilter} onValueChange={setModuleFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by module" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Modules</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="construction">Construction</SelectItem>
                <SelectItem value="quality">Quality Control</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Projects Grid */}
      <div className="space-y-4">
        {filteredProjects.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {user?.role === 'user' ? 'No assigned projects found' : 'No projects found'}
              </h3>
              <p className="text-muted-foreground text-center mb-6">
                {user?.role === 'user'
                  ? 'You haven\'t been assigned to any projects yet. Contact your manager for project assignments.'
                  : searchTerm || statusFilter !== 'all' || moduleFilter !== 'all'
                    ? 'Try adjusting your search criteria or filters.'
                    : 'Get started by creating your first project.'
                }
              </p>
              {(isAdmin || isSuperAdmin) && (
                <Link to="/projects/new">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Create New Project
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <div key={project._id} className="relative group">
                <ProjectCard project={project} />
                {/* Only show action buttons for admins and superadmins */}
                {(isAdmin || isSuperAdmin) && (
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex space-x-1">
                      <Link to={`/projects/${project._id}`}>
                        <Button variant="secondary" size="sm" className="h-8 w-8 p-0">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => handleDeleteProject(project)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the project
              "{projectToDelete?.name}" and all associated data including tasks, files, and payments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Deleting...' : 'Delete Project'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}