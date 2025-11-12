/**
 * Room Routes
 * Jira: TM-10
 */

const express = require('express');
const router = express.Router();
const {
  getAllRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} = require('../controllers/roomController');
const { authMiddleware, roleCheck } = require('../middleware/authMiddleware');
const auditLogger = require('../middleware/auditLogger');
const { validateObjectId } = require('../utils/validation');

router.use(authMiddleware);

router.get('/', getAllRooms);
router.get('/:id', validateObjectId('id'), getRoomById);
router.post('/', roleCheck('admin', 'technician'), auditLogger('create', 'room'), createRoom);
router.patch('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('update', 'room'), updateRoom);
router.delete('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('delete', 'room'), deleteRoom);

module.exports = router;
