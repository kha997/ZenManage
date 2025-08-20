const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('=== DATABASE CONNECTION ATTEMPT ===');
    console.log('MongoDB URI exists:', !!process.env.MONGODB_URI);
    console.log('MongoDB URI length:', process.env.MONGODB_URI ? process.env.MONGODB_URI.length : 0);
    console.log('Node environment:', process.env.NODE_ENV);

    // Check if MONGODB_URI is defined
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined. Please check your .env file.');
    }

    // Add connection options for better reliability
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      bufferMaxEntries: 0, // Disable mongoose buffering
      bufferCommands: false, // Disable mongoose buffering
      maxPoolSize: 10, // Maintain up to 10 socket connections
      minPoolSize: 5, // Maintain a minimum of 5 socket connections
      maxIdleTimeMS: 30000, // Close connections after 30s of inactivity
      retryWrites: true,
      retryReads: true
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);

    console.log('=== DATABASE CONNECTION SUCCESS ===');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database Name: ${conn.connection.name}`);
    console.log(`Connection State: ${conn.connection.readyState}`);

    // Test database write capability
    try {
      await conn.connection.db.admin().ping();
      console.log('✅ Database ping successful');
    } catch (pingError) {
      console.error('❌ Database ping failed:', pingError.message);
    }

  } catch (error) {
    console.error('=== DATABASE CONNECTION ERROR ===');
    console.error('MongoDB connection error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Error code:', error.code);
    console.error('Error codeName:', error.codeName);

    // Don't exit the process, let it retry
    console.log('⚠️  Database connection failed, but server will continue running');
    console.log('⚠️  Please ensure MongoDB is running and accessible');
    
    // Only retry if it's not an environment variable issue
    if (!error.message.includes('MONGODB_URI environment variable')) {
      // Retry connection after 5 seconds
      setTimeout(() => {
        console.log('🔄 Retrying database connection...');
        connectDB();
      }, 5000);
    }
  }
};

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('=== DATABASE EVENT: CONNECTED ===');
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('=== DATABASE EVENT: ERROR ===');
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('=== DATABASE EVENT: DISCONNECTED ===');
  console.log('Mongoose disconnected from MongoDB');

  // Attempt to reconnect after 5 seconds
  setTimeout(() => {
    console.log('🔄 Attempting to reconnect to database...');
    connectDB();
  }, 5000);
});

// Handle process termination
process.on('SIGINT', async () => {
  console.log('=== GRACEFUL SHUTDOWN ===');
  try {
    await mongoose.connection.close();
    console.log('✅ Database connection closed through app termination');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during graceful shutdown:', error);
    process.exit(1);
  }
});

module.exports = connectDB;