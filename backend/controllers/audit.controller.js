const AuditLog = require('../models/AuditLog.model');

const getAuditLogs = async (req, res) => {
  try {
    const { action, page = 1, limit = 20 } = req.query;
    const query = {};
    if (action) query.action = action;

    const total = await AuditLog.countDocuments(query);
    const logs  = await AuditLog.find(query)
      .populate('performedBy', 'name email role')
      .skip((page - 1) * limit).limit(Number(limit)).sort({ createdAt: -1 });

    res.json({ success: true, total, page: Number(page), logs });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getAuditLogs };