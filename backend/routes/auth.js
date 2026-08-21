// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const { userDB } = require('../database');

// Signup
router.post('/signup', (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    
    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Name, email, and password are required' 
      });
    }

    // Check if email already exists
    const existingUser = userDB.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'Email already registered' 
      });
    }

    // Create new user
    const newUser = userDB.createUser({
      name,
      email,
      password,
      phone: phone || '',
      address: address || ''
    });

    if (!newUser) {
      return res.status(500).json({ 
        success: false,
        message: 'Failed to create user' 
      });
    }

    console.log(`✅ New user registered: ${email}`);
    res.json({ 
      success: true,
      message: 'User registered successfully',
      user: newUser 
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Signup failed. Please try again.' 
    });
  }
});

// Login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Email and password are required' 
      });
    }

    // Find user by email
    const user = userDB.getUserByEmail(email);

    // Check password
    if (!user || user.password !== password) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    console.log(`✅ User logged in: ${email}`);
    res.json({ 
      success: true,
      message: 'Login successful',
      user 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Login failed. Please try again.' 
    });
  }
});

// Get all users (admin only - for debugging)
router.get('/users', (req, res) => {
  try {
    const users = userDB.getAllUsers();
    const count = userDB.countUsers();
    
    res.json({ 
      success: true,
      count,
      users 
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch users' 
    });
  }
});

// Get single user by id
router.get('/users/:id', (req, res) => {
  try {
    const user = userDB.getUserById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    res.json({ 
      success: true,
      user 
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch user' 
    });
  }
});

// Update user profile
router.patch('/users/:id', (req, res) => {
  try {
    const { name, phone, address } = req.body;
    
    const user = userDB.updateUser(req.params.id, {
      name,
      phone,
      address
    });

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    console.log(`✅ User updated: ${req.params.id}`);
    res.json({ 
      success: true,
      message: 'User updated successfully',
      user 
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update user' 
    });
  }
});

module.exports = router;