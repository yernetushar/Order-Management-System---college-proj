const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  password:     { type: String, minlength: 6, select: false },
  role:         { type: String, enum: ['admin', 'manager', 'customer'], default: 'customer' },
  googleId:     { type: String, sparse: true },
  avatar:       { type: String, default: null },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  isActive:     { type: Boolean, default: true },
  lastLogin:    { type: Date, default: null },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);