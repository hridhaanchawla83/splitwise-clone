const mongoose = require('mongoose');

const splitSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  percentage: {
    type: Number,
    min: 0,
    max: 100,
  },
  settled: {
    type: Boolean,
    default: false,
  },
});

const expenseSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 100,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be positive'],
    },
    currency: {
      type: String,
      default: 'INR',
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    splitType: {
      type: String,
      enum: ['equal', 'exact', 'percentage'],
      default: 'equal',
    },
    splits: [splitSchema],
    category: {
      type: String,
      enum: ['food', 'transport', 'accommodation', 'entertainment', 'utilities', 'shopping', 'other'],
      default: 'other',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

// Validate splits total matches amount
expenseSchema.pre('save', function (next) {
  if (this.splitType === 'percentage') {
    const totalPct = this.splits.reduce((sum, s) => sum + (s.percentage || 0), 0);
    if (Math.abs(totalPct - 100) > 0.01) {
      return next(new Error('Percentages must add up to 100'));
    }
    // Calculate actual amounts from percentages
    this.splits = this.splits.map((s) => ({
      ...s.toObject(),
      amount: parseFloat(((s.percentage / 100) * this.amount).toFixed(2)),
    }));
  } else if (this.splitType === 'exact') {
    const totalExact = this.splits.reduce((sum, s) => sum + s.amount, 0);
    if (Math.abs(totalExact - this.amount) > 0.01) {
      return next(new Error('Exact splits must add up to total amount'));
    }
  }
  next();
});

module.exports = mongoose.model('Expense', expenseSchema);
