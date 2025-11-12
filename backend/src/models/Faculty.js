/**
 * Faculty Model
 * Jira: TM-8 (Faculty Management)
 * SRS: TMS-F-002 (Faculty Management)
 */

const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      unique: true,
    },
    facultyCode: {
      type: String,
      required: [true, 'Faculty code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    contact: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
facultySchema.index({ userId: 1 });
facultySchema.index({ facultyCode: 1 });

// Virtual to populate user details
facultySchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
});

// Enable virtuals in JSON
facultySchema.set('toJSON', { virtuals: true });
facultySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Faculty', facultySchema);
