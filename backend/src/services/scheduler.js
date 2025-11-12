/**
 * Scheduling Engine
 * Jira: TM-11 (Scheduling Algorithm)
 * SRS: TMS-F-003 (Timetable Generation), TMS-NF-001 (Performance < 3s)
 */

const TimetableEntry = require('../models/TimetableEntry');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Room = require('../models/Room');
const TimeSlot = require('../models/TimeSlot');
const { detectConflicts } = require('./conflictDetector');
const logger = require('../config/logger');

/**
 * Graph coloring-based scheduling algorithm
 * Each course needs a timeslot assignment without conflicts
 */
const generateTimetable = async (options = {}) => {
  const startTime = Date.now();

  try {
    // Get all required data
    const courses = await Course.find().populate('facultyId');
    const rooms = await Room.find();
    const timeslots = await TimeSlot.find();
    const existingEntries = await TimetableEntry.find({ status: 'scheduled' });

    if (courses.length === 0 || rooms.length === 0 || timeslots.length === 0) {
      throw new Error('Insufficient data: courses, rooms, or timeslots missing');
    }

    // Clear existing scheduled entries if regenerate option is set
    if (options.regenerate) {
      await TimetableEntry.deleteMany({ status: 'scheduled' });
    }

    const newEntries = [];
    const conflicts = [];

    // Greedy assignment: try to assign each course to a timeslot
    for (const course of courses) {
      const faculty = await Faculty.findOne({ userId: course.facultyId });
      if (!faculty) continue;

      let assigned = false;

      // Try each timeslot
      for (const timeslot of timeslots) {
        if (assigned) break;

        // Try each room
        for (const room of rooms) {
          // Check if this combination is already taken
          const existing = existingEntries.find(
            (e) =>
              e.timeslotId.toString() === timeslot._id.toString() &&
              (e.facultyId.toString() === faculty._id.toString() ||
                e.roomId.toString() === room._id.toString())
          );

          if (existing) continue;

          // Create potential entry
          const potentialEntry = {
            courseId: course._id,
            facultyId: faculty._id,
            roomId: room._id,
            timeslotId: timeslot._id,
            classGroup: course.code,
            status: 'scheduled',
          };

          // Check for conflicts
          const entryConflicts = await detectConflicts({
            ...potentialEntry,
            _id: null,
          });

          if (entryConflicts.length === 0) {
            // No conflicts, create entry
            const entry = await TimetableEntry.create(potentialEntry);
            newEntries.push(entry);
            existingEntries.push(entry);
            assigned = true;
            break;
          } else {
            conflicts.push({
              course: course.code,
              conflicts: entryConflicts,
            });
          }
        }
      }

      if (!assigned) {
        logger.warn(`Could not assign timeslot for course ${course.code}`);
      }
    }

    const duration = Date.now() - startTime;
    logger.info(`Timetable generation completed in ${duration}ms`);

    return {
      success: true,
      entries: newEntries,
      conflicts,
      duration,
      message: `Generated ${newEntries.length} timetable entries in ${duration}ms`,
    };
  } catch (error) {
    logger.error(`Scheduling error: ${error.message}`);
    throw error;
  }
};

/**
 * Optimize existing timetable by resolving conflicts
 */
const optimizeTimetable = async () => {
  const { validateTimetable } = require('./conflictDetector');
  const conflicts = await validateTimetable();

  if (conflicts.length === 0) {
    return { message: 'No conflicts found', conflicts: [] };
  }

  // Try to resolve conflicts by reassigning entries
  for (const conflict of conflicts) {
    const entry = await TimetableEntry.findById(conflict.entry1);
    if (!entry) continue;

    // Try to find alternative timeslot
    const timeslots = await TimeSlot.find();
    const rooms = await Room.find();

    for (const timeslot of timeslots) {
      for (const room of rooms) {
        const testEntry = {
          ...entry.toObject(),
          timeslotId: timeslot._id,
          roomId: room._id,
        };

        const testConflicts = await detectConflicts(testEntry);
        if (testConflicts.length === 0) {
          entry.timeslotId = timeslot._id;
          entry.roomId = room._id;
          await entry.save();
          break;
        }
      }
    }
  }

  return { message: 'Optimization attempted', conflicts };
};

module.exports = {
  generateTimetable,
  optimizeTimetable,
};
