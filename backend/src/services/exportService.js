/**
 * Export Service
 * Jira: TM-16 (Export Timetable)
 * SRS: TMS-F-004 (Export Functionality)
 */

const TimetableEntry = require('../models/TimetableEntry');
const PDFDocument = require('pdfkit');
const { Parser } = require('@json2csv/plainjs');
const logger = require('../config/logger');

/**
 * Generate PDF export
 */
const generatePDF = async (entries, options = {}) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text('Timetable Export', { align: 'center' });
      doc.moveDown();

      // Table headers
      const tableTop = doc.y;
      const leftMargin = 50;
      const colWidths = [100, 100, 100, 100, 100, 100];
      const headers = ['Course', 'Faculty', 'Room', 'Day', 'Time', 'Group'];

      doc.fontSize(10);
      let y = tableTop;
      headers.forEach((header, i) => {
        doc.text(header, leftMargin + i * colWidths[i], y, { width: colWidths[i] });
      });

      y += 20;
      doc.moveTo(leftMargin, y).lineTo(leftMargin + 600, y).stroke();

      // Table rows
      entries.forEach((entry) => {
        y += 20;
        if (y > 700) {
          doc.addPage();
          y = 50;
        }

        const row = [
          entry.course?.code || '',
          entry.faculty?.facultyCode || '',
          entry.room?.name || '',
          entry.timeslot?.dayOfWeek || '',
          `${entry.timeslot?.startTime} - ${entry.timeslot?.endTime}`,
          entry.classGroup || '',
        ];

        row.forEach((cell, i) => {
          doc.text(cell, leftMargin + i * colWidths[i], y, { width: colWidths[i] });
        });
      });

      doc.end();
    } catch (error) {
      logger.error(`PDF generation error: ${error.message}`);
      reject(error);
    }
  });
};

/**
 * Generate CSV export
 */
const generateCSV = async (entries) => {
  try {
    const data = entries.map((entry) => ({
      Course: entry.course?.code || '',
      'Course Name': entry.course?.name || '',
      Faculty: entry.faculty?.facultyCode || '',
      Room: entry.room?.name || '',
      'Room Capacity': entry.room?.capacity || '',
      Day: entry.timeslot?.dayOfWeek || '',
      'Start Time': entry.timeslot?.startTime || '',
      'End Time': entry.timeslot?.endTime || '',
      'Class Group': entry.classGroup || '',
      Status: entry.status || '',
    }));

    const parser = new Parser();
    const csv = parser.parse(data);
    return csv;
  } catch (error) {
    logger.error(`CSV generation error: ${error.message}`);
    throw error;
  }
};

module.exports = {
  generatePDF,
  generateCSV,
};
