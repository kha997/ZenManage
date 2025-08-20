import { api } from './api';

export const getDatabaseStatus = async () => {
  try {
    console.log('=== GET DATABASE STATUS START ===');
    const response = await api.get('/admin/database/status');
    console.log('✅ Database status retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get database status:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get database status');
  }
};

export const createDatabaseBackup = async () => {
  try {
    console.log('=== CREATE DATABASE BACKUP START ===');
    const response = await api.post('/admin/database/backup');
    console.log('✅ Database backup created successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create database backup:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to create database backup');
  }
};

export const optimizeDatabase = async () => {
  try {
    console.log('=== OPTIMIZE DATABASE START ===');
    const response = await api.post('/admin/database/optimize');
    console.log('✅ Database optimization completed successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to optimize database:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to optimize database');
  }
};

export const getDatabaseLogs = async (limit = 100) => {
  try {
    console.log('=== GET DATABASE LOGS START ===');
    console.log('Logs limit:', limit);
    const response = await api.get(`/admin/database/logs?limit=${limit}`);
    console.log('✅ Database logs retrieved successfully');
    console.log('Logs count:', response.data.logs?.length || 0);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get database logs:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get database logs');
  }
};

export const getDatabaseStats = async () => {
  try {
    console.log('=== GET DATABASE STATS START ===');
    const response = await api.get('/admin/database/stats');
    console.log('✅ Database stats retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get database stats:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get database stats');
  }
};

export const restoreDatabase = async (backupId: string) => {
  try {
    console.log('=== RESTORE DATABASE START ===');
    console.log('Backup ID:', backupId);
    const response = await api.post('/admin/database/restore', { backupId });
    console.log('✅ Database restored successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to restore database:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to restore database');
  }
};

export const getBackupHistory = async () => {
  try {
    console.log('=== GET BACKUP HISTORY START ===');
    const response = await api.get('/admin/database/backups');
    console.log('✅ Backup history retrieved successfully');
    console.log('Backups count:', response.data.backups?.length || 0);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get backup history:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to get backup history');
  }
};

export const deleteBackup = async (backupId: string) => {
  try {
    console.log('=== DELETE BACKUP START ===');
    console.log('Backup ID:', backupId);
    const response = await api.delete(`/admin/database/backups/${backupId}`);
    console.log('✅ Backup deleted successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to delete backup:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to delete backup');
  }
};

export const testDatabaseConnection = async () => {
  try {
    console.log('=== TEST DATABASE CONNECTION START ===');
    const response = await api.get('/admin/database/test-connection');
    console.log('✅ Database connection test completed');
    return response.data;
  } catch (error) {
    console.error('❌ Database connection test failed:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Database connection test failed');
  }
};

export const cleanupDatabase = async () => {
  try {
    console.log('=== CLEANUP DATABASE START ===');
    const response = await api.post('/admin/database/cleanup');
    console.log('✅ Database cleanup completed successfully');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to cleanup database:', error);
    throw new Error(error?.response?.data?.error || error.message || 'Failed to cleanup database');
  }
};