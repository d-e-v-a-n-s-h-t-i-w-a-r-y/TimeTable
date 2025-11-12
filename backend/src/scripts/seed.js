/**
 * Database Seed Script
 * Populates database with sample data for testing
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Faculty = require('../models/Faculty');
const Course = require('../models/Course');
const Room = require('../models/Room');
const TimeSlot = require('../models/TimeSlot');
const connectDB = require('../config/db');

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Faculty.deleteMany({});
    await Course.deleteMany({});
    await Room.deleteMany({});
    await TimeSlot.deleteMany({});

    console.log('Creating users...');
    // Hash passwords explicitly
    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const techPasswordHash = await bcrypt.hash('tech123', 10);
    const teacherPasswordHash = await bcrypt.hash('teacher123', 10);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@timetable.com',
      passwordHash: adminPasswordHash,
      role: 'admin',
    });

    const technician = await User.create({
      name: 'Technician User',
      email: 'technician@timetable.com',
      passwordHash: techPasswordHash,
      role: 'technician',
    });

    const teacher1 = await User.create({
      name: 'John Doe',
      email: 'john@timetable.com',
      passwordHash: teacherPasswordHash,
      role: 'teacher',
    });

    const teacher2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@timetable.com',
      passwordHash: teacherPasswordHash,
      role: 'teacher',
    });

    console.log('Creating faculties...');
    const faculty1 = await Faculty.create({
      userId: teacher1._id,
      facultyCode: 'FAC001',
      department: 'Computer Science',
      contact: 'john@university.edu',
    });

    const faculty2 = await Faculty.create({
      userId: teacher2._id,
      facultyCode: 'FAC002',
      department: 'Mathematics',
      contact: 'jane@university.edu',
    });

    console.log('Creating courses...');
    const course1 = await Course.create({
      code: 'CS101',
      name: 'Introduction to Programming',
      credits: 3,
      facultyId: faculty1._id,
      department: 'Computer Science',
    });

    const course2 = await Course.create({
      code: 'CS201',
      name: 'Data Structures',
      credits: 4,
      facultyId: faculty1._id,
      department: 'Computer Science',
    });

    const course3 = await Course.create({
      code: 'MATH101',
      name: 'Calculus I',
      credits: 4,
      facultyId: faculty2._id,
      department: 'Mathematics',
    });

    console.log('Creating rooms...');
    const room1 = await Room.create({
      name: 'Room 101',
      capacity: 50,
      location: 'Building A, Floor 1',
    });

    const room2 = await Room.create({
      name: 'Room 201',
      capacity: 30,
      location: 'Building A, Floor 2',
    });

    const room3 = await Room.create({
      name: 'Lab 301',
      capacity: 25,
      location: 'Building B, Floor 3',
    });

    console.log('Creating timeslots...');
    const timeslots = [];
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeRanges = [
      { start: '08:00', end: '09:30' },
      { start: '09:30', end: '11:00' },
      { start: '11:00', end: '12:30' },
      { start: '13:30', end: '15:00' },
      { start: '15:00', end: '16:30' },
    ];

    for (const day of days) {
      for (const timeRange of timeRanges) {
        const slot = await TimeSlot.create({
          dayOfWeek: day,
          startTime: timeRange.start,
          endTime: timeRange.end,
        });
        timeslots.push(slot);
      }
    }

    console.log('Seed data created successfully!');
    console.log('\nSample credentials:');
    console.log('Admin: admin@timetable.com / admin123');
    console.log('Technician: technician@timetable.com / tech123');
    console.log('Teacher: john@timetable.com / teacher123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
