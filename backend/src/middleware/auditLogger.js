/**
 * Audit Logger Middleware
 * SRS: TMS-SR-003 (Audit Trail)
 */

const AuditLog = require('../models/AuditLog');

const auditLogger = (action, entity) => {
  return async (req, res, next) => {
    // Store original json method
    const originalJson = res.json;

    // Override json method to log after response
    res.json = function (data) {
      // Log audit entry
      if (req.user && res.statusCode < 400) {
        AuditLog.create({
          userId: req.user._id,
          action,
          entity,
          entityId: req.params.id || req.body.id || null,
          details: {
            method: req.method,
            path: req.path,
            body: action === 'delete' ? null : req.body,
          },
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('user-agent'),
        }).catch((err) => {
          console.error('Audit log error:', err);
        });
      }

      // Call original json method
      return originalJson.call(this, data);
    };

    next();
  };
};

module.exports = auditLogger;
