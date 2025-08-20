const express = require('express');
const router = express.Router();
const ProjectService = require('../services/projectService.js');
const TaskService = require('../services/taskService.js');
const FileService = require('../services/fileService.js');
const PaymentService = require('../services/paymentService.js');
const MilestoneService = require('../services/milestoneService.js');
const requireUser = require('./middleware/auth.js');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// GET /api/projects - Get all projects (protected route)
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: GET ALL PROJECTS START ===');
    console.log('Authenticated user:', req.user.email);
    console.log('User role:', req.user.role);

    const projects = await ProjectService.getAll(req.user._id);

    res.status(200).json({
      success: true,
      projects: projects
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Get all projects failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve projects',
      error: error.message
    });
  }
});

// GET /api/projects/:id - Get a specific project (protected route)
router.get('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: GET PROJECT BY ID START ===');
    console.log('Project ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const project = await ProjectService.getById(req.params.id, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      project: project
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Get project by ID failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve project',
      error: error.message
    });
  }
});

// POST /api/projects - Create a new project (protected route)
router.post('/', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: CREATE PROJECT START ===');
    console.log('Project data:', req.body);
    console.log('Authenticated user:', req.user.email);

    const project = await ProjectService.create(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project: project
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Create project failed:', error.message);

    const statusCode = error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to create project',
      error: error.message
    });
  }
});

// PUT /api/projects/:id - Update a project (protected route)
router.put('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: UPDATE PROJECT START ===');
    console.log('Project ID:', req.params.id);
    console.log('Update data:', req.body);
    console.log('Authenticated user:', req.user.email);

    const project = await ProjectService.updateById(req.params.id, req.body, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      project: project
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Update project failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to update project',
      error: error.message
    });
  }
});

// DELETE /api/projects/:id - Delete a project (protected route)
router.delete('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: DELETE PROJECT START ===');
    console.log('Project ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const project = await ProjectService.deleteById(req.params.id, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      project: project
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Delete project failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to delete project',
      error: error.message
    });
  }
});

// POST /api/projects/:projectId/tasks - Create a task for a project (protected route)
router.post('/:projectId/tasks', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: CREATE TASK START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Task data:', req.body);
    console.log('Authenticated user:', req.user.email);

    const task = await TaskService.create(req.params.projectId, req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: task
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Create task failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to create task',
      error: error.message
    });
  }
});

// GET /api/projects/:projectId/tasks - Get tasks for a project (protected route)
router.get('/:projectId/tasks', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: GET PROJECT TASKS START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);

    const tasks = await TaskService.getByProjectId(req.params.projectId, req.user._id);

    res.status(200).json({
      success: true,
      tasks: tasks
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Get project tasks failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve tasks',
      error: error.message
    });
  }
});

// POST /api/projects/:projectId/files - Upload a file to a project (protected route)
router.post('/:projectId/files', requireUser, upload.single('file'), async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: UPLOAD FILE START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);
    console.log('File data:', req.file);
    console.log('Form data:', req.body);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const file = await FileService.uploadFile(
      req.params.projectId,
      req.user._id,
      req.file,
      req.body.name,
      req.body.description
    );

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      file: file
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Upload file failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to upload file',
      error: error.message
    });
  }
});

// GET /api/projects/:projectId/files - Get files for a project (protected route)
router.get('/:projectId/files', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: GET PROJECT FILES START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);

    const files = await FileService.getProjectFiles(req.params.projectId, req.user._id);

    res.status(200).json({
      success: true,
      files: files
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Get project files failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve files',
      error: error.message
    });
  }
});

// GET /api/projects/:projectId/payments - Get payments for a project (protected route)
router.get('/:projectId/payments', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: GET PROJECT PAYMENTS START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);

    const payments = await PaymentService.getByProjectId(req.params.projectId, req.user._id);

    res.status(200).json({
      success: true,
      payments: payments
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Get project payments failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve payments',
      error: error.message
    });
  }
});

// POST /api/projects/:projectId/payments - Create a payment for a project (protected route)
router.post('/:projectId/payments', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: CREATE PAYMENT START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Payment data:', req.body);
    console.log('Authenticated user:', req.user.email);

    const paymentData = {
      ...req.body,
      projectId: req.params.projectId
    };

    const payment = await PaymentService.create(paymentData, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Payment created successfully',
      payment: payment
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Create payment failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to create payment',
      error: error.message
    });
  }
});

// GET /api/projects/:projectId/milestones - Get milestones for a project (protected route)
router.get('/:projectId/milestones', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: GET PROJECT MILESTONES START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);

    const milestones = await MilestoneService.getByProjectId(req.params.projectId, req.user._id);

    res.status(200).json({
      success: true,
      milestones: milestones
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Get project milestones failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve milestones',
      error: error.message
    });
  }
});

// POST /api/projects/:projectId/milestones - Create a milestone for a project (protected route)
router.post('/:projectId/milestones', requireUser, async (req, res) => {
  try {
    console.log('=== PROJECT ROUTES: CREATE MILESTONE START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Milestone data:', req.body);
    console.log('Authenticated user:', req.user.email);

    const milestone = await MilestoneService.create(req.params.projectId, req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Milestone created successfully',
      milestone: milestone
    });

  } catch (error) {
    console.error('=== PROJECT ROUTES ERROR ===');
    console.error('Create milestone failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to create milestone',
      error: error.message
    });
  }
});

module.exports = router;