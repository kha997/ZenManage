import api from './api';

// Description: Create a new milestone for a project
// Endpoint: POST /api/projects/{project_id}/milestones
// Request: { name: string, description: string, dueDate: string, amount: number }
// Response: { success: boolean, message: string, milestone: Milestone }
export const createMilestone = async (projectId: string, milestoneData: {
  name: string;
  description: string;
  dueDate: string;
  amount: number;
}) => {
  try {
    console.log('=== CREATE MILESTONE API CALL ===');
    console.log('Project ID:', projectId);
    console.log('Milestone data:', milestoneData);

    const response = await api.post(`/api/projects/${projectId}/milestones`, milestoneData);
    console.log('Create milestone response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Create milestone API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get all milestones for a project
// Endpoint: GET /api/projects/{project_id}/milestones
// Request: {}
// Response: { success: boolean, milestones: Array<Milestone>, count: number }
export const getProjectMilestones = async (projectId: string) => {
  try {
    console.log('=== GET PROJECT MILESTONES API CALL ===');
    console.log('Project ID:', projectId);

    const response = await api.get(`/api/projects/${projectId}/milestones`);
    console.log('Get milestones response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Get milestones API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update milestone status
// Endpoint: PUT /api/projects/{project_id}/milestones/{milestone_id}/status
// Request: { status: string }
// Response: { success: boolean, message: string, milestone: Milestone }
export const updateMilestoneStatus = async (projectId: string, milestoneId: string, status: string) => {
  try {
    console.log('=== UPDATE MILESTONE STATUS API CALL ===');
    console.log('Project ID:', projectId);
    console.log('Milestone ID:', milestoneId);
    console.log('New status:', status);

    const response = await api.put(`/api/projects/${projectId}/milestones/${milestoneId}/status`, { status });
    console.log('Update milestone status response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Update milestone status API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a milestone
// Endpoint: DELETE /api/projects/{project_id}/milestones/{milestone_id}
// Request: {}
// Response: { success: boolean, message: string, milestone: Milestone }
export const deleteMilestone = async (projectId: string, milestoneId: string) => {
  try {
    console.log('=== DELETE MILESTONE API CALL ===');
    console.log('Project ID:', projectId);
    console.log('Milestone ID:', milestoneId);

    const response = await api.delete(`/api/projects/${projectId}/milestones/${milestoneId}`);
    console.log('Delete milestone response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Delete milestone API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};