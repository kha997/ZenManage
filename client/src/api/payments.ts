import api from './api';

// Description: Get payments for a project
// Endpoint: GET /api/projects/:projectId/payments
// Request: {}
// Response: { success: boolean, payments: Array<Payment> }
export const getProjectPayments = async (projectId: string) => {
  try {
    console.log('=== GET PROJECT PAYMENTS START ===');
    console.log('Project ID:', projectId);
    const response = await api.get(`/api/projects/${projectId}/payments`);
    console.log('✅ Project payments retrieved successfully');
    console.log('Response data:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Get project payments error:', error);
    console.error('Error response:', error?.response?.data);
    console.error('Error status:', error?.response?.status);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create payment for a project
// Endpoint: POST /api/projects/:projectId/payments
// Request: { amount: number, description: string, dueDate: string, conditions: string, attachments?: Array<string> }
// Response: { success: boolean, message: string, payment: Payment }
export const createProjectPayment = async (projectId: string, paymentData: {
  amount: number;
  description: string;
  dueDate: string;
  conditions: string;
  attachments?: string[];
}) => {
  try {
    console.log('=== CREATE PROJECT PAYMENT START ===');
    console.log('Project ID:', projectId);
    console.log('Payment data:', paymentData);
    console.log('API URL will be:', `/api/projects/${projectId}/payments`);
    
    const response = await api.post(`/api/projects/${projectId}/payments`, paymentData);
    console.log('✅ Project payment created successfully');
    console.log('Response data:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Create project payment error:', error);
    console.error('Error response:', error?.response);
    console.error('Error response data:', error?.response?.data);
    console.error('Error status:', error?.response?.status);
    console.error('Error config:', error?.config);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get payment by ID
// Endpoint: GET /api/payments/:paymentId
// Request: {}
// Response: { success: boolean, payment: Payment }
export const getPaymentById = async (paymentId: string) => {
  try {
    console.log('=== GET PAYMENT BY ID START ===');
    console.log('Payment ID:', paymentId);
    const response = await api.get(`/api/payments/${paymentId}`);
    console.log('✅ Payment retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Get payment by ID error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update payment status
// Endpoint: PUT /api/payments/:paymentId
// Request: { status?: string, amount?: number, description?: string, dueDate?: string, conditions?: string, attachments?: Array<string> }
// Response: { success: boolean, message: string, payment: Payment }
export const updatePaymentStatus = async (paymentId: string, updateData: {
  status?: string;
  amount?: number;
  description?: string;
  dueDate?: string;
  conditions?: string;
  attachments?: string[];
}) => {
  try {
    console.log('=== UPDATE PAYMENT STATUS START ===');
    console.log('Payment ID:', paymentId);
    console.log('Update data:', updateData);
    const response = await api.put(`/api/payments/${paymentId}`, updateData);
    console.log('✅ Payment status updated successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Update payment status error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete payment
// Endpoint: DELETE /api/payments/:paymentId
// Request: {}
// Response: { success: boolean, message: string, payment: Payment }
export const deletePayment = async (paymentId: string) => {
  try {
    console.log('=== DELETE PAYMENT START ===');
    console.log('Payment ID:', paymentId);
    const response = await api.delete(`/api/payments/${paymentId}`);
    console.log('✅ Payment deleted successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Delete payment error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};