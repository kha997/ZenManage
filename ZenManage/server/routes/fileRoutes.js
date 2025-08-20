const express = require('express');
const router = express.Router();
const FileService = require('../services/fileService.js');
const requireUser = require('./middleware/auth.js');
const File = require('../models/File.js');
const path = require('path');
const fs = require('fs');

// GET /api/files/:fileId/download - Download a file (protected route)
router.get('/:fileId/download', requireUser, async (req, res) => {
  try {
    console.log('=== FILE ROUTES: DOWNLOAD FILE START ===');
    console.log('File ID:', req.params.fileId);
    console.log('Authenticated user:', req.user.email);

    // Get file record from database
    const file = await File.findById(req.params.fileId).populate('projectId');
    if (!file) {
      console.error('❌ File not found:', req.params.fileId);
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    console.log('✅ File found:', {
      id: file._id,
      name: file.name,
      originalName: file.originalName,
      path: file.path,
      projectId: file.projectId._id
    });

    // Check if user has access to the project
    const project = file.projectId;
    const user = req.user;
    
    const isSuperAdmin = user.role === 'superadmin';
    const isAdmin = user.role === 'admin';
    const isCreator = project.createdBy.toString() === user._id.toString();
    const isTeamMember = project.teamMembers && project.teamMembers.some(
      memberId => memberId.toString() === user._id.toString()
    );

    console.log('Download access check:', {
      userRole: user.role,
      isSuperAdmin,
      isAdmin,
      isCreator,
      isTeamMember,
      hasAccess: isSuperAdmin || isAdmin || isCreator || isTeamMember
    });

    if (!isSuperAdmin && !isAdmin && !isCreator && !isTeamMember) {
      console.error('❌ Access denied to download file');
      return res.status(403).json({
        success: false,
        message: 'Access denied to this file'
      });
    }

    console.log('✅ User has access to download file');

    // Check if physical file exists
    if (!file.path || !fs.existsSync(file.path)) {
      console.error('❌ Physical file not found:', file.path);
      return res.status(404).json({
        success: false,
        message: 'Physical file not found on server'
      });
    }

    console.log('✅ Physical file exists, starting download');

    // Set appropriate headers for file download
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader('Content-Length', file.size);

    // Stream the file to the response
    const fileStream = fs.createReadStream(file.path);
    fileStream.pipe(res);

    fileStream.on('error', (error) => {
      console.error('❌ File stream error:', error.message);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Error streaming file'
        });
      }
    });

    fileStream.on('end', () => {
      console.log('✅ File download completed successfully');
    });

  } catch (error) {
    console.error('=== FILE ROUTES ERROR ===');
    console.error('Download file failed:', error.message);
    console.error('Error stack:', error.stack);

    res.status(500).json({
      success: false,
      message: 'Failed to download file',
      error: error.message
    });
  }
});

// DELETE /api/files/:fileId - Delete a file (protected route)
router.delete('/:fileId', requireUser, async (req, res) => {
  try {
    console.log('=== FILE ROUTES: DELETE FILE START ===');
    console.log('File ID:', req.params.fileId);
    console.log('Authenticated user:', req.user.email);

    const deletedFile = await FileService.deleteFile(req.params.fileId, req.user._id);

    res.status(200).json({
      success: true,
      message: 'File deleted successfully',
      file: deletedFile
    });

  } catch (error) {
    console.error('=== FILE ROUTES ERROR ===');
    console.error('Delete file failed:', error.message);

    const statusCode = error.message.includes('not found') || error.message.includes('Access denied') ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: 'Failed to delete file',
      error: error.message
    });
  }
});

module.exports = router;