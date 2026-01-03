import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function findUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_course_registration');
    console.log('✅ Connected to MongoDB\n');

    // Search for user with ID 5076793588
    console.log('🔍 Searching for user with ID: 5076793588\n');
    const user = await User.findOne({ id: '5076793588' });
    
    if (user) {
      console.log('✅ USER FOUND!\n');
      console.log('ID:', user.id);
      console.log('Name:', user.name);
      console.log('Email:', user.email);
      console.log('Role:', user.role);
      console.log('\n✅ You can login with:');
      console.log('Username:', user.id);
      console.log('Password: (the password you used during registration)');
      console.log('Role:', user.role);
    } else {
      console.log('❌ USER NOT FOUND IN DATABASE!\n');
      console.log('This means the account with ID 5076793588 was NOT saved to the database.\n');
      console.log('All users in database:');
      const allUsers = await User.find().select('id name email role');
      console.log(JSON.stringify(allUsers, null, 2));
      console.log('\n⚠️ The ID 5076793588 you saw was generated but registration failed.');
      console.log('Please create a new account and note the ID shown in the final popup.');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

findUser();
