const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
require('dotenv').config(); // ← must be first line!
const app = express();
const PORT = 3002;
const USER_SERVICE_URL = 'http://localhost:3001';
const NOTIFICATION_SERVICE_URL = 'http://localhost:3003';

app.use(cors());
app.use(bodyParser.json());

let orders = [];
let orderIdCounter = 1;

const pizzaMenu = {
  types: [
    // Pizzas
    { name: "Margherita", basePrice: 299, category: "pizza", description: "Classic tomato and mozzarella" },
    { name: "Pepperoni", basePrice: 349, category: "pizza", description: "Loaded with pepperoni" },
    { name: "Supreme Deluxe", basePrice: 499, category: "pizza", description: "All the toppings!" },
    { name: "Hawaiian", basePrice: 379, category: "pizza", description: "Ham and pineapple" },
    { name: "BBQ Chicken", basePrice: 429, category: "pizza", description: "BBQ sauce and grilled chicken" },
    { name: "Four Cheese", basePrice: 399, category: "pizza", description: "Mozzarella, cheddar, parmesan, feta" },
    // Burgers
    { name: "Classic Smash", basePrice: 249, category: "burger", description: "Double smashed beef patty" },
    { name: "Crispy Chicken", basePrice: 229, category: "burger", description: "Crispy fried chicken fillet" },
    { name: "Mushroom Swiss", basePrice: 269, category: "burger", description: "Sautéed mushrooms and swiss" },
    { name: "BBQ Bacon", basePrice: 299, category: "burger", description: "Crispy bacon with BBQ sauce" },
    { name: "Double Stack", basePrice: 349, category: "burger", description: "Double beef patty tower" },
  ],
  sizes: { "Small": 1.0, "Medium": 1.3, "Large": 1.6, "Extra Large": 2.0 },
  crusts: { "Thin Crust": 0, "Regular": 50, "Thick Crust": 80, "Stuffed Crust": 120 },
  toppings: ["pepperoni", "mushrooms", "bell peppers", "onions", "olives", "sausage", "bacon", "extra cheese"],
  toppingPrice: 30
};

function generateOrderId() {
  const num = String(orderIdCounter).padStart(3, '0');
  return `ORD-2024-${num}`;
}

function calculatePrice(pizzaType, size, crust, toppings, quantity) {
  const pizzaBase = pizzaMenu.types.find(p => p.name === pizzaType);
  if (!pizzaBase) return 0;
  
  let price = pizzaBase.basePrice;
  price *= pizzaMenu.sizes[size] || 1;
  price += pizzaMenu.crusts[crust] || 0;
  price += (toppings?.length || 0) * 30;
  price *= quantity || 1;
  
  return Math.round(price);
}

app.get('/health', (req, res) => {
  res.json({ service: 'Order Service', status: 'healthy' });
});

app.get('/menu', (req, res) => {
  console.log('📜 GET /menu');
  res.json({ success: true, data: pizzaMenu });
});

app.get('/orders', (req, res) => {
  console.log('📋 GET /orders');
  res.json({ success: true, count: orders.length, data: orders });
});

app.get('/orders/:id', (req, res) => {
  const orderId = parseInt(req.params.id);
  const order = orders.find(o => o.id === orderId);
  
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  
  res.json({ success: true, data: order });
});

app.post('/orders', async (req, res) => {
  console.log('✨ POST /orders - Creating new order');
  const { userId, pizzaType, size, crust, toppings, quantity } = req.body;
  
  if (!userId || !pizzaType || !size) {
    return res.status(400).json({ 
      success: false, 
      message: 'userId, pizzaType, and size are required' 
    });
  }
  
  try {
    // Call User Service
    console.log(`📞 Calling User Service for user ${userId}...`);
    const userResponse = await axios.get(`${USER_SERVICE_URL}/users/${userId}`);
    const user = userResponse.data.data;
    console.log('✅ User fetched:', user.name);
    
    // Calculate price
    const price = calculatePrice(pizzaType, size, crust || "Regular", toppings || [], quantity || 1);
    
    // Create order
    const newOrder = {
      id: orderIdCounter++,
      orderId: generateOrderId(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userPhone: user.phone,
      pizzaType,
      size,
      crust: crust || "Regular",
      toppings: toppings || [],
      quantity: quantity || 1,
      price,
      status: "pending",
      createdAt: new Date().toISOString()
    };
    
    orders.push(newOrder);
    console.log('✅ Order created:', newOrder.orderId);
    
    // Call Notification Service
    try {
      console.log('📞 Calling Notification Service...');
      await axios.post(`${NOTIFICATION_SERVICE_URL}/notify`, {
        event: "OrderCreated",
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userPhone: user.phone,
        orderId: newOrder.orderId,
        pizzaType: newOrder.pizzaType,
        size: newOrder.size,
        price: newOrder.price,
        message: `Your ${size} ${pizzaType} pizza order has been confirmed! Order ID: ${newOrder.orderId}`
      });
      console.log('✅ Notification sent!');
    } catch (notifError) {
      console.error('⚠️ Notification failed:', notifError.message);
    }
    
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: newOrder
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log('🍕 ================================');
  console.log('🍕 CrustCraft Order Service');
  console.log(`🚀 Running on http://localhost:${PORT}`);
  console.log('🍕 ================================');
});