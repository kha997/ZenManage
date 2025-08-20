const mongoose = require('mongoose');

const checklistItemSchema = new mongoose.Schema({
  item: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['pending', 'passed', 'failed', 'not-applicable'],
    default: 'pending',
  },
  notes: {
    type: String,
    trim: true,
  },
}, { _id: true });

const qualityInspectionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  productDetails: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    specifications: {
      type: String,
      trim: true,
    },
  },
  inspector: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'failed', 'on-hold'],
    default: 'pending',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  },
  checklist: [checklistItemSchema],
  overallResult: {
    type: String,
    enum: ['pending', 'passed', 'failed', 'conditional'],
    default: 'pending',
  },
  scheduledDate: {
    type: Date,
    required: true,
  },
  completedDate: {
    type: Date,
  },
  notes: {
    type: String,
    trim: true,
  },
  attachments: [{
    type: String,
    trim: true,
  }],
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
qualityInspectionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Validate that completedDate is after scheduledDate if provided
qualityInspectionSchema.pre('save', function(next) {
  if (this.completedDate && this.completedDate < this.scheduledDate) {
    const error = new Error('Completed date cannot be before scheduled date');
    return next(error);
  }
  next();
});

const QualityInspection = mongoose.model('QualityInspection', qualityInspectionSchema);

module.exports = QualityInspection;