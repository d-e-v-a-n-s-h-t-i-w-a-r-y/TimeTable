/**
 * TimeSlot Routes
 * Jira: TM-10
 */

const express = require('express');
const router = express.Router();
const {
  getAllTimeSlots,
  getTimeSlotById,
  createTimeSlot,
  updateTimeSlot,
  deleteTimeSlot,
} = require('../controllers/timeslotController');
const { authMiddleware, roleCheck } = require('../middleware/authMiddleware');
const auditLogger = require('../middleware/auditLogger');
const { validateObjectId } = require('../utils/validation');

router.use(authMiddleware);

router.get('/', getAllTimeSlots);
router.get('/:id', validateObjectId('id'), getTimeSlotById);
router.post('/', roleCheck('admin', 'technician'), auditLogger('create', 'timeslot'), createTimeSlot);
router.patch('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('update', 'timeslot'), updateTimeSlot);
router.delete('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('delete', 'timeslot'), deleteTimeSlot);

module.exports = router;
