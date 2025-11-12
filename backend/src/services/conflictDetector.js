/**
 * Conflict Detection Service
 * Jira: TM-12 (Conflict Detection)
 * SRS: TMS-F-003 (Conflict Detection)
 */

const TimetableEntry = require('../models/TimetableEntry');
const TimeSlot = require('../models/TimeSlot');

/**
 * Check if two time slots overlap
 */
const doTimeSlotsOverlap = (slot1, slot2) => {
  if (slot1.dayOfWeek !== slot2.dayOfWeek) return false;

  const parseTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const start1 = parseTime(slot1.startTime);
  const end1 = parseTime(slot1.endTime);
  const start2 = parseTime(slot2.startTime);
  const end2 = parseTime(slot2.endTime);

  return start1 < end2 && start2 < end1;
};

/**
 * Detect conflicts for a timetable entry
 */
const detectConflicts = async (entry) => {
  const conflicts = [];

  // Get the timeslot details
  const timeslot = await TimeSlot.findById(entry.timeslotId);
  if (!timeslot) {
    return conflicts;
  }

  // Find all entries with the same timeslot
  const sameTimeEntries = await TimetableEntry.find({
    timeslotId: entry.timeslotId,
    status: 'scheduled',
    _id: { $ne: entry._id },
  }).populate('timeslot');

  for (const otherEntry of sameTimeEntries) {
    // Check faculty conflict
    if (entry.facultyId.toString() === otherEntry.facultyId.toString()) {
      conflicts.push({
        type: 'faculty',
        message: `Faculty is already assigned to another class at this time`,
        conflictingEntry: otherEntry._id,
      });
    }

    // Check room conflict
    if (entry.roomId.toString() === otherEntry.roomId.toString()) {
      conflicts.push({
        type: 'room',
        message: `Room is already booked at this time`,
        conflictingEntry: otherEntry._id,
      });
    }

    // Check course group conflict (same course, same time)
    if (entry.courseId.toString() === otherEntry.courseId.toString()) {
      conflicts.push({
        type: 'course',
        message: `Same course is scheduled at the same time`,
        conflictingEntry: otherEntry._id,
      });
    }
  }

  return conflicts;
};

/**
 * Validate entire timetable and return all conflicts
 */
const validateTimetable = async () => {
  const entries = await TimetableEntry.find({ status: 'scheduled' })
    .populate('timeslot')
    .populate('faculty')
    .populate('room')
    .populate('course');

  const allConflicts = [];

  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const entry1 = entries[i];
      const entry2 = entries[j];

      // Check if same timeslot
      if (entry1.timeslotId.toString() === entry2.timeslotId.toString()) {
        // Faculty conflict
        if (entry1.facultyId.toString() === entry2.facultyId.toString()) {
          allConflicts.push({
            type: 'faculty',
            entry1: entry1._id,
            entry2: entry2._id,
            message: `Faculty ${entry1.faculty?.facultyCode} is double-booked`,
          });
        }

        // Room conflict
        if (entry1.roomId.toString() === entry2.roomId.toString()) {
          allConflicts.push({
            type: 'room',
            entry1: entry1._id,
            entry2: entry2._id,
            message: `Room ${entry1.room?.name} is double-booked`,
          });
        }
      }
    }
  }

  return allConflicts;
};

module.exports = {
  detectConflicts,
  validateTimetable,
  doTimeSlotsOverlap,
};
