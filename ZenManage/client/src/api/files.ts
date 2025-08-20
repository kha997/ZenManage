import api from './api';

// Description: Upload a file to a project
// Endpoint: POST /api/projects/:projectId/files
// Request: FormData with file, name, and description
// Response: { success: boolean, message: string, file: File }
export const uploadFile = async (projectId: string, file: File, name: string, description: string) => {
  console.log('=== FILES API: UPLOAD FILE START ===');
  console.log('Project ID:', projectId);
  console.log('File name:', name);
  console.log('Description:', description);
  console.log('File object:', {
    name: file.name,
    size: file.size,
    type: file.type
  });

  // Validate projectId is a string
  if (!projectId || typeof projectId !== 'string') {
    console.error('❌ Invalid project ID:', projectId);
    throw new Error('Invalid project ID provided');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', name);
  formData.append('description', description);

  console.log('FormData prepared with:', {
    file: file.name,
    name,
    description
  });

  try {
    console.log('Making API request to upload file...');
    const response = await api.post(`/api/projects/${projectId}/files`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('✅ File upload API response received');
    console.log('Response data:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ File upload API error:', error);
    console.error('Error response:', error.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get files for a project
// Endpoint: GET /api/projects/:projectId/files
// Request: {}
// Response: { success: boolean, files: Array<File> }
export const getProjectFiles = async (projectId: string) => {
  console.log('=== FILES API: GET PROJECT FILES START ===');
  console.log('Project ID:', projectId);

  // Validate projectId is a string
  if (!projectId || typeof projectId !== 'string') {
    console.error('❌ Invalid project ID:', projectId);
    throw new Error('Invalid project ID provided');
  }

  try {
    console.log('Making API request to get project files...');
    const response = await api.get(`/api/projects/${projectId}/files`);
    console.log('✅ Get project files API response received');
    console.log('Files count:', response.data.files?.length || 0);
    return response.data;
  } catch (error) {
    console.error('❌ Get project files API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Download a file
// Endpoint: GET /api/files/:fileId/download
// Request: {}
// Response: File blob
export const downloadFile = async (fileId: string) => {
  console.log('=== FILES API: DOWNLOAD FILE START ===');
  console.log('File ID:', fileId);

  try {
    console.log('Making API request to download file...');
    const response = await api.get(`/api/files/${fileId}/download`, {
      responseType: 'blob',
    });
    console.log('✅ Download file API response received');
    return response.data;
  } catch (error) {
    console.error('❌ Download file API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a file
// Endpoint: DELETE /api/files/:fileId
// Request: {}
// Response: { success: boolean, message: string }
export const deleteFile = async (fileId: string) => {
  console.log('=== FILES API: DELETE FILE START ===');
  console.log('File ID:', fileId);

  try {
    console.log('Making API request to delete file...');
    const response = await api.delete(`/api/files/${fileId}`);
    console.log('✅ Delete file API response received');
    console.log('Response data:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Delete file API error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};