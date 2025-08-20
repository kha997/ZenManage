const express = require('express');
const router = express.Router();
const UserService = require('../services/userService.js');
const requireUser = require('./middleware/auth.js');

// GET /api/users - Get all users (protected route)
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('=== USER ROUTES: GET ALL USERS START ===');
    console.log('Authenticated user:', req.user.email);
    console.log('User role:', req.user.role);

    const users = await UserService.getAll();

    console.log(`✅ Retrieved ${users.length} users`);

    res.status(200).json({
      success: true,
      users: users,
      count: users.length
    });

  } catch (error) {
    console.error('=== USER ROUTES ERROR ===');
    console.error('Get all users failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users',
      error: error.message
    });
  }
});

// POST /api/users - Create a new user (admin only)
router.post('/', requireUser, async (req, res) => {
  try {
    console.log('=== USER ROUTES: CREATE USER START ===');
    console.log('User data:', req.body);
    console.log('Authenticated user:', req.user.email);
    console.log('User role:', req.user.role);

    // Only admin and superadmin can create users
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      console.error('❌ Access denied - User role:', req.user.role);
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only administrators can create users.',
        error: 'Insufficient permissions'
      });
    }

    const user = await UserService.create(req.body);

    console.log('✅ User created successfully:', user.email);

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: user
    });

  } catch (error) {
    console.error('=== USER ROUTES ERROR ===');
    console.error('Create user failed:', error.message);

    const statusCode = error.message.includes('duplicate') || error.message.includes('exists') ? 409 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to create user',
      error: error.message
    });
  }
});

// PUT /api/users/:id - Update a user (admin only)
router.put('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== USER ROUTES: UPDATE USER START ===');
    console.log('User ID:', req.params.id);
    console.log('Update data:', req.body);
    console.log('Authenticated user:', req.user.email);
    console.log('User role:', req.user.role);

    // Only admin and superadmin can update users
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      console.error('❌ Access denied - User role:', req.user.role);
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only administrators can update users.',
        error: 'Insufficient permissions'
      });
    }

    const user = await UserService.updateById(req.params.id, req.body);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'User does not exist'
      });
    }

    console.log('✅ User updated successfully:', user.email);

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: user
    });

  } catch (error) {
    console.error('=== USER ROUTES ERROR ===');
    console.error('Update user failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
});

// DELETE /api/users/:id - Delete a user (admin only)
router.delete('/:id', requireUser, async (req, res) => {
  try {
    console.log('=== USER ROUTES: DELETE USER START ===');
    console.log('User ID:', req.params.id);
    console.log('Authenticated user:', req.user.email);
    console.log('User role:', req.user.role);

    // Only admin and superadmin can delete users
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      console.error('❌ Access denied - User role:', req.user.role);
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only administrators can delete users.',
        error: 'Insufficient permissions'
      });
    }

    // Prevent users from deleting themselves
    if (req.params.id === req.user._id.toString()) {
      console.error('❌ Cannot delete self');
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account',
        error: 'Self-deletion not allowed'
      });
    }

    const user = await UserService.deleteById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'User does not exist'
      });
    }

    console.log('✅ User deleted successfully:', user.email);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      user: user
    });

  } catch (error) {
    console.error('=== USER ROUTES ERROR ===');
    console.error('Delete user failed:', error.message);

    const statusCode = error.message.includes('not found') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
});

module.exports = router;