/**
 * Notification Controller
 * Jira: TM-17 (Notification System)
 * SRS: TMS-F-005
 */

const Notification = require('../models/Notification');
const { sendNotification, sendBulkNotifications } = require('../services/notificationService');

const getUserNotifications = async (req, res, next) => {
  try {
    const { read } = req.query;
    let query = { userId: req.user._id };

    if (read !== undefined) {
      query.read = read === 'true';
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json(notification);
  } catch (error) {
    next(error);
  }
};

const sendNotificationToUser = async (req, res, next) => {
  try {
    const { userId, message, channel } = req.body;

    // Only admin and technician can send notifications
    if (!['admin', 'technician'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Permission denied' });
    }

    const notification = await sendNotification(userId, message, channel || 'in-app');
    res.status(201).json(notification);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserNotifications,
  markAsRead,
  sendNotificationToUser,
};
