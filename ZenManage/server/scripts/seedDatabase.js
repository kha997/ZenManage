const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Project = require('../models/Project');
require('dotenv').config();

const connectDB = async () => {
  try {
    console.log('=== SEED DATABASE: CONNECTING TO DATABASE ===');
    await mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/ZenManage');
    console.log('✅ Connected to MongoDB for seeding');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

const seedUsers = async () => {
  try {
    console.log('=== SEED DATABASE: CREATING USERS ===');

    const users = [
      {
        name: 'Super Admin',
        email: 'superadmin@zenmanage.com',
        password: 'superadmin123',
        role: 'superadmin'
      },
      {
        name: 'Admin User',
        email: 'admin@zenmanage.com',
        password: 'admin123',
        role: 'admin'
      },
      {
        name: 'Regular User',
        email: 'user@zenmanage.com',
        password: 'user123',
        role: 'user'
      },
      {
        name: 'Test User 1',
        email: 'testuser1@zenmanage.com',
        password: 'test123',
        role: 'user'
      },
      {
        name: 'Test User 2',
        email: 'testuser2@zenmanage.com',
        password: 'test123',
        role: 'user'
      }
    ];

    const createdUsers = {};

    for (const userData of users) {
      console.log(`Creating user: ${userData.email}`);
      
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`User ${userData.email} already exists, skipping...`);
        createdUsers[userData.role] = existingUser;
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const user = new User({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role
      });

      const savedUser = await user.save();
      createdUsers[userData.role] = savedUser;
      console.log(`✅ Created user: ${userData.email} (${userData.role})`);
    }

    return createdUsers;
  } catch (error) {
    console.error('❌ Error creating users:', error);
    throw error;
  }
};

const seedProjects = async (users) => {
  try {
    console.log('=== SEED DATABASE: CREATING PROJECTS ===');

    // Get admin user for creating projects
    const adminUser = users.admin || await User.findOne({ role: 'admin' });
    const regularUser = users.user || await User.findOne({ email: 'user@zenmanage.com' });
    const testUser1 = users.user || await User.findOne({ email: 'testuser1@zenmanage.com' });

    if (!adminUser) {
      console.error('❌ No admin user found to create projects');
      return;
    }

    if (!regularUser) {
      console.error('❌ No regular user found to assign to projects');
      return;
    }

    console.log('Admin user for projects:', adminUser.email);
    console.log('Regular user for assignment:', regularUser.email);

    const projects = [
      {
        name: 'Sample Design Project',
        description: 'A sample design project for testing file uploads and task management',
        module: 'design',
        status: 'in-progress',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        budget: 50000,
        createdBy: adminUser._id,
        teamMembers: [regularUser._id, testUser1?._id].filter(Boolean)
      },
      {
        name: 'Construction Project Alpha',
        description: 'A construction project for testing construction module features',
        module: 'construction',
        status: 'planning',
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
        budget: 150000,
        createdBy: adminUser._id,
        teamMembers: [regularUser._id]
      },
      {
        name: 'Quality Control Initiative',
        description: 'Quality control project for testing QC features',
        module: 'quality',
        status: 'in-progress',
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        budget: 25000,
        createdBy: adminUser._id,
        teamMembers: [regularUser._id]
      }
    ];

    const createdProjects = [];

    for (const projectData of projects) {
      console.log(`Creating project: ${projectData.name}`);
      
      // Check if project already exists
      const existingProject = await Project.findOne({ name: projectData.name });
      if (existingProject) {
        console.log(`Project ${projectData.name} already exists, skipping...`);
        createdProjects.push(existingProject);
        continue;
      }

      const project = new Project(projectData);
      const savedProject = await project.save();
      createdProjects.push(savedProject);
      console.log(`✅ Created project: ${projectData.name} with team members: ${projectData.teamMembers.length}`);
    }

    return createdProjects;
  } catch (error) {
    console.error('❌ Error creating projects:', error);
    throw error;
  }
};

const verifySeeding = async () => {
  try {
    console.log('=== SEED DATABASE: VERIFICATION ===');
    
    // Check users
    const users = await User.find({}).select('email name role');
    console.log(`Total users in database: ${users.length}`);
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.email} (${user.name}) - ${user.role}`);
    });

    // Check projects
    const projects = await Project.find({}).populate('createdBy', 'email').populate('teamMembers', 'email');
    console.log(`Total projects in database: ${projects.length}`);
    projects.forEach((project, index) => {
      console.log(`  ${index + 1}. ${project.name} - ${project.module} - Created by: ${project.createdBy?.email}`);
      console.log(`     Team members: ${project.teamMembers?.map(tm => tm.email).join(', ') || 'None'}`);
    });

    // Check specific user access
    const testUser = await User.findOne({ email: 'user@zenmanage.com' });
    if (testUser) {
      console.log(`=== CHECKING ACCESS FOR user@zenmanage.com ===`);
      console.log('User ID:', testUser._id);
      
      const accessibleProjects = await Project.find({
        $or: [
          { createdBy: testUser._id },
          { teamMembers: { $in: [testUser._id] } }
        ]
      });
      
      console.log(`Projects accessible to user@zenmanage.com: ${accessibleProjects.length}`);
      accessibleProjects.forEach((project, index) => {
        console.log(`  ${index + 1}. ${project.name} - ${project.module}`);
      });
    } else {
      console.error('❌ user@zenmanage.com not found in database!');
    }

  } catch (error) {
    console.error('❌ Error during verification:', error);
  }
};

const seedDatabase = async () => {
  try {
    console.log('=== STARTING DATABASE SEEDING ===');
    
    await connectDB();
    
    const users = await seedUsers();
    console.log('✅ Users seeding completed');
    
    const projects = await seedProjects(users);
    console.log('✅ Projects seeding completed');
    
    await verifySeeding();
    console.log('✅ Verification completed');
    
    console.log('=== DATABASE SEEDING COMPLETED SUCCESSFULLY ===');
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, seedUsers, seedProjects };