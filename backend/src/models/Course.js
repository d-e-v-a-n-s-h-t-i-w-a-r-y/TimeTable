/**
 * Course Model
 * Jira: TM-9 (Course Management)
 * SRS: TMS-F-002 (Course Management)
 */

const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
    },
    credits: {
      type: Number,
      required: [true, 'Credits are required'],
      min: [1, 'Credits must be at least 1'],
    },
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: [true, 'Faculty ID is required'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
courseSchema.index({ code: 1 });
courseSchema.index({ facultyId: 1 });

// Virtual to populate faculty
courseSchema.virtual('faculty', {
  ref: 'Faculty',
  localField: 'facultyId',
  foreignField: '_id',
  justOne: true,
});

// Enable virtuals in JSON
courseSchema.set('toJSON', { virtuals: true });
courseSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Course', courseSchema);
