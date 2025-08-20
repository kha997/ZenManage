const express = require('express');
const router = express.Router();
const TaskService = require('../services/taskService.js');
const requireUser = require('./middleware/auth.js');

// GET /api/tasks/user - Get all tasks for current user across all projects
router.get('/user', requireUser, async (req, res) => {
  try {
    console.log('=== TASK ROUTES: GET USER TASKS START ===');
    console.log('Getting all tasks for user:', req.user.email);

    const tasks = await TaskService.getUserTasks(req.user._id);

    console.log(`✅ Retrieved ${tasks.length} tasks for user`);
    res.status(200).json({
      success: true,
      tasks: tasks
    });

  } catch (error) {
    console.error('❌ Get user tasks failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user tasks',
      error: error.message
    });
  }
});

// GET /api/tasks/project/:projectId - Get tasks for a specific project
router.get('/project/:projectId', requireUser, async (req, res) => {
  try {
    console.log('=== TASK ROUTES: GET PROJECT TASKS START ===');
    console.log('Getting tasks for project:', req.params.projectId);

    const tasks = await TaskService.getProjectTasks(req.params.projectId, req.user._id);

    console.log(`✅ Retrieved ${tasks.length} tasks for project`);
    res.status(200).json({
      success: true,
      tasks: tasks
    });

  } catch (error) {
    console.error('❌ Get project tasks failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve project tasks',
      error: error.message
    });
  }
});

// GET /api/tasks/:taskId - Get a specific task
router.get('/:taskId', requireUser, async (req, res) => {
  try {
    console.log('=== TASK ROUTES: GET TASK START ===');
    console.log('Getting task:', req.params.taskId);

    const task = await TaskService.getTaskById(req.params.taskId, req.user._id);

    console.log('✅ Task retrieved successfully');
    res.status(200).json({
      success: true,
      task: task
    });

  } catch (error) {
    console.error('❌ Get task failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve task',
      error: error.message
    });
  }
});

// POST /api/tasks/project/:projectId - Create a new task
router.post('/project/:projectId', requireUser, async (req, res) => {
  try {
    console.log('=== TASK ROUTES: CREATE TASK START ===');
    console.log('Creating task for project:', req.params.projectId);
    console.log('Task data:', req.body);

    const task = await TaskService.createTask(req.params.projectId, req.body, req.user._id);

    console.log('✅ Task created successfully');
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: task
    });

  } catch (error) {
    console.error('❌ Create task failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to create task',
      error: error.message
    });
  }
});

// PUT /api/tasks/:taskId - Update a task
router.put('/:taskId', requireUser, async (req, res) => {
  try {
    console.log('=== TASK ROUTES: UPDATE TASK START ===');
    console.log('Updating task:', req.params.taskId);
    console.log('Update data:', req.body);

    const task = await TaskService.updateTask(req.params.taskId, req.body, req.user._id);

    console.log('✅ Task updated successfully');
    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: task
    });

  } catch (error) {
    console.error('❌ Update task failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update task',
      error: error.message
    });
  }
});

// PUT /api/tasks/:taskId/status - Update task status
router.put('/:taskId/status', requireUser, async (req, res) => {
  try {
    console.log('=== TASK ROUTES: UPDATE TASK STATUS START ===');
    console.log('Updating task status:', req.params.taskId);
    console.log('New status:', req.body.status);

    const task = await TaskService.updateTaskStatus(req.params.taskId, req.body.status, req.user._id);

    console.log('✅ Task status updated successfully');
    res.status(200).json({
      success: true,
      message: 'Task status updated successfully',
      task: task
    });

  } catch (error) {
    console.error('❌ Update task status failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update task status',
      error: error.message
    });
  }
});

// DELETE /api/tasks/:taskId - Delete a task
router.delete('/:taskId', requireUser, async (req, res) => {
  try {
    console.log('=== TASK ROUTES: DELETE TASK START ===');
    console.log('Deleting task:', req.params.taskId);

    await TaskService.deleteTask(req.params.taskId, req.user._id);

    console.log('✅ Task deleted successfully');
    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });

  } catch (error) {
    console.error('❌ Delete task failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to delete task',
      error: error.message
    });
  }
});

module.exports = router;