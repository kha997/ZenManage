import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
  CheckSquare,
  Clock,
  AlertCircle,
  Plus,
  Filter,
  Calendar,
  User,
  Search,
  Star,
  Target,
  TrendingUp,
  Zap,
  Eye
} from 'lucide-react';
import { getUserTasks, createTask, updateTask, getTaskById } from '@/api/tasks';
import { getUsers } from '@/api/users';
import { getProjects } from '@/api/projects';
import { Task, User as UserType, Project } from '@/types';
import { useToast } from '@/hooks/useToast';
import { formatDistanceToNow, format, isToday, parseISO } from 'date-fns';

interface CreateTaskFormData {
  title: string;
  description: string;
  assignedTo: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  projectId: string;
}

export function TasksDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [alertFilter, setAlertFilter] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<CreateTaskFormData>({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: '',
    projectId: ''
  });
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editFormData, setEditFormData] = useState<CreateTaskFormData>({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: '',
    projectId: ''
  });
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadTasksData();
  }, []);

  const loadTasksData = async () => {
    try {
      setLoading(true);
      console.log('=== TASKS DASHBOARD: LOADING DATA START ===');
      
      const [tasksResponse, usersResponse, projectsResponse] = await Promise.all([
        getUserTasks() as Promise<{ tasks: Task[] }>,
        getUsers() as Promise<{ users: UserType[] }>,
        getProjects() as Promise<{ projects: Project[] }>
      ]);
      
      console.log('=== TASKS DASHBOARD: DATA LOADED ===');
      console.log('Tasks from response:', tasksResponse.tasks?.length || 0);
      console.log('Users from response:', usersResponse.users?.length || 0);
      console.log('Projects from response:', projectsResponse.projects?.length || 0);
      
      setTasks(tasksResponse.tasks || []);
      setUsers(usersResponse.users || []);
      setProjects(projectsResponse.projects || []);
      
      console.log('=== TASKS DASHBOARD: STATE UPDATED ===');
      console.log('Tasks state length:', tasksResponse.tasks?.length || 0);
      
    } catch (error) {
      console.error('Error loading tasks data:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load tasks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTaskCreate = async () => {
    try {
      if (!formData.title || !formData.description || !formData.assignedTo || !formData.dueDate || !formData.projectId) {
        toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" });
        return;
      }
      setIsCreating(true);
      await createTask(formData.projectId, {
        title: formData.title,
        description: formData.description,
        assignedTo: formData.assignedTo,
        priority: formData.priority,
        dueDate: formData.dueDate
      });
      toast({ title: "Success", description: "Task created successfully" });
      setFormData({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '', projectId: '' });
      setIsCreateDialogOpen(false);
      await loadTasksData();
    } catch (error) {
      console.error('Error creating task:', error);
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to create task", variant: "destructive" });
    } finally {
      setIsCreating(false);
    }
  };

  const handleViewTask = async (task: Task) => {
    try {
      const response = await getTaskById(task._id) as { task: Task };
      setSelectedTask(response.task);
      setIsEditMode(false);
      setIsTaskDetailOpen(true);
      const taskDate = new Date(response.task.dueDate);
      const formattedDate = taskDate.toISOString().slice(0, 16);
      setEditFormData({
        title: response.task.title,
        description: response.task.description,
        assignedTo: (response.task.assignedTo as UserType)?._id || (response.task.assignedTo as string) || '',
        priority: response.task.priority,
        dueDate: formattedDate,
        projectId: (response.task.projectId as Project)?._id || (response.task.projectId as string) || '',
      });
    } catch (error) {
      console.error('Error loading task details:', error);
      toast({ title: "Error", description: "Failed to load task details", variant: "destructive" });
    }
  };

  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setIsEditMode(true);
    setIsTaskDetailOpen(true);
    const taskDate = new Date(task.dueDate);
    const formattedDate = taskDate.toISOString().slice(0, 16);
    setEditFormData({
      title: task.title,
      description: task.description,
      assignedTo: (task.assignedTo as UserType)?._id || (task.assignedTo as string) || '',
      priority: task.priority,
      dueDate: formattedDate,
      projectId: (task.projectId as Project)?._id || (task.projectId as string) || '',
    });
  };

  const handleUpdateTask = async () => {
    if (!selectedTask) return;
    try {
      setIsUpdating(true);
      await updateTask(selectedTask._id, {
        title: editFormData.title,
        description: editFormData.description,
        assignedTo: editFormData.assignedTo,
        priority: editFormData.priority,
        dueDate: editFormData.dueDate
      });
      toast({ title: "Success", description: "Task updated successfully" });
      setIsTaskDetailOpen(false);
      await loadTasksData();
    } catch (error) {
      console.error('Error updating task:', error);
      toast({ title: "Error", description: "Failed to update task", variant: "destructive" });
    } finally {
      setIsUpdating(false);
    }
  };

  const stats = useMemo(() => ({
    totalTasks: tasks.length,
    todoTasks: tasks.filter(t => t.status === 'todo').length,
    inProgressTasks: tasks.filter(t => t.status === 'in-progress').length,
    completedTasks: tasks.filter(t => t.status === 'completed').length,
    overdueTasks: tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'completed').length,
    urgentTasks: tasks.filter(t => t.priority === 'urgent').length,
  }), [tasks]);

  const statusData = useMemo(() => [
    { name: 'To Do', value: stats.todoTasks, color: '#6B7280' },
    { name: 'In Progress', value: stats.inProgressTasks, color: '#3B82F6' },
    { name: 'Review', value: tasks.filter(t => t.status === 'review').length, color: '#F59E0B' },
    { name: 'Completed', value: stats.completedTasks, color: '#10B981' },
  ], [stats, tasks]);

  const priorityData = useMemo(() => [
    { name: 'Low', value: tasks.filter(t => t.priority === 'low').length, color: '#10B981' },
    { name: 'Medium', value: tasks.filter(t => t.priority === 'medium').length, color: '#F59E0B' },
    { name: 'High', value: tasks.filter(t => t.priority === 'high').length, color: '#EF4444' },
    { name: 'Urgent', value: tasks.filter(t => t.priority === 'urgent').length, color: '#DC2626' },
  ], [tasks]);

  const filteredTasks = useMemo(() => tasks.filter(task => {
    const assignedTo = task.assignedTo as UserType;
    const projectId = task.projectId as Project;

    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (assignedTo?.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (projectId?.name?.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    
    let matchesAlert = true;
    if (alertFilter !== 'all') {
      if (alertFilter === 'overdue' && task.isOverdue) {
        matchesAlert = true;
      } else if (task.alertLevel === alertFilter) {
        matchesAlert = true;
      } else {
        matchesAlert = false;
      }
    }

    return matchesSearch && matchesStatus && matchesPriority && matchesAlert;
  }), [tasks, searchTerm, statusFilter, priorityFilter, alertFilter]);

  const todayTasks = useMemo(() => {
    console.log('=== CALCULATING TODAY TASKS USEMEMO ===');
    console.log('Tasks array length:', tasks.length);
    console.log('Tasks array:', tasks.map(t => ({ id: t._id, title: t.title, dueDate: t.dueDate })));

    try {
      const today = new Date();
      // Use local date instead of UTC
      const todayYear = today.getFullYear();
      const todayMonth = today.getMonth();
      const todayDate = today.getDate();

      console.log('Current date (client):', today.toISOString());
      console.log('Today local date parts:', { year: todayYear, month: todayMonth, date: todayDate });
      console.log('Browser timezone:', Intl.DateTimeFormat().resolvedOptions().timeZone);
      console.log('Browser timezone offset:', today.getTimezoneOffset());

      console.log('=== FILTERING TODAY TASKS ===');
      const filteredTasks = tasks.filter(task => {
        try {
          // Add null/undefined checks
          if (!task || !task.dueDate) {
            console.log(`Task has no due date:`, task);
            return false;
          }

          let taskDate;

          // Handle different date formats with error handling
          if (typeof task.dueDate === 'string') {
            taskDate = new Date(task.dueDate);
          } else if (task.dueDate instanceof Date) {
            taskDate = task.dueDate;
          } else {
            console.log(`Invalid date format for task "${task.title}":`, task.dueDate);
            return false;
          }

          // Check if date is valid
          if (isNaN(taskDate.getTime())) {
            console.log(`Invalid date for task "${task.title}":`, task.dueDate);
            return false;
          }

          // Compare using local date components instead of UTC string
          const taskYear = taskDate.getFullYear();
          const taskMonth = taskDate.getMonth();
          const taskDay = taskDate.getDate();
          
          const isTaskToday = taskYear === todayYear && taskMonth === todayMonth && taskDay === todayDate;

          console.log(`Task "${task.title}":`, {
            originalDueDate: task.dueDate,
            taskDate: taskDate.toISOString(),
            taskLocalDate: { year: taskYear, month: taskMonth, date: taskDay },
            todayLocalDate: { year: todayYear, month: todayMonth, date: todayDate },
            isTaskToday: isTaskToday,
            taskStatus: task.status,
            taskPriority: task.priority
          });

          return isTaskToday;
        } catch (error) {
          console.error(`Error processing task "${task?.title || 'unknown'}":`, error);
          return false;
        }
      });

      console.log('=== TODAY TASKS FILTER RESULT ===');
      console.log('Filtered tasks count:', filteredTasks.length);
      console.log('Filtered tasks:', filteredTasks.map(t => ({
        id: t._id,
        title: t.title,
        dueDate: t.dueDate,
        status: t.status,
        priority: t.priority
      })));

      return filteredTasks;
    } catch (error) {
      console.error('Error in todayTasks calculation:', error);
      return []; // Return empty array on error to prevent component crash
    }
  }, [tasks]);

  const upcomingTasks = useMemo(() => tasks.filter(task => {
    const today = new Date();
    const taskDate = new Date(task.dueDate);
    const diffTime = taskDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 7;
  }).slice(0, 5), [tasks]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'review': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'todo': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm"><CheckSquare className="h-8 w-8" /></div>
            <div><h1 className="text-2xl font-bold">My Tasks ✅</h1><p className="text-emerald-100 mt-1">Stay organized and productive</p></div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-center"><div className="text-2xl font-bold">{stats.completedTasks}</div><div className="text-sm text-emerald-100">Completed</div></div>
            <div className="text-center"><div className="text-2xl font-bold">{stats.inProgressTasks}</div><div className="text-sm text-emerald-100">In Progress</div></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200/50"><CardContent className="p-4"><div className="flex items-center space-x-2"><div className="p-2 bg-blue-500 rounded-lg"><CheckSquare className="h-4 w-4 text-white" /></div><div><div className="text-lg font-bold text-blue-700">{stats.totalTasks}</div><div className="text-xs text-blue-600">Total</div></div></div></CardContent></Card>
        <Card className="bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200/50"><CardContent className="p-4"><div className="flex items-center space-x-2"><div className="p-2 bg-gray-500 rounded-lg"><Clock className="h-4 w-4 text-white" /></div><div><div className="text-lg font-bold text-gray-700">{stats.todoTasks}</div><div className="text-xs text-gray-600">To Do</div></div></div></CardContent></Card>
        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200/50"><CardContent className="p-4"><div className="flex items-center space-x-2"><div className="p-2 bg-indigo-500 rounded-lg"><TrendingUp className="h-4 w-4 text-white" /></div><div><div className="text-lg font-bold text-indigo-700">{stats.inProgressTasks}</div><div className="text-xs text-indigo-600">In Progress</div></div></div></CardContent></Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200/50"><CardContent className="p-4"><div className="flex items-center space-x-2"><div className="p-2 bg-green-500 rounded-lg"><Target className="h-4 w-4 text-white" /></div><div><div className="text-lg font-bold text-green-700">{stats.completedTasks}</div><div className="text-xs text-green-600">Completed</div></div></div></CardContent></Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200/50"><CardContent className="p-4"><div className="flex items-center space-x-2"><div className="p-2 bg-red-500 rounded-lg"><AlertCircle className="h-4 w-4 text-white" /></div><div><div className="text-lg font-bold text-red-700">{stats.overdueTasks}</div><div className="text-xs text-red-600">Overdue</div></div></div></CardContent></Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200/50"><CardContent className="p-4"><div className="flex items-center space-x-2"><div className="p-2 bg-purple-500 rounded-lg"><Zap className="h-4 w-4 text-white" /></div><div><div className="text-lg font-bold text-purple-700">{stats.urgentTasks}</div><div className="text-xs text-purple-600">Urgent</div></div></div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardHeader><CardTitle className="flex items-center space-x-2"><Calendar className="h-5 w-5 text-orange-500" /><span>Today's Tasks</span><Badge variant="secondary">{todayTasks.length}</Badge></CardTitle></CardHeader>
          <CardContent><div className="space-y-3">{todayTasks.length === 0 ? (<div className="text-center py-6"><Star className="h-8 w-8 text-muted-foreground mx-auto mb-2" /><p className="text-muted-foreground">No tasks due today! 🎉</p></div>) : (todayTasks.map((task) => (<div key={task._id} className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg border border-orange-200"><div className="flex-1 min-w-0"><h4 className="font-medium text-sm truncate">{task.title}</h4><div className="flex items-center space-x-2 mt-1"><Badge className={getPriorityColor(task.priority)} variant="outline">{task.priority}</Badge><Badge className={getStatusColor(task.status)} variant="outline">{task.status}</Badge></div></div><Button size="sm" variant="outline" onClick={() => handleViewTask(task)}>View</Button></div>)))}</div></CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardHeader><CardTitle className="flex items-center space-x-2"><Clock className="h-5 w-5 text-blue-500" /><span>Upcoming Tasks</span><Badge variant="secondary">{upcomingTasks.length}</Badge></CardTitle></CardHeader>
          <CardContent><div className="space-y-3">{upcomingTasks.length === 0 ? (<div className="text-center py-6"><CheckSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" /><p className="text-muted-foreground">No upcoming tasks this week</p></div>) : (upcomingTasks.map((task) => (<div key={task._id} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200"><div className="flex-1 min-w-0"><h4 className="font-medium text-sm truncate">{task.title}</h4><div className="flex items-center space-x-2 mt-1"><span className="text-xs text-blue-600">Due {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}</span><Badge className={getPriorityColor(task.priority)} variant="outline">{task.priority}</Badge></div></div><Button size="sm" variant="outline" onClick={() => handleViewTask(task)}>View</Button></div>)))}</div></CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50"><CardHeader><CardTitle>Task Status Overview</CardTitle></CardHeader><CardContent><ResponsiveContainer width="100%" height={300}><PieChart><Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>{statusData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}</Pie><Tooltip /></PieChart></ResponsiveContainer></CardContent></Card>
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50"><CardHeader><CardTitle>Priority Breakdown</CardTitle></CardHeader><CardContent><ResponsiveContainer width="100%" height={300}><BarChart data={priorityData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></CardContent></Card>
      </div>

      <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All My Tasks</CardTitle>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}><DialogTrigger asChild><Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"><Plus className="mr-2 h-4 w-4" />New Task</Button></DialogTrigger><DialogContent className="sm:max-w-[425px]"><DialogHeader><DialogTitle>Create New Task</DialogTitle></DialogHeader><div className="space-y-4 py-4"><div className="space-y-2"><Label htmlFor="title">Title *</Label><Input id="title" placeholder="Enter task title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div><div className="space-y-2"><Label htmlFor="description">Description *</Label><Textarea id="description" placeholder="Enter task description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div><div className="space-y-2"><Label htmlFor="projectId">Project *</Label><Select value={formData.projectId} onValueChange={(value) => setFormData({ ...formData, projectId: value })}><SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger><SelectContent>{projects.map((project) => (<SelectItem key={project._id} value={project._id}>{project.name}</SelectItem>))}</SelectContent></Select></div><div className="space-y-2"><Label htmlFor="assignedTo">Assign To *</Label><Select value={formData.assignedTo} onValueChange={(value) => setFormData({ ...formData, assignedTo: value })}><SelectTrigger><SelectValue placeholder="Select team member" /></SelectTrigger><SelectContent>{users.map((user) => (<SelectItem key={user._id} value={user._id}>{user.name} ({user.email})</SelectItem>))}</SelectContent></Select></div><div className="space-y-2"><Label htmlFor="priority">Priority</Label><Select value={formData.priority} onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') => setFormData({ ...formData, priority: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label htmlFor="dueDate">Due Date *</Label><Input id="dueDate" type="datetime-local" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} /></div><div className="flex justify-end space-x-2 pt-4"><Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} disabled={isCreating}>Cancel</Button><Button onClick={handleTaskCreate} disabled={isCreating}>{isCreating ? 'Creating...' : 'Create Task'}</Button></div></div></DialogContent></Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1"><div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search tasks, projects, users..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" /></div></div>
            <Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="w-full md:w-[180px]"><SelectValue placeholder="Filter by status" /></SelectTrigger><SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="todo">To Do</SelectItem><SelectItem value="in-progress">In Progress</SelectItem><SelectItem value="review">Review</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent></Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}><SelectTrigger className="w-full md:w-[180px]"><SelectValue placeholder="Filter by priority" /></SelectTrigger><SelectContent><SelectItem value="all">All Priority</SelectItem><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent></Select>
            <Select value={alertFilter} onValueChange={setAlertFilter}><SelectTrigger className="w-full md:w-[180px]"><SelectValue placeholder="Filter by alert" /></SelectTrigger><SelectContent><SelectItem value="all">All Alerts</SelectItem><SelectItem value="overdue">Overdue</SelectItem><SelectItem value="red">Critical</SelectItem><SelectItem value="yellow">Due Soon</SelectItem><SelectItem value="green">On Time</SelectItem></SelectContent></Select>
          </div>
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12"><Search className="h-12 w-12 text-muted-foreground mx-auto mb-2" /><p className="text-muted-foreground">No tasks found.</p></div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => {
                const assignedTo = task.assignedTo as UserType;
                const projectId = task.projectId as Project;
                return (
                  <div key={task._id} className="p-3 border rounded-lg flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                    <div className="flex items-center space-x-4"><Badge className={getStatusColor(task.status)} variant="outline">{task.status.replace('-', ' ')}</Badge><div className="min-w-0"><p className="font-medium truncate">{task.title}</p><p className="text-xs text-muted-foreground truncate">{projectId?.name || 'No Project'}</p></div></div>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2 hidden md:flex"><Calendar className="h-4 w-4 text-muted-foreground" /><span className="text-sm text-muted-foreground">{format(new Date(task.dueDate), 'MMM dd')}</span></div>
                      <Badge className={`${getPriorityColor(task.priority)} hidden lg:inline-flex`} variant="outline">{task.priority}</Badge>
                      <div className="flex items-center -space-x-2 hidden sm:flex">
                        <Avatar className="h-6 w-6 border-2 border-white">
                          <AvatarImage src={assignedTo?.avatar} alt={assignedTo?.name} />
                          <AvatarFallback className="text-xs">{assignedTo?.name?.split(' ').map(n => n[0]).join('') || '?'}</AvatarFallback>
                        </Avatar>
                      </div>
                      <div>
                        <Button variant="ghost" size="sm" onClick={() => handleViewTask(task)}><Eye className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader><DialogTitle>{isEditMode ? 'Edit Task' : 'Task Details'}</DialogTitle></DialogHeader>
          {selectedTask && (
            <div className="space-y-4 py-4">
              {!isEditMode ? (
                <div className="space-y-3">
                  <p><span className="font-semibold">Project:</span> {(selectedTask.projectId as Project)?.name || 'N/A'}</p>
                  <p><span className="font-semibold">Assigned to:</span> {(selectedTask.assignedTo as UserType)?.name || 'N/A'}</p>
                  <p><span className="font-semibold">Due Date:</span> {format(new Date(selectedTask.dueDate), 'PPP p')}</p>
                  <p><span className="font-semibold">Priority:</span> {selectedTask.priority}</p>
                  <p className="text-sm text-muted-foreground pt-2">{selectedTask.description}</p>
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={() => setIsTaskDetailOpen(false)}>Close</Button>
                    <Button onClick={() => handleEditTask(selectedTask)}>Edit Task</Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2"><Label htmlFor="edit-title">Title *</Label><Input id="edit-title" value={editFormData.title} onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="edit-description">Description *</Label><Textarea id="edit-description" value={editFormData.description} onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="edit-projectId">Project *</Label><Select value={editFormData.projectId} onValueChange={(value) => setEditFormData({ ...editFormData, projectId: value })}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{projects.map(p => <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>)}</SelectContent></Select></div>
                  <div className="space-y-2"><Label htmlFor="edit-assignedTo">Assign To *</Label><Select value={editFormData.assignedTo} onValueChange={(value) => setEditFormData({ ...editFormData, assignedTo: value })}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{users.map(u => <SelectItem key={u._id} value={u._id}>{u.name}</SelectItem>)}</SelectContent></Select></div>
                  <div className="space-y-2"><Label htmlFor="edit-priority">Priority</Label><Select value={editFormData.priority} onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') => setEditFormData({ ...editFormData, priority: value })}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label htmlFor="edit-dueDate">Due Date *</Label><Input id="edit-dueDate" type="datetime-local" value={editFormData.dueDate} onChange={(e) => setEditFormData({ ...editFormData, dueDate: e.target.value })} /></div>
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={() => setIsEditMode(false)} disabled={isUpdating}>Cancel</Button>
                    <Button onClick={handleUpdateTask} disabled={isUpdating}>{isUpdating ? 'Updating...' : 'Save Changes'}</Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}