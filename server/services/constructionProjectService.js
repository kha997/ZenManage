const Project = require('../models/Project.js');
const User = require('../models/User.js');

class ConstructionProjectService {
  static async create(projectData, userId) {
    try {
      console.log('=== CONSTRUCTION PROJECT SERVICE CREATE START ===');
      console.log('Creating construction project with data:', {
        name: projectData.name,
        location: projectData.location,
        createdBy: userId
      });

      // Validate required fields for construction projects
      if (!projectData.location) {
        throw new Error('Location is required for construction projects');
      }

      // Validate team members exist
      if (projectData.teamMembers && projectData.teamMembers.length > 0) {
        const validMembers = await User.find({
          _id: { $in: projectData.teamMembers }
        }).select('_id');

        if (validMembers.length !== projectData.teamMembers.length) {
          throw new Error('One or more team members not found');
        }
      }

      const project = new Project({
        ...projectData,
        module: 'construction', // Force module to be construction
        createdBy: userId,
      });

      const savedProject = await project.save();

      // Populate team members and creator for response
      const populatedProject = await Project.findById(savedProject._id)
        .populate('teamMembers', 'name email role avatar')
        .populate('createdBy', 'name email role avatar');

      console.log('✅ Construction project created successfully:', savedProject.name);
      return populatedProject;
    } catch (error) {
      console.error('❌ Construction project creation failed:', error.message);
      throw new Error(`Failed to create construction project: ${error.message}`);
    }
  }

  static async getAll(userId, userRole) {
    try {
      console.log('=== CONSTRUCTION PROJECT SERVICE GET ALL START ===');
      console.log('Getting construction projects for user:', userId, 'with role:', userRole);

      let query = { module: 'construction' };

      // If user is not admin or superadmin, only show projects they're involved in
      if (userRole === 'user') {
        query = {
          module: 'construction',
          $or: [
            { createdBy: userId },
            { teamMembers: userId }
          ]
        };
      }

      const projects = await Project.find(query)
        .populate('teamMembers', 'name email role avatar')
        .populate('createdBy', 'name email role avatar')
        .sort({ updatedAt: -1 });

      console.log(`✅ Retrieved ${projects.length} construction projects`);
      return projects;
    } catch (error) {
      console.error('❌ Get all construction projects failed:', error.message);
      throw new Error(`Failed to get construction projects: ${error.message}`);
    }
  }

  static async getById(projectId, userId, userRole) {
    try {
      console.log('=== CONSTRUCTION PROJECT SERVICE GET BY ID START ===');
      console.log('Getting construction project:', projectId, 'for user:', userId);

      const project = await Project.findById(projectId)
        .populate('teamMembers', 'name email role avatar')
        .populate('createdBy', 'name email role avatar');

      if (!project) {
        throw new Error('Construction project not found');
      }

      if (project.module !== 'construction') {
        throw new Error('Project is not a construction project');
      }

      // Check if user has access to this project
      if (userRole === 'user') {
        const hasAccess = project.createdBy._id.toString() === userId ||
                         project.teamMembers.some(member => member._id.toString() === userId);

        if (!hasAccess) {
          throw new Error('Access denied to this construction project');
        }
      }

      console.log('✅ Construction project retrieved successfully:', project.name);
      return project;
    } catch (error) {
      console.error('❌ Get construction project by ID failed:', error.message);
      throw new Error(`Failed to get construction project: ${error.message}`);
    }
  }

  static async updateById(projectId, updateData, userId, userRole) {
    try {
      console.log('=== CONSTRUCTION PROJECT SERVICE UPDATE BY ID START ===');
      console.log('Updating construction project:', projectId, 'by user:', userId);

      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Construction project not found');
      }

      if (project.module !== 'construction') {
        throw new Error('Project is not a construction project');
      }

      // Check if user has permission to update
      if (userRole === 'user' && project.createdBy.toString() !== userId) {
        throw new Error('Access denied to update this construction project');
      }

      // Validate team members if provided
      if (updateData.teamMembers && updateData.teamMembers.length > 0) {
        const validMembers = await User.find({
          _id: { $in: updateData.teamMembers }
        }).select('_id');

        if (validMembers.length !== updateData.teamMembers.length) {
          throw new Error('One or more team members not found');
        }
      }

      // Ensure module remains construction
      updateData.module = 'construction';

      const updatedProject = await Project.findByIdAndUpdate(
        projectId,
        { ...updateData, updatedAt: Date.now() },
        { new: true, runValidators: true }
      )
      .populate('teamMembers', 'name email role avatar')
      .populate('createdBy', 'name email role avatar');

      console.log('✅ Construction project updated successfully:', updatedProject.name);
      return updatedProject;
    } catch (error) {
      console.error('❌ Update construction project failed:', error.message);
      throw new Error(`Failed to update construction project: ${error.message}`);
    }
  }

  static async deleteById(projectId, userId, userRole) {
    try {
      console.log('=== CONSTRUCTION PROJECT SERVICE DELETE BY ID START ===');
      console.log('Deleting construction project:', projectId, 'by user:', userId);

      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Construction project not found');
      }

      if (project.module !== 'construction') {
        throw new Error('Project is not a construction project');
      }

      // Check if user has permission to delete
      if (userRole === 'user' && project.createdBy.toString() !== userId) {
        throw new Error('Access denied to delete this construction project');
      }

      await Project.findByIdAndDelete(projectId);

      console.log('✅ Construction project deleted successfully:', project.name);
      return project;
    } catch (error) {
      console.error('❌ Delete construction project failed:', error.message);
      throw new Error(`Failed to delete construction project: ${error.message}`);
    }
  }
}

module.exports = ConstructionProjectService;