const jwt = require('jsonwebtoken');
const UserService = require('../../services/userService.js');
const { verifyAccessToken } = require('../../utils/auth.js');

const requireUser = async (req, res, next) => {
  try {
    console.log('=== AUTH MIDDLEWARE START ===');
    console.log('Request URL:', req.url);
    console.log('Request method:', req.method);

    const authHeader = req.headers.authorization;
    console.log('Authorization header:', authHeader ? 'EXISTS' : 'MISSING');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No valid authorization header found');
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    console.log('Extracted token length:', token.length);

    console.log('=== VERIFYING JWT TOKEN ===');
    console.log('ACCESS_TOKEN_SECRET exists:', !!process.env.ACCESS_TOKEN_SECRET);

    const decoded = verifyAccessToken(token);
    console.log('=== JWT VERIFICATION SUCCESS ===');
    console.log('Decoded token:', decoded);

    console.log('=== FETCHING USER FROM DATABASE ===');
    
    // Get user ID from token (try both userId and sub fields for compatibility)
    const userId = decoded.userId || decoded.sub;
    console.log('Looking for user with ID:', userId);

    if (!userId) {
      console.log('❌ No user ID found in token');
      return res.status(401).json({
        success: false,
        message: 'Invalid token: no user ID'
      });
    }

    // Use getById to fetch user from database
    const user = await UserService.getById(userId);

    if (!user) {
      console.log('❌ User not found in database');
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('✅ User found in database:', user.email);
    console.log('User role:', user.role);

    // Add user to request object
    req.user = user;
    console.log('=== AUTH MIDDLEWARE SUCCESS ===');
    next();

  } catch (error) {
    console.error('=== AUTH MIDDLEWARE JWT ERROR ===');
    console.error('JWT verification failed:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);

    if (error.name === 'JsonWebTokenError') {
      console.log('Invalid JWT token');
      return res.status(401).json({
        success: false,
        message: 'Invalid access token'
      });
    }

    if (error.name === 'TokenExpiredError') {
      console.log('JWT token expired');
      return res.status(401).json({
        success: false,
        message: 'Access token expired'
      });
    }

    console.log('Unknown JWT error');
    return res.status(401).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

module.exports = requireUser;