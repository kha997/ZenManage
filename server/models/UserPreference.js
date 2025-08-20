const mongoose = require('mongoose');

const userPreferenceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  dashboardLayout: {
    type: Object,
    default: {
      taskListPosition: 'top',
      metricsPosition: 'right',
      activityPosition: 'bottom',
      quickActionsPosition: 'left'
    }
  },
  taskFilters: {
    showCompleted: {
      type: Boolean,
      default: false
    },
    priorityFilter: {
      type: [String],
      enum: ['low', 'medium', 'high', 'urgent'],
      default: ['low', 'medium', 'high', 'urgent']
    },
    statusFilter: {
      type: [String],
      enum: ['todo', 'in-progress', 'review', 'completed'],
      default: ['todo', 'in-progress', 'review']
    }
  },
  notifications: {
    showOverdue: {
      type: Boolean,
      default: true
    },
    showUpcoming: {
      type: Boolean,
      default: true
    },
    reminderDays: {
      type: Number,
      default: 3
    }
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
userPreferenceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const UserPreference = mongoose.model('UserPreference', userPreferenceSchema);

module.exports = UserPreference;