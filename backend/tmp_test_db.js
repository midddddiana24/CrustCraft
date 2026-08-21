const Database = require('better-sqlite3');
const path = require('path');
const dbPath = path.join(__dirname, 'data', 'users.db');
const db = new Database(dbPath);

console.log('Testing assignRider directly');
try {
  const orderId = 'ORD-463053';
  const riderId = 'user_test';
  const riderName = 'Test Rider';
  const now = new Date().toISOString();
  
  const stmt = db.prepare(`
    UPDATE orders 
    SET riderId = ?, riderName = ?, status = 'processing', updatedAt = ?
    WHERE orderId = ?
  `);
  
  const result = stmt.run(riderId, riderName, now, orderId);
  console.log('Result:', result);
  
  const getStmt = db.prepare('SELECT * FROM orders WHERE orderId = ?');
  console.log('Order:', getStmt.get(orderId));
} catch (e) {
  console.error('Error:', e);
}
