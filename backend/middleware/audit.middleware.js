const AuditLog = require('../models/AuditLog.model');

const createAuditLog = async ({ action, performedBy, targetCollection, targetId, previousValue, newValue, description, req }) => {
  try {
    await AuditLog.create({
      action, performedBy, targetCollection, targetId,
      previousValue, newValue, description,
      ipAddress: req?.ip || null,
      userAgent: req?.headers?.['user-agent'] || null,
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
};

module.exports = { createAuditLog };