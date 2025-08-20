const SalesOpportunity = require('../models/SalesOpportunity');
const User = require('../models/User');

class SalesOpportunityService {
  
  async createOpportunity(opportunityData, userId) {
    console.log('=== SalesOpportunityService.createOpportunity ===');
    console.log('Creating opportunity:', opportunityData.title);
    console.log('Created by user:', userId);

    try {
      // Validate assigned user exists
      if (opportunityData.assignedTo) {
        const assignedUser = await User.findById(opportunityData.assignedTo);
        if (!assignedUser) {
          throw new Error('Assigned user not found');
        }
      }

      // Set creator
      opportunityData.createdBy = userId;
      
      // If no assignedTo specified, assign to creator
      if (!opportunityData.assignedTo) {
        opportunityData.assignedTo = userId;
      }

      const opportunity = new SalesOpportunity(opportunityData);
      const savedOpportunity = await opportunity.save();
      
      // Populate references
      await savedOpportunity.populate([
        { path: 'assignedTo', select: 'name email' },
        { path: 'createdBy', select: 'name email' }
      ]);

      console.log('✅ Opportunity created successfully:', savedOpportunity._id);
      return savedOpportunity;
    } catch (error) {
      console.error('❌ Error creating opportunity:', error.message);
      throw error;
    }
  }

  async getOpportunities(userId, userRole, filters = {}) {
    console.log('=== SalesOpportunityService.getOpportunities ===');
    console.log('User ID:', userId, 'Role:', userRole);
    console.log('Filters:', filters);

    try {
      let query = {};

      // Role-based access control
      if (userRole === 'user') {
        // Users can only see opportunities assigned to them or created by them
        query.$or = [
          { assignedTo: userId },
          { createdBy: userId }
        ];
      }
      // Admins and superadmins can see all opportunities

      // Apply filters
      if (filters.status) {
        query.status = filters.status;
      }
      if (filters.priority) {
        query.priority = filters.priority;
      }
      if (filters.assignedTo) {
        query.assignedTo = filters.assignedTo;
      }
      if (filters.minValue) {
        query.potentialValue = { ...query.potentialValue, $gte: filters.minValue };
      }
      if (filters.maxValue) {
        query.potentialValue = { ...query.potentialValue, $lte: filters.maxValue };
      }

      const opportunities = await SalesOpportunity.find(query)
        .populate('assignedTo', 'name email')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });

      console.log(`✅ Found ${opportunities.length} opportunities`);
      return opportunities;
    } catch (error) {
      console.error('❌ Error fetching opportunities:', error.message);
      throw error;
    }
  }

  async getOpportunityById(opportunityId, userId, userRole) {
    console.log('=== SalesOpportunityService.getOpportunityById ===');
    console.log('Opportunity ID:', opportunityId);
    console.log('User ID:', userId, 'Role:', userRole);

    try {
      let query = { _id: opportunityId };

      // Role-based access control
      if (userRole === 'user') {
        query.$or = [
          { assignedTo: userId },
          { createdBy: userId }
        ];
      }

      const opportunity = await SalesOpportunity.findOne(query)
        .populate('assignedTo', 'name email')
        .populate('createdBy', 'name email');

      if (!opportunity) {
        throw new Error('Sales opportunity not found or access denied');
      }

      console.log('✅ Opportunity found:', opportunity.title);
      return opportunity;
    } catch (error) {
      console.error('❌ Error fetching opportunity:', error.message);
      throw error;
    }
  }

  async updateOpportunity(opportunityId, updateData, userId, userRole) {
    console.log('=== SalesOpportunityService.updateOpportunity ===');
    console.log('Opportunity ID:', opportunityId);
    console.log('User ID:', userId, 'Role:', userRole);

    try {
      let query = { _id: opportunityId };

      // Role-based access control
      if (userRole === 'user') {
        query.$or = [
          { assignedTo: userId },
          { createdBy: userId }
        ];
      }

      // Validate assigned user if being updated
      if (updateData.assignedTo) {
        const assignedUser = await User.findById(updateData.assignedTo);
        if (!assignedUser) {
          throw new Error('Assigned user not found');
        }
      }

      const opportunity = await SalesOpportunity.findOneAndUpdate(
        query,
        updateData,
        { new: true, runValidators: true }
      ).populate([
        { path: 'assignedTo', select: 'name email' },
        { path: 'createdBy', select: 'name email' }
      ]);

      if (!opportunity) {
        throw new Error('Sales opportunity not found or access denied');
      }

      console.log('✅ Opportunity updated successfully:', opportunity.title);
      return opportunity;
    } catch (error) {
      console.error('❌ Error updating opportunity:', error.message);
      throw error;
    }
  }

  async deleteOpportunity(opportunityId, userId, userRole) {
    console.log('=== SalesOpportunityService.deleteOpportunity ===');
    console.log('Opportunity ID:', opportunityId);
    console.log('User ID:', userId, 'Role:', userRole);

    try {
      let query = { _id: opportunityId };

      // Role-based access control
      if (userRole === 'user') {
        query.$or = [
          { assignedTo: userId },
          { createdBy: userId }
        ];
      }

      const opportunity = await SalesOpportunity.findOneAndDelete(query);

      if (!opportunity) {
        throw new Error('Sales opportunity not found or access denied');
      }

      console.log('✅ Opportunity deleted successfully:', opportunity.title);
      return opportunity;
    } catch (error) {
      console.error('❌ Error deleting opportunity:', error.message);
      throw error;
    }
  }

  async getOpportunityStats(userId, userRole) {
    console.log('=== SalesOpportunityService.getOpportunityStats ===');
    console.log('User ID:', userId, 'Role:', userRole);

    try {
      let matchQuery = {};

      // Role-based access control
      if (userRole === 'user') {
        matchQuery.$or = [
          { assignedTo: userId },
          { createdBy: userId }
        ];
      }

      const stats = await SalesOpportunity.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            totalOpportunities: { $sum: 1 },
            totalValue: { $sum: '$potentialValue' },
            avgValue: { $avg: '$potentialValue' },
            statusBreakdown: {
              $push: '$status'
            },
            priorityBreakdown: {
              $push: '$priority'
            }
          }
        }
      ]);

      const statusStats = await SalesOpportunity.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalValue: { $sum: '$potentialValue' }
          }
        }
      ]);

      console.log('✅ Stats calculated successfully');
      return {
        overview: stats[0] || {
          totalOpportunities: 0,
          totalValue: 0,
          avgValue: 0
        },
        byStatus: statusStats
      };
    } catch (error) {
      console.error('❌ Error calculating stats:', error.message);
      throw error;
    }
  }
}

module.exports = new SalesOpportunityService();