import api from './api';

// Description: User login
// Endpoint: POST /api/auth/login
// Request: { email: string, password: string }
// Response: { success: boolean, message: string, accessToken: string, refreshToken: string, user: User }
export const login = async (email: string, password: string) => {
  console.log('=== AUTH API: LOGIN START ===');
  console.log('Login email:', email);
  console.log('Password provided:', !!password);
  console.log('Password length:', password.length);

  try {
    console.log('Making API request to login...');
    const response = await api.post('/api/auth/login', { email, password });
    console.log('✅ Login API response received');
    console.log('Response keys:', Object.keys(response.data));
    console.log('Access token exists:', !!response.data.accessToken);
    console.log('Refresh token exists:', !!response.data.refreshToken);
    console.log('User data exists:', !!response.data.user);
    return response.data;
  } catch (error) {
    console.error('❌ Login API error:', error);
    console.error('Error response:', error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: User registration
// Endpoint: POST /api/auth/register
// Request: { name: string, email: string, password: string, role?: string }
// Response: { success: boolean, message: string, accessToken: string, user: User }
export const register = async (name: string, email: string, password: string, role?: string) => {
  console.log('=== AUTH API: REGISTER START ===');
  console.log('Register data:', { name, email, role, passwordLength: password.length });

  try {
    console.log('Making API request to register...');
    const response = await api.post('/api/auth/register', { name, email, password, role });
    console.log('✅ Register API response received');
    console.log('Response keys:', Object.keys(response.data));
    console.log('Access token exists:', !!response.data.accessToken);
    console.log('User data exists:', !!response.data.user);
    return response.data;
  } catch (error) {
    console.error('❌ Register API error:', error);
    console.error('Error response:', error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get current user
// Endpoint: GET /api/auth/me
// Request: {}
// Response: { success: boolean, user: User }
export const getCurrentUser = async () => {
  console.log('=== AUTH API: GET CURRENT USER START ===');
  
  try {
    console.log('Making API request to get current user...');
    const response = await api.get('/api/auth/me');
    console.log('✅ Get current user API response received');
    console.log('Response keys:', Object.keys(response.data));
    console.log('User data exists:', !!response.data.user);
    console.log('User email:', response.data.user?.email);
    console.log('User role:', response.data.user?.role);
    return response.data;
  } catch (error) {
    console.error('❌ Get current user API error:', error);
    console.error('Error response:', error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: User logout
// Endpoint: POST /api/auth/logout
// Request: {}
// Response: { success: boolean, message: string }
export const logout = async () => {
  console.log('=== AUTH API: LOGOUT START ===');
  
  try {
    console.log('Making API request to logout...');
    const response = await api.post('/api/auth/logout');
    console.log('✅ Logout API response received');
    return response.data;
  } catch (error) {
    console.error('❌ Logout API error:', error);
    console.error('Error response:', error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Refresh access token
// Endpoint: POST /api/auth/refresh
// Request: { refreshToken: string }
// Response: { success: boolean, accessToken: string }
export const refreshToken = async (refreshToken: string) => {
  console.log('=== AUTH API: REFRESH TOKEN START ===');
  
  try {
    console.log('Making API request to refresh token...');
    const response = await api.post('/api/auth/refresh', { refreshToken });
    console.log('✅ Refresh token API response received');
    return response.data;
  } catch (error) {
    console.error('❌ Refresh token API error:', error);
    console.error('Error response:', error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};