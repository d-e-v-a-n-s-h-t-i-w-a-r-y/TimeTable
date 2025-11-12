/**
 * Timetable Controller
 * Jira: TM-11, TM-12, TM-13, TM-14, TM-15 (Scheduling, Conflicts, Manual Adjustments, Role View, Filtering)
 * SRS: TMS-F-003, TMS-F-004
 */

const TimetableEntry = require('../models/TimetableEntry');
const { generateTimetable, optimizeTimetable } = require('../services/scheduler');
const { detectConflicts, validateTimetable } = require('../services/conflictDetector');
const { generatePDF, generateCSV } = require('../services/exportService');
const AuditLog = require('../models/AuditLog');

const getAllEntries = async (req, res, next) => {
  try {
    const { role, facultyId, class: classGroup, day, keyword } = req.query;

    let query = { status: 'scheduled' };

    // Role-based filtering
    if (role === 'teacher' && facultyId) {
      query.facultyId = facultyId;
    }

    // Additional filters
    if (classGroup) {
      query.classGroup = classGroup;
    }

    let entries = await TimetableEntry.find(query)
      .populate('courseId', 'code name credits')
      .populate('facultyId', 'facultyCode department')
      .populate('roomId', 'name capacity location')
      .populate('timeslotId', 'dayOfWeek startTime endTime')
      .sort({ 'timeslotId.dayOfWeek': 1, 'timeslotId.startTime': 1 });

    // Filter by day if provided
    if (day) {
      entries = entries.filter(
        (entry) => entry.timeslotId?.dayOfWeek?.toLowerCase() === day.toLowerCase()
      );
    }

    // Keyword search
    if (keyword) {
      const lowerKeyword = keyword.toLowerCase();
      entries = entries.filter(
        (entry) =>
          entry.courseId?.code?.toLowerCase().includes(lowerKeyword) ||
          entry.courseId?.name?.toLowerCase().includes(lowerKeyword) ||
          entry.facultyId?.facultyCode?.toLowerCase().includes(lowerKeyword) ||
          entry.roomId?.name?.toLowerCase().includes(lowerKeyword)
      );
    }

    res.json(entries);
  } catch (error) {
    next(error);
  }
};

const getEntryById = async (req, res, next) => {
  try {
    const entry = await TimetableEntry.findById(req.params.id)
      .populate('courseId')
      .populate('facultyId')
      .populate('roomId')
      .populate('timeslotId');

    if (!entry) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }

    res.json(entry);
  } catch (error) {
    next(error);
  }
};

const generate = async (req, res, next) => {
  try {
    const { regenerate } = req.body;
    const result = await generateTimetable({ regenerate: !!regenerate });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const validate = async (req, res, next) => {
  try {
    const conflicts = await validateTimetable();
    res.json({
      valid: conflicts.length === 0,
      conflicts,
      count: conflicts.length,
    });
  } catch (error) {
    next(error);
  }
};

const updateEntry = async (req, res, next) => {
  try {
    const entry = await TimetableEntry.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }

    // Store old values for audit
    const oldValues = entry.toObject();

    // Update entry
    Object.assign(entry, req.body);
    await entry.save();

    // Check for conflicts
    const conflicts = await detectConflicts(entry);
    if (conflicts.length > 0) {
      return res.status(400).json({
        message: 'Conflicts detected',
        conflicts,
      });
    }

    // Log audit
    await AuditLog.create({
      userId: req.user._id,
      action: 'update',
      entity: 'timetable',
      entityId: entry._id,
      details: {
        old: oldValues,
        new: entry.toObject(),
      },
    });

    await entry.populate(['courseId', 'facultyId', 'roomId', 'timeslotId']);
    res.json(entry);
  } catch (error) {
    next(error);
  }
};

const deleteEntry = async (req, res, next) => {
  try {
    const entry = await TimetableEntry.findByIdAndDelete(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }

    res.json({ message: 'Timetable entry deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const exportTimetable = async (req, res, next) => {
  try {
    const { format = 'pdf' } = req.query;

    const entries = await TimetableEntry.find({ status: 'scheduled' })
      .populate('courseId')
      .populate('facultyId')
      .populate('roomId')
      .populate('timeslotId');

    if (format === 'pdf') {
      const pdfBuffer = await generatePDF(entries);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=timetable.pdf');
      res.send(pdfBuffer);
    } else if (format === 'csv') {
      const csv = await generateCSV(entries);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=timetable.csv');
      res.send(csv);
    } else {
      return res.status(400).json({ message: 'Invalid format. Use pdf or csv' });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEntries,
  getEntryById,
  generate,
  validate,
  updateEntry,
  deleteEntry,
  exportTimetable,
};
