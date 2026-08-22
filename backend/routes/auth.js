const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { userDB } = require('../database');

const SALT_ROUNDS = 10;

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Name, email, and password are required' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: 'Password must be at least 6 characters' 
      });
    }

    const existingUser = userDB.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'Email already registered' 
      });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = userDB.createUser({
      name,
      email,
      password: hashedPassword,
      phone: phone || '',
      address: address || ''
    });

    if (!newUser) {
      return res.status(500).json({ 
        success: false,
        message: 'Failed to create user' 
      });
    }

    res.json({ 
      success: true,
      message: 'User registered successfully',
      user: newUser 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Signup failed. Please try again.' 
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Email and password are required' 
      });
    }

    const user = userDB.getUserByEmail(email);

    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    // Check if password is hashed (starts with $2b$) or plaintext (legacy)
    let passwordMatch = false;
    if (user.password && user.password.startsWith('$2b$')) {
      passwordMatch = await bcrypt.compare(password, user.password);
    } else {
      // Legacy plaintext comparison - migrate password on successful login
      passwordMatch = user.password === password;
      if (passwordMatch) {
        const hashed = await bcrypt.hash(password, SALT_ROUNDS);
        userDB.updateUser(user.id, { password: hashed });
      }
    }

    if (!passwordMatch) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    res.json({ 
      success: true,
      message: 'Login successful',
      user 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Login failed. Please try again.' 
    });
  }
});

// Get all users (admin only)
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

    res.json({ 
      success: true,
      message: 'User updated successfully',
      user 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to update user' 
    });
  }
});

module.exports = router;
