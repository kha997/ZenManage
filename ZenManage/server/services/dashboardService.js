const Task = require('../models/Task.js');
const Project = require('../models/Project.js');
const User = require('../models/User.js');
const UserPreference = require('../models/UserPreference.js');
const Comment = require('../models/Comment.js');

class DashboardService {
  static async getUserTasks(userId) {
    try {
      console.log('=== DASHBOARD SERVICE: GET USER TASKS START ===');
      console.log('Getting tasks for user:', userId);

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

      // Calculate task metrics
      const now = new Date();
      
      // ADD THESE LOGS RIGHT HERE
      console.log('=== DASHBOARD SERVICE: TASK DATE ANALYSIS ===');
      console.log('Current server time:', now);
      console.log('Current server date string:', now.toDateString());
      console.log('Total tasks retrieved:', tasks.length);
      
      tasks.forEach((task, index) => {
        const taskDueDate = new Date(task.dueDate);
        console.log(`Server Task ${index + 1}:`, {
          title: task.title,
          dueDate: task.dueDate,
          dueDateString: taskDueDate.toDateString(),
          isToday: taskDueDate.toDateString() === now.toDateString()
        });
      });
      
      const tasksWithMetrics = tasks.map(task => {
        const dueDate = new Date(task.dueDate);
        const timeDiff = dueDate.getTime() - now.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        let alertLevel = 'green'; // On time
        if (daysDiff < 0) {
          alertLevel = 'red'; // Overdue
        } else if (daysDiff <= 3) {
          alertLevel = 'yellow'; // Due soon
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
            progress = 80;
            break;
          case 'completed':
            progress = 100;
            break;
        }

        return {
          ...task.toObject(),
          alertLevel,
          daysDiff,
          progress,
          isOverdue: daysDiff < 0,
          isDueSoon: daysDiff >= 0 && daysDiff <= 3
        };
      });

      console.log(`✅ Retrieved ${tasksWithMetrics.length} tasks with metrics`);
      return tasksWithMetrics;

    } catch (error) {
      console.error('❌ Get user tasks failed:', error.message);
      throw new Error(`Failed to get user tasks: ${error.message}`);
    }
  }

  static async getUserMetrics(userId) {
    try {
      console.log('=== DASHBOARD SERVICE: GET USER METRICS START ===');
      console.log('Getting metrics for user:', userId);

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let taskQuery;
      if (user.role === 'superadmin' || user.role === 'admin') {
        taskQuery = {};
      } else {
        const userProjects = await Project.find({
          $or: [
            { createdBy: userId },
            { teamMembers: { $in: [userId] } }
          ]
        }).select('_id');

        const projectIds = userProjects.map(p => p._id);
        taskQuery = {
          $or: [
            { assignedTo: userId },
            { projectId: { $in: projectIds } }
          ]
        };
      }

      const totalTasks = await Task.countDocuments(taskQuery);
      const completedTasks = await Task.countDocuments({ ...taskQuery, status: 'completed' });
      const inProgressTasks = await Task.countDocuments({ ...taskQuery, status: 'in-progress' });
      const overdueTasks = await Task.countDocuments({ 
        ...taskQuery, 
        dueDate: { $lt: new Date() },
        status: { $ne: 'completed' }
      });

      // Calculate completion rate
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      // Get tasks completed this week
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - 7);
      const tasksCompletedThisWeek = await Task.countDocuments({
        ...taskQuery,
        status: 'completed',
        updatedAt: { $gte: weekStart }
      });

      // Get average completion time (in days)
      const completedTasksWithTime = await Task.find({
        ...taskQuery,
        status: 'completed'
      }).select('createdAt updatedAt');

      let avgCompletionTime = 0;
      if (completedTasksWithTime.length > 0) {
        const totalTime = completedTasksWithTime.reduce((sum, task) => {
          const timeDiff = new Date(task.updatedAt) - new Date(task.createdAt);
          return sum + (timeDiff / (1000 * 3600 * 24)); // Convert to days
        }, 0);
        avgCompletionTime = Math.round(totalTime / completedTasksWithTime.length);
      }

      const metrics = {
        totalTasks,
        completedTasks,
        inProgressTasks,
        overdueTasks,
        completionRate,
        tasksCompletedThisWeek,
        avgCompletionTime,
        productivity: completionRate >= 80 ? 'high' : completionRate >= 60 ? 'medium' : 'low'
      };

      console.log('✅ User metrics calculated:', metrics);
      return metrics;

    } catch (error) {
      console.error('❌ Get user metrics failed:', error.message);
      throw new Error(`Failed to get user metrics: ${error.message}`);
    }
  }

  static async getRecentActivity(userId) {
    try {
      console.log('=== DASHBOARD SERVICE: GET RECENT ACTIVITY START ===');
      console.log('Getting recent activity for user:', userId);

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let projectQuery;
      if (user.role === 'superadmin' || user.role === 'admin') {
        projectQuery = {};
      } else {
        const userProjects = await Project.find({
          $or: [
            { createdBy: userId },
            { teamMembers: { $in: [userId] } }
          ]
        }).select('_id');

        const projectIds = userProjects.map(p => p._id);
        projectQuery = { projectId: { $in: projectIds } };
      }

      // Get recent comments
      const recentComments = await Comment.find(projectQuery)
        .populate('authorId', 'name email avatar')
        .populate('projectId', 'name')
        .populate('taskId', 'title')
        .sort({ createdAt: -1 })
        .limit(10);

      // Get recent task updates
      const recentTaskUpdates = await Task.find({
        updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
      })
        .populate('assignedTo', 'name email avatar')
        .populate('projectId', 'name')
        .sort({ updatedAt: -1 })
        .limit(10);

      // Combine and sort activities
      const activities = [
        ...recentComments.map(comment => ({
          type: 'comment',
          id: comment._id,
          content: comment.content,
          author: comment.authorId,
          project: comment.projectId,
          task: comment.taskId,
          createdAt: comment.createdAt
        })),
        ...recentTaskUpdates.map(task => ({
          type: 'task_update',
          id: task._id,
          content: `Task "${task.title}" was updated`,
          author: task.assignedTo,
          project: task.projectId,
          task: { _id: task._id, title: task.title },
          createdAt: task.updatedAt
        }))
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 15);

      console.log(`✅ Retrieved ${activities.length} recent activities`);
      return activities;

    } catch (error) {
      console.error('❌ Get recent activity failed:', error.message);
      throw new Error(`Failed to get recent activity: ${error.message}`);
    }
  }

  static async getUserPreferences(userId) {
    try {
      console.log('=== DASHBOARD SERVICE: GET USER PREFERENCES START ===');
      console.log('Getting preferences for user:', userId);

      let preferences = await UserPreference.findOne({ userId });
      
      if (!preferences) {
        // Create default preferences
        preferences = new UserPreference({ userId });
        await preferences.save();
        console.log('✅ Created default user preferences');
      }

      console.log('✅ User preferences retrieved');
      return preferences;

    } catch (error) {
      console.error('❌ Get user preferences failed:', error.message);
      throw new Error(`Failed to get user preferences: ${error.message}`);
    }
  }

  static async updateUserPreferences(userId, updateData) {
    try {
      console.log('=== DASHBOARD SERVICE: UPDATE USER PREFERENCES START ===');
      console.log('Updating preferences for user:', userId);

      const preferences = await UserPreference.findOneAndUpdate(
        { userId },
        { ...updateData, updatedAt: new Date() },
        { new: true, upsert: true }
      );

      console.log('✅ User preferences updated');
      return preferences;

    } catch (error) {
      console.error('❌ Update user preferences failed:', error.message);
      throw new Error(`Failed to update user preferences: ${error.message}`);
    }
  }

  static async createComment(commentData, userId) {
    try {
      console.log('=== DASHBOARD SERVICE: CREATE COMMENT START ===');
      console.log('Creating comment by user:', userId);

      const comment = new Comment({
        ...commentData,
        authorId: userId
      });

      const savedComment = await comment.save();
      
      const populatedComment = await Comment.findById(savedComment._id)
        .populate('authorId', 'name email avatar')
        .populate('projectId', 'name')
        .populate('taskId', 'title');

      console.log('✅ Comment created successfully');
      return populatedComment;

    } catch (error) {
      console.error('❌ Create comment failed:', error.message);
      throw new Error(`Failed to create comment: ${error.message}`);
    }
  }
}

module.exports = DashboardService;