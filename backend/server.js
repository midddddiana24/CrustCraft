require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const socketIO = require('socket.io');

// Initialize SQLite database
const { userDB, orderDB, notificationDB, menuDB, favoriteDB } = require('./database');

// Import email service
const { sendOrderConfirmation, sendOrderStatusUpdate, sendAdminNotificationAlert } = require('./services/emailService');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: { 
    origin: process.env.CORS_ORIGIN || '*', 
    methods: ['GET', 'POST', 'PATCH', 'DELETE'] 
  }
});

const PORT = process.env.PORT || 5000;

// ═══════════════ MIDDLEWARE ═══════════════
app.use(cors({ 
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(bodyParser.json({ limit: '1mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Basic input sanitization middleware
const sanitizeInput = (str) => {
  if (typeof str !== 'string') return str;
  return str.replace(/<[^>]*>/g, '').trim().slice(0, 500);
};

app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    for (const key of Object.keys(req.body)) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = sanitizeInput(req.body[key]);
      }
    }
  }
  next();
});

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');

app.use('/api/auth', authRoutes);
// app.use('/api/admin', adminRoutes); // Legacy microservices proxy intercepts actual monolothic endpoints below


// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'active', message: 'CrustCraft Backend is running' });
});

// ═══════════════ SHARED MENU & FAVORITES ═══════════════
const DEFAULT_MENU = [
  { name: 'Classic Burger', price: 199, category: 'Burgers', stock: 50, image: '🍔', imageUrl: '/menu-images/burgers/classic-burger.png' },
  { name: 'Crispy Fries', price: 79, category: 'Sides', stock: 100, image: '🍟', imageUrl: '/menu-images/sides/crispy-fries.png' },
  { name: 'Iced Tea', price: 49, category: 'Drinks', stock: 150, image: '🧋', imageUrl: '/menu-images/drinks/iced-tea.png' },
  { name: 'Spicy Wings', price: 249, category: 'Burgers', stock: 30, image: '🍗', imageUrl: '/menu-images/burgers/spicy-wings.png' },
  { name: 'Margherita Pizza', price: 299, category: 'Pizza', stock: 35, image: '🍕', imageUrl: '/menu-images/pizza/margherita-pizza.png' }
];

app.get('/api/menu', (req, res) => res.json({ success: true, data: menuDB.getAll(req.query.active === 'true') }));
app.post('/api/menu', (req, res) => {
  if (!req.body.name || !req.body.price || !req.body.category) return res.status(400).json({ success: false, message: 'Name, price, and category are required' });
  const item = menuDB.create(req.body);
  io.emit('menu_updated', { action: 'created', item });
  res.status(201).json({ success: true, data: item });
});
app.patch('/api/menu/:id', (req, res) => {
  const item = menuDB.update(req.params.id, req.body);
  if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });
  io.emit('menu_updated', { action: 'updated', item });
  res.json({ success: true, data: item });
});
app.delete('/api/menu/:id', (req, res) => {
  if (!menuDB.remove(req.params.id)) return res.status(404).json({ success: false, message: 'Menu item not found' });
  io.emit('menu_updated', { action: 'deleted', id: Number(req.params.id) });
  res.json({ success: true });
});
app.post('/api/menu/seed', (req, res) => res.json({ success: true, data: menuDB.seed(DEFAULT_MENU) }));

app.get('/api/users/:userId/favorites', (req, res) => res.json({ success: true, data: favoriteDB.getByUserId(req.params.userId) }));
app.post('/api/users/:userId/favorites/:menuItemId', (req, res) => {
  if (!menuDB.getById(req.params.menuItemId)) return res.status(404).json({ success: false, message: 'Menu item not found' });
  res.json({ success: true, data: favoriteDB.add(req.params.userId, req.params.menuItemId) });
});
app.delete('/api/users/:userId/favorites/:menuItemId', (req, res) => {
  favoriteDB.remove(req.params.userId, req.params.menuItemId);
  res.json({ success: true });
});

// ═══════════════ ORDER ENDPOINTS WITH EMAIL NOTIFICATIONS ═══════════════

// Create order and send confirmation email
app.post('/api/orders/create', async (req, res) => {
  try {
    const orderData = req.body;

    // Validate required fields
    if (!orderData.customerEmail || !orderData.customerName) {
      console.error('❌ Missing required fields:', { email: orderData.customerEmail, name: orderData.customerName });
      return res.status(400).json({ 
        success: false, 
        message: 'Missing email or customer name' 
      });
    }

    console.log(`📦 New order received: ${orderData.orderId}`, {
      email: orderData.customerEmail,
      name: orderData.customerName,
      total: orderData.total,
      status: orderData.status
    });
    
    // Save order to database
    console.log('📝 Attempting to save order to database...');
    const savedOrder = orderDB.createOrder(orderData);
    
    if (!savedOrder) {
      console.error('❌ Database save failed for order:', orderData.orderId);
      return res.status(500).json({
        success: false,
        message: 'Failed to save order to database'
      });
    }
    
    console.log('✅ Order successfully saved to database:', savedOrder.orderId);
    
    // Send confirmation email
    const emailResult = await sendOrderConfirmation(orderData);

    res.json({
      success: true,
      message: 'Order created successfully',
      emailSent: emailResult.success,
      orderId: orderData.orderId,
      customerEmail: orderData.customerEmail
    });

    // Broadcast to connected admins
    io.emit('new_order', {
      orderId: orderData.orderId,
      customerName: orderData.customerName,
      total: orderData.total,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create order',
      error: error.message 
    });
  }
});

// Update order status and send notification email
app.patch('/api/orders/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, customerEmail, customerName } = req.body;

    const updatedOrder = orderDB.updateOrderStatus(orderId, status);
    if (!updatedOrder) return res.status(404).json({ success: false, message: 'Order not found' });

    console.log(`📨 Sending status update email for order ${orderId}`);

    // Send status update email
    const emailResult = await sendOrderStatusUpdate({
      orderId,
      status,
      customerEmail,
      customerName
    });

    res.json({
      success: true,
      message: 'Order status updated',
      emailSent: emailResult.success,
      orderId
    });

    // Broadcast to admins and customers
    io.emit('order_status_updated', {
      orderId,
      status,
      timestamp: new Date()
    });

    // Send to customer tracking this specific order
    io.to(`order_${orderId}`).emit('order_status_changed', {
      orderId,
      status,
      message: `Your order status: ${status}`,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update order status',
      error: error.message 
    });
  }
});

// Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const orders = orderDB.getAllOrders();
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
});

// Get orders by customer email
app.get('/api/orders/email/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const orders = orderDB.getOrdersByEmail(email);
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
});

// Get order by order ID
app.get('/api/orders/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = orderDB.getOrderByOrderId(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order',
      error: error.message
    });
  }
});

app.delete('/api/orders/:orderId', (req, res) => {
  if (!orderDB.deleteOrder(req.params.orderId)) return res.status(404).json({ success: false, message: 'Order not found' });
  io.emit('order_deleted', { orderId: req.params.orderId });
  res.json({ success: true });
});

// ═══════════════ NOTIFICATION ENDPOINTS ═══════════════

// Create a customer notification (customer notifying admin about their order)
app.post('/api/notifications/create', async (req, res) => {
  try {
    const { orderId, customerEmail, customerName, message, type, priority } = req.body;

    if (!orderId || !customerEmail || !message) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: orderId, customerEmail, message'
      });
    }

    // Verify order exists
    const order = orderDB.getOrderByOrderId(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Verify email matches
    if (order.customerEmail.toLowerCase() !== customerEmail.toLowerCase()) {
      return res.status(401).json({
        success: false,
        message: 'Email does not match this order'
      });
    }

    const notification = notificationDB.createNotification({
      orderId,
      customerEmail,
      customerName,
      message,
      type: type || 'issue',
      priority: priority || 'normal'
    });

    // Send email to admin
    try {
      await sendAdminNotificationAlert({
        customerName,
        customerEmail,
        orderId,
        message,
        type: type || 'issue',
        priority: priority || 'normal',
        adminEmail: process.env.GMAIL_USER
      });
      console.log('✅ Admin notification email sent');
    } catch (emailError) {
      console.error('⚠️ Failed to send admin email:', emailError);
      // Don't fail the request just because email failed
    }

    res.json({
      success: true,
      message: 'Notification sent to admin',
      data: notification
    });

    // Emit WebSocket event to notify admins in real-time
    io.emit('customer_notification', {
      notificationId: notification[0]?.notificationId,
      orderId,
      customerName,
      customerEmail,
      message,
      type: type || 'issue',
      priority: priority || 'normal',
      timestamp: new Date()
    });

    console.log(`✅ Notification created and broadcasted: ${orderId}`);

  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create notification',
      error: error.message
    });
  }
});

// Get notifications for a specific order
app.get('/api/notifications/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const notifications = notificationDB.getNotificationByOrderId(orderId);
    
    res.json({
      success: true,
      data: notifications || []
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message
    });
  }
});

// Get all notifications for admin dashboard (including both read and unread)
app.get('/api/notifications/admin/all', async (req, res) => {
  try {
    const allNotifications = notificationDB.getAllNotifications();
    const unreadCount = (allNotifications || []).filter(n => !n.isRead).length;
    
    res.json({
      success: true,
      data: allNotifications || [],
      unreadCount: unreadCount
    });
  } catch (error) {
    console.error('Error fetching all notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message
    });
  }
});

// Get all unread notifications (for admin dashboard) - DEPRECATED but kept for compatibility
app.get('/api/notifications/admin/unread', async (req, res) => {
  try {
    const allNotifications = notificationDB.getAllNotifications();
    const unreadCount = (allNotifications || []).filter(n => !n.isRead).length;
    
    res.json({
      success: true,
      data: allNotifications || [],
      unreadCount: unreadCount
    });
  } catch (error) {
    console.error('Error fetching unread notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message
    });
  }
});

// Mark notification as read
app.patch('/api/notifications/:notificationId/read', async (req, res) => {
  try {
    const { notificationId } = req.params;
    
    const success = notificationDB.markAsRead(notificationId);
    
    if (!success) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read'
    });

  } catch (error) {
    console.error('Error updating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notification',
      error: error.message
    });
  }
});

// ═══════════════ ADMIN ENDPOINTS ═══════════════

// Simple admin auth middleware
const requireAdmin = (req, res, next) => {
  const email = req.headers['x-admin-email'];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Admin authentication required' });
  }
  const user = userDB.getUserByEmail(email);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

// Get admin statistics
app.get('/api/admin/stats', requireAdmin, async (req, res) => {
  try {
    const allOrders = orderDB.getAllOrders();
    const allUsers = userDB.getAllUsers();
    
    const totalRevenue = allOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const pendingOrders = allOrders.filter(o => o.status === 'pending').length;
    const completedOrders = allOrders.filter(o => o.status === 'completed').length;
    const avgOrderValue = allOrders.length > 0 ? totalRevenue / allOrders.length : 0;

    res.json({
      success: true,
      data: {
        totalOrders: allOrders.length,
        totalCustomers: allUsers.length,
        totalRevenue,
        pendingOrders,
        completedOrders,
        avgOrderValue: Math.round(avgOrderValue),
        todayOrders: allOrders.filter(o => o.createdAt === new Date().toISOString().split('T')[0]).length,
        completionRate: allOrders.length > 0 ? Math.round((completedOrders / allOrders.length) * 100) : 0
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats',
      error: error.message
    });
  }
});

// ═══════════════ RIDER ENDPOINTS ═══════════════

// Create a new rider (Admin only)
app.post('/api/admin/riders', requireAdmin, async (req, res) => {
  try {
    let { name, email, phone, password } = req.body;
    if (!password) password = 'rider' + Math.random().toString(36).slice(-8); // Random default password
    
    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    
    const existing = userDB.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    
    const newRider = userDB.createUser({ name, email, phone, password, role: 'rider' });
    if (!newRider) {
      return res.status(500).json({ success: false, message: 'Failed to create rider' });
    }
    
    res.json({ success: true, message: 'Rider created successfully', data: newRider });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get all riders
app.get('/api/admin/riders', requireAdmin, async (req, res) => {
  try {
    const riders = userDB.getAllRiders();
    res.json({ success: true, data: riders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch riders', error: error.message });
  }
});

// Assign order to rider
app.patch('/api/admin/orders/:orderId/assign', requireAdmin, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { riderId, riderName } = req.body;
    
    const updatedOrder = orderDB.assignRider(orderId, riderId, riderName);
    if (!updatedOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    
    res.json({ success: true, message: 'Order assigned to rider', data: updatedOrder });
    
    // Broadcast updates
    io.emit('order_status_updated', { orderId, status: 'preparing', timestamp: new Date() });
    io.emit('rider_assigned', { orderId, riderId, riderName, timestamp: new Date() });
    
    io.to(`order_${orderId}`).emit('order_status_changed', {
      orderId, status: 'preparing', message: `Your order has been assigned to rider: ${riderName}`, timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get orders for a specific rider
app.get('/api/orders/rider/:riderId', async (req, res) => {
  try {
    const { riderId } = req.params;
    const orders = orderDB.getOrdersByRiderId(riderId);
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Update rider location
app.post('/api/rider/:riderId/location', async (req, res) => {
  try {
    const { riderId } = req.params;
    const { lat, lng, orderId } = req.body;
    
    io.emit('rider_location_update', {
      riderId, orderId, lat, lng, timestamp: new Date()
    });
    
    if (orderId) {
      io.to(`order_${orderId}`).emit('rider_location_update', {
        riderId, orderId, lat, lng, timestamp: new Date()
      });
    }
    
    res.json({ success: true, message: 'Location updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ═══════════════ WEBSOCKET REAL-TIME EVENTS ═══════════════
let connectedAdmins = {};
let liveOrders = [];

io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  // Set socket to emit heartbeat for connection health
  const heartbeatInterval = setInterval(() => {
    socket.emit('heartbeat', { timestamp: Date.now() });
  }, 30000); // Every 30 seconds

  // Admin connects to dashboard
  socket.on('admin_login', (data) => {
    connectedAdmins[socket.id] = {
      id: socket.id,
      email: data.email,
      connectedAt: new Date()
    };
    console.log(`👨‍💼 Admin logged in: ${data.email}`);
    socket.emit('connection_confirmed', { message: 'Connected to admin dashboard' });
  });

  // Listen for order updates from services
  socket.on('new_order', (order) => {
    liveOrders.push(order);
    // Broadcast to all connected admins
    io.emit('order_created', order);
    console.log(`📦 New order received: ${order.orderId}`);
  });

  // Listen for order status changes
  socket.on('order_status_change', (data) => {
    io.emit('order_status_updated', data);
    console.log(`🔄 Order status updated: ${data.orderId} -> ${data.status}`);
  });

  // Request all orders
  socket.on('get_all_orders', async (callback) => {
    try {
      const axios = require('axios');
      const response = await axios.get('http://localhost:3002/orders');
      callback({ success: true, data: response.data.data });
    } catch (error) {
      callback({ success: false, message: error.message });
    }
  });

  // Request live stats
  socket.on('get_stats', async (callback) => {
    try {
      const axios = require('axios');
      const response = await axios.get('http://localhost:5000/api/admin/stats');
      callback({ success: true, data: response.data.data });
    } catch (error) {
      callback({ success: false, message: error.message });
    }
  });

  // Customer listening for order updates
  socket.on('track_order', (orderId) => {
    socket.join(`order_${orderId}`);
    console.log(`📡 Customer listening to order: ${orderId}`);
    socket.emit('tracking_started', { orderId, message: 'Now tracking order in real-time' });
  });

  // Admin responding to customer notification
  socket.on('admin_response', (data) => {
    const { notificationId, response } = data;
    notificationDB.addAdminResponse(notificationId, response);
    
    // Broadcast to all connected clients (both admins and customers)
    io.emit('admin_response', {
      notificationId,
      response,
      timestamp: new Date()
    });
    
    // Also emit the old event for backward compatibility
    io.emit('notification_response', {
      notificationId,
      response,
      timestamp: new Date()
    });
    
    console.log(`💬 Admin response sent for notification: ${notificationId}`);
  });

  // Update order status (from admin dashboard)
  socket.on('update_order_status', (data) => {
    const { orderId, status } = data;
    orderDB.updateOrderStatus(orderId, status);
    io.to(`order_${orderId}`).emit('order_status_changed', {
      orderId,
      status,
      timestamp: new Date()
    });
    io.emit('admin_order_updated', {
      orderId,
      status,
      timestamp: new Date()
    });
    console.log(`🔄 Order status updated: ${orderId} -> ${status}`);
  });

  // Client heartbeat response
  socket.on('heartbeat_ack', (data) => {
    // Connection is healthy
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    clearInterval(heartbeatInterval);
    delete connectedAdmins[socket.id];
    console.log(`❌ Client disconnected: ${socket.id}`);
    console.log(`   Active admins: ${Object.keys(connectedAdmins).length}`);
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error(`⚠️ Socket error for ${socket.id}:`, error);
  });
});

// Expose io for other modules
app.io = io;

// ═══════════════ START SERVER ═══════════════
server.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`🍕 CrustCraft Backend Server`);
  console.log(`${'='.repeat(50)}`);
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`✅ Admin API: http://localhost:${PORT}/api/admin`);
  console.log(`✅ WebSocket: ws://localhost:${PORT}`);
  console.log(`${'='.repeat(50)}\n`);
});

module.exports = { app, server, io };
