/**
 * Timetable Routes
 * Jira: TM-11, TM-12, TM-13, TM-14, TM-15, TM-16
 */

const express = require('express');
const router = express.Router();
const {
  getAllEntries,
  getEntryById,
  generate,
  validate,
  updateEntry,
  deleteEntry,
  exportTimetable,
} = require('../controllers/timetableController');
const { authMiddleware, roleCheck } = require('../middleware/authMiddleware');
const auditLogger = require('../middleware/auditLogger');
const { validateObjectId } = require('../utils/validation');

router.use(authMiddleware);

// Export must come before /:id route (all authenticated users)
router.get('/export', exportTimetable);

// View timetable (all roles)
router.get('/', getAllEntries);
router.get('/:id', validateObjectId('id'), getEntryById);

// Generate and validate (admin and technician only)
router.post('/generate', roleCheck('admin', 'technician'), generate);
router.post('/validate', roleCheck('admin', 'technician'), validate);

// Manual adjustments (admin and technician only)
router.patch('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('update', 'timetable'), updateEntry);
router.delete('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('delete', 'timetable'), deleteEntry);

module.exports = router;
