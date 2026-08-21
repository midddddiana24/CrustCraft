const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config(); // ← must be first line!
const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

let users = [
  {
    id: 1,
    name: "Maria Cruz",
    email: "maria@email.com",
    phone: "+639171234567",
    address: "123 Ayala Avenue, Makati City"
  }
];

let userIdCounter = 2;

app.get('/health', (req, res) => {
  res.json({ service: 'User Service', status: 'healthy' });
});

app.get('/users', (req, res) => {
  console.log('📋 GET /users - Fetching all users');
  res.json({ success: true, count: users.length, data: users });
});

app.get('/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  console.log(`👤 GET /users/${userId}`);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  
  res.json({ success: true, data: user });
});

app.post('/users', (req, res) => {
  console.log('✨ POST /users - Creating new user');
  const { name, email, phone, address } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Name and email required' });
  }
  
  const newUser = {
    id: userIdCounter++,
    name,
    email,
    phone: phone || '',
    address: address || ''
  };
  
  users.push(newUser);
  console.log('✅ User created:', newUser);
  res.status(201).json({ success: true, message: 'User created', data: newUser });
});

app.listen(PORT, () => {
  console.log('🍕 ================================');
  console.log('🍕 CrustCraft User Service');
  console.log(`🚀 Running on http://localhost:${PORT}`);
  console.log('🍕 ================================');
});