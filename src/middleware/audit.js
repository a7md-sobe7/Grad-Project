const AuditLog = require('../modules/auditLogs/auditLog.model');
const logger = require('../config/logger');

function audit(action, targetType) {
  return async (req, res, next) => {
    res.on('finish', async () => {
      if (res.statusCode >= 400) return;
      try {
        await AuditLog.create({
          actorId: req.user?._id,
          action,
          targetType,
          method: req.method,
          path: req.originalUrl,
          ip: req.ip,
          userAgent: req.get('user-agent'),
          metadata: { params: req.params, query: req.query },
        });
      } catch (error) {
        logger.warn({ error }, 'Failed to write audit log');
      }
    });
    return next();
  };
}

module.exports = audit;
