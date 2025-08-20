const mongoose = require('mongoose');

const salesOpportunitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  clientDetails: {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [200, 'Company name cannot exceed 200 characters']
    },
    contactPerson: {
      type: String,
      required: [true, 'Contact person is required'],
      trim: true,
      maxlength: [100, 'Contact person cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [20, 'Phone cannot exceed 20 characters']
    },
    address: {
      type: String,
      trim: true,
      maxlength: [500, 'Address cannot exceed 500 characters']
    }
  },
  potentialValue: {
    type: Number,
    required: [true, 'Potential value is required'],
    min: [0, 'Potential value cannot be negative']
  },
  currency: {
    type: String,
    default: 'VND',
    enum: ['VND', 'USD', 'EUR'],
    uppercase: true
  },
  status: {
    type: String,
    required: true,
    enum: ['prospect', 'qualified', 'proposal', 'negotiation', 'closed-won', 'closed-lost', 'on-hold'],
    default: 'prospect'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  source: {
    type: String,
    enum: ['website', 'referral', 'cold-call', 'email', 'social-media', 'trade-show', 'other'],
    default: 'other'
  },
  expectedCloseDate: {
    type: Date
  },
  actualCloseDate: {
    type: Date
  },
  probability: {
    type: Number,
    min: 0,
    max: 100,
    default: 10
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Assigned user is required']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Created by user is required']
  },
  notes: {
    type: String,
    maxlength: [2000, 'Notes cannot exceed 2000 characters']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Tag cannot exceed 50 characters']
  }],
  attachments: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
salesOpportunitySchema.index({ status: 1 });
salesOpportunitySchema.index({ assignedTo: 1 });
salesOpportunitySchema.index({ createdBy: 1 });
salesOpportunitySchema.index({ expectedCloseDate: 1 });
salesOpportunitySchema.index({ potentialValue: -1 });

// Pre-save middleware
salesOpportunitySchema.pre('save', function(next) {
  console.log(`Saving sales opportunity: ${this.title}`);
  
  // Set actual close date when status changes to closed
  if (this.isModified('status') && (this.status === 'closed-won' || this.status === 'closed-lost')) {
    if (!this.actualCloseDate) {
      this.actualCloseDate = new Date();
    }
  }
  
  // Update probability based on status
  if (this.isModified('status')) {
    switch (this.status) {
      case 'prospect':
        this.probability = this.probability || 10;
        break;
      case 'qualified':
        this.probability = this.probability || 25;
        break;
      case 'proposal':
        this.probability = this.probability || 50;
        break;
      case 'negotiation':
        this.probability = this.probability || 75;
        break;
      case 'closed-won':
        this.probability = 100;
        break;
      case 'closed-lost':
        this.probability = 0;
        break;
      case 'on-hold':
        // Keep existing probability
        break;
    }
  }
  
  next();
});

// Virtual for formatted potential value
salesOpportunitySchema.virtual('formattedPotentialValue').get(function() {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: this.currency || 'VND'
  }).format(this.potentialValue);
});

// Transform output
salesOpportunitySchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

const SalesOpportunity = mongoose.model('SalesOpportunity', salesOpportunitySchema);

module.exports = SalesOpportunity;