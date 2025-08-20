const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Project = require('../models/Project');
const auth = require('../middleware/auth');

console.log('=== PAYMENT ROUTES LOADED ===');

// Get all payments for a project
router.get('/:projectId', auth, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: GET PAYMENTS START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);

    const { projectId } = req.params;

    // Verify project exists and user has access
    const project = await Project.findById(projectId);
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user has access to this project
    const hasAccess = project.createdBy.toString() === req.user.userId ||
                     project.teamMembers.some(member => member.toString() === req.user.userId) ||
                     req.user.role === 'admin' ||
                     req.user.role === 'superadmin';

    if (!hasAccess) {
      console.log('❌ Access denied for user:', req.user.email);
      return res.status(403).json({ error: 'Access denied' });
    }

    const payments = await Payment.find({ projectId }).sort({ createdAt: -1 });
    console.log('✅ Retrieved payments:', payments.length);

    res.json({ payments });
  } catch (error) {
    console.error('❌ Error getting payments:', error);
    res.status(500).json({ error: 'Failed to get payments' });
  }
});

// Create a new payment
router.post('/:projectId', auth, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: CREATE PAYMENT START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Authenticated user:', req.user.email);
    console.log('Payment data:', req.body);

    const { projectId } = req.params;
    const { amount, description, dueDate, conditions } = req.body;

    // Validate required fields
    if (!amount || !description || !dueDate || !conditions) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Verify project exists and user has access
    const project = await Project.findById(projectId);
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user has access to create payments for this project
    const hasAccess = project.createdBy.toString() === req.user.userId ||
                     req.user.role === 'admin' ||
                     req.user.role === 'superadmin';

    if (!hasAccess) {
      console.log('❌ Access denied for user:', req.user.email);
      return res.status(403).json({ error: 'Access denied' });
    }

    // Validate amount
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      console.log('❌ Invalid amount:', amount);
      return res.status(400).json({ error: 'Amount must be a positive number' });
    }

    // Validate due date
    const parsedDueDate = new Date(dueDate);
    if (isNaN(parsedDueDate.getTime())) {
      console.log('❌ Invalid due date:', dueDate);
      return res.status(400).json({ error: 'Invalid due date' });
    }

    const payment = new Payment({
      projectId,
      amount: numericAmount,
      description: description.trim(),
      dueDate: parsedDueDate,
      conditions: conditions.trim(),
      status: 'pending',
      createdBy: req.user.userId
    });

    await payment.save();
    console.log('✅ Payment created successfully:', payment._id);

    res.status(201).json({ payment });
  } catch (error) {
    console.error('❌ Error creating payment:', error);
    res.status(500).json({ error: 'Failed to create payment' });
  }
});

// Update payment status
router.patch('/:projectId/:paymentId/status', auth, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: UPDATE PAYMENT STATUS START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Payment ID:', req.params.paymentId);
    console.log('Authenticated user:', req.user.email);
    console.log('Status update:', req.body);

    const { projectId, paymentId } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'paid', 'overdue'];
    if (!status || !validStatuses.includes(status)) {
      console.log('❌ Invalid status:', status);
      return res.status(400).json({ error: 'Invalid status. Must be one of: pending, paid, overdue' });
    }

    // Verify project exists and user has access
    const project = await Project.findById(projectId);
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user has access to update payments for this project
    const hasAccess = project.createdBy.toString() === req.user.userId ||
                     req.user.role === 'admin' ||
                     req.user.role === 'superadmin';

    if (!hasAccess) {
      console.log('❌ Access denied for user:', req.user.email);
      return res.status(403).json({ error: 'Access denied' });
    }

    const payment = await Payment.findOne({ _id: paymentId, projectId });
    if (!payment) {
      console.log('❌ Payment not found:', paymentId);
      return res.status(404).json({ error: 'Payment not found' });
    }

    payment.status = status;
    if (status === 'paid') {
      payment.paidAt = new Date();
    }

    await payment.save();
    console.log('✅ Payment status updated successfully:', paymentId);

    res.json({ payment });
  } catch (error) {
    console.error('❌ Error updating payment status:', error);
    res.status(500).json({ error: 'Failed to update payment status' });
  }
});

// Delete a payment
router.delete('/:projectId/:paymentId', auth, async (req, res) => {
  try {
    console.log('=== PAYMENT ROUTES: DELETE PAYMENT START ===');
    console.log('Project ID:', req.params.projectId);
    console.log('Payment ID:', req.params.paymentId);
    console.log('Authenticated user:', req.user.email);

    const { projectId, paymentId } = req.params;

    // Verify project exists and user has access
    const project = await Project.findById(projectId);
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user has access to delete payments for this project
    const hasAccess = project.createdBy.toString() === req.user.userId ||
                     req.user.role === 'admin' ||
                     req.user.role === 'superadmin';

    if (!hasAccess) {
      console.log('❌ Access denied for user:', req.user.email);
      return res.status(403).json({ error: 'Access denied' });
    }

    const payment = await Payment.findOne({ _id: paymentId, projectId });
    if (!payment) {
      console.log('❌ Payment not found:', paymentId);
      return res.status(404).json({ error: 'Payment not found' });
    }

    await Payment.findByIdAndDelete(paymentId);
    console.log('✅ Payment deleted successfully:', paymentId);

    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting payment:', error);
    res.status(500).json({ error: 'Failed to delete payment' });
  }
});

module.exports = router;