import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  User, Mail, Phone, MapPin, ShoppingBag, Heart, Settings, LogOut, 
  Edit2, Check, X, Star, TrendingUp, Award, Zap, ArrowRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

  const [user, setUser] = useState({
    name: currentUser?.name || 'User',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
    avatar: '👤'
  });

  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(user);

  // Load data from localStorage - filtered by current user
  useEffect(() => {
    try {
      // Load orders filtered by current user email
      const savedOrders = JSON.parse(localStorage.getItem('crustburger_orders') || '[]');
      const userOrders = currentUser?.email 
        ? savedOrders.filter(order => order.customerEmail === currentUser.email || order.email === currentUser.email)
        : [];
      setOrders(userOrders.slice(0, 5));

      // Load favorites count
      const savedFavorites = JSON.parse(localStorage.getItem('crustburger_favorites') || '[]');
      const validFavorites = savedFavorites.filter(fav => fav && fav.id);
      setFavorites(validFavorites);

      // Load user data if available
      if (currentUser) {
        setUser(currentUser);
        setEditData(currentUser);
      }
    } catch (err) {
      console.error('Error loading data:', err);
    }
  }, [currentUser]);

  const handleSaveProfile = () => {
    setUser(editData);
    localStorage.setItem('crustburger_user', JSON.stringify(editData));
    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh' }}>
      {/* Hero Section */}
      <section ref={heroRef} className="relative overflow-hidden py-24"
        style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a0f0a 50%, #0A0A0A 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,107,53,0.4) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,107,53,0.4) 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
            style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
            style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />
        </motion.div>
        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
            style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)' }}
          >
            <User size={14} style={{ color: '#FF6B35' }} />
            <span className="text-sm font-bold" style={{ color: '#FF6B35' }}>My Account</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-7xl font-black text-white mb-4"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            {user.name.split(' ')[0]}'s
            <span style={{
              background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'block'
            }}>
              Profile
            </span>
          </motion.h1>
        </div>
      </section>

      <div className="container mx-auto px-6 py-10 max-w-6xl">
        
        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-8 mb-12 flex flex-col md:flex-row items-center gap-8"
          style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-40 h-40 rounded-full flex items-center justify-center text-7xl relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}
            >
              {user.avatar}
            </motion.div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="absolute bottom-2 right-2 w-12 h-12 rounded-full flex items-center justify-center border-4 border-gray-900"
              style={{ background: '#FF6B35', color: 'white' }}
            >
              <Edit2 size={18} />
            </motion.button>
          </div>

          {/* User Info */}
          <div className="flex-1">
            <h2 className="text-4xl font-black text-white mb-2">{user.name}</h2>
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
                <Mail size={16} />
                <span className="text-sm">{user.email}</span>
              </div>
              <div className="flex items-center gap-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
                <Phone size={16} />
                <span className="text-sm">{user.phone}</span>
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4 flex-wrap">
              <div className="px-4 py-3 rounded-lg" style={{ background: 'rgba(255,107,53,0.1)' }}>
                <div className="text-2xl font-black" style={{ color: '#FF6B35' }}>{orders.length}</div>
                <div className="text-xs font-bold" style={{ color: 'rgba(255,255,255,0.5)' }}>Total Orders</div>
              </div>
              <div className="px-4 py-3 rounded-lg" style={{ background: 'rgba(255,107,53,0.1)' }}>
                <div className="text-2xl font-black" style={{ color: '#FF6B35' }}>{favorites.length}</div>
                <div className="text-xs font-bold" style={{ color: 'rgba(255,255,255,0.5)' }}>Favorites</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 md:flex-shrink-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditing(!isEditing)}
              className="px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
              style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)', color: '#FF6B35' }}
            >
              <Settings size={18} />
              {isEditing ? 'Cancel' : 'Edit'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
              style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', color: '#DC2626' }}
            >
              <LogOut size={18} />
              Logout
            </motion.button>
          </div>
        </motion.div>

        {/* Edit Mode */}
        <AnimatePresence>
          {isEditing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="rounded-3xl p-8 mb-12"
              style={{ background: '#111111', border: '1px solid rgba(255,107,53,0.3)' }}
            >
              <h3 className="text-2xl font-black text-white mb-6">Edit Profile</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>Full Name</label>
                  <input
                    type="text"
                    value={editData.name}
                    onChange={e => setEditData({ ...editData, name: e.target.value })}
                    className="w-full p-4 rounded-xl font-medium focus:outline-none transition-all"
                    style={{
                      background: '#1a1a1a',
                      border: '1px solid rgba(255,255,255,0.06)',
                      color: 'white',
                      caretColor: '#FF6B35'
                    }}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>Email</label>
                    <input
                      type="email"
                      value={editData.email}
                      onChange={e => setEditData({ ...editData, email: e.target.value })}
                      className="w-full p-4 rounded-xl font-medium focus:outline-none transition-all"
                      style={{
                        background: '#1a1a1a',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: 'white',
                        caretColor: '#FF6B35'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>Phone</label>
                    <input
                      type="tel"
                      value={editData.phone}
                      onChange={e => setEditData({ ...editData, phone: e.target.value })}
                      className="w-full p-4 rounded-xl font-medium focus:outline-none transition-all"
                      style={{
                        background: '#1a1a1a',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: 'white',
                        caretColor: '#FF6B35'
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>Delivery Address</label>
                  <input
                    type="text"
                    value={editData.address}
                    onChange={e => setEditData({ ...editData, address: e.target.value })}
                    className="w-full p-4 rounded-xl font-medium focus:outline-none transition-all"
                    style={{
                      background: '#1a1a1a',
                      border: '1px solid rgba(255,255,255,0.06)',
                      color: 'white',
                      caretColor: '#FF6B35'
                    }}
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSaveProfile}
                    className="flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', color: 'white' }}
                  >
                    <Check size={18} />
                    Save Changes
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                  >
                    <X size={18} />
                    Cancel
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          
          {/* Middle Column */}
          <div className="md:col-span-2 space-y-8">
            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl p-8"
              style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <h3 className="text-2xl font-black text-white mb-6">Contact Information</h3>
              <div className="space-y-4">
                {[
                  { icon: User, label: 'Full Name', value: user.name },
                  { icon: Mail, label: 'Email Address', value: user.email },
                  { icon: Phone, label: 'Phone Number', value: user.phone },
                  { icon: MapPin, label: 'Delivery Address', value: user.address }
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-4 p-4 rounded-xl"
                    style={{ background: 'rgba(255,107,53,0.05)', border: '1px solid rgba(255,107,53,0.1)' }}
                  >
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(255,107,53,0.15)' }}>
                      <item.icon size={20} style={{ color: '#FF6B35' }} />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-bold" style={{ color: 'rgba(255,255,255,0.5)' }}>{item.label}</div>
                      <div className="font-bold text-white">{item.value}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Recent Orders */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-3xl p-8"
              style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-black text-white">Recent Orders</h3>
                <Link to="/order-history">
                  <motion.button
                    whileHover={{ x: 5 }}
                    className="flex items-center gap-2 font-bold"
                    style={{ color: '#FF6B35' }}
                  >
                    View All <ArrowRight size={16} />
                  </motion.button>
                </Link>
              </div>
              {orders.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingBag size={48} className="mx-auto mb-4" style={{ color: 'rgba(255,255,255,0.2)' }} />
                  <p style={{ color: 'rgba(255,255,255,0.5)' }} className="text-sm">No orders yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="p-4 rounded-xl cursor-pointer transition-all hover:scale-105"
                      style={{ background: 'rgba(255,107,53,0.05)', border: '1px solid rgba(255,107,53,0.1)' }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-bold text-white">{order.id}</div>
                        <div className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: 'rgba(76,175,80,0.2)', color: '#4CAF50' }}>
                          {order.status || 'Delivered'}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div style={{ color: 'rgba(255,255,255,0.5)' }} className="text-sm">{order.date}</div>
                        <div className="font-bold text-white">₱{order.total || order.price}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Column - Quick Actions */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-3xl p-6"
              style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <h3 className="text-xl font-black text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link to="/menu">
                  <motion.button
                    whileHover={{ y: -2 }}
                    className="w-full p-4 rounded-xl font-bold transition-all flex items-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', color: 'white' }}
                  >
                    <ShoppingBag size={18} />
                    New Order
                  </motion.button>
                </Link>
                <Link to="/favorites">
                  <motion.button
                    whileHover={{ y: -2 }}
                    className="w-full p-4 rounded-xl font-bold transition-all flex items-center gap-2"
                    style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)', color: '#FF6B35' }}
                  >
                    <Heart size={18} />
                    Favorites
                  </motion.button>
                </Link>
                <Link to="/order-history">
                  <motion.button
                    whileHover={{ y: -2 }}
                    className="w-full p-4 rounded-xl font-bold transition-all flex items-center gap-2"
                    style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)', color: '#FF6B35' }}
                  >
                    <TrendingUp size={18} />
                    Order History
                  </motion.button>
                </Link>
              </div>
            </motion.div>

            {/* Rewards Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-3xl p-6"
              style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}
            >
              <div className="text-5xl mb-3">🎁</div>
              <h3 className="text-xl font-black text-white mb-2">Rewards</h3>
              <div className="text-3xl font-black text-white mb-4">{orders.length * 50}</div>
              <p className="text-sm opacity-90 mb-4">Earn points with every order!</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full py-3 rounded-xl font-bold"
                style={{ background: '#0A0A0A', color: '#FF6B35' }}
              >
                Redeem
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;