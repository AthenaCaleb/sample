const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../models/User');

const seedAdmin = async () => {
    try {
        // Connect to database
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: 'athena.caleb17@gmail.com' });

        if (existingAdmin) {
            console.log('⚠️  Admin user already exists');
            process.exit(0);
        }

        // Create admin user
        const admin = new User({
            email: 'athena.caleb17@gmail.com',
            password: 'athena',
            role: 'ADMIN'
        });

        await admin.save();
        console.log('✅ Admin user created successfully');
        console.log('📧 Email: athena.caleb17@gmail.com');
        console.log('🔑 Password: athena');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error.message);
        process.exit(1);
    }
};

seedAdmin();
