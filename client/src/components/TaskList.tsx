import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock, AlertTriangle, CheckCircle, User, Filter } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

interface TaskWithMetrics {
  _id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  assignedTo: { // Cho phép assignedTo có thể là null
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  } | null;
  projectId: { // Cho phép projectId có thể là null
    _id: string;
    name: string;
  } | null;
  alertLevel: 'green' | 'yellow' | 'red';
  daysDiff: number;
  progress: number;
  isOverdue: boolean;
  isDueSoon: boolean;
}

interface TaskListProps {
  tasks: TaskWithMetrics[];
  onTaskClick?: (taskId: string) => void;
  showFilters?: boolean;
}

export function TaskList({ tasks, onTaskClick, showFilters = true }: TaskListProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [alertFilter, setAlertFilter] = useState<string>('all');

  const filteredTasks = tasks.filter(task => {
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
    
    // Fix alert filter logic to properly handle overdue
    if (alertFilter !== 'all') {
      if (alertFilter === 'red') {
        // Check for overdue tasks specifically
        return task.isOverdue === true || task.alertLevel === 'red';
      } else if (alertFilter === 'yellow') {
        return task.alertLevel === 'yellow';
      } else if (alertFilter === 'green') {
        return task.alertLevel === 'green';
      }
    }
    
    return true;
  });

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
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'review': return 'bg-purple-100 text-purple-800';
      case 'todo': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAlertIcon = (alertLevel: string, isOverdue: boolean) => {
    if (isOverdue) {
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    }
    switch (alertLevel) {
      case 'red':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'yellow':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'green':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getProgressColor = (alertLevel: string) => {
    switch (alertLevel) {
      case 'red': return 'bg-red-500';
      case 'yellow': return 'bg-yellow-500';
      case 'green': return 'bg-green-500';
      default: return 'bg-blue-500';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Task Overview ({filteredTasks.length})
          </CardTitle>
          {showFilters && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={alertFilter} onValueChange={setAlertFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Alert" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Alerts</SelectItem>
                  <SelectItem value="red">Overdue</SelectItem>
                  <SelectItem value="yellow">Due Soon</SelectItem>
                  <SelectItem value="green">On Time</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {filteredTasks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle className="mx-auto h-12 w-12 mb-4" />
            <p>No tasks match the current filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <div
                key={task._id}
                // ✅ SỬA LỖI CÚ PHÁP: Thêm {} vào className
                className={ 
                  `p-4 rounded-lg border transition-all hover:shadow-md cursor-pointer ${
                    task.alertLevel === 'red' ? 'border-red-200 bg-red-50' :
                    task.alertLevel === 'yellow' ? 'border-yellow-200 bg-yellow-50' :
                    'border-gray-200 bg-white'
                  }`
                }
                onClick={() => onTaskClick?.(task._id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {getAlertIcon(task.alertLevel, task.isOverdue)}
                      <h4 className="font-medium text-sm truncate">{task.title}</h4>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                      {task.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span className={task.isOverdue ? 'text-red-600 font-medium' : ''}>
                          {task.isOverdue ? 'Overdue by ' : 'Due '}
                          {formatDistanceToNow(new Date(task.dueDate), { addSuffix: !task.isOverdue })}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {/* ✅ SỬA LỖI RUNTIME #1: Kiểm tra projectId */}
                        <span>{task.projectId?.name || 'Unassigned Project'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Badge className={getPriorityColor(task.priority)} variant="outline">
                      {task.priority}
                    </Badge>
                    <Badge className={getStatusColor(task.status)} variant="outline">
                      {task.status.replace('-', ' ')}
                    </Badge>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">Progress</span>
                    <span className="text-xs text-muted-foreground">{task.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${getProgressColor(task.alertLevel)}`}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>

                {/* Assigned User */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                       {/* ✅ SỬA LỖI RUNTIME #2: Kiểm tra assignedTo */}
                      <AvatarImage src={task.assignedTo?.avatar} alt={task.assignedTo?.name || 'Unassigned'} />
                      <AvatarFallback className="text-xs">
                        {task.assignedTo?.name?.split(' ').map(n => n[0]).join('') || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">{task.assignedTo?.name || 'Unassigned'}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}