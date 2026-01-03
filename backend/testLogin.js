// Test login with the credentials from database
const testCredentials = {
  username: "1391288286",
  password: "YOUR_PASSWORD_HERE", // Replace with actual password
  role: "student"
};

console.log('\n🔍 Testing Login API...\n');
console.log('Credentials to test:');
console.log('Username:', testCredentials.username);
console.log('Password:', testCredentials.password);
console.log('Role:', testCredentials.role);
console.log('\n📡 Making request to http://localhost:5000/api/auth/login\n');

fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(testCredentials)
})
.then(res => res.json())
.then(data => {
  console.log('✅ Response received:\n');
  console.log(JSON.stringify(data, null, 2));
  
  if (data.status === 'success') {
    console.log('\n✅ LOGIN SUCCESSFUL!');
    console.log('Token:', data.data.token);
    console.log('User:', data.data.user);
  } else {
    console.log('\n❌ LOGIN FAILED!');
    console.log('Error:', data.message);
  }
})
.catch(err => {
  console.error('\n❌ ERROR:', err.message);
  console.log('\nMake sure:');
  console.log('1. Backend server is running on port 5000');
  console.log('2. MongoDB is connected');
  console.log('3. Password matches what you used during registration');
});
