const Payment = require('../models/Payment.js');
const Project = require('../models/Project.js');
const User = require('../models/User.js');

class PaymentService {
  static async create(paymentData, userId) {
    try {
      console.log('=== PAYMENT SERVICE CREATE START ===');
      console.log('Creating payment for project:', paymentData.projectId);
      console.log('Payment data:', paymentData);

      // Check if project exists and user has access
      const project = await Project.findById(paymentData.projectId);
      if (!project) {
        throw new Error('Project not found');
      }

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

      console.log('Payment creation access check:', {
        userRole: user.role,
        isSuperAdmin,
        isAdmin,
        isCreator,
        isTeamMember,
        hasAccess: isSuperAdmin || isAdmin || isCreator || isTeamMember
      });

      if (!isSuperAdmin && !isAdmin && !isCreator && !isTeamMember) {
        throw new Error('Access denied to this project');
      }

      const payment = new Payment({
        ...paymentData,
        createdBy: userId
      });

      const savedPayment = await payment.save();
      console.log('✅ Payment created successfully:', savedPayment._id);
      return savedPayment;

    } catch (error) {
      console.error('❌ Payment creation failed:', error.message);
      throw new Error(`Failed to create payment: ${error.message}`);
    }
  }

  static async getByProjectId(projectId, userId) {
    try {
      console.log('=== PAYMENT SERVICE GET BY PROJECT ID START ===');
      console.log('Getting payments for project:', projectId);
      console.log('Requested by user:', userId);

      // Check if project exists and user has access
      console.log('=== PAYMENT SERVICE: CHECKING PROJECT ACCESS ===');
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

      console.log('=== PAYMENT SERVICE: CHECKING USER ACCESS ===');
      console.log('User ID trying to access:', userId.toString());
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

      console.log('Payment access check results:', {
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

      console.log('✅ User has access to project payments');

      const payments = await Payment.find({ projectId: projectId })
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });

      console.log(`✅ Retrieved ${payments.length} payments for project`);
      return payments;

    } catch (error) {
      console.error('❌ Get payments by project ID failed:', error.message);
      throw new Error(`Failed to get payments: ${error.message}`);
    }
  }

  static async update(paymentId, updateData, userId) {
    try {
      console.log('=== PAYMENT SERVICE UPDATE START ===');
      console.log('Updating payment:', paymentId);

      const payment = await Payment.findById(paymentId).populate('projectId');
      if (!payment) {
        throw new Error('Payment not found');
      }

      // Get user to check role
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to the project
      const project = payment.projectId;
      const isSuperAdmin = user.role === 'superadmin';
      const isAdmin = user.role === 'admin';
      const isCreator = project.createdBy.toString() === userId.toString();
      const isTeamMember = project.teamMembers && project.teamMembers.some(
        memberId => memberId.toString() === userId.toString()
      );

      if (!isSuperAdmin && !isAdmin && !isCreator && !isTeamMember) {
        throw new Error('Access denied to this project');
      }

      Object.assign(payment, updateData);
      const updatedPayment = await payment.save();

      console.log('✅ Payment updated successfully');
      return updatedPayment;

    } catch (error) {
      console.error('❌ Payment update failed:', error.message);
      throw new Error(`Failed to update payment: ${error.message}`);
    }
  }

  static async delete(paymentId, userId) {
    try {
      console.log('=== PAYMENT SERVICE DELETE START ===');
      console.log('Deleting payment:', paymentId);

      const payment = await Payment.findById(paymentId).populate('projectId');
      if (!payment) {
        throw new Error('Payment not found');
      }

      // Get user to check role
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has access to the project
      const project = payment.projectId;
      const isSuperAdmin = user.role === 'superadmin';
      const isAdmin = user.role === 'admin';
      const isCreator = project.createdBy.toString() === userId.toString();
      const isTeamMember = project.teamMembers && project.teamMembers.some(
        memberId => memberId.toString() === userId.toString()
      );

      if (!isSuperAdmin && !isAdmin && !isCreator && !isTeamMember) {
        throw new Error('Access denied to this project');
      }

      await Payment.findByIdAndDelete(paymentId);
      console.log('✅ Payment deleted successfully');
      return payment;

    } catch (error) {
      console.error('❌ Payment deletion failed:', error.message);
      throw new Error(`Failed to delete payment: ${error.message}`);
    }
  }
}

module.exports = PaymentService;