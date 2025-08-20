const express = require('express');
const router = express.Router();
const SeedService = require('../services/seedService.js');

// POST /api/seed - Run database seeding
router.post('/', async (req, res) => {
  try {
    console.log('=== SEED ENDPOINT: POST /api/seed called ===');
    console.log('Request IP:', req.ip);
    console.log('Request timestamp:', new Date().toISOString());

    const result = await SeedService.seedUsers();

    console.log('=== SEED ENDPOINT: Seeding successful ===');
    console.log('Response summary:', result.summary);

    res.status(200).json(result);

  } catch (error) {
    console.error('=== SEED ENDPOINT ERROR ===');
    console.error('Seeding endpoint failed:', error.message);
    console.error('Error stack:', error.stack);

    res.status(500).json({
      success: false,
      message: 'Database seeding failed',
      error: error.message
    });
  }
});

// GET /api/seed/users - Get all users (for verification)
router.get('/users', async (req, res) => {
  try {
    console.log('=== SEED ENDPOINT: GET /api/seed/users called ===');

    const result = await SeedService.getAllUsers();

    console.log(`=== SEED ENDPOINT: Retrieved ${result.count} users ===`);

    res.status(200).json(result);

  } catch (error) {
    console.error('=== SEED ENDPOINT ERROR ===');
    console.error('Get users endpoint failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users',
      error: error.message
    });
  }
});

module.exports = router;