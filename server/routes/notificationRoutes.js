const express = require('express');
const router = express.Router();
const NotificationService = require('../services/notificationService.js');
const requireUser = require('./middleware/auth.js');

// GET /api/notifications - Get user notifications (protected route)
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('=== NOTIFICATION ROUTES: GET NOTIFICATIONS START ===');
    console.log('Authenticated user:', req.user.email);

    const limit = parseInt(req.query.limit) || 50;
    const notifications = await NotificationService.getByUserId(req.user._id, limit);

    res.status(200).json({
      success: true,
      notifications: notifications,
      count: notifications.length
    });

  } catch (error) {
    console.error('=== NOTIFICATION ROUTES ERROR ===');
    console.error('Get notifications failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications',
      error: error.message
    });
  }
});

// GET /api/notifications/unread-count - Get unread notifications count (protected route)
router.get('/unread-count', requireUser, async (req, res) => {
  try {
    console.log('=== NOTIFICATION ROUTES: GET UNREAD COUNT START ===');
    console.log('Authenticated user:', req.user.email);

    const count = await NotificationService.getUnreadCount(req.user._id);

    res.status(200).json({
      success: true,
      unreadCount: count
    });

  } catch (error) {
    console.error('=== NOTIFICATION ROUTES ERROR ===');
    console.error('Get unread count failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve unread count',
      error: error.message
    });
  }
});

// PUT /api/notifications/:id/read - Mark notification as read (protected route)
router.put('/:id/read', requireUser, async (req, res) => {
  try {
    console.log('=== NOTIFICATION ROUTES: MARK AS READ START ===');
    console.log('Notification ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const notification = await NotificationService.markAsRead(req.params.id, req.user._id);

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      notification: notification
    });

  } catch (error) {
    console.error('=== NOTIFICATION ROUTES ERROR ===');
    console.error('Mark as read failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to mark notification as read',
      error: error.message
    });
  }
});

// DELETE /api/notifications/:id - Delete notification (protected route)
router.delete('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== NOTIFICATION ROUTES: DELETE NOTIFICATION START ===');
    console.log('Notification ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const notification = await NotificationService.deleteById(req.params.id, req.user._id);

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully',
      notification: notification
    });

  } catch (error) {
    console.error('=== NOTIFICATION ROUTES ERROR ===');
    console.error('Delete notification failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to delete notification',
      error: error.message
    });
  }
});

module.exports = router;