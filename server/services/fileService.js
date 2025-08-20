const File = require('../models/File.js');
const Project = require('../models/Project.js');
const User = require('../models/User.js');
const NotificationService = require('./notificationService.js');
const path = require('path');
const fs = require('fs').promises;

class FileService {
  static async uploadFile(projectId, userId, fileData, fileName, description) {
    try {
      console.log('=== FILE SERVICE UPLOAD START ===');
      console.log('Uploading file for project:', projectId, 'by user:', userId);
      console.log('File data:', {
        originalName: fileData.originalname,
        size: fileData.size,
        mimetype: fileData.mimetype,
        path: fileData.path,
        filename: fileData.filename
      });
      console.log('Custom fileName:', fileName);
      console.log('Description:', description);

      // Check if project exists and user has access
      console.log('=== FILE SERVICE: CHECKING PROJECT ACCESS ===');
      const project = await Project.findById(projectId);
      if (!project) {
        console.error('❌ Project not found:', projectId);
        throw new Error('Project not found');
      }

      console.log('✅ Project found:', {
        id: project._id,
        name: project.name,
        createdBy: project.createdBy,
        teamMembers: project.teamMembers
      });

      // Get user to check role
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      console.log('=== FILE SERVICE: CHECKING USER ACCESS ===');
      console.log('User ID trying to upload:', userId.toString());
      console.log('User role:', user.role);
      console.log('Project created by:', project.createdBy.toString());
      console.log('Project team members:', project.teamMembers?.map(tm => tm.toString()) || []);

      // Check if user has access - superadmin and admin have access to all projects
      const isSuperAdmin = user.role === 'superadmin';
      const isAdmin = user.role === 'admin';
      const isCreator = project.createdBy.toString() === userId.toString();
      const isTeamMember = project.teamMembers && project.teamMembers.some(
        memberId => memberId.toString() === userId.toString()
      );

      console.log('Access check results:', {
        userRole: user.role,
        isSuperAdmin,
        isAdmin,
        isCreator,
        isTeamMember,
        hasAccess: isSuperAdmin || isAdmin || isCreator || isTeamMember
      });

      if (!isSuperAdmin && !isAdmin && !isCreator && !isTeamMember) {
        console.error('❌ Access denied - User does not have sufficient privileges');
        console.error('User ID:', userId.toString());
        console.error('User role:', user.role);
        console.error('Project creator:', project.createdBy.toString());
        console.error('Team members:', project.teamMembers?.map(tm => tm.toString()) || []);
        throw new Error('Access denied to this project');
      }

      console.log('✅ User has access to project');

      // Create file record with correct field names
      console.log('=== FILE SERVICE: PREPARING FILE DATA ===');
      const fileRecord = {
        projectId: projectId,
        name: fileName || fileData.originalname,
        description: description || '',
        originalName: fileData.originalname,
        size: fileData.size,
        mimeType: fileData.mimetype,
        uploadedBy: userId,
        path: fileData.path,
        filename: fileData.filename
      };

      console.log('File record to be saved:', fileRecord);

      const file = new File(fileRecord);

      console.log('=== FILE SERVICE: SAVING FILE RECORD ===');
      const savedFile = await file.save();
      console.log('✅ File record saved:', savedFile._id);

      // Create notification for file upload
      console.log('=== FILE SERVICE: CREATING NOTIFICATION ===');
      try {
        await NotificationService.createFileUploadNotification({
          _id: savedFile._id,
          name: savedFile.name,
          projectId: projectId,
          projectName: project.name
        }, userId);
        console.log('✅ File upload notification created');
      } catch (notificationError) {
        console.error('❌ Failed to create notification:', notificationError.message);
        // Don't fail the file upload if notification fails
      }

      console.log('✅ File upload completed successfully');
      return savedFile;

    } catch (error) {
      console.error('❌ File upload failed:', error.message);
      console.error('Error stack:', error.stack);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  static async getProjectFiles(projectId, userId) {
    try {
      console.log('=== FILE SERVICE GET PROJECT FILES START ===');
      console.log('Getting files for project:', projectId, 'by user:', userId);

      // Check if project exists and user has access
      console.log('=== FILE SERVICE: CHECKING PROJECT ACCESS FOR FILE LIST ===');
      const project = await Project.findById(projectId);
      if (!project) {
        console.error('❌ Project not found:', projectId);
        throw new Error('Project not found');
      }

      console.log('✅ Project found for file list:', project.name);

      // Get user to check role
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access - superadmin and admin have access to all projects
      const isSuperAdmin = user.role === 'superadmin';
      const isAdmin = user.role === 'admin';
      const isCreator = project.createdBy.toString() === userId.toString();
      const isTeamMember = project.teamMembers && project.teamMembers.some(
        memberId => memberId.toString() === userId.toString()
      );

      console.log('File list access check:', {
        userRole: user.role,
        isSuperAdmin,
        isAdmin,
        isCreator,
        isTeamMember,
        hasAccess: isSuperAdmin || isAdmin || isCreator || isTeamMember
      });

      if (!isSuperAdmin && !isAdmin && !isCreator && !isTeamMember) {
        console.error('❌ Access denied to project files');
        throw new Error('Access denied to this project');
      }

      const files = await File.find({ projectId: projectId })
        .populate('uploadedBy', 'name email')
        .sort({ createdAt: -1 });

      console.log(`✅ Retrieved ${files.length} files for project`);
      return files;

    } catch (error) {
      console.error('❌ Get project files failed:', error.message);
      throw new Error(`Failed to get project files: ${error.message}`);
    }
  }

  static async deleteFile(fileId, userId) {
    try {
      console.log('=== FILE SERVICE DELETE FILE START ===');
      console.log('Deleting file:', fileId, 'by user:', userId);

      const file = await File.findById(fileId).populate('projectId');
      if (!file) {
        throw new Error('File not found');
      }

      // Get user to check role
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to the project
      const project = file.projectId;
      const isSuperAdmin = user.role === 'superadmin';
      const isAdmin = user.role === 'admin';
      const isCreator = project.createdBy.toString() === userId.toString();
      const isTeamMember = project.teamMembers && project.teamMembers.some(
        memberId => memberId.toString() === userId.toString()
      );

      if (!isSuperAdmin && !isAdmin && !isCreator && !isTeamMember) {
        throw new Error('Access denied to this project');
      }

      // Delete physical file if it exists
      if (file.path) {
        try {
          await fs.unlink(file.path);
          console.log('✅ Physical file deleted');
        } catch (fsError) {
          console.error('❌ Failed to delete physical file:', fsError.message);
          // Continue with database deletion even if physical file deletion fails
        }
      }

      await File.findByIdAndDelete(fileId);
      console.log('✅ File deleted successfully');
      return file;

    } catch (error) {
      console.error('❌ Delete file failed:', error.message);
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }
}

module.exports = FileService;