/**
 * Notification Service
 * Jira: TM-17 (Notification System)
 * SRS: TMS-F-005 (Notifications)
 */

const Notification = require('../models/Notification');
const User = require('../models/User');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const logger = require('../config/logger');

// Mock email transporter for development
const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: process.env.SMTP_PORT || 1025,
  secure: false,
  auth: process.env.SMTP_USER
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      }
    : undefined,
});

// Twilio client (mock in dev)
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

/**
 * Send notification via specified channel
 */
const sendNotification = async (userId, message, channel = 'in-app') => {
  try {
    // Create notification record
    const notification = await Notification.create({
      userId,
      message,
      channel,
      status: 'pending',
    });

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Send based on channel
    if (channel === 'email') {
      try {
        await emailTransporter.sendMail({
          from: process.env.SMTP_FROM || 'noreply@timetable.com',
          to: user.email,
          subject: 'Timetable Notification',
          text: message,
        });
        notification.status = 'sent';
        notification.sentAt = new Date();
        await notification.save();
      } catch (error) {
        logger.error(`Email send error: ${error.message}`);
        notification.status = 'failed';
        await notification.save();
      }
    } else if (channel === 'sms' && twilioClient) {
      try {
        // In production, you'd use user's phone number
        // For now, we'll just log it
        logger.info(`SMS notification: ${message}`);
        notification.status = 'sent';
        notification.sentAt = new Date();
        await notification.save();
      } catch (error) {
        logger.error(`SMS send error: ${error.message}`);
        notification.status = 'failed';
        await notification.save();
      }
    } else {
      // In-app notification (always succeeds)
      notification.status = 'sent';
      notification.sentAt = new Date();
      await notification.save();
    }

    return notification;
  } catch (error) {
    logger.error(`Notification error: ${error.message}`);
    throw error;
  }
};

/**
 * Send bulk notifications
 */
const sendBulkNotifications = async (userIds, message, channel = 'in-app') => {
  const results = [];
  for (const userId of userIds) {
    try {
      const notification = await sendNotification(userId, message, channel);
      results.push({ userId, success: true, notification });
    } catch (error) {
      results.push({ userId, success: false, error: error.message });
    }
  }
  return results;
};

module.exports = {
  sendNotification,
  sendBulkNotifications,
};
