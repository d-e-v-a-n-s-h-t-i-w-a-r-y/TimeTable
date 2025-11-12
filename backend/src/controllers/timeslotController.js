/**
 * TimeSlot Controller
 * Jira: TM-10 (Time Slot Management)
 * SRS: TMS-F-002
 */

const TimeSlot = require('../models/TimeSlot');

const getAllTimeSlots = async (req, res, next) => {
  try {
    const timeslots = await TimeSlot.find().sort({ dayOfWeek: 1, startTime: 1 });
    res.json(timeslots);
  } catch (error) {
    next(error);
  }
};

const getTimeSlotById = async (req, res, next) => {
  try {
    const timeslot = await TimeSlot.findById(req.params.id);
    if (!timeslot) {
      return res.status(404).json({ message: 'TimeSlot not found' });
    }
    res.json(timeslot);
  } catch (error) {
    next(error);
  }
};

const createTimeSlot = async (req, res, next) => {
  try {
    const timeslot = await TimeSlot.create(req.body);
    res.status(201).json(timeslot);
  } catch (error) {
    next(error);
  }
};

const updateTimeSlot = async (req, res, next) => {
  try {
    const timeslot = await TimeSlot.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!timeslot) {
      return res.status(404).json({ message: 'TimeSlot not found' });
    }

    res.json(timeslot);
  } catch (error) {
    next(error);
  }
};

const deleteTimeSlot = async (req, res, next) => {
  try {
    const timeslot = await TimeSlot.findByIdAndDelete(req.params.id);
    if (!timeslot) {
      return res.status(404).json({ message: 'TimeSlot not found' });
    }
    res.json({ message: 'TimeSlot deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTimeSlots,
  getTimeSlotById,
  createTimeSlot,
  updateTimeSlot,
  deleteTimeSlot,
};
