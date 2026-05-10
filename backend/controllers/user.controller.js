const User = require('../models/User.model');
const { createAuditLog } = require('../middleware/audit.middleware');

const getAllUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const query = {};
    if (role)   query.role = role;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];

    const total = await User.countDocuments(query);
    const users = await User.find(query).skip((page - 1) * limit).limit(Number(limit)).sort({ createdAt: -1 });
    res.json({ success: true, total, page: Number(page), users });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const prevRole = user.role;
    user.role = role;
    await user.save();

    await createAuditLog({ action: 'USER_ROLE_CHANGED', performedBy: req.user._id,
      targetCollection: 'users', targetId: user._id,
      previousValue: { role: prevRole }, newValue: { role },
      description: `Role: ${prevRole} → ${role} for ${user.email}`, req });

    res.json({ success: true, message: 'Role updated.', user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.isActive = !user.isActive;
    await user.save();
    await createAuditLog({ action: 'USER_STATUS_TOGGLED', performedBy: req.user._id,
      targetCollection: 'users', targetId: user._id,
      newValue: { isActive: user.isActive }, description: `Status → ${user.isActive ? 'active' : 'inactive'}`, req });
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const updateAvatar = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, message: 'No file uploaded.' });

    const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/avatars/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarUrl },
      { new: true }
    ).select('-password');

    await createAuditLog({ action: 'USER_AVATAR_UPDATED', performedBy: req.user._id,
      targetCollection: 'users', targetId: req.user._id,
      description: `Avatar updated for ${user.email}`, req });

    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getAllUsers, getUserById, updateUserRole, toggleUserStatus, updateAvatar };