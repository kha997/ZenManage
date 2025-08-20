const mongoose = require('mongoose');

console.log('=== PAYMENT MODEL: Loading Payment model ===');

const paymentSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue'],
    default: 'pending',
  },
  conditions: {
    type: String,
    required: true,
    trim: true,
  },
  attachments: [{
    type: String,
    trim: true,
  }],
  paidDate: {
    type: Date,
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
paymentSchema.pre('save', function(next) {
  console.log('=== PAYMENT MODEL: Pre-save hook triggered ===');
  console.log('Payment status:', this.status);
  console.log('Payment due date:', this.dueDate);
  
  this.updatedAt = Date.now();

  // Set paidDate when status changes to 'paid'
  if (this.status === 'paid' && !this.paidDate) {
    console.log('=== PAYMENT MODEL: Setting paid date ===');
    this.paidDate = Date.now();
  }

  // Update overdue status based on due date
  if (this.status === 'pending' && this.dueDate < new Date()) {
    console.log('=== PAYMENT MODEL: Updating status to overdue ===');
    this.status = 'overdue';
  }

  console.log('=== PAYMENT MODEL: Pre-save hook completed ===');
  next();
});

// Error handling for save operations
paymentSchema.post('save', function(error, doc, next) {
  if (error) {
    console.error('=== PAYMENT MODEL: Save error ===', error);
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      next(new Error(`Payment validation failed: ${validationErrors.join(', ')}`));
    } else if (error.code === 11000) {
      next(new Error('Payment with this information already exists'));
    } else {
      next(new Error('Failed to save payment: ' + error.message));
    }
  } else {
    console.log('=== PAYMENT MODEL: Payment saved successfully ===');
    next();
  }
});

const Payment = mongoose.model('Payment', paymentSchema);

console.log('=== PAYMENT MODEL: Payment model created successfully ===');

module.exports = Payment;