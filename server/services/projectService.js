const Project = require('../models/Project.js');
const User = require('../models/User.js');

class ProjectService {
  static async create(projectData, userId) {
    try {
      console.log('=== PROJECT SERVICE CREATE START ===');
      console.log('Creating project:', projectData.name);
      console.log('Created by user:', userId);

      // Verify user exists and has permission to create projects
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      console.log('User creating project:', {
        email: user.email,
        role: user.role
      });

      // Only admin and superadmin can create projects
      if (user.role !== 'admin' && user.role !== 'superadmin') {
        console.error('❌ Access denied - User role:', user.role);
        throw new Error('Access denied. Only administrators can create projects.');
      }

      const project = new Project({
        ...projectData,
        createdBy: userId
      });

      const savedProject = await project.save();
      console.log('✅ Project created successfully:', savedProject._id);
      return savedProject;

    } catch (error) {
      console.error('❌ Project creation failed:', error.message);
      throw new Error(`Failed to create project: ${error.message}`);
    }
  }

  static async getById(projectId, userId, userRole) {
    try {
      console.log('=== PROJECT SERVICE GET BY ID START ===');
      const project = await Project.findById(projectId)
        .populate('createdBy', 'name email role avatar')
        .populate('teamMembers', 'name email role avatar')
        .populate('assignedTo', 'name email role avatar');

      if (!project) {
        throw new Error('Project not found');
      }

      if (!project.createdBy) {
        console.error('❌ Data integrity error: Project creator not found for project ID:', projectId);
        throw new Error('Project data is corrupted: creator not found');
      }

      // Check access for regular users
      if (userRole === 'user') {
        const isCreator = project.createdBy._id.toString() === userId.toString();
        const isAssigned = project.assignedTo && project.assignedTo._id.toString() === userId.toString();
        const isTeamMember = project.teamMembers && project.teamMembers.some(member =>
          member && member._id.toString() === userId.toString()
        );

        console.log('=== USER ACCESS CHECK FOR PROJECT ===');
        console.log('Project ID:', projectId);
        console.log('User ID:', userId);
        console.log('Is creator:', isCreator);
        console.log('Is assigned:', isAssigned);
        console.log('Is team member:', isTeamMember);

        if (!isCreator && !isTeamMember && !isAssigned) {
          throw new Error('Access denied to this project');
        }
      }

      return project;
    } catch (error) {
      console.error('❌ Get project by ID failed:', error.message);
      throw new Error(`Failed to get project: ${error.message}`);
    }
  }

  static async getAll(userId) {
    try {
      console.log('=== PROJECT SERVICE GET ALL START ===');
      console.log('Getting projects for user:', userId);

      // Get user to check role
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      console.log('User requesting projects:', {
        email: user.email,
        role: user.role,
        id: user._id
      });

      let projects;

      if (user.role === 'superadmin' || user.role === 'admin') {
        console.log('=== ADMIN/SUPERADMIN - GETTING ALL PROJECTS ===');
        // Admins and superadmins see all projects
        projects = await Project.find({})
          .populate('createdBy', 'name email')
          .populate('teamMembers', 'name email')
          .populate('assignedTo', 'name email')
          .sort({ createdAt: -1 });
      } else if (user.role === 'user') {
        console.log('=== USER - GETTING ASSIGNED PROJECTS ONLY ===');
        console.log('User ID for filtering:', userId);

        // Users only see projects they are assigned to, are team members of, or created
        const query = {
          $or: [
            { createdBy: userId },
            { teamMembers: { $in: [userId] } },
            { assignedTo: userId }
          ]
        };

        console.log('MongoDB query for user projects:', JSON.stringify(query, null, 2));

        projects = await Project.find(query)
          .populate('createdBy', 'name email')
          .populate('teamMembers', 'name email')
          .populate('assignedTo', 'name email')
          .sort({ createdAt: -1 });

        console.log('=== USER PROJECT FILTERING RESULTS ===');
        console.log('Projects found:', projects.length);
        projects.forEach((project, index) => {
          console.log(`Project ${index + 1}:`, {
            id: project._id,
            name: project.name,
            createdBy: project.createdBy?._id,
            teamMembers: project.teamMembers?.map(tm => tm._id),
            assignedTo: project.assignedTo?._id
          });
        });
      } else {
        console.log('=== UNKNOWN ROLE - NO PROJECTS ===');
        projects = [];
      }

      console.log(`✅ Retrieved ${projects.length} projects for user role: ${user.role}`);
      return projects;
    } catch (error) {
      console.error('❌ Get all projects failed:', error.message);
      throw new Error(`Failed to get projects: ${error.message}`);
    }
  }

  static async updateById(projectId, updateData, userId, userRole) {
    try {
      console.log('=== PROJECT SERVICE UPDATE BY ID START ===');
      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      if (!project.createdBy) {
         throw new Error('Project data is corrupted: creator not found');
      }

      // Only admins and superadmins can update projects, or the project creator
      if (userRole === 'user') {
        const isCreator = project.createdBy.toString() === userId;
        if (!isCreator) {
          throw new Error('Access denied to update this project');
        }
      }

      const updatedProject = await Project.findByIdAndUpdate(
        projectId,
        { ...updateData, updatedAt: Date.now() },
        { new: true, runValidators: true }
      )
      .populate('createdBy', 'name email role avatar')
      .populate('teamMembers', 'name email role avatar')
      .populate('assignedTo', 'name email role avatar');

      return updatedProject;
    } catch (error) {
      console.error('❌ Update project failed:', error.message);
      throw new Error(`Failed to update project: ${error.message}`);
    }
  }

  static async deleteById(projectId, userId, userRole) {
    try {
      console.log('=== PROJECT SERVICE DELETE BY ID START ===');
      console.log('Delete request by user:', userId, 'with role:', userRole);

      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      if (!project.createdBy) {
         throw new Error('Project data is corrupted: creator not found');
      }

      // Only admins and superadmins can delete projects
      if (userRole === 'user') {
        console.error('❌ Access denied - Regular users cannot delete projects');
        throw new Error('Access denied. Only administrators can delete projects.');
      }

      console.log('✅ User has permission to delete project');
      await Project.findByIdAndDelete(projectId);
      return project;
    } catch (error) {
      console.error('❌ Delete project failed:', error.message);
      throw new Error(`Failed to delete project: ${error.message}`);
    }
  }
}

module.exports = ProjectService;