import { api } from './index';

export interface SystemSettings {
  maintenanceMode: boolean;
  allowRegistration: boolean;
  emailNotifications: boolean;
  backupEnabled: boolean;
  logLevel: string;
}

export interface DatabaseStatus {
  connectionStatus: string;
  totalCollections: number;
  databaseSize: string;
  lastBackup: string;
}

export interface SystemStats {
  uptime: number;
  memoryUsage: number;
  cpuUsage: number;
  diskUsage: number;
}

export const getSystemSettings = async (): Promise<{ settings: SystemSettings }> => {
  try {
    console.log('=== GET SYSTEM SETTINGS API CALL ===');
    const response = await api.get('/admin/system/settings');
    console.log('✅ System settings retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get system settings:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get system settings');
  }
};

export const updateSystemSettings = async (settings: Partial<SystemSettings>): Promise<{ settings: SystemSettings }> => {
  try {
    console.log('=== UPDATE SYSTEM SETTINGS API CALL ===');
    console.log('Settings to update:', settings);
    const response = await api.put('/admin/system/settings', settings);
    console.log('✅ System settings updated successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to update system settings:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to update system settings');
  }
};

export const getDatabaseStatus = async (): Promise<{ status: DatabaseStatus }> => {
  try {
    console.log('=== GET DATABASE STATUS API CALL ===');
    const response = await api.get('/admin/system/database/status');
    console.log('✅ Database status retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get database status:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get database status');
  }
};

export const createDatabaseBackup = async (): Promise<{ message: string; backupId: string }> => {
  try {
    console.log('=== CREATE DATABASE BACKUP API CALL ===');
    const response = await api.post('/admin/system/database/backup');
    console.log('✅ Database backup created successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create database backup:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to create database backup');
  }
};

export const optimizeDatabase = async (): Promise<{ message: string }> => {
  try {
    console.log('=== OPTIMIZE DATABASE API CALL ===');
    const response = await api.post('/admin/system/database/optimize');
    console.log('✅ Database optimization completed successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to optimize database:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to optimize database');
  }
};

export const getDatabaseLogs = async (limit: number = 100): Promise<{ logs: any[] }> => {
  try {
    console.log('=== GET DATABASE LOGS API CALL ===');
    console.log('Limit:', limit);
    const response = await api.get(`/admin/system/database/logs?limit=${limit}`);
    console.log('✅ Database logs retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get database logs:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get database logs');
  }
};

export const getSystemStats = async (): Promise<{ stats: SystemStats }> => {
  try {
    console.log('=== GET SYSTEM STATS API CALL ===');
    const response = await api.get('/admin/system/stats');
    console.log('✅ System stats retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get system stats:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get system stats');
  }
};

export const getSystemLogs = async (level: string = 'all', limit: number = 100): Promise<{ logs: any[] }> => {
  try {
    console.log('=== GET SYSTEM LOGS API CALL ===');
    console.log('Level:', level, 'Limit:', limit);
    const response = await api.get(`/admin/system/logs?level=${level}&limit=${limit}`);
    console.log('✅ System logs retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get system logs:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get system logs');
  }
};

export const clearSystemLogs = async (): Promise<{ message: string }> => {
  try {
    console.log('=== CLEAR SYSTEM LOGS API CALL ===');
    const response = await api.delete('/admin/system/logs');
    console.log('✅ System logs cleared successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to clear system logs:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to clear system logs');
  }
};

export const restartSystem = async (): Promise<{ message: string }> => {
  try {
    console.log('=== RESTART SYSTEM API CALL ===');
    const response = await api.post('/admin/system/restart');
    console.log('✅ System restart initiated successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to restart system:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to restart system');
  }
};

export const getSecuritySettings = async (): Promise<{ settings: any }> => {
  try {
    console.log('=== GET SECURITY SETTINGS API CALL ===');
    const response = await api.get('/admin/system/security');
    console.log('✅ Security settings retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get security settings:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get security settings');
  }
};

export const updateSecuritySettings = async (settings: any): Promise<{ settings: any }> => {
  try {
    console.log('=== UPDATE SECURITY SETTINGS API CALL ===');
    console.log('Security settings to update:', settings);
    const response = await api.put('/admin/system/security', settings);
    console.log('✅ Security settings updated successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to update security settings:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to update security settings');
  }
};

export const getSecurityLogs = async (limit: number = 100): Promise<{ logs: any[] }> => {
  try {
    console.log('=== GET SECURITY LOGS API CALL ===');
    console.log('Limit:', limit);
    const response = await api.get(`/admin/system/security/logs?limit=${limit}`);
    console.log('✅ Security logs retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get security logs:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get security logs');
  }
};