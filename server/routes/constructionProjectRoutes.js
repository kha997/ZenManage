const express = require('express');
const router = express.Router();
const ConstructionProjectService = require('../services/constructionProjectService.js');
const requireUser = require('./middleware/auth.js');

// GET /api/construction-projects - Get all construction projects (protected route)
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('=== CONSTRUCTION PROJECT ROUTES: GET ALL PROJECTS START ===');
    console.log('Authenticated user:', req.user.email);
    console.log('User role:', req.user.role);

    const projects = await ConstructionProjectService.getAll(req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      projects: projects,
      count: projects.length
    });

  } catch (error) {
    console.error('=== CONSTRUCTION PROJECT ROUTES ERROR ===');
    console.error('Get all construction projects failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve construction projects',
      error: error.message
    });
  }
});

// GET /api/construction-projects/:id - Get construction project by ID (protected route)
router.get('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== CONSTRUCTION PROJECT ROUTES: GET PROJECT BY ID START ===');
    console.log('Project ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const project = await ConstructionProjectService.getById(req.params.id, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      project: project
    });

  } catch (error) {
    console.error('=== CONSTRUCTION PROJECT ROUTES ERROR ===');
    console.error('Get construction project by ID failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve construction project',
      error: error.message
    });
  }
});

// POST /api/construction-projects - Create new construction project (protected route)
router.post('/', requireUser, async (req, res) => {
  try {
    console.log('=== CONSTRUCTION PROJECT ROUTES: CREATE PROJECT START ===');
    console.log('Authenticated user:', req.user.email);
    console.log('Project data:', {
      name: req.body.name,
      location: req.body.location,
      teamMembers: req.body.teamMembers?.length || 0
    });

    // Validate required fields
    const { name, description, location, startDate, endDate } = req.body;

    if (!name || !description || !location || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        error: 'Name, description, location, start date, and end date are required'
      });
    }

    const project = await ConstructionProjectService.create(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Construction project created successfully',
      project: project
    });

  } catch (error) {
    console.error('=== CONSTRUCTION PROJECT ROUTES ERROR ===');
    console.error('Create construction project failed:', error.message);

    res.status(400).json({
      success: false,
      message: 'Failed to create construction project',
      error: error.message
    });
  }
});

// PUT /api/construction-projects/:id - Update construction project (protected route)
router.put('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== CONSTRUCTION PROJECT ROUTES: UPDATE PROJECT START ===');
    console.log('Project ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const project = await ConstructionProjectService.updateById(req.params.id, req.body, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      message: 'Construction project updated successfully',
      project: project
    });

  } catch (error) {
    console.error('=== CONSTRUCTION PROJECT ROUTES ERROR ===');
    console.error('Update construction project failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 400;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to update construction project',
      error: error.message
    });
  }
});

// DELETE /api/construction-projects/:id - Delete construction project (protected route)
router.delete('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== CONSTRUCTION PROJECT ROUTES: DELETE PROJECT START ===');
    console.log('Project ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const project = await ConstructionProjectService.deleteById(req.params.id, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      message: 'Construction project deleted successfully',
      project: project
    });

  } catch (error) {
    console.error('=== CONSTRUCTION PROJECT ROUTES ERROR ===');
    console.error('Delete construction project failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to delete construction project',
      error: error.message
    });
  }
});

module.exports = router;