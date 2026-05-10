const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action:           { type: String, required: true },
  performedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetCollection: { type: String },
  targetId:         { type: mongoose.Schema.Types.ObjectId },
  previousValue:    { type: mongoose.Schema.Types.Mixed, default: null },
  newValue:         { type: mongoose.Schema.Types.Mixed, default: null },
  ipAddress:        { type: String, default: null },
  userAgent:        { type: String, default: null },
  description:      { type: String },
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);