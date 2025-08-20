const { randomUUID } = require('crypto');

const User = require('../models/User.js');
const { hashPassword, comparePassword } = require('../utils/password.js');

class UserService {
  /**
   * Create a new user
   * @param {Object} userData - User data
   * @returns {Promise<Object>} - Created user
   */
  static async create(userData) {
    try {
      console.log('=== USER SERVICE: CREATE USER START ===');
      console.log('Creating user with email:', userData.email);

      // Hash the password before saving
      const hashedPassword = await hashPassword(userData.password);
      console.log('✅ Password hashed successfully');

      const user = new User({
        ...userData,
        password: hashedPassword
      });

      const savedUser = await user.save();
      console.log('✅ User created successfully:', savedUser.email);

      return savedUser;
    } catch (error) {
      console.error('❌ UserService create error:', error.message);
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  /**
   * Get user by ID
   * @param {string} id - User ID
   * @returns {Promise<Object|null>} - User or null
   */
  static async getById(id) {
    try {
      console.log('=== USER SERVICE: GET BY ID START ===');
      console.log('Looking for user with ID:', id);

      const user = await User.findById(id);
      
      if (user) {
        console.log('✅ User found:', user.email);
      } else {
        console.log('❌ User not found with ID:', id);
      }

      return user;
    } catch (error) {
      console.error('❌ UserService getById error:', error.message);
      throw new Error(`Failed to get user by ID: ${error.message}`);
    }
  }

  /**
   * Get user by email
   * @param {string} email - User email
   * @returns {Promise<Object|null>} - User or null
   */
  static async getByEmail(email) {
    try {
      console.log('=== USER SERVICE: GET BY EMAIL START ===');
      console.log('Looking for user with email:', email);

      const user = await User.findOne({ email: email.toLowerCase() });
      
      if (user) {
        console.log('✅ User found:', user.email, 'Role:', user.role);
      } else {
        console.log('❌ User not found with email:', email);
      }

      return user;
    } catch (error) {
      console.error('❌ UserService getByEmail error:', error.message);
      throw new Error(`Failed to get user by email: ${error.message}`);
    }
  }

  /**
   * Get all users
   * @returns {Promise<Array>} - Array of users
   */
  static async getAll() {
    try {
      console.log('=== USER SERVICE: GET ALL START ===');
      
      const users = await User.find({}).select('-password');
      console.log('✅ Retrieved users count:', users.length);

      return users;
    } catch (error) {
      console.error('❌ UserService getAll error:', error.message);
      throw new Error(`Failed to get all users: ${error.message}`);
    }
  }

  /**
   * Update user by ID
   * @param {string} id - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} - Updated user or null
   */
  static async updateById(id, updateData) {
    try {
      console.log('=== USER SERVICE: UPDATE BY ID START ===');
      console.log('Updating user with ID:', id);
      console.log('Update data keys:', Object.keys(updateData));

      // If password is being updated, hash it first
      if (updateData.password) {
        updateData.password = await hashPassword(updateData.password);
        console.log('✅ Password hashed for update');
      }

      const user = await User.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (user) {
        console.log('✅ User updated successfully:', user.email);
      } else {
        console.log('❌ User not found for update with ID:', id);
      }

      return user;
    } catch (error) {
      console.error('❌ UserService updateById error:', error.message);
      throw new Error(`Failed to update user: ${error.message}`);
    }
  }

  /**
   * Delete user by ID
   * @param {string} id - User ID
   * @returns {Promise<Object|null>} - Deleted user or null
   */
  static async deleteById(id) {
    try {
      console.log('=== USER SERVICE: DELETE BY ID START ===');
      console.log('Deleting user with ID:', id);

      const user = await User.findByIdAndDelete(id);
      
      if (user) {
        console.log('✅ User deleted successfully:', user.email);
      } else {
        console.log('❌ User not found for deletion with ID:', id);
      }

      return user;
    } catch (error) {
      console.error('❌ UserService deleteById error:', error.message);
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }

  /**
   * Validate user password
   * @param {Object} user - User object
   * @param {string} password - Plain text password to validate
   * @returns {Promise<boolean>} - True if password is valid
   */
  static async validatePassword(user, password) {
    try {
      console.log('=== USER SERVICE: VALIDATE PASSWORD START ===');
      console.log('Validating password for user:', user.email);

      const isValid = await comparePassword(password, user.password);
      
      if (isValid) {
        console.log('✅ Password validation successful');
      } else {
        console.log('❌ Password validation failed');
      }

      return isValid;
    } catch (error) {
      console.error('❌ UserService validatePassword error:', error.message);
      throw new Error(`Failed to validate password: ${error.message}`);
    }
  }
}

module.exports = UserService;