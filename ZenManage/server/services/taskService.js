const Task = require('../models/Task.js');
const Project = require('../models/Project.js');
const User = require('../models/User.js');
const NotificationService = require('./notificationService.js');

class TaskService {
  // Helper method to calculate task metrics and alert levels
  static calculateTaskMetrics(task) {
    const now = new Date();
    const dueDate = new Date(task.dueDate);
    const diffTime = dueDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const isOverdue = dueDate < now && task.status !== 'completed';
    const isDueSoon = diffDays >= 0 && diffDays <= 3 && task.status !== 'completed';
    
    let alertLevel = 'green';
    if (isOverdue) {
      alertLevel = 'red';
    } else if (isDueSoon) {
      alertLevel = 'yellow';
    }
    
    // Calculate progress based on status
    let progress = 0;
    switch (task.status) {
      case 'todo':
        progress = 0;
        break;
      case 'in-progress':
        progress = 50;
        break;
      case 'review':
        progress = 75;
        break;
      case 'completed':
        progress = 100;
        break;
      default:
        progress = 0;
    }
    
    console.log(`Task "${task.title}" metrics:`, {
      dueDate: task.dueDate,
      diffDays,
      isOverdue,
      isDueSoon,
      alertLevel,
      progress,
      status: task.status
    });
    
    return {
      alertLevel,
      daysDiff: diffDays,
      progress,
      isOverdue,
      isDueSoon
    };
  }

  // Get all tasks for a user across all projects
  static async getUserTasks(userId) {
    try {
      console.log('=== TASK SERVICE: GET USER TASKS START ===');
      console.log('Getting all tasks for user:', userId);
      console.log('Server current time:', new Date().toISOString());

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let tasks;

      if (user.role === 'superadmin' || user.role === 'admin') {
        // Admins see all tasks
        tasks = await Task.find({})
          .populate('assignedTo', 'name email avatar')
          .populate('createdBy', 'name email')
          .populate('projectId', 'name status')
          .sort({ dueDate: 1 });
      } else {
        // Regular users see their assigned tasks and tasks in their projects
        const userProjects = await Project.find({
          $or: [
            { createdBy: userId },
            { teamMembers: { $in: [userId] } }
          ]
        }).select('_id');

        const projectIds = userProjects.map(p => p._id);
        console.log('User projects:', projectIds.length);

        tasks = await Task.find({
          $or: [
            { assignedTo: userId },
            { projectId: { $in: projectIds } }
          ]
        })
          .populate('assignedTo', 'name email avatar')
          .populate('createdBy', 'name email')
          .populate('projectId', 'name status')
          .sort({ dueDate: 1 });
      }

      console.log(`✅ Retrieved ${tasks.length} tasks for user`);

      // Add detailed logging for today's tasks analysis on server
      console.log('=== TASK SERVICE: SERVER TODAY TASKS ANALYSIS ===');
      const serverNow = new Date();
      const serverTodayString = serverNow.toISOString().split('T')[0];
      
      console.log('Server current time:', serverNow.toISOString());
      console.log('Server today string:', serverTodayString);
      console.log('Server timezone offset:', serverNow.getTimezoneOffset());

      const serverTodayTasks = tasks.filter(task => {
        const taskDate = new Date(task.dueDate);
        const taskDateString = taskDate.toISOString().split('T')[0];
        const isToday = taskDateString === serverTodayString;
        
        console.log(`Server Task "${task.title}":`, {
          dueDate: task.dueDate,
          dueDateParsed: taskDate.toISOString(),
          taskDateString: taskDateString,
          serverTodayString: serverTodayString,
          isToday: isToday
        });
        
        return isToday;
      });

      console.log(`Server today tasks count: ${serverTodayTasks.length}`);
      console.log('Server today tasks:', serverTodayTasks.map(t => ({ title: t.title, dueDate: t.dueDate })));

      // Calculate metrics for each task
      console.log('=== TASK SERVICE: CALCULATING TASK METRICS ===');
      const tasksWithMetrics = tasks.map(task => {
        const taskObj = task.toObject();
        const metrics = this.calculateTaskMetrics(taskObj);
        return {
          ...taskObj,
          ...metrics
        };
      });

      console.log('=== TASK SERVICE: FINAL TASKS WITH METRICS ===');
      console.log('Total tasks with metrics:', tasksWithMetrics.length);
      tasksWithMetrics.forEach((task, index) => {
        console.log(`Task ${index + 1} details:`, {
          id: task._id,
          title: task.title,
          dueDate: task.dueDate,
          dueDateType: typeof task.dueDate,
          status: task.status,
          priority: task.priority,
          assignedTo: task.assignedTo?.name || 'Unknown',
          projectName: task.projectId?.name || 'Unknown',
          alertLevel: task.alertLevel,
          isOverdue: task.isOverdue,
          isDueSoon: task.isDueSoon,
          progress: task.progress
        });
      });

      return tasksWithMetrics;

    } catch (error) {
      console.error('❌ Get user tasks failed:', error.message);
      throw new Error(`Failed to get user tasks: ${error.message}`);
    }
  }

  // Get tasks for a specific project
  static async getProjectTasks(projectId, userId) {
    try {
      console.log('=== TASK SERVICE: GET PROJECT TASKS START ===');
      console.log('Getting tasks for project:', projectId);

      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to this project
      if (user.role !== 'superadmin' && user.role !== 'admin') {
        const hasAccess = project.createdBy.toString() === userId ||
                         project.teamMembers.includes(userId);
        if (!hasAccess) {
          throw new Error('Access denied to this project');
        }
      }

      const tasks = await Task.find({ projectId })
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .populate('projectId', 'name status')
        .sort({ dueDate: 1 });

      // Calculate metrics for each task
      const tasksWithMetrics = tasks.map(task => {
        const taskObj = task.toObject();
        const metrics = this.calculateTaskMetrics(taskObj);
        return {
          ...taskObj,
          ...metrics
        };
      });

      console.log(`✅ Retrieved ${tasks.length} tasks for project with metrics`);
      return tasksWithMetrics;

    } catch (error) {
      console.error('❌ Get project tasks failed:', error.message);
      throw new Error(`Failed to get project tasks: ${error.message}`);
    }
  }

  // Get a specific task by ID
  static async getTaskById(taskId, userId) {
    try {
      console.log('=== TASK SERVICE: GET TASK BY ID START ===');
      console.log('Getting task:', taskId);

      const task = await Task.findById(taskId)
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .populate('projectId', 'name status');

      if (!task) {
        console.log('❌ Task not found with ID:', taskId);
        throw new Error('Task not found');
      }

      console.log('✅ Task found:', {
        id: task._id,
        title: task.title,
        projectId: task.projectId,
        hasProject: !!task.projectId
      });

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to this task
      if (user.role !== 'superadmin' && user.role !== 'admin') {
        // Handle case where project might be null
        if (!task.projectId) {
          console.log('❌ Task has no associated project, checking if user is assignee');
          // If no project, only allow access if user is assigned to the task
          if (task.assignedTo._id.toString() !== userId) {
            throw new Error('Access denied to this task - no project and not assigned');
          }
        } else {
          const project = await Project.findById(task.projectId);
          if (!project) {
            console.log('❌ Project not found for task, checking if user is assignee');
            // If project doesn't exist, only allow access if user is assigned to the task
            if (task.assignedTo._id.toString() !== userId) {
              throw new Error('Access denied to this task - project not found and not assigned');
            }
          } else {
            const hasAccess = project.createdBy.toString() === userId ||
                             project.teamMembers.includes(userId) ||
                             task.assignedTo._id.toString() === userId;
            if (!hasAccess) {
              throw new Error('Access denied to this task');
            }
          }
        }
      }

      // Calculate metrics for the task
      const taskObj = task.toObject();
      const metrics = this.calculateTaskMetrics(taskObj);
      const taskWithMetrics = {
        ...taskObj,
        ...metrics
      };

      console.log('✅ Task retrieved successfully with metrics');
      return taskWithMetrics;

    } catch (error) {
      console.error('❌ Get task by ID failed:', error.message);
      throw new Error(`Failed to get task: ${error.message}`);
    }
  }

  // Create a new task
  static async createTask(projectId, taskData, userId) {
    try {
      console.log('=== TASK SERVICE: CREATE TASK START ===');
      console.log('Creating task for project:', projectId);

      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to create tasks in this project
      if (user.role !== 'superadmin' && user.role !== 'admin') {
        const hasAccess = project.createdBy.toString() === userId ||
                         project.teamMembers.includes(userId);
        if (!hasAccess) {
          throw new Error('Access denied to create tasks in this project');
        }
      }

      // Validate assigned user exists and has access to project
      if (taskData.assignedTo) {
        const assignedUser = await User.findById(taskData.assignedTo);
        if (!assignedUser) {
          throw new Error('Assigned user not found');
        }
      }

      const task = new Task({
        ...taskData,
        projectId,
        createdBy: userId
      });

      const savedTask = await task.save();

      const populatedTask = await Task.findById(savedTask._id)
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .populate('projectId', 'name status');

      // Calculate metrics for the new task
      const taskObj = populatedTask.toObject();
      const metrics = this.calculateTaskMetrics(taskObj);
      const taskWithMetrics = {
        ...taskObj,
        ...metrics
      };

      // Create notification for assigned user
      if (taskData.assignedTo && taskData.assignedTo !== userId) {
        console.log('=== TASK SERVICE: ABOUT TO CREATE NOTIFICATION ===');
        console.log('Calling NotificationService.createTaskNotification with parameters:');
        console.log('Parameter 1 (taskData):', {
          id: populatedTask._id,
          title: populatedTask.title,
          assignedTo: populatedTask.assignedTo
        });
        console.log('Parameter 2 (userId):', taskData.assignedTo);
        console.log('Parameter 2 type:', typeof taskData.assignedTo);
        console.log('Parameter 3 (type):', 'task_created');

        try {
          const notificationResult = await NotificationService.createTaskNotification(
            populatedTask,
            taskData.assignedTo,
            'task_created'
          );
          console.log('✅ Notification creation result:', notificationResult);
        } catch (notificationError) {
          console.error('❌ Notification creation failed:', notificationError.message);
        }
      } else {
        console.log('=== TASK SERVICE: SKIPPING NOTIFICATION ===');
        console.log('Reason: taskData.assignedTo:', taskData.assignedTo);
        console.log('Current userId:', userId);
        console.log('Are they equal?', taskData.assignedTo === userId);
      }

      console.log('✅ Task created successfully with metrics');
      return taskWithMetrics;

    } catch (error) {
      console.error('❌ Create task failed:', error.message);
      throw new Error(`Failed to create task: ${error.message}`);
    }
  }

  // Update a task
  static async updateTask(taskId, updateData, userId) {
    try {
      console.log('=== TASK SERVICE: UPDATE TASK START ===');
      console.log('Updating task:', taskId);

      const task = await Task.findById(taskId);
      if (!task) {
        throw new Error('Task not found');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to update this task
      if (user.role !== 'superadmin' && user.role !== 'admin') {
        const project = await Project.findById(task.projectId);
        const hasAccess = project.createdBy.toString() === userId ||
                         project.teamMembers.includes(userId) ||
                         task.assignedTo.toString() === userId;
        if (!hasAccess) {
          throw new Error('Access denied to update this task');
        }
      }

      // Validate assigned user if being updated
      if (updateData.assignedTo) {
        const assignedUser = await User.findById(updateData.assignedTo);
        if (!assignedUser) {
          throw new Error('Assigned user not found');
        }
      }

      const updatedTask = await Task.findByIdAndUpdate(
        taskId,
        { ...updateData, updatedAt: new Date() },
        { new: true }
      )
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .populate('projectId', 'name status');

      // Calculate metrics for the updated task
      const taskObj = updatedTask.toObject();
      const metrics = this.calculateTaskMetrics(taskObj);
      const taskWithMetrics = {
        ...taskObj,
        ...metrics
      };

      // Create notification if assignee changed
      if (updateData.assignedTo && updateData.assignedTo !== task.assignedTo.toString()) {
        console.log('=== TASK SERVICE: CREATING NOTIFICATION FOR UPDATED TASK ===');
        console.log('Updated task data:', {
          id: updatedTask._id,
          title: updatedTask.title,
          assignedTo: updatedTask.assignedTo
        });
        console.log('New assigned user ID:', updateData.assignedTo);
        console.log('Previous assigned user ID:', task.assignedTo.toString());

        await NotificationService.createTaskNotification(
          updatedTask,
          updateData.assignedTo,
          'task_updated'
        );
      }

      console.log('✅ Task updated successfully with metrics');
      return taskWithMetrics;

    } catch (error) {
      console.error('❌ Update task failed:', error.message);
      throw new Error(`Failed to update task: ${error.message}`);
    }
  }

  // Update task status
  static async updateTaskStatus(taskId, status, userId) {
    try {
      console.log('=== TASK SERVICE: UPDATE TASK STATUS START ===');
      console.log('Updating task status:', taskId, 'to:', status);

      const task = await Task.findById(taskId);
      if (!task) {
        throw new Error('Task not found');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to update this task
      if (user.role !== 'superadmin' && user.role !== 'admin') {
        const project = await Project.findById(task.projectId);
        const hasAccess = project.createdBy.toString() === userId ||
                         project.teamMembers.includes(userId) ||
                         task.assignedTo.toString() === userId;
        if (!hasAccess) {
          throw new Error('Access denied to update this task');
        }
      }

      const updatedTask = await Task.findByIdAndUpdate(
        taskId,
        { status, updatedAt: new Date() },
        { new: true }
      )
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .populate('projectId', 'name status');

      // Calculate metrics for the updated task
      const taskObj = updatedTask.toObject();
      const metrics = this.calculateTaskMetrics(taskObj);
      const taskWithMetrics = {
        ...taskObj,
        ...metrics
      };

      console.log('✅ Task status updated successfully with metrics');
      return taskWithMetrics;

    } catch (error) {
      console.error('❌ Update task status failed:', error.message);
      throw new Error(`Failed to update task status: ${error.message}`);
    }
  }

  // Delete a task
  static async deleteTask(taskId, userId) {
    try {
      console.log('=== TASK SERVICE: DELETE TASK START ===');
      console.log('Deleting task:', taskId);

      const task = await Task.findById(taskId);
      if (!task) {
        throw new Error('Task not found');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to delete this task
      if (user.role !== 'superadmin' && user.role !== 'admin') {
        const project = await Project.findById(task.projectId);
        const hasAccess = project.createdBy.toString() === userId ||
                         project.teamMembers.includes(userId);
        if (!hasAccess) {
          throw new Error('Access denied to delete this task');
        }
      }

      await Task.findByIdAndDelete(taskId);

      console.log('✅ Task deleted successfully');
      return { message: 'Task deleted successfully' };

    } catch (error) {
      console.error('❌ Delete task failed:', error.message);
      throw new Error(`Failed to delete task: ${error.message}`);
    }
  }
}

module.exports = TaskService;