const Database = require('better-sqlite3');
const path = require('path');

// Create or open users database
const dbPath = path.join(__dirname, 'data', 'users.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('journal_mode = WAL');

// Initialize database schema
const initializeDatabase = () => {
  try {
    // Create users table
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        address TEXT,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'customer',
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    `);

    // Create orders table
    db.exec(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId TEXT UNIQUE NOT NULL,
        customerName TEXT NOT NULL,
        customerEmail TEXT NOT NULL,
        customerPhone TEXT,
        total REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        items INTEGER,
        fullItems TEXT,
        orderType TEXT,
        paymentMethod TEXT DEFAULT 'cod',
        address TEXT,
        city TEXT,
        estimatedTime TEXT,
        locationLat REAL,
        locationLng REAL,
        riderId TEXT,
        riderName TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    `);

    // Create notifications table for customer messages to admin
    db.exec(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        notificationId TEXT UNIQUE NOT NULL,
        orderId TEXT NOT NULL,
        customerEmail TEXT NOT NULL,
        customerName TEXT NOT NULL,
        message TEXT NOT NULL,
        type TEXT DEFAULT 'issue',
        priority TEXT DEFAULT 'normal',
        isRead INTEGER DEFAULT 0,
        adminResponse TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        FOREIGN KEY(orderId) REFERENCES orders(orderId)
      )
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL, price REAL NOT NULL, category TEXT NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0, image TEXT DEFAULT '🍔', imageUrl TEXT DEFAULT '',
        calories INTEGER, status TEXT NOT NULL DEFAULT 'active',
        createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
      )
    `);
    db.exec(`
      CREATE TABLE IF NOT EXISTS favorites (
        userId TEXT NOT NULL, menuItemId INTEGER NOT NULL, createdAt TEXT NOT NULL,
        PRIMARY KEY (userId, menuItemId),
        FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(menuItemId) REFERENCES menu_items(id) ON DELETE CASCADE
      )
    `);

    // Add paymentMethod column if it doesn't exist (migration for existing databases)
    const newColumns = [
      "ALTER TABLE orders ADD COLUMN paymentMethod TEXT DEFAULT 'cod'",
      "ALTER TABLE orders ADD COLUMN locationLat REAL",
      "ALTER TABLE orders ADD COLUMN locationLng REAL",
      "ALTER TABLE orders ADD COLUMN riderId TEXT",
      "ALTER TABLE orders ADD COLUMN riderName TEXT"
    ];
    
    newColumns.forEach(query => {
      try {
        db.exec(query);
      } catch (e) {
        // Column already exists, ignore
      }
    });

    console.log('✅ SQLite database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
};

// Initialize on load
initializeDatabase();

// Functions for user management
const userDB = {
  // Get all users
  getAllUsers: () => {
    try {
      const stmt = db.prepare('SELECT id, name, email, phone, address, role, createdAt FROM users');
      return stmt.all();
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  },

  // Get user by email
  getUserByEmail: (email) => {
    try {
      const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
      return stmt.get(email);
    } catch (error) {
      console.error('Error fetching user by email:', error);
      return null;
    }
  },

  // Get user by id
  getUserById: (id) => {
    try {
      const stmt = db.prepare('SELECT id, name, email, phone, address, role, createdAt FROM users WHERE id = ?');
      return stmt.get(id);
    } catch (error) {
      console.error('Error fetching user by id:', error);
      return null;
    }
  },

  // Create new user
  createUser: (userData) => {
    try {
      const id = `user_${Date.now()}`;
      const now = new Date().toISOString();
      const role = userData.role || (userData.email.toLowerCase() === 'admin@crustburger.com' ? 'admin' : 'customer');
      
      const stmt = db.prepare(`
        INSERT INTO users (id, name, email, phone, address, password, role, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        userData.name,
        userData.email,
        userData.phone || '',
        userData.address || '',
        userData.password,
        role,
        now,
        now
      );

      console.log(`✅ User created: ${userData.email}`);
      return userDB.getUserById(id);
    } catch (error) {
      console.error('Error creating user:', error);
      return null;
    }
  },

  // Update user
  updateUser: (id, userData) => {
    try {
      const now = new Date().toISOString();
      
      const stmt = db.prepare(`
        UPDATE users 
        SET name = ?, phone = ?, address = ?, updatedAt = ?
        WHERE id = ?
      `);

      stmt.run(
        userData.name || '',
        userData.phone || '',
        userData.address || '',
        now,
        id
      );

      console.log(`✅ User updated: ${id}`);
      return userDB.getUserById(id);
    } catch (error) {
      console.error('Error updating user:', error);
      return null;
    }
  },

  // Delete user
  deleteUser: (id) => {
    try {
      const stmt = db.prepare('DELETE FROM users WHERE id = ?');
      const result = stmt.run(id);
      console.log(`✅ User deleted: ${id}`);
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  },

  // Delete all users (careful!)
  deleteAllUsers: () => {
    try {
      const stmt = db.prepare('DELETE FROM users');
      stmt.run();
      console.log('⚠️ All users deleted');
    } catch (error) {
      console.error('Error deleting all users:', error);
    }
  },

  // Count total users
  countUsers: () => {
    try {
      const stmt = db.prepare('SELECT COUNT(*) as count FROM users');
      const result = stmt.get();
      return result.count;
    } catch (error) {
      console.error('Error counting users:', error);
      return 0;
    }
  },

  // Get all riders
  getAllRiders: () => {
    try {
      const stmt = db.prepare('SELECT id, name, email, phone, role, createdAt FROM users WHERE role = ?');
      return stmt.all('rider');
    } catch (error) {
      console.error('Error fetching riders:', error);
      return [];
    }
  }
};

// Functions for order management
const orderDB = {
  // Create new order
  createOrder: (orderData) => {
    try {
      const now = new Date().toISOString();
      
      console.log('🔍 Creating order with data:', {
        orderId: orderData.orderId,
        email: orderData.customerEmail,
        name: orderData.customerName
      });
      
      const stmt = db.prepare(`
        INSERT INTO orders (orderId, customerName, customerEmail, customerPhone, total, status, items, fullItems, orderType, paymentMethod, address, city, estimatedTime, locationLat, locationLng, riderId, riderName, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const result = stmt.run(
        orderData.orderId,
        orderData.customerName,
        orderData.customerEmail,
        orderData.customerPhone || '',
        orderData.total,
        orderData.status || 'pending',
        orderData.items || 0,
        JSON.stringify(orderData.fullItems || []),
        orderData.orderType || 'delivery',
        orderData.paymentMethod || 'cod',
        orderData.address || '',
        orderData.city || '',
        orderData.estimatedTime || '',
        orderData.locationLat || null,
        orderData.locationLng || null,
        orderData.riderId || null,
        orderData.riderName || null,
        orderData.createdAt || now,
        now
      );

      console.log(`✅ Order inserted with ID: ${result.lastInsertRowid}`);
      return orderDB.getOrderByOrderId(orderData.orderId);
    } catch (error) {
      console.error('❌ Error creating order:', error);
      return null;
    }
  },

  // Get order by orderId
  getOrderByOrderId: (orderId) => {
    try {
      const stmt = db.prepare('SELECT * FROM orders WHERE orderId = ?');
      const order = stmt.get(orderId);
      if (order) {
        order.fullItems = JSON.parse(order.fullItems || '[]');
      }
      return order;
    } catch (error) {
      console.error('Error fetching order:', error);
      return null;
    }
  },

  // Get all orders
  getAllOrders: () => {
    try {
      const stmt = db.prepare('SELECT * FROM orders ORDER BY createdAt DESC');
      const orders = stmt.all();
      return orders.map(order => ({
        ...order,
        fullItems: JSON.parse(order.fullItems || '[]')
      }));
    } catch (error) {
      console.error('Error fetching orders:', error);
      return [];
    }
  },

  // Get orders by customer email
  getOrdersByEmail: (email) => {
    try {
      const stmt = db.prepare('SELECT * FROM orders WHERE customerEmail = ? ORDER BY createdAt DESC');
      const orders = stmt.all(email);
      return orders.map(order => ({
        ...order,
        fullItems: JSON.parse(order.fullItems || '[]')
      }));
    } catch (error) {
      console.error('Error fetching orders by email:', error);
      return [];
    }
  },

  // Update order status
  updateOrderStatus: (orderId, status) => {
    try {
      const now = new Date().toISOString();
      
      const stmt = db.prepare(`
        UPDATE orders 
        SET status = ?, updatedAt = ?
        WHERE orderId = ?
      `);

      stmt.run(status, now, orderId);
      console.log(`✅ Order status updated: ${orderId} -> ${status}`);
      return orderDB.getOrderByOrderId(orderId);
    } catch (error) {
      console.error('Error updating order status:', error);
      return null;
    }
  },

  // Delete order
  deleteOrder: (orderId) => {
    try {
      const stmt = db.prepare('DELETE FROM orders WHERE orderId = ?');
      const result = stmt.run(orderId);
      console.log(`✅ Order deleted: ${orderId}`);
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting order:', error);
      return false;
    }
  },

  // Count total orders
  countOrders: () => {
    try {
      const stmt = db.prepare('SELECT COUNT(*) as count FROM orders');
      const result = stmt.get();
      return result.count;
    } catch (error) {
      console.error('Error counting orders:', error);
      return 0;
    }
  },

  // Get order by customer email
  getOrderByCustomerEmail: (email, orderId) => {
    try {
      const stmt = db.prepare('SELECT * FROM orders WHERE customerEmail = ? AND orderId = ?');
      const order = stmt.get(email, orderId);
      if (order) {
        order.fullItems = JSON.parse(order.fullItems || '[]');
      }
      return order;
    } catch (error) {
      console.error('Error fetching order by email:', error);
      return null;
    }
  },

  // Assign rider to order
  assignRider: (orderId, riderId, riderName) => {
    try {
      const now = new Date().toISOString();
      
      const stmt = db.prepare(`
        UPDATE orders 
        SET riderId = ?, riderName = ?, status = 'preparing', updatedAt = ?
        WHERE orderId = ?
      `);

      stmt.run(riderId, riderName, now, orderId);
      console.log(`✅ Order ${orderId} assigned to rider: ${riderName}`);
      return orderDB.getOrderByOrderId(orderId);
    } catch (error) {
      console.error('Error assigning rider:', error);
      return null;
    }
  },

  // Get orders by riderId
  getOrdersByRiderId: (riderId) => {
    try {
      const stmt = db.prepare('SELECT * FROM orders WHERE riderId = ? ORDER BY createdAt DESC');
      const orders = stmt.all(riderId);
      return orders.map(order => ({
        ...order,
        fullItems: JSON.parse(order.fullItems || '[]')
      }));
    } catch (error) {
      console.error('Error fetching orders by rider:', error);
      return [];
    }
  }
};

// Functions for notification management
const notificationDB = {
  // Create new notification
  createNotification: (notificationData) => {
    try {
      const now = new Date().toISOString();
      const notificationId = `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const stmt = db.prepare(`
        INSERT INTO notifications (notificationId, orderId, customerEmail, customerName, message, type, priority, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        notificationId,
        notificationData.orderId,
        notificationData.customerEmail,
        notificationData.customerName,
        notificationData.message,
        notificationData.type || 'issue',
        notificationData.priority || 'normal',
        now,
        now
      );

      console.log(`✅ Notification created: ${notificationId}`);
      return notificationDB.getNotificationByOrderId(notificationData.orderId);
    } catch (error) {
      console.error('❌ Error creating notification:', error);
      return null;
    }
  },

  // Get notifications by order ID
  getNotificationByOrderId: (orderId) => {
    try {
      const stmt = db.prepare('SELECT * FROM notifications WHERE orderId = ? ORDER BY createdAt DESC');
      return stmt.all(orderId);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  },

  // Get all unread notifications
  getUnreadNotifications: () => {
    try {
      const stmt = db.prepare('SELECT * FROM notifications WHERE isRead = 0 ORDER BY createdAt DESC');
      return stmt.all();
    } catch (error) {
      console.error('Error fetching unread notifications:', error);
      return [];
    }
  },

  // Mark notification as read
  markAsRead: (notificationId) => {
    try {
      const now = new Date().toISOString();
      const stmt = db.prepare('UPDATE notifications SET isRead = 1, updatedAt = ? WHERE notificationId = ?');
      stmt.run(now, notificationId);
      console.log(`✅ Notification marked as read: ${notificationId}`);
      return true;
    } catch (error) {
      console.error('Error updating notification:', error);
      return false;
    }
  },

  // Add admin response
  addAdminResponse: (notificationId, response) => {
    try {
      const now = new Date().toISOString();
      const stmt = db.prepare('UPDATE notifications SET adminResponse = ?, isRead = 1, updatedAt = ? WHERE notificationId = ?');
      stmt.run(response, now, notificationId);
      console.log(`✅ Admin response added: ${notificationId}`);
      return true;
    } catch (error) {
      console.error('Error adding admin response:', error);
      return false;
    }
  },

  // Get all notifications
  getAllNotifications: () => {
    try {
      const stmt = db.prepare('SELECT * FROM notifications ORDER BY createdAt DESC');
      return stmt.all();
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  },

  // Delete notification
  deleteNotification: (notificationId) => {
    try {
      const stmt = db.prepare('DELETE FROM notifications WHERE notificationId = ?');
      const result = stmt.run(notificationId);
      console.log(`✅ Notification deleted: ${notificationId}`);
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting notification:', error);
      return false;
    }
  }
};

const menuDB = {
  getAll: (activeOnly = false) => db.prepare(activeOnly ? "SELECT * FROM menu_items WHERE status = 'active' ORDER BY category, name" : 'SELECT * FROM menu_items ORDER BY category, name').all(),
  getById: (id) => db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id),
  create: (item) => {
    const now = new Date().toISOString();
    const result = db.prepare(`INSERT INTO menu_items (name, price, category, stock, image, imageUrl, calories, status, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(item.name, item.price, item.category, item.stock || 0, item.image || '🍔', item.imageUrl || '', item.calories || null, item.status || 'active', now, now);
    return menuDB.getById(result.lastInsertRowid);
  },
  update: (id, item) => {
    const existing = menuDB.getById(id);
    if (!existing) return null;
    const next = { ...existing, ...item };
    db.prepare(`UPDATE menu_items SET name=?, price=?, category=?, stock=?, image=?, imageUrl=?, calories=?, status=?, updatedAt=? WHERE id=?`)
      .run(next.name, next.price, next.category, next.stock, next.image || '🍔', next.imageUrl || '', next.calories || null, next.status || 'active', new Date().toISOString(), id);
    return menuDB.getById(id);
  },
  remove: (id) => db.prepare('DELETE FROM menu_items WHERE id = ?').run(id).changes > 0,
  seed: (items) => {
    if (db.prepare('SELECT COUNT(*) AS count FROM menu_items').get().count) return menuDB.getAll();
    db.transaction((rows) => rows.forEach((row) => menuDB.create(row)))(items);
    return menuDB.getAll();
  }
};

const favoriteDB = {
  getByUserId: (userId) => db.prepare(`SELECT m.* FROM favorites f JOIN menu_items m ON m.id = f.menuItemId WHERE f.userId = ? ORDER BY f.createdAt DESC`).all(userId),
  add: (userId, menuItemId) => { db.prepare('INSERT OR IGNORE INTO favorites (userId, menuItemId, createdAt) VALUES (?, ?, ?)').run(userId, menuItemId, new Date().toISOString()); return favoriteDB.getByUserId(userId); },
  remove: (userId, menuItemId) => db.prepare('DELETE FROM favorites WHERE userId = ? AND menuItemId = ?').run(userId, menuItemId).changes > 0
};

module.exports = { db, userDB, orderDB, notificationDB, menuDB, favoriteDB };
