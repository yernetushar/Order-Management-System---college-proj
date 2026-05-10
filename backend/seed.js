const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const User = require('./models/User.model');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected');

  await User.deleteOne({ email: 'admin@oms.com' });
  await User.create({
    name:         'Admin User',
    email:        'admin@oms.com',
    password:     'admin123',
    role:         'admin',
    authProvider: 'local',
    isActive:     true,
  });
  console.log('✅ Admin created! Email: admin@oms.com | Password: admin123');

  await User.deleteOne({ email: 'manager@oms.com' });
  await User.create({
    name:         'Manager User',
    email:        'manager@oms.com',
    password:     'manager123',
    role:         'manager',
    authProvider: 'local',
    isActive:     true,
  });
  console.log('✅ Manager created! Email: manager@oms.com | Password: manager123');

  mongoose.disconnect();
};

seed().catch(err => { console.error(err); mongoose.disconnect(); });