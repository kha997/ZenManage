import api from './api';

// Description: Get user notifications
// Endpoint: GET /api/notifications
// Request: {}
// Response: { success: boolean, notifications: Array<Notification>, count: number }
export const getNotifications = async () => {
  console.log('=== NOTIFICATIONS API: GET NOTIFICATIONS START ===');
  console.log('About to make API call to get notifications...');
  
  // Check if we have tokens
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  console.log('Access token exists:', !!accessToken);
  console.log('Access token length:', accessToken?.length || 0);
  console.log('Refresh token exists:', !!refreshToken);
  console.log('Refresh token length:', refreshToken?.length || 0);
  
  if (accessToken) {
    console.log('Access token preview:', accessToken.substring(0, 50) + '...');
  }
  
  try {
    console.log('Making API request to /api/notifications...');
    const response = await api.get('/api/notifications');
    console.log('✅ API response received');
    console.log('Response status:', response.status);
    console.log('Response data:', response.data);
    return response.data;
  } catch (error) {
    console.error('=== NOTIFICATIONS API ERROR ===');
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      console.error('Response headers:', error.response.headers);
    }
    
    if (error.request) {
      console.error('Request details:', error.request);
    }
    
    console.error('Full error object:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Mark notification as read
// Endpoint: PUT /api/notifications/:id/read
// Request: {}
// Response: { success: boolean, message: string, notification: Notification }
export const markNotificationAsRead = async (notificationId: string) => {
  console.log('=== NOTIFICATIONS API: MARK AS READ START ===');
  console.log('Notification ID:', notificationId);
  
  try {
    console.log('Making API request to mark notification as read...');
    const response = await api.put(`/api/notifications/${notificationId}/read`);
    console.log('✅ Mark as read API response received');
    console.log('Response data:', response.data);
    return response.data;
  } catch (error) {
    console.error('=== NOTIFICATIONS API MARK AS READ ERROR ===');
    console.error('Error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete notification
// Endpoint: DELETE /api/notifications/:id
// Request: {}
// Response: { success: boolean, message: string, notification: Notification }
export const deleteNotification = async (notificationId: string) => {
  console.log('=== NOTIFICATIONS API: DELETE START ===');
  console.log('Notification ID:', notificationId);
  
  try {
    console.log('Making API request to delete notification...');
    const response = await api.delete(`/api/notifications/${notificationId}`);
    console.log('✅ Delete notification API response received');
    console.log('Response data:', response.data);
    return response.data;
  } catch (error) {
    console.error('=== NOTIFICATIONS API DELETE ERROR ===');
    console.error('Error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get unread notifications count
// Endpoint: GET /api/notifications/unread-count
// Request: {}
// Response: { success: boolean, unreadCount: number }
export const getUnreadNotificationsCount = async () => {
  console.log('=== NOTIFICATIONS API: GET UNREAD COUNT START ===');
  
  try {
    console.log('Making API request to get unread count...');
    const response = await api.get('/api/notifications/unread-count');
    console.log('✅ Unread count API response received');
    console.log('Response data:', response.data);
    return response.data;
  } catch (error) {
    console.error('=== NOTIFICATIONS API UNREAD COUNT ERROR ===');
    console.error('Error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};