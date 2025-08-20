import api from './api';

// Description: Get user's tasks with detailed metrics and alerts
// Endpoint: GET /api/dashboard/tasks
// Request: {}
// Response: { success: boolean, tasks: Array<TaskWithMetrics> }
export const getDashboardTasks = async () => {
  console.log('=== DASHBOARD API: GET TASKS START ===');

  try {
    console.log('Making API request to get dashboard tasks...');
    const response = await api.get('/api/dashboard/tasks');
    console.log('✅ Get dashboard tasks API response received');
    console.log('Tasks count:', response.data.tasks?.length || 0);
    return response.data;
  } catch (error) {
    console.error('❌ Get dashboard tasks API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get user performance metrics
// Endpoint: GET /api/dashboard/metrics
// Request: {}
// Response: { success: boolean, metrics: UserMetrics }
export const getDashboardMetrics = async () => {
  console.log('=== DASHBOARD API: GET METRICS START ===');

  try {
    console.log('Making API request to get dashboard metrics...');
    const response = await api.get('/api/dashboard/metrics');
    console.log('✅ Get dashboard metrics API response received');
    console.log('Metrics:', response.data.metrics);
    return response.data;
  } catch (error) {
    console.error('❌ Get dashboard metrics API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get recent activity and comments
// Endpoint: GET /api/dashboard/activity
// Request: {}
// Response: { success: boolean, activities: Array<Activity> }
export const getDashboardActivity = async () => {
  console.log('=== DASHBOARD API: GET ACTIVITY START ===');

  try {
    console.log('Making API request to get dashboard activity...');
    const response = await api.get('/api/dashboard/activity');
    console.log('✅ Get dashboard activity API response received');
    console.log('Activities count:', response.data.activities?.length || 0);
    return response.data;
  } catch (error) {
    console.error('❌ Get dashboard activity API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get user dashboard preferences
// Endpoint: GET /api/dashboard/preferences
// Request: {}
// Response: { success: boolean, preferences: UserPreferences }
export const getDashboardPreferences = async () => {
  console.log('=== DASHBOARD API: GET PREFERENCES START ===');

  try {
    console.log('Making API request to get dashboard preferences...');
    const response = await api.get('/api/dashboard/preferences');
    console.log('✅ Get dashboard preferences API response received');
    return response.data;
  } catch (error) {
    console.error('❌ Get dashboard preferences API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update user dashboard preferences
// Endpoint: PUT /api/dashboard/preferences
// Request: { dashboardLayout?: object, taskFilters?: object, notifications?: object }
// Response: { success: boolean, message: string, preferences: UserPreferences }
export const updateDashboardPreferences = async (preferences: any) => {
  console.log('=== DASHBOARD API: UPDATE PREFERENCES START ===');
  console.log('Preferences data:', preferences);

  try {
    console.log('Making API request to update dashboard preferences...');
    const response = await api.put('/api/dashboard/preferences', preferences);
    console.log('✅ Update dashboard preferences API response received');
    return response.data;
  } catch (error) {
    console.error('❌ Update dashboard preferences API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new comment
// Endpoint: POST /api/dashboard/comments
// Request: { content: string, projectId: string, taskId?: string, type: string }
// Response: { success: boolean, message: string, comment: Comment }
export const createComment = async (commentData: { content: string; projectId: string; taskId?: string; type: string }) => {
  console.log('=== DASHBOARD API: CREATE COMMENT START ===');
  console.log('Comment data:', commentData);

  try {
    console.log('Making API request to create comment...');
    const response = await api.post('/api/dashboard/comments', commentData);
    console.log('✅ Create comment API response received');
    return response.data;
  } catch (error) {
    console.error('❌ Create comment API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};