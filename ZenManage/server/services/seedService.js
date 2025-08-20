const User = require('../models/User.js');
const UserService = require('./userService.js');

class SeedService {
  static async seedUsers() {
    try {
      console.log('=== SEED SERVICE: Starting user seeding process ===');

      // Define seed users data
      const seedUserData = [
        {
          name: 'System Administrator',
          email: 'admin@zenmanage.com',
          password: 'admin123456',
          role: 'superadmin'
        },
        {
          name: 'Project Manager',
          email: 'manager@zenmanage.com',
          password: 'manager123456',
          role: 'admin'
        },
        {
          name: 'Regular User',
          email: 'user@zenmanage.com',
          password: 'user123456',
          role: 'user'
        }
      ];

      console.log(`Processing ${seedUserData.length} seed users...`);

      let createdUsers = [];
      let skippedUsers = [];
      let errors = [];

      for (const userData of seedUserData) {
        try {
          console.log(`Checking user: ${userData.email}`);

          // Check if user already exists
          const existingUser = await UserService.getByEmail(userData.email);

          if (existingUser) {
            console.log(`User ${userData.email} already exists, skipping...`);
            skippedUsers.push({
              email: userData.email,
              role: existingUser.role,
              reason: 'Already exists'
            });
            continue;
          }

          // Create new user
          console.log(`Creating user: ${userData.email} with role: ${userData.role}`);
          const newUser = await UserService.create({
            name: userData.name,
            email: userData.email,
            password: userData.password,
            role: userData.role
          });

          console.log(`Successfully created user: ${newUser.email}`);
          createdUsers.push({
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            createdAt: newUser.createdAt
          });

        } catch (error) {
          console.error(`Failed to create user ${userData.email}:`, error.message);
          errors.push({
            email: userData.email,
            error: error.message
          });
        }
      }

      // Get final user count
      const totalUsers = await User.countDocuments();

      const result = {
        success: true,
        message: 'Seeding process completed',
        summary: {
          usersCreated: createdUsers.length,
          usersSkipped: skippedUsers.length,
          errors: errors.length,
          totalUsersInDatabase: totalUsers
        },
        createdUsers,
        skippedUsers,
        errors: errors.length > 0 ? errors : undefined
      };

      console.log('=== SEED SERVICE: Seeding completed ===');
      console.log(`Created: ${createdUsers.length}, Skipped: ${skippedUsers.length}, Errors: ${errors.length}`);

      return result;

    } catch (error) {
      console.error('=== SEED SERVICE ERROR ===');
      console.error('Seeding failed:', error.message);
      throw new Error(`Seeding failed: ${error.message}`);
    }
  }

  static async getAllUsers() {
    try {
      const users = await User.find({}).select('-password -refreshToken');
      return {
        success: true,
        users: users,
        count: users.length
      };
    } catch (error) {
      console.error('Failed to get all users:', error.message);
      throw new Error(`Failed to get users: ${error.message}`);
    }
  }
}

module.exports = SeedService;