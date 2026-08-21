// Simple test to verify Socket.IO connection and notifications
const io = require('socket.io-client');

// Connect to the backend server
const socket = io('http://localhost:5000', {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});

socket.on('connect', () => {
  console.log('✅ Connected to Socket.IO server');
});

socket.on('new_order', (data) => {
  console.log('📦 Received new_order event:', data);
});

socket.on('order_status_update', (data) => {
  console.log('🔄 Received order_status_update event:', data);
});

socket.on('new_customer', (data) => {
  console.log('👤 Received new_customer event:', data);
});

socket.on('low_stock', (data) => {
  console.log('⚠️ Received low_stock event:', data);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected from Socket.IO server');
});

socket.on('error', (error) => {
  console.error('❌ Socket.IO error:', error);
});

// Keep the process running
setTimeout(() => {
  console.log('\n✅ Test completed. Exiting...');
  socket.disconnect();
  process.exit(0);
}, 10000);
