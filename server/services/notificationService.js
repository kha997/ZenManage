const Notification = require('../models/Notification.js');
const User = require('../models/User.js');

class NotificationService {
  static async create(notificationData) {
    try {
      console.log('=== NOTIFICATION SERVICE CREATE START ===');
      console.log('Creating notification:', {
        userId: notificationData.userId,
        title: notificationData.title,
        type: notificationData.type
      });

      // Validate userId is a valid ObjectId format
      if (!notificationData.userId || typeof notificationData.userId !== 'string' || notificationData.userId.length !== 24) {
        console.error('❌ Invalid userId format for notification:', notificationData.userId);
        throw new Error(`Invalid userId format: ${notificationData.userId}`);
      }

      // Verify user exists
      const user = await User.findById(notificationData.userId);
      if (!user) {
        console.error('❌ User not found for notification:', notificationData.userId);
        throw new Error('User not found');
      }

      console.log('✅ User found for notification:', user.email);

      const notification = new Notification(notificationData);
      const savedNotification = await notification.save();

      console.log('✅ Notification created successfully:', savedNotification._id);
      console.log('Notification details:', {
        id: savedNotification._id,
        userId: savedNotification.userId,
        title: savedNotification.title,
        message: savedNotification.message,
        type: savedNotification.type,
        read: savedNotification.read
      });

      return savedNotification;
    } catch (error) {
      console.error('❌ Notification creation failed:', error.message);
      console.error('Error stack:', error.stack);
      throw new Error(`Failed to create notification: ${error.message}`);
    }
  }

  static async getByUserId(userId, limit = 50) {
    try {
      console.log('=== NOTIFICATION SERVICE GET BY USER ID START ===');
      console.log('Getting notifications for user:', userId);

      const notifications = await Notification.find({ userId: userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('userId', 'name email');

      console.log(`✅ Retrieved ${notifications.length} notifications for user`);
      console.log('Notifications summary:');
      notifications.forEach((notif, index) => {
        console.log(`  ${index + 1}. ${notif.title} - ${notif.read ? 'READ' : 'UNREAD'} - ${notif.createdAt}`);
      });

      return notifications;
    } catch (error) {
      console.error('❌ Get notifications by user ID failed:', error.message);
      console.error('Error stack:', error.stack);
      throw new Error(`Failed to get notifications: ${error.message}`);
    }
  }

  static async markAsRead(notificationId, userId) {
    try {
      console.log('=== NOTIFICATION SERVICE MARK AS READ START ===');
      console.log('Marking notification as read:', notificationId);

      const notification = await Notification.findOne({
        _id: notificationId,
        userId: userId
      });

      if (!notification) {
        throw new Error('Notification not found or access denied');
      }

      if (notification.read) {
        console.log('Notification already marked as read');
        return notification;
      }

      notification.read = true;
      const updatedNotification = await notification.save();

      console.log('✅ Notification marked as read successfully');
      return updatedNotification;
    } catch (error) {
      console.error('❌ Mark notification as read failed:', error.message);
      console.error('Error stack:', error.stack);
      throw new Error(`Failed to mark notification as read: ${error.message}`);
    }
  }

  static async deleteById(notificationId, userId) {
    try {
      console.log('=== NOTIFICATION SERVICE DELETE BY ID START ===');
      console.log('Deleting notification:', notificationId);

      const notification = await Notification.findOne({
        _id: notificationId,
        userId: userId
      });

      if (!notification) {
        throw new Error('Notification not found or access denied');
      }

      await Notification.findByIdAndDelete(notificationId);

      console.log('✅ Notification deleted successfully');
      return notification;
    } catch (error) {
      console.error('❌ Delete notification failed:', error.message);
      console.error('Error stack:', error.stack);
      throw new Error(`Failed to delete notification: ${error.message}`);
    }
  }

  static async createTaskNotification(taskData, userId, type = 'task_created') {
    try {
      console.log('=== NOTIFICATION SERVICE CREATE TASK NOTIFICATION START ===');
      console.log('Creating task notification:', type);
      console.log('Task data received:', {
        id: taskData._id || taskData.id,
        title: taskData.title,
        assignedTo: taskData.assignedTo
      });
      console.log('Target user ID received:', userId);
      console.log('User ID type:', typeof userId);
      console.log('User ID value:', userId);
      console.log('Notification type received:', type);

      // Validate userId is a valid ObjectId format
      if (!userId || typeof userId !== 'string' || userId.length !== 24) {
        console.error('❌ Invalid userId format for notification:', userId);
        throw new Error(`Invalid userId format: ${userId}`);
      }

      // Additional validation to check if userId is not a notification type string
      const invalidUserIds = ['task_assigned', 'task_created', 'task_updated', 'task_deadline_approaching', 'task_overdue'];
      if (invalidUserIds.includes(userId)) {
        console.error('❌ UserId appears to be a notification type instead of user ID:', userId);
        throw new Error(`Invalid userId - appears to be notification type: ${userId}`);
      }

      let title, message, notificationType;

      switch (type) {
        case 'task_created':
          title = 'New task assigned';
          message = `You have been assigned to the task "${taskData.title}"`;
          notificationType = 'info';
          break;
        case 'task_updated':
          title = 'Task updated';
          message = `The task "${taskData.title}" has been updated`;
          notificationType = 'info';
          break;
        case 'task_deadline_approaching':
          title = 'Task deadline approaching';
          message = `Your task "${taskData.title}" is due soon`;
          notificationType = 'warning';
          break;
        case 'task_overdue':
          title = 'Task overdue';
          message = `Your task "${taskData.title}" is overdue`;
          notificationType = 'error';
          break;
        default:
          title = 'Task notification';
          message = `Task "${taskData.title}" has been updated`;
          notificationType = 'info';
      }

      console.log('Notification content prepared:', {
        title,
        message,
        type: notificationType
      });

      const notificationData = {
        userId: userId,
        title: title,
        message: message,
        type: notificationType,
        relatedEntityType: 'task',
        relatedEntityId: taskData._id || taskData.id
      };

      console.log('Final notification data to create:', notificationData);

      const result = await this.create(notificationData);
      console.log('✅ Task notification created successfully:', result._id);
      return result;
    } catch (error) {
      console.error('❌ Create task notification failed:', error.message);
      console.error('Error stack:', error.stack);
      // Don't throw error here to prevent breaking task operations
      console.error('Task notification creation failed, but continuing with task operation');
      return null;
    }
  }

  static async createFileUploadNotification(fileData, userId) {
    try {
      console.log('=== NOTIFICATION SERVICE CREATE FILE UPLOAD NOTIFICATION START ===');
      console.log('Creating file upload notification');
      console.log('File data:', {
        id: fileData._id,
        name: fileData.name,
        projectId: fileData.projectId,
        projectName: fileData.projectName
      });
      console.log('Target user ID:', userId);

      // Validate userId is a valid ObjectId format
      if (!userId || typeof userId !== 'string' || userId.length !== 24) {
        console.error('❌ Invalid userId format for file notification:', userId);
        throw new Error(`Invalid userId format: ${userId}`);
      }

      const title = 'File uploaded successfully';
      const message = `File "${fileData.name}" has been uploaded to project "${fileData.projectName || 'Unknown Project'}"`;
      const notificationType = 'success';

      console.log('Notification content:', {
        title,
        message,
        type: notificationType
      });

      const notificationData = {
        userId: userId,
        title: title,
        message: message,
        type: notificationType,
        relatedEntityType: 'file',
        relatedEntityId: fileData._id
      };

      console.log('Final notification data:', notificationData);

      const result = await this.create(notificationData);
      console.log('✅ File upload notification created successfully:', result._id);
      return result;
    } catch (error) {
      console.error('❌ Create file upload notification failed:', error.message);
      console.error('Error stack:', error.stack);
      // Don't throw error here to prevent breaking file operations
      console.error('File upload notification creation failed, but continuing with file operation');
      return null;
    }
  }

  static async getUnreadCount(userId) {
    try {
      console.log('=== NOTIFICATION SERVICE GET UNREAD COUNT START ===');
      console.log('Getting unread count for user:', userId);

      const count = await Notification.countDocuments({
        userId: userId,
        read: false
      });

      console.log(`✅ Unread notifications count: ${count}`);
      return count;
    } catch (error) {
      console.error('❌ Get unread count failed:', error.message);
      console.error('Error stack:', error.stack);
      throw new Error(`Failed to get unread count: ${error.message}`);
    }
  }
}

module.exports = NotificationService;