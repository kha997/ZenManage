const express = require('express');
const router = express.Router();
const QualityInspectionService = require('../services/qualityInspectionService.js');
const requireUser = require('./middleware/auth.js');

// GET /api/quality-inspections - Get all quality inspections (protected route)
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('=== QUALITY INSPECTION ROUTES: GET ALL INSPECTIONS START ===');
    console.log('Authenticated user:', req.user.email);
    console.log('User role:', req.user.role);

    const inspections = await QualityInspectionService.getAll(req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      inspections: inspections,
      count: inspections.length
    });

  } catch (error) {
    console.error('=== QUALITY INSPECTION ROUTES ERROR ===');
    console.error('Get all quality inspections failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve quality inspections',
      error: error.message
    });
  }
});

// GET /api/quality-inspections/:id - Get quality inspection by ID (protected route)
router.get('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== QUALITY INSPECTION ROUTES: GET INSPECTION BY ID START ===');
    console.log('Inspection ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const inspection = await QualityInspectionService.getById(req.params.id, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      inspection: inspection
    });

  } catch (error) {
    console.error('=== QUALITY INSPECTION ROUTES ERROR ===');
    console.error('Get quality inspection by ID failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve quality inspection',
      error: error.message
    });
  }
});

// POST /api/quality-inspections - Create new quality inspection (protected route)
router.post('/', requireUser, async (req, res) => {
  try {
    console.log('=== QUALITY INSPECTION ROUTES: CREATE INSPECTION START ===');
    console.log('Authenticated user:', req.user.email);
    console.log('Inspection data:', {
      title: req.body.title,
      productName: req.body.productDetails?.name,
      inspector: req.body.inspector
    });

    // Validate required fields
    const { title, description, productDetails, inspector, scheduledDate } = req.body;

    if (!title || !description || !productDetails || !inspector || !scheduledDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        error: 'Title, description, product details, inspector, and scheduled date are required'
      });
    }

    if (!productDetails.name || !productDetails.category) {
      return res.status(400).json({
        success: false,
        message: 'Missing required product details',
        error: 'Product name and category are required'
      });
    }

    const inspection = await QualityInspectionService.create(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Quality inspection created successfully',
      inspection: inspection
    });

  } catch (error) {
    console.error('=== QUALITY INSPECTION ROUTES ERROR ===');
    console.error('Create quality inspection failed:', error.message);

    res.status(400).json({
      success: false,
      message: 'Failed to create quality inspection',
      error: error.message
    });
  }
});

// PUT /api/quality-inspections/:id - Update quality inspection (protected route)
router.put('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== QUALITY INSPECTION ROUTES: UPDATE INSPECTION START ===');
    console.log('Inspection ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const inspection = await QualityInspectionService.updateById(req.params.id, req.body, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      message: 'Quality inspection updated successfully',
      inspection: inspection
    });

  } catch (error) {
    console.error('=== QUALITY INSPECTION ROUTES ERROR ===');
    console.error('Update quality inspection failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 400;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to update quality inspection',
      error: error.message
    });
  }
});

// DELETE /api/quality-inspections/:id - Delete quality inspection (protected route)
router.delete('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== QUALITY INSPECTION ROUTES: DELETE INSPECTION START ===');
    console.log('Inspection ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const inspection = await QualityInspectionService.deleteById(req.params.id, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      message: 'Quality inspection deleted successfully',
      inspection: inspection
    });

  } catch (error) {
    console.error('=== QUALITY INSPECTION ROUTES ERROR ===');
    console.error('Delete quality inspection failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to delete quality inspection',
      error: error.message
    });
  }
});

module.exports = router;