// Simple test script for notification API
const http = require('http');

// Test functions
async function testAPI() {
  console.log('🧪 Testing Notification API Endpoints\n');

  // Test 1: Health check
  console.log('Test 1: Health Check');
  await makeRequest('GET', '/health', null);
  console.log('');

  // Test 2: Get all notifications (should be empty initially)
  console.log('Test 2: Get All Notifications');
  await makeRequest('GET', '/api/notifications/admin/all', null);
  console.log('');

  // Test 3: Create a notification
  console.log('Test 3: Create a Notification');
  const createPayload = {
    orderId: 'ORD-TEST-001',
    customerEmail: 'test@example.com',
    customerName: 'Test Customer',
    message: 'This is a test notification about my order',
    type: 'issue',
    priority: 'high'
  };
  await makeRequest('POST', '/api/notifications/create', createPayload);
  console.log('');

  // Test 4: Get all notifications again
  console.log('Test 4: Get All Notifications (After Creation)');
  await makeRequest('GET', '/api/notifications/admin/all', null);
  console.log('');
}

function makeRequest(method, path, payload) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log(`Status: ${res.statusCode}`);
        try {
          const parsed = JSON.parse(data);
          console.log('Response:', JSON.stringify(parsed, null, 2));
        } catch (e) {
          console.log('Response:', data);
        }
        resolve();
      });
    });

    req.on('error', (error) => {
      console.error('Error:', error.message);
      resolve();
    });

    if (payload) {
      req.write(JSON.stringify(payload));
    }

    req.end();
  });
}

// Run tests
testAPI().catch(console.error);
