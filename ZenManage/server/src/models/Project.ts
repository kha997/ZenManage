import mongoose, { Document, Schema } from 'mongoose';

export interface IProject extends Document {
  _id: string;
  name: string;
  description: string;
  module: 'design' | 'construction' | 'quality' | 'sales';
  status: 'planning' | 'active' | 'in-progress' | 'completed' | 'on-hold';
  location?: string;
  startDate: Date;
  endDate: Date;
  createdBy: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId;
  teamMembers: mongoose.Types.ObjectId[];
  templateId?: mongoose.Types.ObjectId;
  tasks: Array<{
    _id: mongoose.Types.ObjectId;
    title: string;
    description?: string;
    status: 'pending' | 'in-progress' | 'completed';
    priority: 'low' | 'medium' | 'high';
    assignedTo?: mongoose.Types.ObjectId;
    dueDate?: Date;
    duration?: number;
    createdAt: Date;
    updatedAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  dueDate: {
    type: Date
  },
  duration: {
    type: Number // in hours
  }
}, {
  timestamps: true
});

const ProjectSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  module: {
    type: String,
    required: true,
    enum: ['design', 'construction', 'quality', 'sales']
  },
  status: {
    type: String,
    enum: ['planning', 'active', 'in-progress', 'completed', 'on-hold'],
    default: 'planning'
  },
  location: {
    type: String,
    trim: true,
    maxlength: 200
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true,
    validate: {
      validator: function(this: IProject, value: Date) {
        return value > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  teamMembers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  templateId: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTemplate'
  },
  tasks: [TaskSchema]
}, {
  timestamps: true
});

// Indexes for better query performance
ProjectSchema.index({ module: 1, status: 1 });
ProjectSchema.index({ createdBy: 1 });
ProjectSchema.index({ assignedTo: 1 });
ProjectSchema.index({ teamMembers: 1 });
ProjectSchema.index({ startDate: 1, endDate: 1 });

// Pre-save middleware for logging
ProjectSchema.pre('save', function(next) {
  console.log('=== PROJECT MODEL PRE-SAVE ===');
  console.log('Project being saved:', {
    name: this.name,
    module: this.module,
    status: this.status,
    createdBy: this.createdBy,
    assignedTo: this.assignedTo,
    teamMembers: this.teamMembers?.length || 0,
    isNew: this.isNew
  });

  // Validate construction projects have location
  if (this.module === 'construction' && !this.location) {
    console.error('❌ Construction project validation failed - missing location');
    const error = new Error('Location is required for construction projects');
    return next(error);
  }

  // Auto-assign team members to assignedTo if not set
  if (!this.assignedTo && this.teamMembers && this.teamMembers.length > 0) {
    this.assignedTo = this.teamMembers[0];
    console.log('✅ Auto-assigned project to first team member:', this.assignedTo);
  }

  next();
});

// Post-save middleware for logging
ProjectSchema.post('save', function(doc) {
  console.log('✅ Project saved successfully:', {
    id: doc._id,
    name: doc.name,
    module: doc.module,
    status: doc.status,
    assignedTo: doc.assignedTo,
    teamMembers: doc.teamMembers?.length || 0
  });
});

// Pre-find middleware for logging
ProjectSchema.pre(/^find/, function() {
  console.log('=== PROJECT MODEL QUERY ===');
  console.log('Query conditions:', this.getQuery());
  
  // Auto-populate related fields
  this.populate('createdBy', 'name email role');
  this.populate('assignedTo', 'name email role');
  this.populate('teamMembers', 'name email role');
  this.populate('tasks.assignedTo', 'name email');
});

// Instance methods
ProjectSchema.methods.addTask = function(taskData: {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  assignedTo?: mongoose.Types.ObjectId;
  dueDate?: Date;
  duration?: number;
}) {
  console.log('=== ADDING TASK TO PROJECT ===');
  console.log('Project:', this.name);
  console.log('Task data:', taskData);

  this.tasks.push({
    _id: new mongoose.Types.ObjectId(),
    title: taskData.title,
    description: taskData.description,
    status: 'pending',
    priority: taskData.priority || 'medium',
    assignedTo: taskData.assignedTo,
    dueDate: taskData.dueDate,
    duration: taskData.duration,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  console.log('✅ Task added, total tasks:', this.tasks.length);
  return this.save();
};

ProjectSchema.methods.updateTaskStatus = function(taskId: string, status: 'pending' | 'in-progress' | 'completed') {
  console.log('=== UPDATING TASK STATUS ===');
  console.log('Project:', this.name);
  console.log('Task ID:', taskId);
  console.log('New status:', status);

  const task = this.tasks.id(taskId);
  if (!task) {
    console.error('❌ Task not found:', taskId);
    throw new Error('Task not found');
  }

  task.status = status;
  task.updatedAt = new Date();

  // Auto-update project status based on task completion
  const completedTasks = this.tasks.filter((t: any) => t.status === 'completed').length;
  const totalTasks = this.tasks.length;
  
  if (completedTasks === totalTasks && totalTasks > 0) {
    this.status = 'completed';
    console.log('✅ All tasks completed, project marked as completed');
  } else if (completedTasks > 0) {
    this.status = 'in-progress';
    console.log('✅ Some tasks completed, project marked as in-progress');
  }

  console.log('✅ Task status updated:', {
    taskId,
    newStatus: status,
    projectStatus: this.status,
    completedTasks,
    totalTasks
  });

  return this.save();
};

// Static methods
ProjectSchema.statics.findByModule = function(module: string) {
  console.log('=== FINDING PROJECTS BY MODULE ===');
  console.log('Module:', module);
  
  return this.find({ module }).populate('createdBy assignedTo teamMembers', 'name email role');
};

ProjectSchema.statics.findByUser = function(userId: mongoose.Types.ObjectId) {
  console.log('=== FINDING PROJECTS BY USER ===');
  console.log('User ID:', userId);
  
  return this.find({
    $or: [
      { createdBy: userId },
      { assignedTo: userId },
      { teamMembers: userId }
    ]
  }).populate('createdBy assignedTo teamMembers', 'name email role');
};

ProjectSchema.statics.getProjectStats = function() {
  console.log('=== GETTING PROJECT STATISTICS ===');
  
  return this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$count' },
        statusBreakdown: {
          $push: {
            status: '$_id',
            count: '$count'
          }
        }
      }
    }
  ]);
};

// Error handling middleware
ProjectSchema.post('save', function(error: any, doc: any, next: any) {
  if (error) {
    console.error('❌ Project save error:', {
      error: error.message,
      stack: error.stack,
      project: doc?.name || 'Unknown'
    });
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map((err: any) => err.message);
      next(new Error(`Validation failed: ${validationErrors.join(', ')}`));
    } else if (error.code === 11000) {
      next(new Error('A project with this name already exists'));
    } else {
      next(error);
    }
  } else {
    next();
  }
});

export const Project = mongoose.model<IProject>('Project', ProjectSchema);