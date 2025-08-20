import api from './api';

// Description: Get all tasks for current user across all projects
// Endpoint: GET /api/tasks/user
// Request: {}
// Response: { success: boolean, tasks: Array<Task> }
export const getUserTasks = async () => {
  console.log('=== TASKS API: GET USER TASKS START ===');
  
  try {
    console.log('Making API request to /api/tasks/user...');
    const response = await api.get('/api/tasks/user');
    console.log('=== TASKS API: GET USER TASKS SUCCESS ===');
    console.log('Response status:', response.status);
    console.log('Response data:', response.data);
    console.log('Tasks count:', response.data.tasks?.length || 0);
    
    if (response.data.tasks) {
      console.log('=== TASKS API: DETAILED TASK ANALYSIS ===');
      const now = new Date();
      const todayString = now.toISOString().split('T')[0]; // YYYY-MM-DD format
      
      console.log('Current time (client):', now.toISOString());
      console.log('Today string (client):', todayString);
      
      response.data.tasks.forEach((task, index) => {
        const taskDate = new Date(task.dueDate);
        const taskDateString = taskDate.toISOString().split('T')[0];
        const isToday = taskDateString === todayString;
        
        console.log(`Task ${index + 1} "${task.title}":`, {
          dueDate: task.dueDate,
          dueDateParsed: taskDate.toISOString(),
          taskDateString: taskDateString,
          todayString: todayString,
          isToday: isToday,
          status: task.status,
          priority: task.priority,
          assignedTo: task.assignedTo?.name || 'Unknown'
        });
      });
      
      const todayTasksFromAPI = response.data.tasks.filter(task => {
        const taskDate = new Date(task.dueDate);
        const taskDateString = taskDate.toISOString().split('T')[0];
        return taskDateString === todayString;
      });
      
      console.log('Today tasks from API:', todayTasksFromAPI.length);
      console.log('Today tasks details:', todayTasksFromAPI.map(t => ({ title: t.title, dueDate: t.dueDate })));
    }
    
    return response.data;
  } catch (error) {
    console.error('=== TASKS API: GET USER TASKS ERROR ===');
    console.error('Error details:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get tasks for a specific project
// Endpoint: GET /api/tasks/project/:projectId
// Request: {}
// Response: { success: boolean, tasks: Array<Task> }
export const getProjectTasks = async (projectId: string) => {
  try {
    return await api.get(`/api/tasks/project/${projectId}`);
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get a specific task by ID
// Endpoint: GET /api/tasks/:taskId
// Request: {}
// Response: { success: boolean, task: Task }
export const getTaskById = async (taskId: string) => {
  try {
    const response = await api.get(`/api/tasks/${taskId}`);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new task for a project
// Endpoint: POST /api/tasks/project/:projectId
// Request: { title: string, description: string, assignedTo: string, priority: string, dueDate: string }
// Response: { success: boolean, message: string, task: Task }
export const createTask = async (projectId: string, taskData: { title: string; description: string; assignedTo: string; priority: string; dueDate: string }) => {
  try {
    return await api.post(`/api/tasks/project/${projectId}`, taskData);
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update a task
// Endpoint: PUT /api/tasks/:taskId
// Request: { title?: string, description?: string, assignedTo?: string, priority?: string, dueDate?: string }
// Response: { success: boolean, message: string, task: Task }
export const updateTask = async (taskId: string, updateData: any) => {
  try {
    return await api.put(`/api/tasks/${taskId}`, updateData);
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update task status
// Endpoint: PUT /api/tasks/:taskId/status
// Request: { status: string }
// Response: { success: boolean, message: string, task: Task }
export const updateTaskStatus = async (taskId: string, status: string) => {
  try {
    return await api.put(`/api/tasks/${taskId}/status`, { status });
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a task
// Endpoint: DELETE /api/tasks/:taskId
// Request: {}
// Response: { success: boolean, message: string }
export const deleteTask = async (taskId: string) => {
  try {
    return await api.delete(`/api/tasks/${taskId}`);
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};