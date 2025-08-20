import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin' | 'superadmin';
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'superadmin'],
    default: 'user'
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.__v;
      return ret;
    }
  }
});

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  try {
    console.log('=== USER MODEL PRE-SAVE MIDDLEWARE ===');
    console.log('User being saved:', this.email);
    console.log('Is password modified:', this.isModified('password'));

    // Only hash the password if it has been modified (or is new)
    if (!this.isModified('password')) {
      console.log('Password not modified, skipping hash');
      return next();
    }

    console.log('Hashing password for user:', this.email);
    
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    
    console.log('✅ Password hashed successfully for user:', this.email);
    next();
  } catch (error) {
    console.error('❌ Error in user pre-save middleware:', error);
    next(error);
  }
});

// Instance method to compare password
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  try {
    console.log('=== USER MODEL COMPARE PASSWORD ===');
    console.log('Comparing password for user:', this.email);
    
    if (!candidatePassword) {
      console.log('❌ No candidate password provided');
      return false;
    }

    if (!this.password) {
      console.log('❌ No stored password found for user');
      return false;
    }

    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    console.log('Password comparison result:', isMatch ? '✅ Match' : '❌ No match');
    
    return isMatch;
  } catch (error) {
    console.error('❌ Error comparing password:', error);
    return false;
  }
};

// Static method to find user by email with password
userSchema.statics.findByEmailWithPassword = function(email: string) {
  console.log('=== USER MODEL FIND BY EMAIL WITH PASSWORD ===');
  console.log('Finding user by email:', email);
  
  return this.findOne({ email }).select('+password');
};

// Static method to create user with validation
userSchema.statics.createUser = async function(userData: {
  name: string;
  email: string;
  password: string;
  role?: string;
}) {
  try {
    console.log('=== USER MODEL CREATE USER ===');
    console.log('Creating user with data:', { 
      name: userData.name, 
      email: userData.email, 
      role: userData.role || 'user' 
    });

    // Check if user already exists
    const existingUser = await this.findOne({ email: userData.email });
    if (existingUser) {
      console.log('❌ User already exists with email:', userData.email);
      throw new Error('User already exists with this email');
    }

    // Create new user
    const user = new this(userData);
    await user.save();
    
    console.log('✅ User created successfully:', user.email);
    return user;
  } catch (error) {
    console.error('❌ Error creating user:', error);
    throw error;
  }
};

// Static method to get all users with role filtering
userSchema.statics.getAllUsers = async function(roleFilter?: string) {
  try {
    console.log('=== USER MODEL GET ALL USERS ===');
    console.log('Role filter:', roleFilter || 'none');

    const query = roleFilter ? { role: roleFilter } : {};
    const users = await this.find(query).sort({ createdAt: -1 });
    
    console.log('✅ Found users:', users.length);
    return users;
  } catch (error) {
    console.error('❌ Error getting users:', error);
    throw error;
  }
};

// Static method to update user role
userSchema.statics.updateUserRole = async function(userId: string, newRole: string) {
  try {
    console.log('=== USER MODEL UPDATE USER ROLE ===');
    console.log('Updating user role:', { userId, newRole });

    if (!['user', 'admin', 'superadmin'].includes(newRole)) {
      throw new Error('Invalid role specified');
    }

    const user = await this.findByIdAndUpdate(
      userId,
      { role: newRole },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new Error('User not found');
    }

    console.log('✅ User role updated successfully:', user.email);
    return user;
  } catch (error) {
    console.error('❌ Error updating user role:', error);
    throw error;
  }
};

// Static method to delete user
userSchema.statics.deleteUser = async function(userId: string) {
  try {
    console.log('=== USER MODEL DELETE USER ===');
    console.log('Deleting user with ID:', userId);

    const user = await this.findByIdAndDelete(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    console.log('✅ User deleted successfully:', user.email);
    return user;
  } catch (error) {
    console.error('❌ Error deleting user:', error);
    throw error;
  }
};

export const User = mongoose.model<IUser>('User', userSchema);