import mongoose from 'mongoose';
import User from './models/User.js';
import Course from './models/Course.js';
import Attendance from './models/Attendance.js';
import CourseAccess from './models/CourseAccess.js';
import FeePayment from './models/FeePayment.js';
import dotenv from 'dotenv';

dotenv.config();

async function displayAllData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_course_registration');
    console.log('✅ Connected to MongoDB\n');

    // Display Users
    console.log('=' .repeat(80));
    console.log('📋 USERS IN DATABASE');
    console.log('=' .repeat(80));
    const users = await User.find().select('-password');
    if (users.length > 0) {
      console.log(JSON.stringify(users, null, 2));
    } else {
      console.log('No users found');
    }
    console.log(`Total Users: ${users.length}\n`);

    // Display Courses
    console.log('=' .repeat(80));
    console.log('📚 COURSES IN DATABASE');
    console.log('=' .repeat(80));
    const courses = await Course.find();
    if (courses.length > 0) {
      console.log(JSON.stringify(courses, null, 2));
    } else {
      console.log('No courses found');
    }
    console.log(`Total Courses: ${courses.length}\n`);

    // Display Attendance
    console.log('=' .repeat(80));
    console.log('📊 ATTENDANCE RECORDS');
    console.log('=' .repeat(80));
    const attendance = await Attendance.find().populate('courseId');
    if (attendance.length > 0) {
      console.log(JSON.stringify(attendance, null, 2));
    } else {
      console.log('No attendance records found');
    }
    console.log(`Total Attendance Records: ${attendance.length}\n`);

    // Display Course Access
    console.log('=' .repeat(80));
    console.log('🔐 COURSE ACCESS PERMISSIONS');
    console.log('=' .repeat(80));
    const courseAccess = await CourseAccess.find();
    if (courseAccess.length > 0) {
      console.log(JSON.stringify(courseAccess, null, 2));
    } else {
      console.log('No course access records found');
    }
    console.log(`Total Access Records: ${courseAccess.length}\n`);

    // Display Fee Payments
    console.log('=' .repeat(80));
    console.log('💳 FEE PAYMENTS');
    console.log('=' .repeat(80));
    const payments = await FeePayment.find();
    if (payments.length > 0) {
      console.log(JSON.stringify(payments, null, 2));
    } else {
      console.log('No fee payments found');
    }
    console.log(`Total Payments: ${payments.length}\n`);

    // Display Summary
    console.log('=' .repeat(80));
    console.log('📊 DATABASE SUMMARY');
    console.log('=' .repeat(80));
    console.log(`✓ Users: ${users.length}`);
    console.log(`✓ Courses: ${courses.length}`);
    console.log(`✓ Attendance Records: ${attendance.length}`);
    console.log(`✓ Course Access Permissions: ${courseAccess.length}`);
    console.log(`✓ Fee Payments: ${payments.length}`);
    console.log('=' .repeat(80) + '\n');

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

displayAllData();
