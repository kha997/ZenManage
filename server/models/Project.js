const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  module: {
    type: String,
    enum: ['design', 'construction', 'quality', 'sales'],
    required: true,
  },
  status: {
    type: String,
    enum: ['planning', 'active', 'review', 'completed', 'on-hold'],
    default: 'planning',
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  location: {
    type: String,
    trim: true,
    // Only required for construction projects
    required: function() {
      return this.module === 'construction';
    }
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  teamMembers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  versionKey: false,
});

// Update the updatedAt field before saving
projectSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Validate that endDate is after startDate
projectSchema.pre('save', function(next) {
  if (this.endDate <= this.startDate) {
    const error = new Error('End date must be after start date');
    return next(error);
  }
  next();
});

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;