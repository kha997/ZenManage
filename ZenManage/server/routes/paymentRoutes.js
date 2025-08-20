const express = require('express');
const router = express.Router();
const PaymentService = require('../services/paymentService.js');
const requireUser = require('./middleware/auth.js');

// GET /api/projects/:projectId/payments - Get payments for a project (protected route)
router.get('/projects/:projectId/payments', requireUser, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: GET PROJECT PAYMENTS START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);

    const payments = await PaymentService.getByProjectId(
      req.params.projectId,
      req.user._id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      payments: payments
    });

  } catch (error) {
    console.error('=== PAYMENT ROUTES ERROR ===');
    console.error('Get project payments failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve payments',
      error: error.message
    });
  }
});

// POST /api/projects/:projectId/payments - Create payment for a project (protected route)
router.post('/projects/:projectId/payments', requireUser, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: CREATE PAYMENT START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);

    // Validate required fields
    const { amount, description, dueDate, conditions } = req.body;

    if (!amount || !description || !dueDate || !conditions) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        error: 'Amount, description, due date, and conditions are required'
      });
    }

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
    console.error('=== PAYMENT ROUTES ERROR ===');
    console.error('Create payment failed:', error.message);

    res.status(400).json({
      success: false,
      message: 'Failed to create payment',
      error: error.message
    });
  }
});

// GET /api/payments/:id - Get payment by ID (protected route)
router.get('/payments/:id', requireUser, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: GET PAYMENT BY ID START ===');
    console.log('Payment ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const payment = await PaymentService.getById(
      req.params.id,
      req.user._id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      payment: payment
    });

  } catch (error) {
    console.error('=== PAYMENT ROUTES ERROR ===');
    console.error('Get payment by ID failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to retrieve payment',
      error: error.message
    });
  }
});

// PUT /api/payments/:id - Update payment (protected route)
router.put('/payments/:id', requireUser, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: UPDATE PAYMENT START ===');
    console.log('Payment ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const payment = await PaymentService.updateById(
      req.params.id,
      req.body,
      req.user._id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      message: 'Payment updated successfully',
      payment: payment
    });

  } catch (error) {
    console.error('=== PAYMENT ROUTES ERROR ===');
    console.error('Update payment failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 400;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to update payment',
      error: error.message
    });
  }
});

// DELETE /api/payments/:id - Delete payment (protected route)
router.delete('/payments/:id', requireUser, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: DELETE PAYMENT START ===');
    console.log('Payment ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);

    const payment = await PaymentService.deleteById(
      req.params.id,
      req.user._id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      message: 'Payment deleted successfully',
      payment: payment
    });

  } catch (error) {
    console.error('=== PAYMENT ROUTES ERROR ===');
    console.error('Delete payment failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('Access denied') ? 403 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to delete payment',
      error: error.message
    });
  }
});

module.exports = router;