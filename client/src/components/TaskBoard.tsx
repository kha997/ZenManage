import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverEvent,
  UniqueIdentifier,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDroppable } from '@dnd-kit/core';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Calendar, Edit, Trash2, Eye } from 'lucide-react';
import { getProjectTasks, updateTaskStatus, createTask, updateTask, deleteTask, getTaskById } from '@/api/tasks';
import { getUsers } from '@/api/users';
import { Task, User as UserType } from '@/types';
import { useToast } from '@/hooks/useToast';
import { formatDistanceToNow, format } from 'date-fns';

interface TaskBoardProps {
  projectId: string;
}

interface TaskColumn {
  id: string;
  title: string;
  tasks: Task[];
}

interface CreateTaskFormData {
  title: string;
  description: string;
  assignedTo: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
}

function DraggableTask({ task, users, onEdit, onDelete, onView }: {
  task: Task;
  users: UserType[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onView: (task: Task) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
    data: {
      type: 'task',
      task: task
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 'auto'
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const assignedUser = users.find(user => user._id === task.assignedTo);
  const formatTaskDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const handleActionClick = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    e.preventDefault();
    action();
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={ // ✅ SỬA LỖI #1
        `cursor-move transition-all select-none group shadow-sm hover:shadow-md ${isDragging ? 'shadow-lg' : ''}`
      }
      {...attributes}
      {...listeners}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <h5
              className="font-medium text-sm line-clamp-2 cursor-pointer hover:text-blue-600 flex-1"
              onClick={(e) => handleActionClick(e, () => onView(task))}
            >
              {task.title}
            </h5>
            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={(e) => handleActionClick(e, () => onView(task))}
                title="View Details"
              >
                <Eye className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={(e) => handleActionClick(e, () => onEdit(task))}
                title="Edit Task"
              >
                <Edit className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                onClick={(e) => handleActionClick(e, () => onDelete(task))}
                title="Delete Task"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div className="flex justify-start">
            <Badge className={getPriorityColor(task.priority)} variant="outline">{task.priority}</Badge>
          </div>
          {task.description && <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{formatTaskDate(task.dueDate)}</span>
            </div>
            {assignedUser && (
              <div className="flex items-center space-x-1">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={assignedUser.avatar} alt={assignedUser.name} />
                  <AvatarFallback className="text-xs">{assignedUser.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DroppableColumn({ column, users, onEdit, onDelete, onView }: {
  column: TaskColumn;
  users: UserType[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onView: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: 'column',
      column: column
    }
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">{column.title}</h4>
        <Badge variant="secondary" className="text-xs">{column.tasks.length}</Badge>
      </div>
      <div
        ref={setNodeRef}
        className={ // ✅ SỬA LỖI #2
          `min-h-[200px] space-y-3 p-4 rounded-lg transition-colors ${
            isOver
              ? 'bg-blue-50 border-2 border-blue-300'
              : 'bg-gray-50 border-2 border-dashed border-gray-200'
          }`
        }
      >
        {column.tasks.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            {isOver ? 'Drop task here' : `No tasks in ${column.title.toLowerCase()}`}
          </div>
        ) : (
          <SortableContext items={column.tasks.map(task => task._id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {column.tasks.map((task) => (
                <DraggableTask
                  key={task._id}
                  task={task}
                  users={users}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onView={onView}
                />
              ))}
            </div>
          </SortableContext>
        )}
      </div>
    </div>
  );
}

export function TaskBoard({ projectId }: TaskBoardProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<CreateTaskFormData>({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' });
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editFormData, setEditFormData] = useState<CreateTaskFormData>({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' });
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  );

  const columns = useMemo(() => [
    { id: 'todo', title: 'To Do', tasks: tasks.filter(task => task.status === 'todo') },
    { id: 'in-progress', title: 'In Progress', tasks: tasks.filter(task => task.status === 'in-progress') },
    { id: 'review', title: 'Review', tasks: tasks.filter(task => task.status === 'review') },
    { id: 'completed', title: 'Completed', tasks: tasks.filter(task => task.status === 'completed') },
  ], [tasks]);

  const loadTasks = useCallback(async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      const response = await getProjectTasks(projectId) as { tasks: Task[] };
      setTasks(response.tasks || []);
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to load tasks", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [projectId, toast]);

  const loadUsers = useCallback(async () => {
    try {
      const response = await getUsers() as { users: UserType[] };
      setUsers(response.users || []);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  }, []);

  useEffect(() => {
    if (projectId) {
      loadTasks();
      loadUsers();
    }
  }, [projectId, loadTasks, loadUsers]);

  const handleTaskCreate = async () => {
    try {
      if (!formData.title || !formData.description || !formData.assignedTo || !formData.dueDate) {
        toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" });
        return;
      }
      if (new Date(formData.dueDate) < new Date()) {
        toast({ title: "Validation Error", description: "Due date cannot be in the past", variant: "destructive" });
        return;
      }

      setIsCreating(true);
      await createTask(projectId, formData);
      toast({ title: "Success", description: "Task created successfully" });
      setFormData({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' });
      setIsCreateDialogOpen(false);
      await loadTasks();
    } catch (error) {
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
      setEditFormData({ title: response.task.title, description: response.task.description, assignedTo: response.task.assignedTo, priority: response.task.priority, dueDate: formattedDate });
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to load task details", variant: "destructive" });
    }
  };

  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setIsEditMode(true);
    setIsTaskDetailOpen(true);
    const taskDate = new Date(task.dueDate);
    const formattedDate = taskDate.toISOString().slice(0, 16);
    setEditFormData({ title: task.title, description: task.description, assignedTo: task.assignedTo, priority: task.priority, dueDate: formattedDate });
  };

  const handleUpdateTask = async () => {
    if (!selectedTask) return;
    try {
      if (!editFormData.title || !editFormData.description || !editFormData.assignedTo || !editFormData.dueDate) {
        toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" });
        return;
      }
      setIsUpdating(true);
      await updateTask(selectedTask._id, editFormData);
      toast({ title: "Success", description: "Task updated successfully" });
      setIsTaskDetailOpen(false);
      setSelectedTask(null);
      setIsEditMode(false);
      await loadTasks();
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to update task", variant: "destructive" });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTask = (task: Task) => {
    setTaskToDelete(task);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    try {
      setIsDeleting(true);
      await deleteTask(taskToDelete._id);
      toast({ title: "Success", description: "Task deleted successfully" });
      setIsDeleteDialogOpen(false);
      setTaskToDelete(null);
      if (selectedTask && selectedTask._id === taskToDelete._id) {
        setIsTaskDetailOpen(false);
        setSelectedTask(null);
      }
      await loadTasks();
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to delete task", variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id);
    const task = tasks.find(t => t._id === event.active.id);
    setActiveTask(task || null);
  }, [tasks]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    const activeTask = tasks.find(task => task._id === activeId);

    if (!activeTask) return;

    const validStatuses = ['todo', 'in-progress', 'review', 'completed'];
    let newStatus: Task['status'] = activeTask.status;
    let isReordering = false;

    if (validStatuses.includes(overId)) {
      newStatus = overId as Task['status'];
    } else {
      const overTask = tasks.find(task => task._id === overId);
      if (overTask) {
        newStatus = overTask.status;
        if (activeTask.status === overTask.status) {
          isReordering = true;
        }
      }
    }

    if (isReordering && activeId !== overId) {
      setTasks(prevTasks => {
        const activeIndex = prevTasks.findIndex(t => t._id === activeId);
        const overIndex = prevTasks.findIndex(t => t._id === overId);
        return arrayMove(prevTasks, activeIndex, overIndex);
      });
      // Note: Here you might want to call an API to save the new order
      toast({ title: "Success", description: "Task order updated" });
      return;
    }

    if (!isReordering && newStatus !== activeTask.status) {
      try {
        setTasks(prevTasks =>
          prevTasks.map(task =>
            task._id === activeId ? { ...task, status: newStatus } : task
          )
        );
        await updateTaskStatus(activeId, newStatus);
        toast({ title: "Success", description: "Task status updated" });
      } catch (error) {
        setTasks(tasks);
        toast({
          title: "Error",
          description: "Failed to update task status",
          variant: "destructive"
        });
      }
    }
  }, [tasks, toast]);

  const getAssignedUserName = (userId: string) => {
    return users.find(u => u._id === userId)?.name || 'Unknown User';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Task Board</h3>
          <p className="text-sm text-muted-foreground">Drag and drop tasks to update their status</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="mr-2 h-4 w-4" />Add Task</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader><DialogTitle>Create New Task</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input id="title" placeholder="Enter task title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea id="description" placeholder="Enter task description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignedTo">Assign To *</Label>
                <Select value={formData.assignedTo} onValueChange={(value) => setFormData({ ...formData, assignedTo: value })}>
                  <SelectTrigger><SelectValue placeholder="Select team member" /></SelectTrigger>
                  <SelectContent>
                    {users.map((user) => <SelectItem key={user._id} value={user._id}>{user.name} ({user.email})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority} onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input id="dueDate" type="datetime-local" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} disabled={isCreating}>Cancel</Button>
                <Button onClick={handleTaskCreate} disabled={isCreating}>{isCreating ? 'Creating...' : 'Create Task'}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map((column) => (
            <DroppableColumn
              key={column.id}
              column={column}
              users={users}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onView={handleViewTask}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? (
            <div className="rotate-3 opacity-90">
              <DraggableTask
                task={activeTask}
                users={users}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                onView={handleViewTask}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>{isEditMode ? 'Edit Task' : 'Task Details'}</DialogTitle></DialogHeader>
          {selectedTask && (
            <div className="space-y-4 py-4">
              {!isEditMode ? (
                <div className="space-y-4">
                  <div><Label className="text-sm font-medium">Title</Label><p className="text-sm mt-1">{selectedTask.title}</p></div>
                  <div><Label className="text-sm font-medium">Description</Label><p className="text-sm mt-1 text-muted-foreground">{selectedTask.description}</p></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label className="text-sm font-medium">Priority</Label><div className="mt-1"><Badge className={getPriorityColor(selectedTask.priority)} variant="outline">{selectedTask.priority}</Badge></div></div>
                    <div><Label className="text-sm font-medium">Status</Label><div className="mt-1"><Badge variant="secondary">{selectedTask.status.replace(/-/g, ' ')}</Badge></div></div>
                  </div>
                  <div><Label className="text-sm font-medium">Assigned To</Label><p className="text-sm mt-1">{getAssignedUserName(selectedTask.assignedTo)}</p></div>
                  <div><Label className="text-sm font-medium">Due Date</Label><p className="text-sm mt-1">{format(new Date(selectedTask.dueDate), 'PPP p')}</p></div>
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={() => setIsTaskDetailOpen(false)}>Close</Button>
                    <Button onClick={() => setIsEditMode(true)}>Edit Task</Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2"><Label htmlFor="edit-title">Title *</Label><Input id="edit-title" placeholder="Enter task title" value={editFormData.title} onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="edit-description">Description *</Label><Textarea id="edit-description" placeholder="Enter task description" value={editFormData.description} onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="edit-assignedTo">Assign To *</Label>
                    <Select value={editFormData.assignedTo} onValueChange={(value) => setEditFormData({ ...editFormData, assignedTo: value })}>
                      <SelectTrigger><SelectValue placeholder="Select team member" /></SelectTrigger>
                      <SelectContent>
                        {users.map((user) => <SelectItem key={user._id} value={user._id}>{user.name} ({user.email})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-priority">Priority</Label>
                    <Select value={editFormData.priority} onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') => setEditFormData({ ...editFormData, priority: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-dueDate">Due Date *</Label>
                    <Input id="edit-dueDate" type="datetime-local" value={editFormData.dueDate} onChange={(e) => setEditFormData({ ...editFormData, dueDate: e.target.value })} />
                  </div>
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
      
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the task "{taskToDelete?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTaskToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Continue'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}