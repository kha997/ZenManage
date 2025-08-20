const express = require('express');
const router = express.Router();
const DashboardService = require('../services/dashboardService.js');
const requireUser = require('./middleware/auth.js');

// GET /api/dashboard/tasks - Get user's tasks with detailed info (protected route)
router.get('/tasks', requireUser, async (req, res) => {
  try {
    console.log('=== DASHBOARD ROUTES: GET TASKS START ===');
    console.log('Authenticated user:', req.user.email);

    const tasks = await DashboardService.getUserTasks(req.user._id);

    res.status(200).json({
      success: true,
      tasks: tasks
    });

  } catch (error) {
    console.error('=== DASHBOARD ROUTES ERROR ===');
    console.error('Get dashboard tasks failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard tasks',
      error: error.message
    });
  }
});

// GET /api/dashboard/metrics - Get user performance metrics (protected route)
router.get('/metrics', requireUser, async (req, res) => {
  try {
    console.log('=== DASHBOARD ROUTES: GET METRICS START ===');
    console.log('Authenticated user:', req.user.email);

    const metrics = await DashboardService.getUserMetrics(req.user._id);

    res.status(200).json({
      success: true,
      metrics: metrics
    });

  } catch (error) {
    console.error('=== DASHBOARD ROUTES ERROR ===');
    console.error('Get dashboard metrics failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard metrics',
      error: error.message
    });
  }
});

// GET /api/dashboard/activity - Get recent activity (protected route)
router.get('/activity', requireUser, async (req, res) => {
  try {
    console.log('=== DASHBOARD ROUTES: GET ACTIVITY START ===');
    console.log('Authenticated user:', req.user.email);

    const activities = await DashboardService.getRecentActivity(req.user._id);

    res.status(200).json({
      success: true,
      activities: activities
    });

  } catch (error) {
    console.error('=== DASHBOARD ROUTES ERROR ===');
    console.error('Get dashboard activity failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard activity',
      error: error.message
    });
  }
});

// GET /api/dashboard/preferences - Get user dashboard preferences (protected route)
router.get('/preferences', requireUser, async (req, res) => {
  try {
    console.log('=== DASHBOARD ROUTES: GET PREFERENCES START ===');
    console.log('Authenticated user:', req.user.email);

    const preferences = await DashboardService.getUserPreferences(req.user._id);

    res.status(200).json({
      success: true,
      preferences: preferences
    });

  } catch (error) {
    console.error('=== DASHBOARD ROUTES ERROR ===');
    console.error('Get dashboard preferences failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard preferences',
      error: error.message
    });
  }
});

// PUT /api/dashboard/preferences - Update user dashboard preferences (protected route)
router.put('/preferences', requireUser, async (req, res) => {
  try {
    console.log('=== DASHBOARD ROUTES: UPDATE PREFERENCES START ===');
    console.log('Authenticated user:', req.user.email);
    console.log('Update data:', req.body);

    const preferences = await DashboardService.updateUserPreferences(req.user._id, req.body);

    res.status(200).json({
      success: true,
      message: 'Dashboard preferences updated successfully',
      preferences: preferences
    });

  } catch (error) {
    console.error('=== DASHBOARD ROUTES ERROR ===');
    console.error('Update dashboard preferences failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to update dashboard preferences',
      error: error.message
    });
  }
});

// POST /api/dashboard/comments - Create new comment (protected route)
router.post('/comments', requireUser, async (req, res) => {
  try {
    console.log('=== DASHBOARD ROUTES: CREATE COMMENT START ===');
    console.log('Authenticated user:', req.user.email);
    console.log('Comment data:', req.body);

    const comment = await DashboardService.createComment(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      comment: comment
    });

  } catch (error) {
    console.error('=== DASHBOARD ROUTES ERROR ===');
    console.error('Create comment failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to create comment',
      error: error.message
    });
  }
});

module.exports = router;