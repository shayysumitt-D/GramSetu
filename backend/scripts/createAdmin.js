require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      console.error('❌ Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD in your .env file');
      process.exit(1);
    }
    const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
    if (existing) {
      console.log(`⚠️  Admin already exists: ${ADMIN_EMAIL}`);
      await mongoose.disconnect();
      return;
    }
    const admin = await User.create({
      name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD,
      role: 'admin', village: 'Panchayat Office', district: 'Admin District', state: 'Admin State', isActive: true,
    });
    console.log(`✅ Admin created: ${admin.name} (${admin.email})`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};
createAdmin();

