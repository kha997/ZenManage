const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Simple User schema for this script
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastLoginAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  avatar: { type: String, default: null },
  refreshToken: String
});

const User = mongoose.model('User', userSchema);

async function createTestUsers() {
  try {
    console.log('=== CREATING TEST USERS SCRIPT ===');
    console.log('Connecting to MongoDB...');
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ZenManage');
    console.log('✅ Connected to MongoDB');

    const testUsers = [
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

    console.log('=== PROCESSING TEST USERS ===');
    
    for (const userData of testUsers) {
      console.log(`\nProcessing: ${userData.email}`);
      
      // Check if user exists
      const existingUser = await User.findOne({ email: userData.email });
      
      if (existingUser) {
        console.log(`✅ User ${userData.email} already exists with role: ${existingUser.role}`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const newUser = new User({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role,
        refreshToken: require('crypto').randomUUID()
      });

      await newUser.save();
      console.log(`✅ Created user: ${userData.email} with role: ${userData.role}`);
    }

    // Verify all users exist
    console.log('\n=== VERIFICATION ===');
    const allUsers = await User.find({}).select('name email role');
    console.log(`Total users in database: ${allUsers.length}`);
    
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.name}) - ${user.role}`);
    });

    console.log('\n=== TEST ACCOUNT CREDENTIALS ===');
    console.log('🔴 SUPERADMIN: admin@zenmanage.com / admin123456');
    console.log('🔵 ADMIN: manager@zenmanage.com / manager123456'); 
    console.log('🟢 USER: user@zenmanage.com / user123456');

    console.log('\n✅ Test users creation completed!');
    
  } catch (error) {
    console.error('❌ Error creating test users:', error);
    console.error('Error details:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
}

createTestUsers();