import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { auth } from '../middleware/auth';
import { adminAuth } from '../middleware/adminAuth';

const router = express.Router();

// Get all users (admin only)
router.get('/', auth, adminAuth, async (req, res) => {
  try {
    console.log('=== GET ALL USERS REQUEST ===');
    console.log('Requested by user:', req.user?.email);
    console.log('User role:', req.user?.role);

    const users = await User.find({}, '-password').sort({ createdAt: -1 });
    
    console.log('✅ Users fetched successfully');
    console.log('Total users found:', users.length);
    console.log('Users:', users.map(u => ({ id: u._id, name: u.name, email: u.email, role: u.role })));

    res.json({ users });
  } catch (error) {
    console.error('❌ Failed to fetch users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/:id', auth, async (req, res) => {
  try {
    console.log('=== GET USER BY ID REQUEST ===');
    console.log('User ID requested:', req.params.id);
    console.log('Requested by user:', req.user?.email);

    const user = await User.findById(req.params.id, '-password');
    
    if (!user) {
      console.error('❌ User not found:', req.params.id);
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('✅ User fetched successfully:', user.email);
    res.json({ user });
  } catch (error) {
    console.error('❌ Failed to fetch user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create new user (admin only)
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    console.log('=== CREATE USER REQUEST ===');
    console.log('Request body:', { ...req.body, password: '[HIDDEN]' });
    console.log('Created by user:', req.user?.email);

    const { name, email, password, role = 'user' } = req.body;

    // Validation
    if (!name || !email || !password) {
      console.error('❌ Validation failed - missing required fields');
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      console.error('❌ Validation failed - password too short');
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.error('❌ User already exists:', email);
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    console.log('🔐 Hashing password...');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: role
    });

    await user.save();

    console.log('✅ User created successfully:', user.email);
    console.log('User details:', { id: user._id, name: user.name, email: user.email, role: user.role });

    // Return user without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    res.status(201).json({ user: userResponse });
  } catch (error) {
    console.error('❌ Failed to create user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user (admin only or own profile)
router.put('/:id', auth, async (req, res) => {
  try {
    console.log('=== UPDATE USER REQUEST ===');
    console.log('User ID to update:', req.params.id);
    console.log('Update data:', { ...req.body, password: req.body.password ? '[HIDDEN]' : undefined });
    console.log('Updated by user:', req.user?.email);

    const { name, email, role, password } = req.body;
    const userId = req.params.id;

    // Check if user can update this profile
    const isOwnProfile = req.user?._id.toString() === userId;
    const isAdmin = req.user?.role === 'admin' || req.user?.role === 'superadmin';

    if (!isOwnProfile && !isAdmin) {
      console.error('❌ Unauthorized - cannot update other user profile');
      return res.status(403).json({ error: 'You can only update your own profile' });
    }

    // Find user to update
    const user = await User.findById(userId);
    if (!user) {
      console.error('❌ User not found:', userId);
      return res.status(404).json({ error: 'User not found' });
    }

    // Prepare update data
    const updateData: any = {};
    
    if (name) updateData.name = name.trim();
    if (email) {
      // Check if email is already taken by another user
      const existingUser = await User.findOne({ 
        email: email.toLowerCase(), 
        _id: { $ne: userId } 
      });
      if (existingUser) {
        console.error('❌ Email already taken:', email);
        return res.status(400).json({ error: 'Email is already taken' });
      }
      updateData.email = email.toLowerCase().trim();
    }

    // Only admins can update roles
    if (role && isAdmin) {
      updateData.role = role;
    }

    // Hash new password if provided
    if (password) {
      if (password.length < 6) {
        console.error('❌ Validation failed - password too short');
        return res.status(400).json({ error: 'Password must be at least 6 characters long' });
      }
      console.log('🔐 Hashing new password...');
      updateData.password = await bcrypt.hash(password, 10);
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, select: '-password' }
    );

    console.log('✅ User updated successfully:', updatedUser?.email);
    console.log('Updated fields:', Object.keys(updateData));

    res.json({ user: updatedUser });
  } catch (error) {
    console.error('❌ Failed to update user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user (admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    console.log('=== DELETE USER REQUEST ===');
    console.log('User ID to delete:', req.params.id);
    console.log('Deleted by user:', req.user?.email);

    const userId = req.params.id;

    // Prevent deleting own account
    if (req.user?._id.toString() === userId) {
      console.error('❌ Cannot delete own account');
      return res.status(400).json({ error: 'You cannot delete your own account' });
    }

    // Find and delete user
    const user = await User.findById(userId);
    if (!user) {
      console.error('❌ User not found:', userId);
      return res.status(404).json({ error: 'User not found' });
    }

    await User.findByIdAndDelete(userId);

    console.log('✅ User deleted successfully:', user.email);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('❌ Failed to delete user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get users for assignment (all authenticated users can see this)
router.get('/assignment/list', auth, async (req, res) => {
  try {
    console.log('=== GET USERS FOR ASSIGNMENT REQUEST ===');
    console.log('Requested by user:', req.user?.email);

    const users = await User.find({}, 'name email role').sort({ name: 1 });
    
    console.log('✅ Users for assignment fetched successfully');
    console.log('Total users available for assignment:', users.length);
    console.log('Users:', users.map(u => ({ id: u._id, name: u.name, email: u.email, role: u.role })));

    res.json({ users });
  } catch (error) {
    console.error('❌ Failed to fetch users for assignment:', error);
    res.status(500).json({ error: 'Failed to fetch users for assignment' });
  }
});

export default router;