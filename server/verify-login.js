// Quick verification script for login endpoint
const axios = require('axios');

const API_URL = 'http://localhost:5000';

async function verifyLogin() {
  try {
    console.log('Testing login endpoint...\n');

    // First, register a test user
    console.log('1. Creating test user...');
    const registerResponse = await axios.post(`${API_URL}/auth/register`, {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      password: 'TestPassword123',
    });
    console.log('✓ User registered successfully');
    const testEmail = registerResponse.data.user.email;

    // Test successful login
    console.log('\n2. Testing login with valid credentials...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: testEmail,
      password: 'TestPassword123',
    });
    
    if (loginResponse.data.accessToken && 
        loginResponse.data.refreshToken && 
        loginResponse.data.user) {
      console.log('✓ Login successful');
      console.log('  - Access token:', loginResponse.data.accessToken.substring(0, 20) + '...');
      console.log('  - Refresh token:', loginResponse.data.refreshToken.substring(0, 20) + '...');
      console.log('  - User email:', loginResponse.data.user.email);
    } else {
      console.log('✗ Login response missing required fields');
      process.exit(1);
    }

    // Test login with wrong password
    console.log('\n3. Testing login with invalid password...');
    try {
      await axios.post(`${API_URL}/auth/login`, {
        email: testEmail,
        password: 'WrongPassword',
      });
      console.log('✗ Should have thrown UnauthorizedException');
      process.exit(1);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✓ Correctly rejected invalid password');
      } else {
        console.log('✗ Unexpected error:', error.message);
        process.exit(1);
      }
    }

    // Test login with non-existent user
    console.log('\n4. Testing login with non-existent user...');
    try {
      await axios.post(`${API_URL}/auth/login`, {
        email: 'nonexistent@example.com',
        password: 'password',
      });
      console.log('✗ Should have thrown UnauthorizedException');
      process.exit(1);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✓ Correctly rejected non-existent user');
      } else {
        console.log('✗ Unexpected error:', error.message);
        process.exit(1);
      }
    }

    console.log('\n✅ All login tests passed!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    process.exit(1);
  }
}

console.log('='.repeat(50));
console.log('POST /auth/login Verification Script');
console.log('='.repeat(50));
console.log('\nMake sure the server is running on', API_URL);
console.log('Press Ctrl+C to cancel or wait 3 seconds to start...\n');

setTimeout(verifyLogin, 3000);
