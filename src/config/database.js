// src/config/database.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Create default admin if not exists
    await createDefaultAdmin();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const createDefaultAdmin = async () => {
  const User = require('../models/User');
  const bcrypt = require('bcryptjs');
  
  const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
  
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    
    await User.create({
      name: 'System Administrator',
      email: process.env.ADMIN_EMAIL,
      password: hashedPassword,
      role: 'admin',
      institution: 'System',
      isVerified: true,
    });
    
    console.log('Default admin user created');
  }
};

module.exports = connectDB;