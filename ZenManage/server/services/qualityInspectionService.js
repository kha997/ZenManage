const QualityInspection = require('../models/QualityInspection.js');
const User = require('../models/User.js');

class QualityInspectionService {
  static async create(inspectionData, userId) {
    try {
      console.log('=== QUALITY INSPECTION SERVICE CREATE START ===');
      console.log('Creating quality inspection with data:', {
        title: inspectionData.title,
        productName: inspectionData.productDetails?.name,
        inspector: inspectionData.inspector,
        createdBy: userId
      });

      // Validate inspector exists
      if (inspectionData.inspector) {
        const inspector = await User.findById(inspectionData.inspector);
        if (!inspector) {
          throw new Error('Inspector not found');
        }
      }

      const inspection = new QualityInspection({
        ...inspectionData,
        createdBy: userId,
      });

      const savedInspection = await inspection.save();

      // Populate inspector and creator for response
      const populatedInspection = await QualityInspection.findById(savedInspection._id)
        .populate('inspector', 'name email role avatar')
        .populate('createdBy', 'name email role avatar');

      console.log('✅ Quality inspection created successfully:', savedInspection.title);
      return populatedInspection;
    } catch (error) {
      console.error('❌ Quality inspection creation failed:', error.message);
      throw new Error(`Failed to create quality inspection: ${error.message}`);
    }
  }

  static async getAll(userId, userRole) {
    try {
      console.log('=== QUALITY INSPECTION SERVICE GET ALL START ===');
      console.log('Getting quality inspections for user:', userId, 'with role:', userRole);

      let query = {};

      // If user is not admin or superadmin, only show inspections they're involved in
      if (userRole === 'user') {
        query = {
          $or: [
            { createdBy: userId },
            { inspector: userId }
          ]
        };
      }

      const inspections = await QualityInspection.find(query)
        .populate('inspector', 'name email role avatar')
        .populate('createdBy', 'name email role avatar')
        .sort({ updatedAt: -1 });

      console.log(`✅ Retrieved ${inspections.length} quality inspections`);
      return inspections;
    } catch (error) {
      console.error('❌ Get all quality inspections failed:', error.message);
      throw new Error(`Failed to get quality inspections: ${error.message}`);
    }
  }

  static async getById(inspectionId, userId, userRole) {
    try {
      console.log('=== QUALITY INSPECTION SERVICE GET BY ID START ===');
      console.log('Getting quality inspection:', inspectionId, 'for user:', userId);

      const inspection = await QualityInspection.findById(inspectionId)
        .populate('inspector', 'name email role avatar')
        .populate('createdBy', 'name email role avatar');

      if (!inspection) {
        throw new Error('Quality inspection not found');
      }

      // Check if user has access to this inspection
      if (userRole === 'user') {
        const hasAccess = inspection.createdBy._id.toString() === userId ||
                         inspection.inspector._id.toString() === userId;

        if (!hasAccess) {
          throw new Error('Access denied to this quality inspection');
        }
      }

      console.log('✅ Quality inspection retrieved successfully:', inspection.title);
      return inspection;
    } catch (error) {
      console.error('❌ Get quality inspection by ID failed:', error.message);
      throw new Error(`Failed to get quality inspection: ${error.message}`);
    }
  }

  static async updateById(inspectionId, updateData, userId, userRole) {
    try {
      console.log('=== QUALITY INSPECTION SERVICE UPDATE BY ID START ===');
      console.log('Updating quality inspection:', inspectionId, 'by user:', userId);

      const inspection = await QualityInspection.findById(inspectionId);
      if (!inspection) {
        throw new Error('Quality inspection not found');
      }

      // Check if user has permission to update
      if (userRole === 'user') {
        const hasAccess = inspection.createdBy.toString() === userId ||
                         inspection.inspector.toString() === userId;
        if (!hasAccess) {
          throw new Error('Access denied to update this quality inspection');
        }
      }

      // Validate inspector if provided
      if (updateData.inspector) {
        const inspector = await User.findById(updateData.inspector);
        if (!inspector) {
          throw new Error('Inspector not found');
        }
      }

      const updatedInspection = await QualityInspection.findByIdAndUpdate(
        inspectionId,
        { ...updateData, updatedAt: Date.now() },
        { new: true, runValidators: true }
      )
      .populate('inspector', 'name email role avatar')
      .populate('createdBy', 'name email role avatar');

      console.log('✅ Quality inspection updated successfully:', updatedInspection.title);
      return updatedInspection;
    } catch (error) {
      console.error('❌ Update quality inspection failed:', error.message);
      throw new Error(`Failed to update quality inspection: ${error.message}`);
    }
  }

  static async deleteById(inspectionId, userId, userRole) {
    try {
      console.log('=== QUALITY INSPECTION SERVICE DELETE BY ID START ===');
      console.log('Deleting quality inspection:', inspectionId, 'by user:', userId);

      const inspection = await QualityInspection.findById(inspectionId);
      if (!inspection) {
        throw new Error('Quality inspection not found');
      }

      // Check if user has permission to delete
      if (userRole === 'user' && inspection.createdBy.toString() !== userId) {
        throw new Error('Access denied to delete this quality inspection');
      }

      await QualityInspection.findByIdAndDelete(inspectionId);

      console.log('✅ Quality inspection deleted successfully:', inspection.title);
      return inspection;
    } catch (error) {
      console.error('❌ Delete quality inspection failed:', error.message);
      throw new Error(`Failed to delete quality inspection: ${error.message}`);
    }
  }
}

module.exports = QualityInspectionService;