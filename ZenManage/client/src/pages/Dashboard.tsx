import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Users, CheckCircle, Clock, AlertTriangle, Settings } from 'lucide-react';
import { ProjectCard } from '@/components/ProjectCard';
import { TaskList } from '@/components/TaskList';
import { QuickActions } from '@/components/QuickActions';
import { PerformanceMetrics } from '@/components/PerformanceMetrics';
import { ActivityFeed } from '@/components/ActivityFeed';
import { getProjects } from '@/api/projects';
import { getDashboardTasks, getDashboardMetrics, getDashboardActivity, getDashboardPreferences, updateDashboardPreferences } from '@/api/dashboard';
import { Project } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/hooks/useRole';
import { useToast } from '@/hooks/useToast';
import { Link, useNavigate } from 'react-router-dom';

interface TaskWithMetrics {
  _id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  assignedTo: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  projectId: {
    _id: string;
    name: string;
  };
  alertLevel: 'green' | 'yellow' | 'red';
  daysDiff: number;
  progress: number;
  isOverdue: boolean;
  isDueSoon: boolean;
}

interface UserMetrics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionRate: number;
  tasksCompletedThisWeek: number;
  avgCompletionTime: number;
  productivity: 'high' | 'medium' | 'low';
}

interface Activity {
  type: 'comment' | 'task_update';
  id: string;
  content: string;
  author: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  project: {
    _id: string;
    name: string;
  };
  task?: {
    _id: string;
    title: string;
  };
  createdAt: string;
}

export function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<TaskWithMetrics[]>([]);
  const [metrics, setMetrics] = useState<UserMetrics | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const { user } = useAuth();
  const { isAdmin, isSuperAdmin } = useRole();
  const { toast } = useToast();
  const navigate = useNavigate();

  console.log('=== DASHBOARD RENDER START ===');
  console.log('Current user:', user);
  console.log('User role:', user?.role);
  console.log('Is admin:', isAdmin);
  console.log('Is superadmin:', isSuperAdmin);

  useEffect(() => {
    console.log('=== DASHBOARD USEEFFECT ===');
    console.log('Loading enhanced dashboard for user:', user?.email);
    console.log('User role:', user?.role);
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      console.log('=== DASHBOARD LOAD DATA START ===');
      console.log('User role:', user?.role);
      console.log('Is admin:', isAdmin);
      console.log('Is superadmin:', isSuperAdmin);

      setDashboardLoading(true);

      // Load all dashboard data in parallel
      const [projectsRes, tasksRes, metricsRes, activitiesRes] = await Promise.all([
        getProjects() as Promise<{ projects: Project[] }>,
        getDashboardTasks() as Promise<{ tasks: TaskWithMetrics[] }>,
        getDashboardMetrics() as Promise<{ metrics: UserMetrics }>,
        getDashboardActivity() as Promise<{ activities: Activity[] }>
      ]);

      console.log('✅ Dashboard data loaded successfully');
      console.log('Projects:', projectsRes.projects?.length || 0);
      console.log('Tasks:', tasksRes.tasks?.length || 0);
      console.log('Activities:', activitiesRes.activities?.length || 0);

      setProjects(projectsRes.projects || []);
      setTasks(tasksRes.tasks || []);
      setMetrics(metricsRes.metrics);
      setActivities(activitiesRes.activities || []);

    } catch (error) {
      console.error('❌ Failed to load dashboard data:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setDashboardLoading(false);
    }
  };

  const handleTaskClick = (taskId: string) => {
    // Find the task and navigate to its project
    const task = tasks.find(t => t._id === taskId);
    if (task) {
      navigate(`/projects/${task.projectId._id}`);
    }
  };

  const handleActivityAdded = () => {
    // Reload activities when a new comment is added
    loadDashboardData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getRoleBasedTitle = () => {
    if (isSuperAdmin) return 'System Overview';
    if (isAdmin) return 'Management Dashboard';
    return 'My Projects Dashboard';
  };

  const getRoleBasedDescription = () => {
    if (isSuperAdmin) return 'Complete system management and oversight';
    if (isAdmin) return 'Manage projects, teams, and track progress';
    return 'View your assigned projects and tasks';
  };

  // Calculate statistics based on projects (already filtered by backend)
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'in-progress' || p.status === 'active').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const overdueProjects = projects.filter(p => {
    if (!p.endDate) return false;
    return new Date(p.endDate) < new Date() && p.status !== 'completed';
  }).length;

  // Get priority tasks for quick overview
  const urgentTasks = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed');
  const overdueTasks = tasks.filter(t => t.isOverdue);
  const dueSoonTasks = tasks.filter(t => t.isDueSoon && !t.isOverdue);

  if (dashboardLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading enhanced dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {getGreeting()}, {user?.name || 'User'}!
          </h1>
          <p className="text-muted-foreground">
            {getRoleBasedDescription()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(isAdmin || isSuperAdmin) && (
            <Link to="/projects/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Project
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Alert Banner for Critical Items */}
      {(urgentTasks.length > 0 || overdueTasks.length > 0) && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <h3 className="font-semibold text-red-800">Attention Required</h3>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              {overdueTasks.length > 0 && (
                <span className="text-red-700">
                  <strong>{overdueTasks.length}</strong> overdue tasks
                </span>
              )}
              {urgentTasks.length > 0 && (
                <span className="text-red-700">
                  <strong>{urgentTasks.length}</strong> urgent tasks
                </span>
              )}
              {dueSoonTasks.length > 0 && (
                <span className="text-orange-700">
                  <strong>{dueSoonTasks.length}</strong> tasks due soon
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {user?.role === 'user' ? 'My Projects' : 'Total Projects'}
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProjects}</div>
            <p className="text-xs text-muted-foreground">
              {user?.role === 'user' ? 'Assigned to you' : 'Across all modules'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects}</div>
            <p className="text-xs text-muted-foreground">
              Currently in progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedProjects}</div>
            <p className="text-xs text-muted-foreground">
              Successfully finished
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {overdueProjects > 0 ? 'Overdue' : 'On Track'}
            </CardTitle>
            <AlertTriangle className={`h-4 w-4 ${overdueProjects > 0 ? 'text-red-500' : 'text-green-500'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overdueProjects > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {overdueProjects}
            </div>
            <p className="text-xs text-muted-foreground">
              {overdueProjects > 0 ? 'Need attention' : 'All projects on schedule'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Tasks and Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Detailed Task List */}
          <TaskList
            tasks={tasks}
            onTaskClick={handleTaskClick}
            showFilters={true}
          />

          {/* Recent Projects */}
          <Card>
            <CardHeader>
              <CardTitle>{user?.role === 'user' ? 'My Recent Projects' : 'Recent Projects'}</CardTitle>
              <CardDescription>
                {user?.role === 'user'
                  ? 'Projects assigned to you or where you are a team member'
                  : 'Latest project activity across all modules'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {projects.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-2 text-sm font-semibold text-gray-900">
                    {user?.role === 'user' ? 'No assigned projects' : 'No projects yet'}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {user?.role === 'user'
                      ? 'You haven\'t been assigned to any projects yet. Contact your manager for project assignments.'
                      : 'Get started by creating a new project.'
                    }
                  </p>
                  {(isAdmin || isSuperAdmin) && (
                    <div className="mt-6">
                      <Link to="/projects/new">
                        <Button>
                          <Plus className="mr-2 h-4 w-4" />
                          Create New Project
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {projects.slice(0, 4).map((project) => (
                    <ProjectCard key={project._id} project={project} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Performance, Quick Actions, Activity */}
        <div className="space-y-6">
          {/* Performance Metrics */}
          {metrics && (
            <PerformanceMetrics metrics={metrics} />
          )}

          {/* Quick Actions */}
          <QuickActions />

          {/* Activity Feed */}
          <ActivityFeed
            activities={activities}
            projects={projects}
            onActivityAdded={handleActivityAdded}
          />
        </div>
      </div>
    </div>
  );
}