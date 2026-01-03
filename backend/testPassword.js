import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function testLogin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_course_registration');
    console.log('✅ Connected to MongoDB\n');

    // Get the user from database
    const user = await User.findOne({ id: '1391288286' }).select('+password');
    
    if (!user) {
      console.log('❌ User not found in database');
      process.exit(1);
    }

    console.log('✅ User found in database:');
    console.log('   ID:', user.id);
    console.log('   Name:', user.name);
    console.log('   Email:', user.email);
    console.log('   Role:', user.role);
    console.log('   Password Hash:', user.password.substring(0, 20) + '...');
    
    // Test password
    console.log('\n🔍 Testing password comparison...\n');
    
    // You need to enter the password you used during registration
    const testPassword = 'Sujitha@28'; // REPLACE THIS with your actual password
    
    const isMatch = await user.comparePassword(testPassword);
    
    if (isMatch) {
      console.log('✅ PASSWORD MATCH! Login should work with:');
      console.log('   Username:', user.id);
      console.log('   Password:', testPassword);
      console.log('   Role: student');
    } else {
      console.log('❌ PASSWORD DOES NOT MATCH!');
      console.log('   The password you\'re trying is NOT the one you used during registration');
      console.log('   You need to use the exact password from registration');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testLogin();
