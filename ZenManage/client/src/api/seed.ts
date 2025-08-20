import api from './api';

// Description: Run database seeding to create initial users and roles
// Endpoint: POST /api/seed
// Request: {}
// Response: { success: boolean, message: string, summary: object, createdUsers: Array, skippedUsers: Array, errors?: Array }
export const runDatabaseSeed = async () => {
  try {
    const response = await api.post('/api/seed');
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.error || error?.response?.data?.message || error.message);
  }
};

// Description: Get all users for verification
// Endpoint: GET /api/seed/users
// Request: {}
// Response: { success: boolean, users: Array<User>, count: number }
export const getAllUsersForVerification = async () => {
  try {
    const response = await api.get('/api/seed/users');
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.error || error?.response?.data?.message || error.message);
  }
};