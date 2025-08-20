const express = require('express');
const router = express.Router();
const salesOpportunityService = require('../services/salesOpportunityService');
const auth = require('./middleware/auth');

// GET /api/sales/opportunities - Get all opportunities
router.get('/', auth, async (req, res) => {
  console.log('=== GET /api/sales/opportunities ===');
  console.log('User:', req.user.email, 'Role:', req.user.role);
  console.log('Query params:', req.query);

  try {
    const filters = {
      status: req.query.status,
      priority: req.query.priority,
      assignedTo: req.query.assignedTo,
      minValue: req.query.minValue ? parseFloat(req.query.minValue) : undefined,
      maxValue: req.query.maxValue ? parseFloat(req.query.maxValue) : undefined
    };

    // Remove undefined values
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const opportunities = await salesOpportunityService.getOpportunities(
      req.user._id,
      req.user.role,
      filters
    );

    console.log(`✅ Returning ${opportunities.length} opportunities`);
    res.json({
      success: true,
      opportunities,
      count: opportunities.length
    });
  } catch (error) {
    console.error('❌ Error in GET /api/sales/opportunities:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/sales/opportunities/stats - Get opportunity statistics
router.get('/stats', auth, async (req, res) => {
  console.log('=== GET /api/sales/opportunities/stats ===');
  console.log('User:', req.user.email, 'Role:', req.user.role);

  try {
    const stats = await salesOpportunityService.getOpportunityStats(
      req.user._id,
      req.user.role
    );

    console.log('✅ Stats retrieved successfully');
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('❌ Error in GET /api/sales/opportunities/stats:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/sales/opportunities/:id - Get specific opportunity
router.get('/:id', auth, async (req, res) => {
  console.log('=== GET /api/sales/opportunities/:id ===');
  console.log('Opportunity ID:', req.params.id);
  console.log('User:', req.user.email, 'Role:', req.user.role);

  try {
    const opportunity = await salesOpportunityService.getOpportunityById(
      req.params.id,
      req.user._id,
      req.user.role
    );

    console.log('✅ Opportunity retrieved successfully');
    res.json({
      success: true,
      opportunity
    });
  } catch (error) {
    console.error('❌ Error in GET /api/sales/opportunities/:id:', error.message);
    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/sales/opportunities - Create new opportunity
router.post('/', auth, async (req, res) => {
  console.log('=== POST /api/sales/opportunities ===');
  console.log('User:', req.user.email, 'Role:', req.user.role);
  console.log('Request body:', req.body);

  try {
    const opportunity = await salesOpportunityService.createOpportunity(
      req.body,
      req.user._id
    );

    console.log('✅ Opportunity created successfully');
    res.status(201).json({
      success: true,
      message: 'Sales opportunity created successfully',
      opportunity
    });
  } catch (error) {
    console.error('❌ Error in POST /api/sales/opportunities:', error.message);
    const statusCode = error.name === 'ValidationError' ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/sales/opportunities/:id - Update opportunity
router.put('/:id', auth, async (req, res) => {
  console.log('=== PUT /api/sales/opportunities/:id ===');
  console.log('Opportunity ID:', req.params.id);
  console.log('User:', req.user.email, 'Role:', req.user.role);
  console.log('Update data:', req.body);

  try {
    const opportunity = await salesOpportunityService.updateOpportunity(
      req.params.id,
      req.body,
      req.user._id,
      req.user.role
    );

    console.log('✅ Opportunity updated successfully');
    res.json({
      success: true,
      message: 'Sales opportunity updated successfully',
      opportunity
    });
  } catch (error) {
    console.error('❌ Error in PUT /api/sales/opportunities/:id:', error.message);
    const statusCode = error.message.includes('not found') ? 404 : 
                      error.name === 'ValidationError' ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/sales/opportunities/:id - Delete opportunity
router.delete('/:id', auth, async (req, res) => {
  console.log('=== DELETE /api/sales/opportunities/:id ===');
  console.log('Opportunity ID:', req.params.id);
  console.log('User:', req.user.email, 'Role:', req.user.role);

  try {
    const opportunity = await salesOpportunityService.deleteOpportunity(
      req.params.id,
      req.user._id,
      req.user.role
    );

    console.log('✅ Opportunity deleted successfully');
    res.json({
      success: true,
      message: 'Sales opportunity deleted successfully',
      opportunity
    });
  } catch (error) {
    console.error('❌ Error in DELETE /api/sales/opportunities/:id:', error.message);
    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;