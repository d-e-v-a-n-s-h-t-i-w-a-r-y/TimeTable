/**
 * TimeSlot Model
 * Jira: TM-10 (Time Slot Management)
 * SRS: TMS-F-002 (Time Slot Management)
 */

const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: String,
      required: [true, 'Day of week is required'],
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be in HH:MM format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be in HH:MM format'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for day and time lookups
timeSlotSchema.index({ dayOfWeek: 1, startTime: 1, endTime: 1 });

// Validation: endTime must be after startTime
timeSlotSchema.pre('validate', function (next) {
  if (this.startTime && this.endTime) {
    const start = this.startTime.split(':').map(Number);
    const end = this.endTime.split(':').map(Number);
    const startMinutes = start[0] * 60 + start[1];
    const endMinutes = end[0] * 60 + end[1];
    
    if (endMinutes <= startMinutes) {
      next(new Error('End time must be after start time'));
    }
  }
  next();
});

module.exports = mongoose.model('TimeSlot', timeSlotSchema);
