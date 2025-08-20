import axios from 'axios';

console.log('=== API.TS LOADING START ===');

const api = axios.create({
  baseURL: '/',
  timeout: 10000,
});

console.log('=== API INSTANCE CREATED ===');

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    console.log('=== API REQUEST INTERCEPTOR ===');
    console.log('Request URL:', config.url);
    console.log('Request method:', config.method?.toUpperCase());

    // Don't add authorization header for auth endpoints
    const isAuthEndpoint = config.url?.includes('/api/auth/login') || 
                          config.url?.includes('/api/auth/register') ||
                          config.url?.includes('/api/auth/refresh');

    if (isAuthEndpoint) {
      console.log('Auth endpoint detected, skipping authorization header');
      return config;
    }

    const token = localStorage.getItem('accessToken');
    if (token) {
      console.log('Adding authorization header with token length:', token.length);
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.log('No access token found in localStorage');
    }
    return config;
  },
  (error) => {
    console.error('=== API REQUEST INTERCEPTOR ERROR ===');
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => {
    console.log('=== API RESPONSE INTERCEPTOR SUCCESS ===');
    console.log('Response status:', response.status);
    console.log('Response URL:', response.config.url);
    return response;
  },
  async (error) => {
    console.log('=== API RESPONSE INTERCEPTOR ERROR ===');
    console.log('Error status:', error.response?.status);
    console.log('Error URL:', error.config?.url);
    console.log('Error message:', error.message);

    const originalRequest = error.config;

    // Don't try to refresh token for auth endpoints
    const isAuthEndpoint = originalRequest.url?.includes('/api/auth/login') || 
                          originalRequest.url?.includes('/api/auth/register') ||
                          originalRequest.url?.includes('/api/auth/refresh');

    if (isAuthEndpoint) {
      console.log('Auth endpoint error, not attempting token refresh');
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log('=== TOKEN REFRESH ATTEMPT ===');
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        console.log('Refresh token exists:', !!refreshToken);
        
        if (!refreshToken) {
          console.log('No refresh token available, redirecting to login');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        console.log('Attempting to refresh access token...');
        const refreshResponse = await axios.post('/api/auth/refresh', {
          refreshToken: refreshToken
        });

        console.log('Token refresh response status:', refreshResponse.status);
        
        if (refreshResponse.data.success && refreshResponse.data.accessToken) {
          const newAccessToken = refreshResponse.data.accessToken;
          console.log('New access token received, length:', newAccessToken.length);
          
          localStorage.setItem('accessToken', newAccessToken);
          
          // Update the authorization header for the original request
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          
          console.log('Retrying original request with new token');
          return api(originalRequest);
        } else {
          console.log('Token refresh failed - invalid response format');
          throw new Error('Token refresh failed');
        }
      } catch (refreshError) {
        console.error('=== TOKEN REFRESH ERROR ===');
        console.error('Refresh error:', refreshError.message);
        console.error('Refresh error response:', refreshError.response?.data);
        
        // Clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        console.log('Redirecting to login due to refresh failure');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    console.log('=== API ERROR NOT HANDLED BY INTERCEPTOR ===');
    return Promise.reject(error);
  }
);

console.log('=== API.TS LOADING COMPLETE ===');

export default api;