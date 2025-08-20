import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Calendar, Users, DollarSign, FileText, Target, Edit } from 'lucide-react';
import { TaskBoard } from '@/components/TaskBoard';
import { FileList } from '@/components/FileList';
import { FileUploadForm } from '@/components/FileUploadForm';
import { MilestoneList } from '@/components/MilestoneList';
import { MilestoneForm } from '@/components/MilestoneForm';
import { ProjectEditForm } from '@/components/ProjectEditForm';
import { getProjectById, updateProject } from '@/api/projects';
import { getProjectPayments, createPayment, updatePayment, deletePayment } from '@/api/payments';
import { uploadFile, getProjectFiles, deleteFile, downloadFile } from '@/api/files';
import { getProjectMilestones, createMilestone } from '@/api/milestones';
import { Project, Payment, File as ProjectFile, Milestone } from '@/types';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/hooks/useRole';
import { format } from 'date-fns';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
  const [isFileUploading, setIsFileUploading] = useState(false);
  const [isMilestoneDialogOpen, setIsMilestoneDialogOpen] = useState(false);
  const [isCreatingMilestone, setIsCreatingMilestone] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isUpdatingProject, setIsUpdatingProject] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const { isAdmin, isSuperAdmin } = useRole();

  console.log('=== PROJECT DETAIL RENDER ===');
  console.log('Project ID from params:', id);
  console.log('Current project:', project);
  console.log('Current user:', user);
  console.log('User permissions - isAdmin:', isAdmin, 'isSuperAdmin:', isSuperAdmin);

  useEffect(() => {
    if (id) {
      console.log('=== PROJECT DETAIL USEEFFECT ===');
      console.log('Loading project with ID:', id);
      loadProject();
      loadPayments();
      loadFiles();
      loadMilestones();
    }
  }, [id]);

  const loadProject = async () => {
    try {
      console.log('=== PROJECT DETAIL: LOADING PROJECT ===');
      console.log('Project ID:', id);

      setLoading(true);
      const response = await getProjectById(id!) as { project: Project };
      console.log('✅ Project loaded:', response.project);
      setProject(response.project);
    } catch (error) {
      console.error('❌ Failed to load project:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load project",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadPayments = async () => {
    try {
      console.log('=== PROJECT DETAIL: LOADING PAYMENTS ===');
      console.log('Project ID:', id);

      const response = await getProjectPayments(id!) as { payments: Payment[] };
      console.log('✅ Payments loaded:', response.payments?.length || 0);
      setPayments(response.payments || []);
    } catch (error) {
      console.error('❌ Failed to load payments:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load payments",
        variant: "destructive",
      });
    }
  };

  const loadFiles = async () => {
    try {
      console.log('=== PROJECT DETAIL: LOADING FILES ===');
      console.log('Project ID:', id);

      const response = await getProjectFiles(id!) as { files: ProjectFile[] };
      console.log('✅ Files loaded:', response.files?.length || 0);
      setFiles(response.files || []);
    } catch (error) {
      console.error('❌ Failed to load files:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load files",
        variant: "destructive",
      });
    }
  };

  const loadMilestones = async () => {
    try {
      console.log('=== PROJECT DETAIL: LOADING MILESTONES ===');
      console.log('Project ID:', id);

      const response = await getProjectMilestones(id!) as { milestones: Milestone[] };
      console.log('✅ Milestones loaded:', response.milestones?.length || 0);
      setMilestones(response.milestones || []);
    } catch (error) {
      console.error('❌ Failed to load milestones:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load milestones",
        variant: "destructive",
      });
    }
  };

  const handleProjectUpdate = async (projectData: any) => {
    try {
      console.log('=== PROJECT DETAIL: UPDATE PROJECT START ===');
      console.log('Project ID:', id);
      console.log('Update data:', projectData);

      if (!id) {
        throw new Error('Project ID is required');
      }

      setIsUpdatingProject(true);
      const response = await updateProject(id, projectData);

      console.log('✅ Project updated successfully:', response.project);
      toast({
        title: "Success",
        description: "Project updated successfully",
      });

      setIsEditDialogOpen(false);
      await loadProject(); // Reload project data
    } catch (error) {
      console.error('❌ Project update failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update project",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingProject(false);
    }
  };

  const handleFileUpload = async (file: File, name: string, description: string) => {
    try {
      console.log('=== PROJECT DETAIL: FILE UPLOAD START ===');
      console.log('Project ID:', id);
      console.log('File:', file.name);
      console.log('Name:', name);
      console.log('Description:', description);

      if (!id) {
        console.error('❌ No project ID available for file upload');
        throw new Error('Project ID is required for file upload');
      }

      setIsFileUploading(true);
      console.log('Calling uploadFile API with project ID:', id);

      await uploadFile(id, file, name, description);

      console.log('✅ File uploaded successfully');
      toast({
        title: "Success",
        description: "File uploaded successfully",
      });

      setIsFileUploadOpen(false);
      await loadFiles();
    } catch (error) {
      console.error('❌ File upload failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to upload file",
        variant: "destructive",
      });
    } finally {
      setIsFileUploading(false);
    }
  };

  const handleFileDownload = async (fileId: string, fileName: string) => {
    try {
      console.log('=== PROJECT DETAIL: FILE DOWNLOAD START ===');
      console.log('File ID:', fileId);
      console.log('File name:', fileName);

      const blob = await downloadFile(fileId);

      console.log('✅ File downloaded successfully');

      // Create a download link and trigger the download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "File downloaded successfully",
      });
    } catch (error) {
      console.error('❌ File download failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to download file",
        variant: "destructive",
      });
    }
  };

  const handleFileDelete = async (fileId: string) => {
    try {
      console.log('=== PROJECT DETAIL: FILE DELETE START ===');
      console.log('File ID:', fileId);

      await deleteFile(fileId);

      console.log('✅ File deleted successfully');
      toast({
        title: "Success",
        description: "File deleted successfully",
      });

      await loadFiles();
    } catch (error) {
      console.error('❌ File delete failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete file",
        variant: "destructive",
      });
    }
  };

  const handleMilestoneCreate = async (milestoneData: { name: string; description: string; dueDate: string; amount: number }) => {
    try {
      console.log('=== PROJECT DETAIL: MILESTONE CREATE START ===');
      console.log('Project ID:', id);
      console.log('Milestone data:', milestoneData);

      if (!id) {
        throw new Error('Project ID is required');
      }

      setIsCreatingMilestone(true);
      await createMilestone(id, milestoneData);

      toast({
        title: "Success",
        description: "Milestone created successfully",
      });

      setIsMilestoneDialogOpen(false);
      await loadMilestones();
    } catch (error) {
      console.error('❌ Milestone creation failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create milestone",
        variant: "destructive",
      });
    } finally {
      setIsCreatingMilestone(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'on-hold': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getModuleColor = (module: string) => {
    switch (module) {
      case 'design': return 'bg-purple-100 text-purple-800';
      case 'construction': return 'bg-orange-100 text-orange-800';
      case 'quality': return 'bg-green-100 text-green-800';
      case 'sales': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Check if user can edit this project
  const canEditProject = () => {
    if (!project || !user) return false;

    // Admins and superadmins can edit any project
    if (isAdmin || isSuperAdmin) return true;

    // Project creator can edit their own project
    if (project.createdBy && project.createdBy._id === user._id) return true;

    return false;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Project not found</h2>
        <p className="text-gray-600">The project you're looking for doesn't exist or you don't have access to it.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Project Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
              <Badge className={getStatusColor(project.status)} variant="outline">
                {project.status}
              </Badge>
              <Badge className={getModuleColor(project.module)} variant="outline">
                {project.module}
              </Badge>
            </div>
            {project.description && (
              <p className="text-gray-600 mb-4">{project.description}</p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">
                  Start: {project.startDate ? format(new Date(project.startDate), 'MMM dd, yyyy') : 'Not set'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">
                  End: {project.endDate ? format(new Date(project.endDate), 'MMM dd, yyyy') : 'Not set'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">
                  Team: {project.teamMembers?.length || 0} members
                </span>
              </div>
            </div>
          </div>
          {canEditProject() && (
            <div className="ml-4">
              <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Project
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Edit Project</DialogTitle>
                  </DialogHeader>
                  <ProjectEditForm
                    project={project}
                    onSubmit={handleProjectUpdate}
                    onCancel={() => setIsEditDialogOpen(false)}
                    loading={isUpdatingProject}
                  />
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
      </div>

      {/* Project Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${project.budget?.toLocaleString() || '0'}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payments</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{payments.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Files</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{files.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Milestones</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{milestones.length}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Project Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                  <p className="text-gray-600">{project.description || 'No description provided'}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Created By</h4>
                  <p className="text-gray-600">
                    {project.createdBy?.name || 'Unknown'} ({project.createdBy?.email || 'No email'})
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Team Members</h4>
                  <div className="space-y-2">
                    {project.teamMembers && project.teamMembers.length > 0 ? (
                      project.teamMembers.map((member: any, index: number) => (
                        <div key={index} className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-800">
                              {member.name ? member.name.charAt(0).toUpperCase() : 'U'}
                            </span>
                          </div>
                          <span className="text-gray-600">
                            {member.name || 'Unknown'} ({member.email || 'No email'})
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500">No team members assigned</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks">
          <TaskBoard projectId={project._id} />
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Project Payments</CardTitle>
              <CardDescription>
                Manage payment milestones and track financial progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <DollarSign className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900">No payments yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Payment management will be available soon.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Project Files</CardTitle>
                <CardDescription>
                  Upload and manage project documents and files
                </CardDescription>
              </div>
              <Dialog open={isFileUploadOpen} onOpenChange={setIsFileUploadOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Upload File
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Upload File</DialogTitle>
                  </DialogHeader>
                  <FileUploadForm
                    onSubmit={handleFileUpload}
                    onCancel={() => setIsFileUploadOpen(false)}
                    loading={isFileUploading}
                  />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <FileList
                files={files}
                onRefresh={loadFiles}
                onDelete={handleFileDelete}
                onDownload={handleFileDownload}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="milestones">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Project Milestones</CardTitle>
                <CardDescription>
                  Track important project milestones and deadlines
                </CardDescription>
              </div>
              <Dialog open={isMilestoneDialogOpen} onOpenChange={setIsMilestoneDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Milestone
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Create Milestone</DialogTitle>
                  </DialogHeader>
                  <MilestoneForm
                    onSubmit={handleMilestoneCreate}
                    onCancel={() => setIsMilestoneDialogOpen(false)}
                    loading={isCreatingMilestone}
                  />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <MilestoneList milestones={milestones} onRefresh={loadMilestones} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}