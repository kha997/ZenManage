console.log('=== USERS API MODULE START ===');
console.log('Loading users API module');

import api from './api';

// Test users data for development fallback
const TEST_USERS = [
  {
    _id: 'test-user-1',
    name: 'Test User',
    email: 'user@test.com',
    role: 'user',
    avatar: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: 'test-admin-1',
    name: 'Test Admin',
    email: 'admin@test.com',
    role: 'admin',
    avatar: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: 'test-superadmin-1',
    name: 'Test Superadmin',
    email: 'superadmin@test.com',
    role: 'superadmin',
    avatar: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: 'demo-user-1',
    name: 'Demo User',
    email: 'demo@example.com',
    role: 'user',
    avatar: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: 'user-2',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: 'user-3',
    name: 'Bob Smith',
    email: 'bob@example.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: 'user-4',
    name: 'Carol Davis',
    email: 'carol@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: 'user-5',
    name: 'David Wilson',
    email: 'david@example.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Helper function to check if using test token
const isUsingTestToken = () => {
  const token = localStorage.getItem('accessToken');
  return token?.startsWith('test-access-token-') || false;
};

// Description: Get all users
// Endpoint: GET /api/users
// Request: {}
// Response: { users: Array<User> }
export const getUsers = async () => {
  console.log('=== GET USERS FUNCTION CALLED ===');
  console.log('Function type check - getUsers:', typeof getUsers);

  // If using test token, skip API call and return test data immediately
  if (isUsingTestToken()) {
    console.log('Using test token, returning test users data');
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          users: TEST_USERS
        });
      }, 300);
    });
  }

  try {
    console.log('Making API call to get users');
    const response = await api.get('/api/users');
    console.log('Get users API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Get users API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get current user profile
// Endpoint: GET /api/auth/me
// Request: {}
// Response: { user: User }
export const getCurrentUser = async () => {
  console.log('=== GET CURRENT USER FUNCTION CALLED ===');

  // If using test token, skip API call and return test data immediately
  if (isUsingTestToken()) {
    console.log('Using test token, returning test user data');
    return new Promise((resolve) => {
      setTimeout(() => {
        const accessToken = localStorage.getItem('accessToken');
        let currentUser = TEST_USERS[0]; // Default to first user

        // Determine user based on access token
        if (accessToken?.includes('test-access-token-user')) {
          currentUser = TEST_USERS.find(u => u.role === 'user') || TEST_USERS[0];
        } else if (accessToken?.includes('test-access-token-admin')) {
          currentUser = TEST_USERS.find(u => u.role === 'admin') || TEST_USERS[1];
        } else if (accessToken?.includes('test-access-token-superadmin')) {
          currentUser = TEST_USERS.find(u => u.role === 'superadmin') || TEST_USERS[2];
        } else if (accessToken?.includes('demo-access-token')) {
          currentUser = TEST_USERS.find(u => u.email === 'demo@example.com') || TEST_USERS[3];
        }

        resolve({
          user: currentUser
        });
      }, 200);
    });
  }

  try {
    console.log('Making API call to get current user');
    const response = await api.get('/api/auth/me');
    console.log('Get current user API response:', response.data);
    return { user: response.data };
  } catch (error) {
    console.error('Get current user API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new user (admin only)
// Endpoint: POST /api/users
// Request: { name: string, email: string, password: string, role: string }
// Response: { user: User }
export const createUser = async (userData: { name: string; email: string; password: string; role: string }) => {
  console.log('=== CREATE USER FUNCTION CALLED ===');
  console.log('User data to create:', userData);

  // If using test token, simulate user creation
  if (isUsingTestToken()) {
    console.log('Using test token, simulating user creation');
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check if email already exists
        const existingUser = TEST_USERS.find(u => u.email === userData.email);
        if (existingUser) {
          console.error('User with this email already exists');
          reject(new Error('User with this email already exists'));
          return;
        }

        const newUser = {
          _id: `test-user-${Date.now()}`,
          name: userData.name,
          email: userData.email,
          role: userData.role,
          avatar: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        console.log('✅ Test user created successfully:', newUser);
        resolve({ user: newUser });
      }, 500);
    });
  }

  try {
    console.log('Making API call to create user');
    const response = await api.post('/api/users', userData);
    console.log('✅ Create user API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Create user API error:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to create user');
  }
};

// Description: Update user (admin only)
// Endpoint: PUT /api/users/:id
// Request: { name?: string, email?: string, role?: string }
// Response: { user: User }
export const updateUser = async (userId: string, userData: { name?: string; email?: string; role?: string }) => {
  console.log('=== UPDATE USER FUNCTION CALLED ===');
  console.log('User ID to update:', userId);
  console.log('Update data:', userData);

  // If using test token, simulate user update
  if (isUsingTestToken()) {
    console.log('Using test token, simulating user update');
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userIndex = TEST_USERS.findIndex(u => u._id === userId);
        if (userIndex === -1) {
          console.error('User not found');
          reject(new Error('User not found'));
          return;
        }

        const updatedUser = {
          ...TEST_USERS[userIndex],
          ...userData,
          updatedAt: new Date().toISOString()
        };

        console.log('✅ Test user updated successfully:', updatedUser);
        resolve({ user: updatedUser });
      }, 500);
    });
  }

  try {
    console.log('Making API call to update user');
    const response = await api.put(`/api/users/${userId}`, userData);
    console.log('✅ Update user API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Update user API error:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to update user');
  }
};

// Description: Delete user (admin only)
// Endpoint: DELETE /api/users/:id
// Request: {}
// Response: { message: string }
export const deleteUser = async (userId: string) => {
  console.log('=== DELETE USER FUNCTION CALLED ===');
  console.log('User ID to delete:', userId);

  // If using test token, simulate user deletion
  if (isUsingTestToken()) {
    console.log('Using test token, simulating user deletion');
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userIndex = TEST_USERS.findIndex(u => u._id === userId);
        if (userIndex === -1) {
          console.error('User not found');
          reject(new Error('User not found'));
          return;
        }

        console.log('✅ Test user deleted successfully');
        resolve({ message: 'User deleted successfully' });
      }, 500);
    });
  }

  try {
    console.log('Making API call to delete user');
    const response = await api.delete(`/api/users/${userId}`);
    console.log('✅ Delete user API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Delete user API error:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to delete user');
  }
};

console.log('=== USERS API MODULE EXPORTS ===');
console.log('Exporting getUsers function:', typeof getUsers);
console.log('Exporting getCurrentUser function:', typeof getCurrentUser);
console.log('Exporting createUser function:', typeof createUser);
console.log('Exporting updateUser function:', typeof updateUser);
console.log('Exporting deleteUser function:', typeof deleteUser);
console.log('=== USERS API MODULE END ===');