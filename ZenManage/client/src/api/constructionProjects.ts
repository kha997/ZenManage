import api from './api';

// Description: Get all construction projects
// Endpoint: GET /api/construction-projects
// Request: {}
// Response: { success: boolean, projects: Array<Project>, count: number }
export const getConstructionProjects = async () => {
  try {
    const response = await api.get('/api/construction-projects');
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get construction project by ID
// Endpoint: GET /api/construction-projects/:id
// Request: {}
// Response: { success: boolean, project: Project }
export const getConstructionProjectById = async (projectId: string) => {
  console.log('=== GET CONSTRUCTION PROJECT BY ID API CALL ===');
  console.log('Project ID parameter:', projectId);
  console.log('Project ID type:', typeof projectId);
  console.log('Constructed URL:', `/api/construction-projects/${projectId}`);

  try {
    const response = await api.get(`/api/construction-projects/${projectId}`);
    console.log('API response received:', response.data);
    return response.data;
  } catch (error) {
    console.error('API call failed:', error);
    console.error('Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new construction project
// Endpoint: POST /api/construction-projects
// Request: { name: string, description: string, location: string, startDate: string, endDate: string, status?: string, teamMembers?: Array<string> }
// Response: { success: boolean, message: string, project: Project }
export const createConstructionProject = async (projectData: any) => {
  try {
    const response = await api.post('/api/construction-projects', projectData);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update a construction project
// Endpoint: PUT /api/construction-projects/:id
// Request: { name?: string, description?: string, location?: string, status?: string, progress?: number, startDate?: string, endDate?: string, teamMembers?: Array<string> }
// Response: { success: boolean, message: string, project: Project }
export const updateConstructionProject = async (projectId: string, projectData: any) => {
  try {
    const response = await api.put(`/api/construction-projects/${projectId}`, projectData);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a construction project
// Endpoint: DELETE /api/construction-projects/:id
// Request: {}
// Response: { success: boolean, message: string, project: Project }
export const deleteConstructionProject = async (projectId: string) => {
  console.log('=== DELETE CONSTRUCTION PROJECT API CALL ===');
  console.log('Project ID parameter:', projectId);
  console.log('Project ID type:', typeof projectId);
  console.log('Constructed URL:', `/api/construction-projects/${projectId}`);

  try {
    const response = await api.delete(`/api/construction-projects/${projectId}`);
    console.log('Delete API response received:', response.data);
    return response.data;
  } catch (error) {
    console.error('Delete API call failed:', error);
    console.error('Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};