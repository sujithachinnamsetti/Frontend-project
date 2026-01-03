// Direct API test for registration
const API_URL = "http://localhost:5000/api";

async function testRegistration() {
  console.log('🔍 Step 1: Generating ID...\n');
  
  // Step 1: Generate ID
  const idResponse = await fetch(`${API_URL}/auth/generate-id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role: "student" })
  });
  
  const idData = await idResponse.json();
  console.log('ID Response:', idData);
  
  if (!idResponse.ok) {
    console.error('❌ Failed to generate ID');
    return;
  }
  
  const generatedId = idData.id;
  console.log(`✅ Generated ID: ${generatedId}\n`);
  
  // Step 2: Register with that ID
  console.log('🔍 Step 2: Registering account...\n');
  
  const registerData = {
    role: "student",
    username: generatedId,
    email: "kalyan@test.com",
    password: "kalyan",
    name: "Kalyan"
  };
  
  console.log('Registration data:', registerData);
  
  const registerResponse = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(registerData)
  });
  
  const registerResult = await registerResponse.json();
  console.log('\nRegistration Response:', registerResult);
  
  if (registerResponse.ok) {
    console.log('\n✅ REGISTRATION SUCCESSFUL!');
    console.log('Login with:');
    console.log('  Username:', generatedId);
    console.log('  Password: kalyan');
    console.log('  Role: student');
  } else {
    console.log('\n❌ REGISTRATION FAILED!');
    console.log('Error:', registerResult.message);
  }
}

testRegistration().catch(err => {
  console.error('❌ Error:', err.message);
  console.log('\nMake sure:');
  console.log('1. Backend server is running on port 5000');
  console.log('2. MongoDB is connected');
});
