const express = require('express');
const router = express.Router();
const axios = require('axios');
require('dotenv').config();

const ORDER_SERVICE_URL = 'http://localhost:3002';
const USER_SERVICE_URL = 'http://localhost:3001';
const NOTIFICATION_SERVICE_URL = 'http://localhost:3003';

// Middleware to verify admin (basic check)
const adminMiddleware = (req, res, next) => {
  const { role } = req.body;
  if (role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Unauthorized' });
  }
  next();
};

// ═══════════════ ORDERS ENDPOINTS ═══════════════

// Get all orders
router.get('/orders', async (req, res) => {
  try {
    const response = await axios.get(`${ORDER_SERVICE_URL}/orders`);
    res.json({ success: true, data: response.data });
  } catch (error) {
    console.error('Error fetching orders:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

// Get single order
router.get('/orders/:id', async (req, res) => {
  try {
    const response = await axios.get(`${ORDER_SERVICE_URL}/orders/${req.params.id}`);
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
});

// Update order status
router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { status, notes } = req.body;
    const orderId = req.params.id;

    // Update in order service
    const response = await axios.patch(`${ORDER_SERVICE_URL}/orders/${orderId}/status`, { status, notes });
    
    res.json({ success: true, data: response.data, message: `Order status updated to ${status}` });
  } catch (error) {
    console.error('Error updating order:', error.message);
    res.status(500).json({ success: false, message: 'Failed to update order' });
  }
});

// Assign order to driver
router.patch('/orders/:id/assign', async (req, res) => {
  try {
    const { driverId, driverName, driverPhone } = req.body;
    const orderId = req.params.id;

    const response = await axios.patch(`${ORDER_SERVICE_URL}/orders/${orderId}/assign`, {
      driverId, driverName, driverPhone
    });
    
    res.json({ success: true, data: response.data, message: 'Order assigned to driver' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to assign order' });
  }
});

// ═══════════════ STATS ENDPOINTS ═══════════════

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const ordersResponse = await axios.get(`${ORDER_SERVICE_URL}/orders`);
    const orders = ordersResponse.data.data || [];

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const activeOrders = orders.filter(o => ['confirmed', 'preparing', 'out_for_delivery'].includes(o.status)).length;

    // Calculate today's stats
    const today = new Date().toDateString();
    const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === today);
    const todayRevenue = todayOrders.reduce((sum, order) => sum + (order.total || 0), 0);

    res.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue,
        completedOrders,
        pendingOrders,
        activeOrders,
        todayOrders: todayOrders.length,
        todayRevenue,
        conversionRate: totalOrders > 0 ? ((completedOrders / totalOrders) * 100).toFixed(1) : 0,
        avgOrderValue: totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(0) : 0
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

// ═══════════════ CUSTOMERS ENDPOINTS ═══════════════

// Get all customers
router.get('/customers', async (req, res) => {
  try {
    const response = await axios.get(`${USER_SERVICE_URL}/users`);
    res.json({ success: true, data: response.data });
  } catch (error) {
    console.error('Error fetching customers:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch customers' });
  }
});

// ═══════════════ MENU/ITEMS ENDPOINTS ═══════════════

// Get menu
router.get('/menu', async (req, res) => {
  try {
    const response = await axios.get(`${ORDER_SERVICE_URL}/menu`);
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch menu' });
  }
});

// ═══════════════ NOTIFICATIONS ENDPOINTS ═══════════════

// Get notifications
router.get('/notifications', async (req, res) => {
  try {
    const response = await axios.get(`${NOTIFICATION_SERVICE_URL}/notifications`);
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
});

// Send notification
router.post('/notify', async (req, res) => {
  try {
    const { type, phone, email, message, orderId } = req.body;

    if (type === 'sms' && phone) {
      await axios.post(`${NOTIFICATION_SERVICE_URL}/sms`, { phone, message });
    } else if (type === 'email' && email) {
      await axios.post(`${NOTIFICATION_SERVICE_URL}/email`, { email, subject: 'Order Update', message });
    }

    res.json({ success: true, message: 'Notification sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send notification' });
  }
});

// ═══════════════ REPORTS ENDPOINTS ═══════════════

// Get sales report
router.get('/reports/sales', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const ordersResponse = await axios.get(`${ORDER_SERVICE_URL}/orders`);
    const orders = ordersResponse.data.data || [];

    const filtered = orders.filter(order => {
      const date = new Date(order.createdAt);
      return (!startDate || date >= new Date(startDate)) && 
             (!endDate || date <= new Date(endDate));
    });

    const report = {
      totalOrders: filtered.length,
      totalRevenue: filtered.reduce((sum, o) => sum + (o.total || 0), 0),
      byStatus: {},
      byCategory: {},
      topItems: []
    };

    // Group by status
    filtered.forEach(order => {
      report.byStatus[order.status] = (report.byStatus[order.status] || 0) + 1;
    });

    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate report' });
  }
});

module.exports = router;
