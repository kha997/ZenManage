import api from './api';

// Description: Get all projects
// Endpoint: GET /api/projects
// Request: {}
// Response: { success: boolean, projects: Array<Project>, count: number }
export const getProjects = async () => {
  console.log('=== GET PROJECTS API CALL START ===');
  try {
    const response = await api.get('/api/projects');
    console.log('✅ Projects fetched successfully:', response.data?.projects?.length || 0);
    console.log('Projects data:', response.data?.projects?.map(p => ({ 
      id: p._id, 
      name: p.name, 
      module: p.module, 
      status: p.status,
      assignedTo: p.assignedTo?.name || 'Unassigned',
      teamMembers: p.teamMembers?.length || 0
    })));
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch projects:', error);
    console.error('Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get project by ID
// Endpoint: GET /api/projects/:id
// Request: {}
// Response: { success: boolean, project: Project }
export const getProjectById = async (projectId: string) => {
  console.log('=== GET PROJECT BY ID API CALL ===');
  console.log('Project ID parameter:', projectId);
  console.log('Project ID type:', typeof projectId);
  console.log('Constructed URL:', `/api/projects/${projectId}`);

  try {
    const response = await api.get(`/api/projects/${projectId}`);
    console.log('✅ Project fetched by ID successfully:', response.data?.project?.name);
    console.log('Project details:', {
      id: response.data?.project?._id,
      name: response.data?.project?.name,
      module: response.data?.project?.module,
      assignedTo: response.data?.project?.assignedTo?.name || 'Unassigned',
      teamMembers: response.data?.project?.teamMembers?.length || 0
    });
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch project by ID:', error);
    console.error('Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new project
// Endpoint: POST /api/projects
// Request: { name: string, description: string, module: string, startDate: string, endDate: string, teamMembers?: Array<string> }
// Response: { success: boolean, message: string, project: Project }
export const createProject = async (projectData: any) => {
  console.log('=== CREATE PROJECT API CALL START ===');
  console.log('Project data being sent:', projectData);
  console.log('Assigned to user ID:', projectData.assignedTo);
  console.log('Team members IDs:', projectData.teamMembers);
  
  try {
    const response = await api.post('/api/projects', projectData);
    console.log('✅ Project created successfully:', response.data?.project?.name);
    console.log('Created project details:', {
      id: response.data?.project?._id,
      name: response.data?.project?.name,
      module: response.data?.project?.module,
      assignedTo: response.data?.project?.assignedTo?.name || 'Unassigned',
      teamMembers: response.data?.project?.teamMembers?.length || 0
    });
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create project:', error);
    console.error('Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update a project
// Endpoint: PUT /api/projects/:id
// Request: { name?: string, description?: string, module?: string, status?: string, progress?: number, startDate?: string, endDate?: string, teamMembers?: Array<string> }
// Response: { success: boolean, message: string, project: Project }
export const updateProject = async (projectId: string, projectData: any) => {
  try {
    const response = await api.put(`/api/projects/${projectId}`, projectData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error?.response?.data?.message || error.message);
  }
};

// Description: Delete a project
// Endpoint: DELETE /api/projects/:id
// Request: {}
// Response: { success: boolean, message: string, project: Project }
export const deleteProject = async (projectId: string) => {
  console.log('=== DELETE PROJECT API CALL ===');
  console.log('Project ID parameter:', projectId);
  console.log('Project ID type:', typeof projectId);
  console.log('Constructed URL:', `/api/projects/${projectId}`);

  try {
    const response = await api.delete(`/api/projects/${projectId}`);
    console.log('✅ Project deleted successfully:', response.data?.project?.name);
    console.log('Deleted project ID:', response.data?.project?._id);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to delete project:', error);
    console.error('Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get project templates
// Endpoint: GET /api/project-templates
// Request: {}
// Response: { templates: Array<ProjectTemplate> }
export const getProjectTemplates = () => {
  console.log('=== GET PROJECT TEMPLATES API CALL START ===');
  
  // Mocking the response for now - this will be implemented in a later task
  return new Promise((resolve) => {
    setTimeout(() => {
      const templates = [
        {
          _id: 'template-1',
          name: 'Basic Design Project',
          description: 'Standard design project template with common tasks',
          module: 'design',
          tasks: [
            { title: 'Initial consultation', duration: 3, priority: 'high' },
            { title: 'Concept development', duration: 7, priority: 'medium' },
            { title: 'Design refinement', duration: 5, priority: 'medium' },
            { title: 'Final presentation', duration: 2, priority: 'high' }
          ]
        },
        {
          _id: 'template-2',
          name: 'Construction Project',
          description: 'Standard construction project with phases',
          module: 'construction',
          tasks: [
            { title: 'Site preparation', duration: 5, priority: 'high' },
            { title: 'Foundation work', duration: 10, priority: 'high' },
            { title: 'Structural work', duration: 20, priority: 'high' },
            { title: 'Finishing work', duration: 15, priority: 'medium' }
          ]
        },
        {
          _id: 'template-3',
          name: 'Quality Inspection',
          description: 'Comprehensive quality control checklist',
          module: 'quality',
          tasks: [
            { title: 'Initial assessment', duration: 2, priority: 'high' },
            { title: 'Detailed inspection', duration: 5, priority: 'high' },
            { title: 'Report generation', duration: 3, priority: 'medium' },
            { title: 'Follow-up review', duration: 2, priority: 'low' }
          ]
        }
      ];
      
      console.log('✅ Project templates loaded (mocked):', templates.length);
      console.log('Templates:', templates.map(t => ({ id: t._id, name: t.name, module: t.module })));
      
      resolve({
        templates: templates
      });
    }, 600);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get('/api/project-templates');
  // } catch (err) {
  //   throw new Error(err?.response?.data?.message || err.message);
  // }
};