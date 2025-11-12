/**
 * TimetableEntry Model
 * Jira: TM-11, TM-12, TM-13 (Scheduling, Conflict Detection, Manual Adjustments)
 * SRS: TMS-F-003 (Timetable Generation)
 */

const mongoose = require('mongoose');

const timetableEntrySchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course ID is required'],
    },
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: [true, 'Faculty ID is required'],
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room ID is required'],
    },
    timeslotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TimeSlot',
      required: [true, 'TimeSlot ID is required'],
    },
    classGroup: {
      type: String,
      required: [true, 'Class group is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['scheduled', 'pending', 'cancelled'],
      default: 'scheduled',
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for conflict detection performance
timetableEntrySchema.index({ facultyId: 1, timeslotId: 1 });
timetableEntrySchema.index({ roomId: 1, timeslotId: 1 });
timetableEntrySchema.index({ courseId: 1, timeslotId: 1 });

// Virtuals to populate related data
timetableEntrySchema.virtual('course', {
  ref: 'Course',
  localField: 'courseId',
  foreignField: '_id',
  justOne: true,
});

timetableEntrySchema.virtual('faculty', {
  ref: 'Faculty',
  localField: 'facultyId',
  foreignField: '_id',
  justOne: true,
});

timetableEntrySchema.virtual('room', {
  ref: 'Room',
  localField: 'roomId',
  foreignField: '_id',
  justOne: true,
});

timetableEntrySchema.virtual('timeslot', {
  ref: 'TimeSlot',
  localField: 'timeslotId',
  foreignField: '_id',
  justOne: true,
});

// Enable virtuals in JSON
timetableEntrySchema.set('toJSON', { virtuals: true });
timetableEntrySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('TimetableEntry', timetableEntrySchema);
