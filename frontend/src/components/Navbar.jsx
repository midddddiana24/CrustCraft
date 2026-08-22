import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Heart, User, Flame, LogOut, ShieldCheck, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import CustomerNotificationBell from './CustomerNotificationBell';
import { cartStore } from '../store/cartStore';
import axios from 'axios';
import API_BASE from '../config';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [userOrderCount, setUserOrderCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout, isAdmin } = useAuth();

  useEffect(() => {
    const unsub = cartStore.subscribe((cart) => {
      setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    });
    setCartCount(cartStore.getCart().reduce((sum, item) => sum + item.quantity, 0));
    return unsub;
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Load user's order count
  useEffect(() => {
    const loadOrderCount = async () => {
      if (!currentUser?.email) return setUserOrderCount(0);
      try {
        const response = await axios.get(`${API_BASE}/api/orders/email/${encodeURIComponent(currentUser.email)}`);
        setUserOrderCount((response.data.data || []).length);
      } catch { setUserOrderCount(0); }
    };
    loadOrderCount();
  }, [currentUser]);

  // Favorites belong to the signed-in account and are shared across devices.
  useEffect(() => {
    const loadFavorites = async () => {
      if (!currentUser?.id) return setFavoriteCount(0);
      try {
        const response = await axios.get(`${API_BASE}/api/users/${currentUser.id}/favorites`);
        setFavoriteCount((response.data.data || []).length);
      } catch (error) { setFavoriteCount(0); }
    };
    loadFavorites();
    window.addEventListener('favorites-updated', loadFavorites);
    return () => window.removeEventListener('favorites-updated', loadFavorites);
  }, [currentUser?.id]);

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  const links = [
    { path: '/', label: 'Home' },
    { path: '/menu', label: 'Menu' },
    { path: '/order', label: 'Order' },
    { path: '/track', label: 'Track' },
    { path: '/about', label: 'About' },
  ];

  // Hide navbar on login/signup/admin pages
  if (['/login', '/signup', '/admin'].includes(location.pathname)) {
    return null;
  }

  return (
    <>
      {/* Promo Banner */}
      <div className="w-full py-2.5 text-center text-sm font-bold text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
        <motion.div
          animate={{ x: [-1000, 1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 opacity-30"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }}/>
        <span className="relative z-10">
          🔥 FREE DELIVERY on orders above ₱500 &nbsp;|&nbsp; 🍕🍔 Pizza & Burger COMBO DEAL — Order Now!
        </span>
      </div>

      {/* Main Nav */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-50 transition-all duration-300"
        style={{
          background: isScrolled ? 'rgba(10,10,10,0.97)' : 'rgba(10,10,10,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          padding: isScrolled ? '12px 0' : '16px 0',
        }}>
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: 360, scale: 1.1 }}
                transition={{ duration: 0.6 }}
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                🍕
              </motion.div>
              <div>
                <div className="text-2xl font-black text-white leading-none">
                  Crust<span style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Burger</span>
                </div>
                <div className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>Pizza & Grill</div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {links.map(link => (
                <Link key={link.path} to={link.path}>
                  <motion.div
                    whileHover={{ y: -2 }}
                    className="relative px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200"
                    style={{ color: location.pathname === link.path ? '#FF6B35' : 'rgba(255,255,255,0.5)' }}>
                    {link.label}
                    {location.pathname === link.path && (
                      <motion.div
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-xl -z-10"
                        style={{ background: 'rgba(255,107,53,0.1)' }}/>
                    )}
                  </motion.div>
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Favorites */}
              <Link to="/favorites">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="hidden md:flex w-10 h-10 rounded-xl items-center justify-center transition-colors relative"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)' }}>
                  <Heart size={18}/>
                  {favoriteCount > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {favoriteCount}
                    </motion.span>
                  )}
                </motion.button>
              </Link>

              {/* Cart */}
              <Link to="/cart">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="hidden md:flex w-10 h-10 rounded-xl items-center justify-center transition-colors relative"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)' }}>
                  <ShoppingCart size={18}/>
                  {cartCount > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                      {cartCount > 9 ? '9+' : cartCount}
                    </motion.span>
                  )}
                </motion.button>
              </Link>

              {/* Customer Notifications - Only show when logged in */}
              {currentUser && (
                <div className="hidden md:flex">
                  <CustomerNotificationBell />
                </div>
              )}

              {/* Order History - Only show when logged in */}
              {currentUser && (
                <Link to="/history">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="hidden md:flex w-10 h-10 rounded-xl items-center justify-center transition-colors relative"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)' }}>
                    <ShoppingBag size={18}/>
                    {userOrderCount > 0 && (
                      <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                        {userOrderCount > 9 ? '9+' : userOrderCount}
                      </motion.span>
                    )}
                  </motion.button>
                </Link>
              )}

              {/* User Menu */}
              {currentUser ? (
                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="hidden md:flex w-10 h-10 rounded-xl items-center justify-center transition-colors relative"
                    style={{
                      background: isAdmin ? 'linear-gradient(135deg, #FF6B35, #F7931E)' : 'rgba(255,255,255,0.05)',
                      color: isAdmin ? 'white' : 'rgba(255,255,255,0.5)'
                    }}>
                    {isAdmin ? <ShieldCheck size={18}/> : <User size={18}/>}
                  </motion.button>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-56 rounded-2xl overflow-hidden"
                        style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                          <div className="font-bold text-white">{currentUser.name}</div>
                          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{currentUser.email}</div>
                          {isAdmin && (
                            <div className="mt-2 px-2 py-1 rounded text-xs font-bold inline-block"
                              style={{ background: 'rgba(255,107,53,0.15)', color: '#FF6B35' }}>
                              👑 Administrator
                            </div>
                          )}
                        </div>
                        <div className="p-2">
                          <Link to="/profile" onClick={() => setShowUserMenu(false)}>
                            <button className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-white hover:bg-white/5 transition-colors">
                              <User size={16} className="inline mr-2"/> My Profile
                            </button>
                          </Link>
                          <Link to="/history" onClick={() => setShowUserMenu(false)}>
                            <button className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-white hover:bg-white/5 transition-colors">
                              <ShoppingBag size={16} className="inline mr-2"/> Order History
                            </button>
                          </Link>
                          {isAdmin && (
                            <Link to="/admin" onClick={() => setShowUserMenu(false)}>
                              <button className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold hover:bg-white/5 transition-colors"
                                style={{ color: '#FF6B35' }}>
                                <ShieldCheck size={16} className="inline mr-2"/> Admin Panel
                              </button>
                            </Link>
                          )}
                          <button
                            onClick={handleLogout}
                            className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold hover:bg-white/5 transition-colors"
                            style={{ color: '#ef4444' }}>
                            <LogOut size={16} className="inline mr-2"/> Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link to="/login">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="hidden md:flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-white text-sm"
                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 4px 20px rgba(255,107,53,0.3)' }}>
                    <User size={16}/>
                    Login
                  </motion.button>
                </Link>
              )}

              {/* Order Now CTA */}
              <Link to="/order">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="hidden md:flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-white text-sm ml-2"
                  style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 4px 20px rgba(255,107,53,0.3)' }}>
                  <Flame size={16}/>
                  Order Now
                </motion.button>
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-white"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                {isMobileOpen ? <X size={20}/> : <Menu size={20}/>}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden"
              style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="container mx-auto px-6 py-6 space-y-2">
                {links.map((link, i) => (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}>
                    <Link to={link.path} onClick={() => setIsMobileOpen(false)}
                      className="block px-5 py-3.5 rounded-xl font-semibold transition-colors"
                      style={{
                        color: location.pathname === link.path ? '#FF6B35' : 'rgba(255,255,255,0.5)',
                        background: location.pathname === link.path ? 'rgba(255,107,53,0.1)' : 'transparent'
                      }}>
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                {/* Mobile Notifications Bell */}
                {/* {currentUser && (
                  <div className="px-5 py-3 flex items-center justify-between border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                    <span className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.5)' }}>Admin Responses</span>
                    <CustomerNotificationBell />
                  </div>
                )} */}

                {currentUser ? (
                  <>
                    <div className="pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                      <div className="px-5 py-2 mb-2">
                        <div className="font-bold text-white">{currentUser.name}</div>
                        <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{currentUser.email}</div>
                      </div>
                      <Link to="/profile" onClick={() => setIsMobileOpen(false)}>
                        <button className="w-full text-left px-5 py-3 rounded-xl font-semibold text-white">
                          👤 My Profile
                        </button>
                      </Link>
                      <Link to="/history" onClick={() => setIsMobileOpen(false)}>
                        <button className="w-full text-left px-5 py-3 rounded-xl font-semibold text-white flex items-center justify-between">
                          🛍️ Order History
                          {userOrderCount > 0 && (
                            <span className="px-2 py-1 rounded-full text-xs font-bold text-white"
                              style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                              {userOrderCount > 9 ? '9+' : userOrderCount}
                            </span>
                          )}
                        </button>
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" onClick={() => setIsMobileOpen(false)}>
                          <button className="w-full text-left px-5 py-3 rounded-xl font-semibold"
                            style={{ color: '#FF6B35' }}>
                            👑 Admin Panel
                          </button>
                        </Link>
                      )}
                      <button onClick={handleLogout}
                        className="w-full text-left px-5 py-3 rounded-xl font-semibold"
                        style={{ color: '#ef4444' }}>
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="pt-4 flex gap-3">
                    <Link to="/login" onClick={() => setIsMobileOpen(false)} className="flex-1">
                      <button className="w-full py-3 rounded-xl font-bold border text-sm"
                        style={{ borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }}>
                        Login
                      </button>
                    </Link>
                    <Link to="/signup" onClick={() => setIsMobileOpen(false)} className="flex-1">
                      <button className="w-full py-3 rounded-xl font-bold text-white text-sm"
                        style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                        Sign Up
                      </button>
                    </Link>
                  </div>
                )}

                <Link to="/order" onClick={() => setIsMobileOpen(false)} className="block pt-2">
                  <button className="w-full py-3 rounded-xl font-bold text-white text-sm"
                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                    🔥 Order Now
                  </button>
                </Link>
                <Link to="/cart" onClick={() => setIsMobileOpen(false)} className="block">
                  <button className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    🛒 Cart {cartCount > 0 && `(${cartCount})`}
                  </button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
};

export default Navbar;
