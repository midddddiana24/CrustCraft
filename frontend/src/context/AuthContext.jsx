import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in (from localStorage)
    const stored = localStorage.getItem('crustburger_user');
    if (stored) {
      try {
        setCurrentUser(JSON.parse(stored));
      } catch (e) {
        localStorage.removeItem('crustburger_user');
      }
    }
    setLoading(false);
  }, []);

  const signup = async (userData) => {
    // Helper to clear old user data when creating new account
    const clearOldUserData = () => {
      localStorage.removeItem('crustburger_favorites');
      localStorage.removeItem('crustburger_cart');
    };

    try {
      // Try real backend first
      const res = await axios.post('http://localhost:5000/api/auth/signup', userData, { timeout: 5000 });
      if (res.data && res.data.user) {
        clearOldUserData();
        const user = res.data.user;
        localStorage.setItem('crustburger_user', JSON.stringify(user));
        setCurrentUser(user);
        return { success: true, user };
      }
    } catch (err) {
      // If backend fails for any reason, use localStorage fallback
      try {
        const users = JSON.parse(localStorage.getItem('crustburger_users') || '[]');
        
        // Check if email exists
        if (users.find(u => u.email === userData.email)) {
          return { success: false, error: 'Email already registered' };
        }

        clearOldUserData();
        const newUser = {
          id: `user_${Date.now()}`,
          ...userData,
          role: userData.email === 'admin@crustburger.com' ? 'admin' : 'customer',
          createdAt: new Date().toISOString(),
        };
        
        users.push(newUser);
        localStorage.setItem('crustburger_users', JSON.stringify(users));
        localStorage.setItem('crustburger_user', JSON.stringify(newUser));
        setCurrentUser(newUser);
        return { success: true, user: newUser };
      } catch (localErr) {
        console.error('Signup error:', localErr);
        return { success: false, error: 'Signup failed. Please try again.' };
      }
    }
  };

  const login = async (email, password) => {
    // Helper to clear old user data when switching users
    const clearOldUserData = () => {
      localStorage.removeItem('crustburger_favorites');
      localStorage.removeItem('crustburger_cart');
    };

    // Default demo credentials
    const demoUsers = [
      { id: 'admin1', email: 'admin@crustburger.com', password: 'admin123', role: 'admin', name: 'Admin User' },
      { id: 'user1', email: 'demo@example.com', password: 'demo123', role: 'customer', name: 'Demo User' },
    ];

    try {
      // Try real backend first
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password }, { timeout: 5000 });
      if (res.data && res.data.user) {
        clearOldUserData();
        const user = res.data.user;
        localStorage.setItem('crustburger_user', JSON.stringify(user));
        setCurrentUser(user);
        return { success: true, user };
      }
    } catch (err) {
      // Backend failed, try fallback methods
    }

    // Check demo credentials (fallback)
    const demoUser = demoUsers.find(u => u.email === email && u.password === password);
    if (demoUser) {
      clearOldUserData();
      localStorage.setItem('crustburger_user', JSON.stringify(demoUser));
      setCurrentUser(demoUser);
      return { success: true, user: demoUser };
    }

    // Check localStorage for registered users
    const users = JSON.parse(localStorage.getItem('crustburger_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      clearOldUserData();
      localStorage.setItem('crustburger_user', JSON.stringify(user));
      setCurrentUser(user);
      return { success: true, user };
    }

    return { success: false, error: 'Invalid email or password' };
  };

  const logout = () => {
    // Clear user-specific data when logging out
    localStorage.removeItem('crustburger_user');
    localStorage.removeItem('crustburger_favorites');
    localStorage.removeItem('crustburger_cart');
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    signup,
    login,
    logout,
    isAdmin: currentUser?.role === 'admin',
    isAuthenticated: !!currentUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export { AuthProvider, useAuth };