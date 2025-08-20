const express = require('express');
const router = express.Router();
const MilestoneService = require('../services/milestoneService.js');
const requireUser = require('./middleware/auth.js');

// POST /api/projects/:projectId/milestones - Create milestone (protected route)
router.post('/:projectId/milestones', requireUser, async (req, res) => {
  try {
    console.log('=== MILESTONE ROUTES: CREATE MILESTONE START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);
    console.log('Milestone data:', {
      name: req.body.name,
      amount: req.body.amount,
      dueDate: req.body.dueDate
    });

    // Validate required fields
    const { name, description, dueDate, amount } = req.body;

    if (!name || !description || !dueDate || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        error: 'Name, description, due date, and amount are required'
      });
    }

    const milestone = await MilestoneService.create(
      req.params.projectId,
      req.body,
      req.user._id
    );

    res.status(201).json({
      success: true,
      message: 'Milestone created successfully',
      milestone: milestone
    });

  } catch (error) {
    console.error('=== MILESTONE ROUTES ERROR ===');
    console.error('Create milestone failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 : 400;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to create milestone',
      error: error.message
    });
  }
});

// GET /api/projects/:projectId/milestones - Get milestones for project (protected route)
router.get('/:projectId/milestones', requireUser, async (req, res) => {
  try {
    console.log('=== MILESTONE ROUTES: GET MILESTONES START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);

    const milestones = await MilestoneService.getByProjectId(
      req.params.projectId,
      req.user._id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      milestones: milestones,
      count: milestones.length
    });

  } catch (error) {
    console.error('=== MILESTONE ROUTES ERROR ===');
    console.error('Get milestones failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve milestones',
      error: error.message
    });
  }
});

// PUT /api/projects/:projectId/milestones/:milestoneId/status - Update milestone status (protected route)
router.put('/:projectId/milestones/:milestoneId/status', requireUser, async (req, res) => {
  try {
    console.log('=== MILESTONE ROUTES: UPDATE STATUS START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Milestone ID:', req.params.milestoneId);
    console.log('New status:', req.body.status);
    console.log('Authenticated user:', req.user.email);

    // Validate required fields
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        error: 'Status is required'
      });
    }

    const milestone = await MilestoneService.updateStatus(
      req.params.projectId,
      req.params.milestoneId,
      status,
      req.user._id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      message: 'Milestone status updated successfully',
      milestone: milestone
    });

  } catch (error) {
    console.error('=== MILESTONE ROUTES ERROR ===');
    console.error('Update milestone status failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 :
                      error.message.includes('Invalid status') ? 400 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to update milestone status',
      error: error.message
    });
  }
});

// DELETE /api/projects/:projectId/milestones/:milestoneId - Delete milestone (protected route)
router.delete('/:projectId/milestones/:milestoneId', requireUser, async (req, res) => {
  try {
    console.log('=== MILESTONE ROUTES: DELETE MILESTONE START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Milestone ID:', req.params.milestoneId);
    console.log('Authenticated user:', req.user.email);

    const milestone = await MilestoneService.deleteById(
      req.params.projectId,
      req.params.milestoneId,
      req.user._id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      message: 'Milestone deleted successfully',
      milestone: milestone
    });

  } catch (error) {
    console.error('=== MILESTONE ROUTES ERROR ===');
    console.error('Delete milestone failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to delete milestone',
      error: error.message
    });
  }
});

module.exports = router;