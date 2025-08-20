const Milestone = require('../models/Milestone.js');
const Project = require('../models/Project.js');

class MilestoneService {
  static async create(projectId, milestoneData, userId) {
    try {
      console.log('=== MILESTONE SERVICE CREATE START ===');
      console.log('Creating milestone for project:', projectId);
      console.log('Milestone data:', {
        name: milestoneData.name,
        amount: milestoneData.amount,
        dueDate: milestoneData.dueDate
      });

      // Verify project exists and user has access
      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      const milestone = new Milestone({
        ...milestoneData,
        projectId: projectId,
        createdBy: userId,
      });

      const savedMilestone = await milestone.save();

      // Populate creator for response
      const populatedMilestone = await Milestone.findById(savedMilestone._id)
        .populate('createdBy', 'name email role avatar');

      console.log('✅ Milestone created successfully:', savedMilestone.name);
      return populatedMilestone;
    } catch (error) {
      console.error('❌ Milestone creation failed:', error.message);
      throw new Error(`Failed to create milestone: ${error.message}`);
    }
  }

  static async getByProjectId(projectId, userId, userRole) {
    try {
      console.log('=== MILESTONE SERVICE GET BY PROJECT ID START ===');
      console.log('Getting milestones for project:', projectId);

      // Verify project exists and user has access
      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      // Check if user has access to this project
      if (userRole === 'user') {
        const hasAccess = project.createdBy.toString() === userId ||
                         project.teamMembers.some(member => member.toString() === userId);

        if (!hasAccess) {
          throw new Error('Access denied to this project');
        }
      }

      const milestones = await Milestone.find({ projectId })
        .populate('createdBy', 'name email role avatar')
        .sort({ dueDate: 1 }); // Sort by due date ascending

      console.log(`✅ Retrieved ${milestones.length} milestones`);
      return milestones;
    } catch (error) {
      console.error('❌ Get milestones failed:', error.message);
      throw new Error(`Failed to get milestones: ${error.message}`);
    }
  }

  static async updateStatus(projectId, milestoneId, status, userId, userRole) {
    try {
      console.log('=== MILESTONE SERVICE UPDATE STATUS START ===');
      console.log('Updating milestone:', milestoneId, 'to status:', status);

      // Verify project exists and user has access
      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      // Check if user has access to this project
      if (userRole === 'user') {
        const hasAccess = project.createdBy.toString() === userId ||
                         project.teamMembers.some(member => member.toString() === userId);

        if (!hasAccess) {
          throw new Error('Access denied to this project');
        }
      }

      const milestone = await Milestone.findOne({ _id: milestoneId, projectId });
      if (!milestone) {
        throw new Error('Milestone not found');
      }

      // Validate status
      const validStatuses = ['pending', 'completed', 'overdue'];
      if (!validStatuses.includes(status)) {
        throw new Error('Invalid status value');
      }

      milestone.status = status;
      if (status === 'completed') {
        milestone.completedDate = new Date();
      } else {
        milestone.completedDate = undefined;
      }

      const updatedMilestone = await milestone.save();

      const populatedMilestone = await Milestone.findById(updatedMilestone._id)
        .populate('createdBy', 'name email role avatar');

      console.log('✅ Milestone status updated successfully:', updatedMilestone.name);
      return populatedMilestone;
    } catch (error) {
      console.error('❌ Update milestone status failed:', error.message);
      throw new Error(`Failed to update milestone status: ${error.message}`);
    }
  }

  static async deleteById(projectId, milestoneId, userId, userRole) {
    try {
      console.log('=== MILESTONE SERVICE DELETE BY ID START ===');
      console.log('Deleting milestone:', milestoneId, 'from project:', projectId);

      // Verify project exists and user has access
      const project = await Project.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      // Check if user has access to this project
      if (userRole === 'user') {
        const hasAccess = project.createdBy.toString() === userId ||
                         project.teamMembers.some(member => member.toString() === userId);

        if (!hasAccess) {
          throw new Error('Access denied to this project');
        }
      }

      const milestone = await Milestone.findOne({ _id: milestoneId, projectId });
      if (!milestone) {
        throw new Error('Milestone not found');
      }

      await Milestone.findByIdAndDelete(milestoneId);

      console.log('✅ Milestone deleted successfully:', milestone.name);
      return milestone;
    } catch (error) {
      console.error('❌ Delete milestone failed:', error.message);
      throw new Error(`Failed to delete milestone: ${error.message}`);
    }
  }
}

module.exports = MilestoneService;