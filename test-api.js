const http = require('http');

// Test Registration
function testRegister() {
  const data = JSON.stringify({
    username: 'johnsmith',
    password: 'mypassword123'
  });

  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/register',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  const req = http.request(options, (res) => {
    let responseData = '';
    
    res.on('data', (chunk) => {
      responseData += chunk;
    });

    res.on('end', () => {
      console.log('✅ REGISTER TEST:');
      console.log('Status:', res.statusCode);
      console.log('Response:', responseData);
      console.log('\n---\n');
      
      // Test Login after registration
      setTimeout(testLogin, 1000);
    });
  });

  req.on('error', (error) => {
    console.error('❌ Register Error:', error.message);
  });

  req.write(data);
  req.end();
}

// Test Login
function testLogin() {
  const data = JSON.stringify({
    username: 'johnsmith',
    password: 'mypassword123'
  });

  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  const req = http.request(options, (res) => {
    let responseData = '';
    
    res.on('data', (chunk) => {
      responseData += chunk;
    });

    res.on('end', () => {
      console.log('✅ LOGIN TEST:');
      console.log('Status:', res.statusCode);
      console.log('Response:', responseData);
      process.exit(0);
    });
  });

  req.on('error', (error) => {
    console.error('❌ Login Error:', error.message);
    process.exit(1);
  });

  req.write(data);
  req.end();
}

console.log('🧪 Testing API endpoints...\n');
testRegister();
