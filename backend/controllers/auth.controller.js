const jwt  = require('jsonwebtoken');
const User = require('../models/User.model');
const { createAuditLog } = require('../middleware/audit.middleware');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: 'Email already registered.' });

    const user = await User.create({ name, email, password, role: 'customer' });
    await createAuditLog({ action: 'USER_REGISTERED', performedBy: user._id, targetCollection: 'users', targetId: user._id, description: `Registered: ${email}` });

    res.status(201).json({ success: true, token: generateToken(user._id),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    if (!user.isActive)
      return res.status(403).json({ success: false, message: 'Account deactivated.' });

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    await createAuditLog({ action: 'USER_LOGIN', performedBy: user._id, targetCollection: 'users', targetId: user._id, description: `Login: ${email}` });

    res.json({ success: true, token: generateToken(user._id),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getMe = async (req, res) => res.json({ success: true, user: req.user });

const googleCallback = async (req, res) => {
  try {
    const user = req.user;
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    const token = generateToken(user._id);
    res.redirect(`${process.env.CLIENT_URL}/oauth-success?token=${token}`);
  } catch { res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`); }
};

const logout = (req, res) => req.logout(() => res.json({ success: true, message: 'Logged out.' }));

module.exports = { register, login, getMe, googleCallback, logout };