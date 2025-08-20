import { api } from './index';

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeout: number;
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
  };
  loginAttempts: {
    maxAttempts: number;
    lockoutDuration: number;
  };
  ipWhitelist: string[];
  auditLogging: boolean;
}

export interface SecurityLog {
  _id: string;
  timestamp: string;
  userId: string;
  action: string;
  ipAddress: string;
  userAgent: string;
  success: boolean;
  details?: string;
}

export interface LoginAttempt {
  _id: string;
  email: string;
  ipAddress: string;
  timestamp: string;
  success: boolean;
  userAgent: string;
}

export const getSecuritySettings = async (): Promise<{ settings: SecuritySettings }> => {
  try {
    console.log('=== GET SECURITY SETTINGS API CALL ===');
    const response = await api.get('/admin/security/settings');
    console.log('✅ Security settings retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get security settings:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get security settings');
  }
};

export const updateSecuritySettings = async (settings: Partial<SecuritySettings>): Promise<{ settings: SecuritySettings }> => {
  try {
    console.log('=== UPDATE SECURITY SETTINGS API CALL ===');
    console.log('Settings to update:', settings);
    const response = await api.put('/admin/security/settings', settings);
    console.log('✅ Security settings updated successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to update security settings:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to update security settings');
  }
};

export const getSecurityLogs = async (page = 1, limit = 50): Promise<{ logs: SecurityLog[], total: number, page: number, totalPages: number }> => {
  try {
    console.log('=== GET SECURITY LOGS API CALL ===');
    console.log('Page:', page, 'Limit:', limit);
    const response = await api.get(`/admin/security/logs?page=${page}&limit=${limit}`);
    console.log('✅ Security logs retrieved successfully');
    console.log('Total logs:', response.data.total);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get security logs:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get security logs');
  }
};

export const getLoginAttempts = async (page = 1, limit = 50): Promise<{ attempts: LoginAttempt[], total: number, page: number, totalPages: number }> => {
  try {
    console.log('=== GET LOGIN ATTEMPTS API CALL ===');
    console.log('Page:', page, 'Limit:', limit);
    const response = await api.get(`/admin/security/login-attempts?page=${page}&limit=${limit}`);
    console.log('✅ Login attempts retrieved successfully');
    console.log('Total attempts:', response.data.total);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get login attempts:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get login attempts');
  }
};

export const clearSecurityLogs = async (): Promise<{ message: string }> => {
  try {
    console.log('=== CLEAR SECURITY LOGS API CALL ===');
    const response = await api.delete('/admin/security/logs');
    console.log('✅ Security logs cleared successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to clear security logs:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to clear security logs');
  }
};

export const addIpToWhitelist = async (ipAddress: string): Promise<{ settings: SecuritySettings }> => {
  try {
    console.log('=== ADD IP TO WHITELIST API CALL ===');
    console.log('IP Address:', ipAddress);
    const response = await api.post('/admin/security/whitelist', { ipAddress });
    console.log('✅ IP address added to whitelist successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to add IP to whitelist:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to add IP to whitelist');
  }
};

export const removeIpFromWhitelist = async (ipAddress: string): Promise<{ settings: SecuritySettings }> => {
  try {
    console.log('=== REMOVE IP FROM WHITELIST API CALL ===');
    console.log('IP Address:', ipAddress);
    const response = await api.delete(`/admin/security/whitelist/${encodeURIComponent(ipAddress)}`);
    console.log('✅ IP address removed from whitelist successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to remove IP from whitelist:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to remove IP from whitelist');
  }
};

export const generateSecurityReport = async (): Promise<{ report: any }> => {
  try {
    console.log('=== GENERATE SECURITY REPORT API CALL ===');
    const response = await api.get('/admin/security/report');
    console.log('✅ Security report generated successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to generate security report:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to generate security report');
  }
};

export const resetUserPassword = async (userId: string, newPassword: string): Promise<{ message: string }> => {
  try {
    console.log('=== RESET USER PASSWORD API CALL ===');
    console.log('User ID:', userId);
    const response = await api.post(`/admin/security/reset-password/${userId}`, { newPassword });
    console.log('✅ User password reset successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to reset user password:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to reset user password');
  }
};

export const lockUserAccount = async (userId: string): Promise<{ message: string }> => {
  try {
    console.log('=== LOCK USER ACCOUNT API CALL ===');
    console.log('User ID:', userId);
    const response = await api.post(`/admin/security/lock-account/${userId}`);
    console.log('✅ User account locked successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to lock user account:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to lock user account');
  }
};

export const unlockUserAccount = async (userId: string): Promise<{ message: string }> => {
  try {
    console.log('=== UNLOCK USER ACCOUNT API CALL ===');
    console.log('User ID:', userId);
    const response = await api.post(`/admin/security/unlock-account/${userId}`);
    console.log('✅ User account unlocked successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to unlock user account:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to unlock user account');
  }
};