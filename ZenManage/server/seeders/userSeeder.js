const mongoose = require('mongoose');
const User = require('../models/User.js');
const UserService = require('../services/userService.js');
require('dotenv').config();

const seedUsers = async () => {
  try {
    console.log('=== USER SEEDER START ===');
    console.log('Starting user seeding process...');

    // Connect to database if not already connected
    if (mongoose.connection.readyState !== 1) {
      console.log('Connecting to database...');
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('Database connected for seeding');
    }

    console.log('=== CHECKING EXISTING USERS ===');
    const existingUsers = await User.find({});
    console.log(`Found ${existingUsers.length} existing users in database`);

    // Define seed users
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

    console.log('=== SEEDING USERS ===');
    let createdCount = 0;
    let skippedCount = 0;

    for (const userData of seedUserData) {
      console.log(`\n--- Processing user: ${userData.email} ---`);
      
      // Check if user already exists
      const existingUser = await UserService.getByEmail(userData.email);
      
      if (existingUser) {
        console.log(`❌ User ${userData.email} already exists, skipping...`);
        console.log(`   Existing user role: ${existingUser.role}`);
        skippedCount++;
        continue;
      }

      try {
        console.log(`✅ Creating user: ${userData.email} with role: ${userData.role}`);
        const newUser = await UserService.create({
          name: userData.name,
          email: userData.email,
          password: userData.password,
          role: userData.role
        });

        console.log(`✅ Successfully created user: ${newUser.email}`);
        console.log(`   User ID: ${newUser._id}`);
        console.log(`   User role: ${newUser.role}`);
        console.log(`   Created at: ${newUser.createdAt}`);
        createdCount++;

      } catch (error) {
        console.error(`❌ Failed to create user ${userData.email}:`, error.message);
      }
    }

    console.log('\n=== SEEDING SUMMARY ===');
    console.log(`✅ Users created: ${createdCount}`);
    console.log(`⏭️  Users skipped (already exist): ${skippedCount}`);
    console.log(`📊 Total seed users processed: ${seedUserData.length}`);

    // Final verification
    console.log('\n=== FINAL VERIFICATION ===');
    const finalUsers = await User.find({});
    console.log(`Total users in database: ${finalUsers.length}`);
    
    console.log('\nAll users in database:');
    finalUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.name}) - ${user.role.toUpperCase()}`);
    });

    // Show seed user credentials
    console.log('\n=== SEED USER CREDENTIALS ===');
    console.log('You can now login with these accounts:');
    console.log('');
    console.log('🔴 SUPERADMIN ACCOUNT:');
    console.log('   Email: admin@zenmanage.com');
    console.log('   Password: admin123456');
    console.log('   Role: superadmin');
    console.log('');
    console.log('🔵 ADMIN ACCOUNT:');
    console.log('   Email: manager@zenmanage.com');
    console.log('   Password: manager123456');
    console.log('   Role: admin');
    console.log('');
    console.log('🟢 USER ACCOUNT:');
    console.log('   Email: user@zenmanage.com');
    console.log('   Password: user123456');
    console.log('   Role: user');
    console.log('');

    console.log('=== USER SEEDER COMPLETE ===');
    return {
      success: true,
      created: createdCount,
      skipped: skippedCount,
      total: finalUsers.length
    };

  } catch (error) {
    console.error('=== USER SEEDER ERROR ===');
    console.error('Seeding failed:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    throw error;
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedUsers()
    .then((result) => {
      console.log('\n🎉 Seeding completed successfully!');
      console.log('Result:', result);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Seeding failed!');
      console.error('Error:', error.message);
      process.exit(1);
    });
}

module.exports = seedUsers;