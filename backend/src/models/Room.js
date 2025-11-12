/**
 * Room Model
 * Jira: TM-10 (Room Management)
 * SRS: TMS-F-002 (Room Management)
 */

const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Room name is required'],
      unique: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for name lookups
roomSchema.index({ name: 1 });

module.exports = mongoose.model('Room', roomSchema);
