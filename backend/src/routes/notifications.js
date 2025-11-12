/**
 * Notification Routes
 * Jira: TM-17
 */

const express = require('express');
const router = express.Router();
const {
  getUserNotifications,
  markAsRead,
  sendNotificationToUser,
} = require('../controllers/notificationController');
const { authMiddleware, roleCheck } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../utils/validation');

router.use(authMiddleware);

router.get('/', getUserNotifications);
router.patch('/:id/read', validateObjectId('id'), markAsRead);
router.post('/send', roleCheck('admin', 'technician'), sendNotificationToUser);

module.exports = router;
