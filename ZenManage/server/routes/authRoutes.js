const express = require('express');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const User = require('../models/User.js');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/auth.js');
const requireUser = require('./middleware/auth.js');

const router = express.Router();

// POST /api/auth/login - User login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 1 }).withMessage('Password is required')
], async (req, res) => {
  try {
    console.log('=== AUTH ROUTES: LOGIN START ===');
    console.log('Login request body keys:', Object.keys(req.body));
    console.log('Email:', req.body.email);
    console.log('Password provided:', !!req.body.password);
    console.log('Password length:', req.body.password?.length || 0);

    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;
    console.log('Validated input - Email:', email, 'Password length:', password.length);

    // Find user by email
    console.log('🔍 Looking for user with email:', email);
    const user = await User.findOne({ email: email });
    
    if (!user) {
      console.log('❌ User not found with email:', email);
      console.log('📊 Checking all users in database...');
      
      const allUsers = await User.find({}, 'email name role');
      console.log('All users in database:');
      allUsers.forEach((u, index) => {
        console.log(`  ${index + 1}. ${u.email} (${u.name}) - ${u.role}`);
      });
      
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('✅ User found:', {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      hasPassword: !!user.password
    });

    // Check password
    console.log('🔒 Verifying password...');
    console.log('Stored password hash length:', user.password?.length || 0);
    console.log('Input password length:', password.length);
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('Password validation result:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ Invalid password for user:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('✅ Password validated successfully');

    // Generate tokens
    console.log('🎫 Generating tokens...');
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    
    console.log('Access token generated:', !!accessToken);
    console.log('Refresh token generated:', !!refreshToken);
    console.log('Access token length:', accessToken?.length || 0);
    console.log('Refresh token length:', refreshToken?.length || 0);

    // Update user's refresh token
    user.refreshToken = refreshToken;
    await user.save();
    console.log('✅ User refresh token updated in database');

    // Prepare user data for response (exclude password)
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    console.log('📤 Sending login response with user data:', {
      userId: userData._id,
      email: userData.email,
      role: userData.role
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: userData
    });

  } catch (error) {
    console.error('=== AUTH ROUTES LOGIN ERROR ===');
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);

    res.status(500).json({
      success: false,
      message: 'Internal server error during login',
      error: error.message
    });
  }
});

// POST /api/auth/register - User registration
router.post('/register', [
  body('name').isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('role').optional().isIn(['user', 'admin', 'superadmin']).withMessage('Invalid role')
], async (req, res) => {
  try {
    console.log('=== AUTH ROUTES: REGISTER START ===');
    console.log('Register request body:', {
      name: req.body.name,
      email: req.body.email,
      role: req.body.role,
      passwordLength: req.body.password?.length || 0
    });

    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Registration validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, password, role = 'user' } = req.body;
    console.log('Validated registration data:', { name, email, role });

    // Check if user already exists
    console.log('🔍 Checking if user already exists with email:', email);
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists with email:', email);
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    console.log('✅ Email is available for registration');

    // Hash password
    console.log('🔒 Hashing password...');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('✅ Password hashed successfully');

    // Create new user
    console.log('👤 Creating new user...');
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role
    });

    const savedUser = await newUser.save();
    console.log('✅ User created successfully:', {
      id: savedUser._id,
      email: savedUser.email,
      role: savedUser.role
    });

    // Generate tokens
    console.log('🎫 Generating tokens for new user...');
    const accessToken = generateAccessToken(savedUser);
    
    console.log('Access token generated for new user:', !!accessToken);

    // Prepare user data for response (exclude password)
    const userData = {
      _id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      role: savedUser.role,
      avatar: savedUser.avatar,
      createdAt: savedUser.createdAt,
      updatedAt: savedUser.updatedAt
    };

    console.log('📤 Sending registration response');

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      accessToken,
      user: userData
    });

  } catch (error) {
    console.error('=== AUTH ROUTES REGISTER ERROR ===');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);

    res.status(500).json({
      success: false,
      message: 'Internal server error during registration',
      error: error.message
    });
  }
});

// POST /api/auth/refresh - Refresh access token
router.post('/refresh', async (req, res) => {
  try {
    console.log('=== AUTH ROUTES: REFRESH TOKEN START ===');
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      console.log('❌ No refresh token provided');
      return res.status(401).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    console.log('🔍 Verifying refresh token...');
    const decoded = verifyRefreshToken(refreshToken);
    console.log('✅ Refresh token verified for user:', decoded.email);

    // Find user and verify refresh token
    const user = await User.findById(decoded.userId);
    if (!user || user.refreshToken !== refreshToken) {
      console.log('❌ Invalid refresh token or user not found');
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    console.log('✅ User found and refresh token matches');

    // Generate new access token
    const newAccessToken = generateAccessToken(user);
    console.log('✅ New access token generated');

    res.status(200).json({
      success: true,
      accessToken: newAccessToken
    });

  } catch (error) {
    console.error('=== AUTH ROUTES REFRESH ERROR ===');
    console.error('Error:', error.message);

    res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token',
      error: error.message
    });
  }
});

// POST /api/auth/logout - User logout
router.post('/logout', requireUser, async (req, res) => {
  try {
    console.log('=== AUTH ROUTES: LOGOUT START ===');
    console.log('User logging out:', req.user.email);

    // Clear refresh token from database
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    console.log('✅ Refresh token cleared from database');

    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('=== AUTH ROUTES LOGOUT ERROR ===');
    console.error('Error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Internal server error during logout',
      error: error.message
    });
  }
});

// GET /api/auth/me - Get current user (protected route)
router.get('/me', requireUser, async (req, res) => {
  try {
    console.log('=== AUTH ROUTES: GET CURRENT USER START ===');
    console.log('Getting current user data for:', req.user.email);

    const userData = {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      avatar: req.user.avatar,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt
    };

    console.log('📤 Sending current user data:', {
      userId: userData._id,
      email: userData.email,
      role: userData.role
    });

    res.status(200).json({
      success: true,
      user: userData
    });

  } catch (error) {
    console.error('=== AUTH ROUTES GET CURRENT USER ERROR ===');
    console.error('Error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to get current user',
      error: error.message
    });
  }
});

module.exports = router;