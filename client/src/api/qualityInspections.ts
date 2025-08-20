import api from './api';
import { QualityInspection } from '@/types';

// Description: Get all quality inspections
// Endpoint: GET /api/quality-inspections
// Request: {}
// Response: { success: boolean, inspections: Array<QualityInspection>, count: number }
export const getQualityInspections = async () => {
  try {
    const response = await api.get('/api/quality-inspections');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get quality inspection by ID
// Endpoint: GET /api/quality-inspections/:id
// Request: {}
// Response: { success: boolean, inspection: QualityInspection }
export const getQualityInspectionById = async (id: string) => {
  try {
    const response = await api.get(`/api/quality-inspections/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create new quality inspection
// Endpoint: POST /api/quality-inspections
// Request: { title: string, description: string, productDetails: object, inspector: string, scheduledDate: string, priority?: string, checklist?: Array, notes?: string }
// Response: { success: boolean, message: string, inspection: QualityInspection }
export const createQualityInspection = async (inspectionData: {
  title: string;
  description: string;
  productDetails: {
    name: string;
    category: string;
    specifications?: string;
  };
  inspector: string;
  scheduledDate: string;
  priority?: string;
  checklist?: Array<{
    item: string;
    status?: string;
    notes?: string;
  }>;
  notes?: string;
}) => {
  try {
    const response = await api.post('/api/quality-inspections', inspectionData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update quality inspection
// Endpoint: PUT /api/quality-inspections/:id
// Request: { title?: string, description?: string, productDetails?: object, inspector?: string, status?: string, priority?: string, checklist?: Array, overallResult?: string, completedDate?: string, notes?: string }
// Response: { success: boolean, message: string, inspection: QualityInspection }
export const updateQualityInspection = async (id: string, updateData: {
  title?: string;
  description?: string;
  productDetails?: {
    name?: string;
    category?: string;
    specifications?: string;
  };
  inspector?: string;
  status?: string;
  priority?: string;
  checklist?: Array<{
    _id?: string;
    item: string;
    status?: string;
    notes?: string;
  }>;
  overallResult?: string;
  completedDate?: string;
  notes?: string;
}) => {
  try {
    const response = await api.put(`/api/quality-inspections/${id}`, updateData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete quality inspection
// Endpoint: DELETE /api/quality-inspections/:id
// Request: {}
// Response: { success: boolean, message: string, inspection: QualityInspection }
export const deleteQualityInspection = async (id: string) => {
  try {
    const response = await api.delete(`/api/quality-inspections/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};