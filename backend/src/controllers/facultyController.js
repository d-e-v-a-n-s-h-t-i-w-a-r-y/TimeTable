/**
 * Faculty Controller
 * Jira: TM-8 (Faculty Management)
 * SRS: TMS-F-002
 */

const Faculty = require('../models/Faculty');
const User = require('../models/User');
const { isValidObjectId } = require('../utils/validation');

const getAllFaculties = async (req, res, next) => {
  try {
    const faculties = await Faculty.find().populate('userId', 'name email role');
    res.json(faculties);
  } catch (error) {
    next(error);
  }
};

const getFacultyById = async (req, res, next) => {
  try {
    const faculty = await Faculty.findById(req.params.id).populate('userId', 'name email role');
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }
    res.json(faculty);
  } catch (error) {
    next(error);
  }
};

const createFaculty = async (req, res, next) => {
  try {
    const { userId, facultyCode, department, contact } = req.body;

    // Validate userId format
    if (!isValidObjectId(userId)) {
      return res.status(400).json({ message: 'Invalid userId format' });
    }

    // Verify user exists and is a teacher
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.role !== 'teacher') {
      return res.status(400).json({ message: 'User must be a teacher' });
    }

    const faculty = await Faculty.create({
      userId,
      facultyCode,
      department,
      contact,
    });

    res.status(201).json(faculty);
  } catch (error) {
    next(error);
  }
};

const updateFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('userId', 'name email role');

    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    res.json(faculty);
  } catch (error) {
    next(error);
  }
};

const deleteFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.findByIdAndDelete(req.params.id);
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }
    res.json({ message: 'Faculty deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllFaculties,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
};
