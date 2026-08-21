require('dotenv').config();
const express = require('express');
const router  = express.Router();
const {
  notifyCustomerOrderPlaced,
  notifyAdminNewOrder,
  notifyOrderStatusUpdate,
} = require('../services/notificationService');

// POST /orders — place a new order
router.post('/', async (req, res) => {
  try {
    const { customerName, customerPhone, customerEmail,
            items, total, orderType, address, city } = req.body;

    // Your existing DB save logic here...
    const orderId = `ORD-${Date.now().toString().slice(-6)}`;

    const order = {
      orderId, customerName, customerPhone,
      customerEmail, items, total, orderType,
      address: `${address}, ${city}`,
    };

    // Fire notifications (don't await so response is fast)
    notifyCustomerOrderPlaced(order).catch(console.error);
    notifyAdminNewOrder(order).catch(console.error);

    res.json({ success: true, data: { orderId } });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /orders/:id/status — update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, customerPhone, customerEmail } = req.body;
    const orderId = req.params.id;

    // Your DB update logic here...

    await notifyOrderStatusUpdate(customerPhone, customerEmail, orderId, status);

    res.json({ success: true, message: `Status updated to ${status}` });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;