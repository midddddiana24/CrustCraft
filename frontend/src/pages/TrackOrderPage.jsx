import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Clock, MapPin, Phone, Copy, Check, X,
  RefreshCw, AlertCircle, Navigation, ShoppingBag, Bell,
  MessageCircle, Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import io from 'socket.io-client';
import OrderNotificationModal from '../components/OrderNotificationModal';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet's default icon path issues
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons for map
const riderIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3585/3585596.png', // Motorcycle icon
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});
const destIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2838/2838912.png', // Home/Destination pin
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

const MapUpdater = ({ riderPos, destPos }) => {
  const map = useMap();
  React.useEffect(() => {
    if (riderPos && destPos) {
      const bounds = L.latLngBounds([riderPos, destPos]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    } else if (riderPos) {
      map.flyTo(riderPos, 16);
    } else if (destPos) {
      map.flyTo(destPos, 16);
    }
  }, [riderPos, destPos, map]);
  return null;
};

// Status config with detailed info
const statusConfig = {
  pending: { label: 'Order Confirmed', color: '#F7931E', bg: 'rgba(247,147,30,0.15)', emoji: '✅', pulse: false, progress: 25 },
  confirmed: { label: 'Confirmed', color: '#F7931E', bg: 'rgba(247,147,30,0.15)', emoji: '✅', pulse: false, progress: 25 },
  preparing: { label: 'Being Prepared', color: '#FF6B35', bg: 'rgba(255,107,53,0.15)', emoji: '👨‍🍳', pulse: true, progress: 50 },
  out_for_delivery: { label: 'Out for Delivery', color: '#3b82f6', bg: 'rgba(59,130,246,0.15)', emoji: '🏍️', pulse: true, progress: 75 },
  completed: { label: 'Delivered!', color: '#10b981', bg: 'rgba(16,185,129,0.15)', emoji: '🎉', pulse: false, progress: 100 },
  failed: { label: 'Order Failed', color: '#ef4444', bg: 'rgba(239,68,68,0.15)', emoji: '❌', pulse: false, progress: 0 },
};

const TrackOrderPage = () => {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

  const [searchId, setSearchId] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [statusToast, setStatusToast] = useState(null);
  const [riderLocation, setRiderLocation] = useState(null);
  const socketRef = useRef(null);

  // Initialize Socket.IO connection with auto-reconnect
  useEffect(() => {
    if (socketRef.current) return;

    const socket = io('http://localhost:5000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 10,
      transports: ['websocket', 'polling']
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Connected to WebSocket:', socket.id);
      // Rejoin tracking room if order exists
      if (order) {
        socket.emit('track_order', order.orderId || order.id);
      }
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Connection error:', error);
    });

    socket.on('disconnect', (reason) => {
      console.log('📴 Disconnected:', reason);
    });

    socket.on('order_status_changed', (data) => {
      console.log('🔄 Order status changed:', data);
      if (order && data.orderId === (order.orderId || order.id)) {
        const newStatus = data.status;
        const statusLabel = statusConfig[newStatus]?.label || newStatus;
        const statusEmoji = statusConfig[newStatus]?.emoji || '📦';
        
        setOrder((prev) => ({
          ...prev,
          status: newStatus,
          updatedAt: new Date().toISOString(),
        }));
        
        // Show toast notification
        setStatusToast({
          status: newStatus,
          label: statusLabel,
          emoji: statusEmoji,
          timestamp: new Date()
        });
        
        // Auto-hide toast after 5 seconds
        setTimeout(() => setStatusToast(null), 5000);
      }
    });

    socket.on('customer_notification', (data) => {
      if (order && data.orderId === (order.orderId || order.id)) {
        setNotifications((prev) => [data, ...prev]);
        setNotificationCount((prev) => prev + 1);
      }
    });

    socket.on('notification_response', (data) => {
      console.log('💬 Admin response received:', data);
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.notificationId === data.notificationId
            ? { ...notif, adminResponse: data.response }
            : notif
        )
      );
    });

    socket.on('rider_assigned', (data) => {
      console.log('🏍️ Rider assigned:', data);
      if (order && data.orderId === (order.orderId || order.id)) {
        setOrder((prev) => ({
          ...prev,
          riderId: data.riderId,
          riderName: data.riderName,
        }));
        setStatusToast({
          status: 'processing',
          label: `Rider ${data.riderName} assigned`,
          emoji: '🏍️',
          timestamp: new Date()
        });
        setTimeout(() => setStatusToast(null), 5000);
      }
    });

    socket.on('rider_location_update', (data) => {
      if (order && data.orderId === (order.orderId || order.id)) {
        setRiderLocation({ lat: data.lat, lng: data.lng });
      }
    });

    return () => {
      if (socket) {
        socket.off('connect');
        socket.off('connect_error');
        socket.off('disconnect');
        socket.off('order_status_changed');
        socket.off('customer_notification');
        socket.off('notification_response');
        // Keep connection alive for potential reconnect
      }
    };
  }, [order]);

  // Listen for order status changes from localStorage (admin updates)
  useEffect(() => {
    const handleStorageChange = () => {
      if (!order) return;

      const savedOrders = JSON.parse(localStorage.getItem('crustburger_orders') || '[]');
      const updatedOrder = savedOrders.find(o => 
        o.orderId === order.orderId || o.id === order.id
      );

      if (updatedOrder && updatedOrder.status !== order.status) {
        console.log('🔄 Order status updated from admin:', updatedOrder.status);
        
        const newStatus = updatedOrder.status;
        const statusLabel = statusConfig[newStatus]?.label || newStatus;
        const statusEmoji = statusConfig[newStatus]?.emoji || '📦';

        setOrder(updatedOrder);

        // Show toast notification
        setStatusToast({
          status: newStatus,
          label: statusLabel,
          emoji: statusEmoji,
          timestamp: new Date()
        });

        // Auto-hide toast after 5 seconds
        setTimeout(() => setStatusToast(null), 5000);

        // Load updated notifications
        const userNotifications = JSON.parse(localStorage.getItem(`notifications_${customerEmail}`) || '[]');
        const orderNotifications = userNotifications.filter(n => n.orderId === (order.orderId || order.id));
        setNotifications(orderNotifications);
        setNotificationCount(orderNotifications.filter(n => !n.read).length);
      }
    };

    // Listen for storage changes
    window.addEventListener('storage', handleStorageChange);
    
    // Also poll for changes every 2 seconds (for same-tab updates)
    const interval = setInterval(handleStorageChange, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [order, customerEmail]);

  // Fetch order from API
  const handleSearch = async (id) => {
    const searchVal = (id || searchId).trim().toUpperCase();
    const email = customerEmail.trim();

    if (!searchVal) {
      setError('Please enter an order ID');
      return;
    }

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');
    setOrder(null);
    setNotifications([]);

    try {
      // First try to load from localStorage
      const savedOrders = JSON.parse(localStorage.getItem('crustburger_orders') || '[]');
      const localOrder = savedOrders.find(o => 
        (o.orderId === searchVal || o.id === searchVal) && 
        (o.customerEmail === email || o.email === email)
      );

      if (localOrder) {
        console.log('📦 Order found in localStorage:', localOrder);
        setOrder(localOrder);
        
        // Load notifications from localStorage
        const userNotifications = JSON.parse(localStorage.getItem(`notifications_${email}`) || '[]');
        const orderNotifications = userNotifications.filter(n => n.orderId === searchVal);
        setNotifications(orderNotifications);
        setNotificationCount(orderNotifications.filter(n => !n.read).length);

        // Join WebSocket room for real-time updates
        if (socketRef.current) {
          socketRef.current.emit('track_order', searchVal);
        }

        setLoading(false);
        return;
      }

      // If not in localStorage, try backend
      const response = await fetch(`http://localhost:5000/api/orders/${searchVal}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(`Order "${searchVal}" not found. Please check your order ID.`);
        setLoading(false);
        return;
      }

      const fetchedOrder = data.data;

      // Verify email matches
      if (fetchedOrder.customerEmail.toLowerCase() !== email.toLowerCase()) {
        setError('Email does not match the order. Please try again.');
        setLoading(false);
        return;
      }

      setOrder(fetchedOrder);

      // Join WebSocket room for real-time updates
      if (socketRef.current) {
        socketRef.current.emit('track_order', searchVal);
      }

      // Fetch notifications for this order
      fetchNotifications(searchVal);

    } catch (err) {
      console.error('Error fetching order:', err);
      setError('Failed to fetch order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch notifications for the order
  const fetchNotifications = async (orderId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/notifications/${orderId}`);
      const data = await response.json();
      if (data.success) {
        setNotifications(data.data || []);
        setNotificationCount(data.data.filter((n) => !n.isRead).length);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  // Refresh order status
  const handleRefresh = async () => {
    if (!order) return;
    setRefreshing(true);

    try {
      const response = await fetch(`http://localhost:5000/api/orders/${order.orderId || order.id}`);
      const data = await response.json();

      if (data.success) {
        setOrder(data.data);
      }
    } catch (err) {
      console.error('Error refreshing order:', err);
    } finally {
      setRefreshing(false);
    }
  };

  const copyOrderId = () => {
    navigator.clipboard.writeText(order?.orderId || order?.id || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cfg = order ? (statusConfig[order.status] || statusConfig.pending) : null;

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh' }}>
      {/* Hero Section */}
      <section ref={heroRef} className="relative py-20 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a0f0a 50%, #0A0A0A 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,107,53,0.4) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,107,53,0.4) 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }} />

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-15"
            style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />
          <div className="absolute bottom-1/3 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-10"
            style={{ background: 'radial-gradient(circle, #F7931E, transparent)' }} />
        </motion.div>

        {['📦', '🏍️', '⏱️', '✅', '🍕', '🍔'].map((e, i) => (
          <motion.div key={i}
            animate={{ y: [0, -15, 0], opacity: [0.15, 0.3, 0.15] }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.6 }}
            className="absolute text-4xl pointer-events-none select-none"
            style={{ left: `${8 + i * 15}%`, top: `${20 + (i % 3) * 25}%` }}>
            {e}
          </motion.div>
        ))}

        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
            style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)' }}>
            <Navigation size={14} style={{ color: '#FF6B35' }} />
            <span className="text-sm font-bold" style={{ color: '#FF6B35' }}>Real-Time Order Tracking</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-black text-white mb-4 leading-none"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Track Your
            <span style={{
              background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'block'
            }}>
              Order
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl mb-10 max-w-xl mx-auto"
            style={{ color: 'rgba(255,255,255,0.5)' }}>
            Enter your Order ID and email to see real-time updates! 🍕🍔
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="max-w-2xl mx-auto space-y-4">
            
            {/* Email Input */}
            <div className="relative">
              <input
                type="email"
                placeholder="Enter your email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full px-4 py-4 rounded-2xl text-white font-bold text-lg focus:outline-none transition-all"
                style={{
                  background: '#111111',
                  border: '2px solid rgba(255,255,255,0.08)',
                  caretColor: '#FF6B35'
                }}
                onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
            </div>

            {/* Order ID Input */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Enter Order ID"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full px-6 py-4 rounded-2xl text-white font-bold text-lg focus:outline-none transition-all"
                  style={{
                    background: '#111111',
                    border: '2px solid rgba(255,255,255,0.08)',
                    caretColor: '#FF6B35'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
                {searchId && (
                  <button onClick={() => { setSearchId(''); setOrder(null); setError(''); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                    style={{ color: 'rgba(255,255,255,0.4)' }}>
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 p-4 rounded-2xl"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  <AlertCircle size={18} style={{ color: '#ef4444' }} />
                  <p className="text-sm font-semibold" style={{ color: '#ef4444' }}>{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Order Results */}
      <div className="container mx-auto px-6 py-12 max-w-5xl">
        <AnimatePresence>
          {order && cfg && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6">
              
              {/* Status Card with Progress */}
              <div className="rounded-3xl overflow-hidden"
                style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}>
                <motion.div
                  animate={cfg.pulse ? { opacity: [0.85, 1, 0.85] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="p-6"
                  style={{ background: cfg.bg, borderBottom: `1px solid ${cfg.color}30` }}>
                  
                  {/* Progress Bar */}
                  <div className="mb-6 space-y-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-widest" style={{ color: cfg.color }}>Delivery Progress</span>
                      <span className="text-sm font-bold" style={{ color: cfg.color }}>{cfg.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${cfg.progress}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${cfg.color}, #F7931E)` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                      <motion.div
                        animate={cfg.pulse ? { scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] } : {}}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="text-5xl">
                        {cfg.emoji}
                      </motion.div>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: cfg.color }}>
                          Current Status
                        </div>
                        <div className="text-3xl font-black text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                          {cfg.label}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <div className="flex items-center gap-2">
                        <div>
                          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Order ID</div>
                          <div className="text-xl font-black" style={{ color: cfg.color }}>{order.orderId || order.id}</div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={copyOrderId}
                          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
                          style={{ background: 'rgba(255,255,255,0.1)' }}>
                          {copied ? <Check size={16} style={{ color: '#10b981' }} /> : <Copy size={16} style={{ color: 'rgba(255,255,255,0.6)' }} />}
                        </motion.button>
                      </div>
                      <div className="flex gap-2">
                        {order.status !== 'completed' && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleRefresh}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold"
                            style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)' }}>
                            <motion.div animate={refreshing ? { rotate: 360 } : {}}
                              transition={{ duration: 0.8, repeat: refreshing ? Infinity : 0, ease: 'linear' }}>
                              <RefreshCw size={12} />
                            </motion.div>
                            {refreshing ? 'Updating...' : 'Refresh'}
                          </motion.button>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setShowNotificationModal(true)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold relative"
                          style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)' }}>
                          <Bell size={12} />
                          Notify
                          {notificationCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                              {notificationCount}
                            </span>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>

                <div className="grid md:grid-cols-2 gap-6 p-6">
                  {/* Items & Address */}
                  <div className="space-y-4">
                    {order.fullItems && order.fullItems.length > 0 && (
                      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,107,53,0.05)', border: '1px solid rgba(255,107,53,0.1)' }}>
                        <h3 className="text-sm font-black text-white mb-4 flex items-center gap-2">
                          <ShoppingBag size={16} style={{ color: '#FF6B35' }} />
                          Items ({order.fullItems.length})
                        </h3>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                          {order.fullItems.map((item, i) => (
                            <motion.div key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.05 }}
                              className="flex items-center justify-between p-3 rounded-xl"
                              style={{ background: 'rgba(255,255,255,0.03)' }}>
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <span className="text-2xl flex-shrink-0">{item.emoji || '🍔'}</span>
                                <div className="min-w-0">
                                  <div className="text-sm font-bold text-white truncate">{item.name}</div>
                                  <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>×{item.quantity || item.qty || 1}</div>
                                </div>
                              </div>
                              <div className="font-bold text-white flex-shrink-0">₱{((item.price || 0) * (item.quantity || item.qty || 1)).toFixed(2)}</div>
                            </motion.div>
                          ))}
                        </div>
                        <div className="mt-4 pt-4 space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                          <div className="flex justify-between text-sm">
                            <span style={{ color: 'rgba(255,255,255,0.4)' }}>Subtotal</span>
                            <span className="text-white">₱{(order.total || 0).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-lg font-black" style={{ color: '#FF6B35' }}>
                            <span>Total</span>
                            <span>₱{(order.total || 0).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {(order.address || order.orderType) && (
                      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,107,53,0.05)', border: '1px solid rgba(255,107,53,0.1)' }}>
                        <h3 className="text-sm font-black text-white mb-4 flex items-center gap-2">
                          <MapPin size={16} style={{ color: '#FF6B35' }} />
                          Delivery Address
                        </h3>
                        <div className="flex items-start gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                          <MapPin size={16} style={{ color: '#FF6B35' }} className="mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="font-bold text-white text-sm">{order.address || 'Pickup at CrustBurger'}</div>
                            <div className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
                              {order.orderType === 'delivery' ? '🏍️ Delivery' : '🏪 Pickup'}
                            </div>
                            {order.estimatedTime && (
                              <div className="text-xs mt-2 flex items-center gap-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>
                                <Clock size={12} />Ready by {order.estimatedTime}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Rider Information */}
                    {order.riderName && (
                      <div className="rounded-2xl p-5" style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.1)' }}>
                        <h3 className="text-sm font-black text-white mb-4 flex items-center gap-2">
                          <Navigation size={16} style={{ color: '#3b82f6' }} />
                          Your Rider
                        </h3>
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                            <div className="text-3xl">🏍️</div>
                            <div>
                              <div className="font-bold text-white text-sm">{order.riderName}</div>
                              <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.5)' }}>Assigned to your order</div>
                            </div>
                          </div>
                          {/* Live Map */}
                          {(riderLocation || (order.locationLat && order.locationLng)) && (
                            <div className="mt-2 rounded-xl overflow-hidden relative" style={{ height: '300px', zIndex: 1, border: '1px solid rgba(59,130,246,0.2)' }}>
                              <MapContainer 
                                center={order.locationLat ? [order.locationLat, order.locationLng] : riderLocation ? [riderLocation.lat, riderLocation.lng] : [14.5547, 121.0244]} 
                                zoom={15} 
                                style={{ height: '100%', width: '100%' }}
                              >
                                <>
                                  <TileLayer
                                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                    attribution='&copy; CARTO'
                                  />
                                  {riderLocation && (
                                    <Marker position={[riderLocation.lat, riderLocation.lng]} icon={riderIcon} />
                                  )}
                                  {order.locationLat && order.locationLng && (
                                    <Marker position={[order.locationLat, order.locationLng]} icon={destIcon} />
                                  )}
                                  {riderLocation && order.locationLat && order.locationLng && (
                                    <Polyline 
                                      positions={[
                                        [riderLocation.lat, riderLocation.lng], 
                                        [order.locationLat, order.locationLng]
                                      ]} 
                                      color="#3b82f6" 
                                      weight={4} 
                                      dashArray="10, 10" 
                                    />
                                  )}
                                  <MapUpdater 
                                    riderPos={riderLocation ? [riderLocation.lat, riderLocation.lng] : null} 
                                    destPos={order.locationLat && order.locationLng ? [order.locationLat, order.locationLng] : null} 
                                  />
                                </>
                              </MapContainer>
                              {riderLocation && (
                                <div className="absolute top-3 right-3 z-[1000] px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: 'rgba(16,185,129,0.9)', color: 'white', backdropFilter: 'blur(4px)' }}>
                                  📡 Live Tracking
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Timeline */}
                  <div className="rounded-2xl p-5" style={{ background: 'rgba(255,107,53,0.05)', border: '1px solid rgba(255,107,53,0.1)' }}>
                    <h3 className="text-sm font-black text-white mb-4 flex items-center gap-2">
                      <Clock size={16} style={{ color: '#FF6B35' }} />
                      Delivery Timeline
                    </h3>
                    <div className="space-y-3">
                      {[
                        { status: 'pending', label: '✅ Order Confirmed', time: order.createdAt },
                        { status: 'preparing', label: '👨‍🍳 Being Prepared', time: 'In Progress' },
                        { status: 'out_for_delivery', label: '🏍️ Out for Delivery', time: 'On the way' },
                        { status: 'completed', label: '🎉 Delivered', time: 'Completed' },
                      ].map((step, i) => {
                        const statusList = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'completed'];
                        const currentStatus = order.status;
                        const isDone = statusList.indexOf(currentStatus) >= statusList.indexOf(step.status);
                        const isCurrent = currentStatus === step.status;

                        return (
                          <motion.div key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="flex items-center gap-3 p-3 rounded-xl transition-all relative"
                            style={{
                              background: isCurrent ? 'linear-gradient(135deg, rgba(255,107,53,0.2), rgba(247,147,30,0.1))' : isDone ? 'rgba(76, 175, 80, 0.1)' : 'rgba(255,255,255,0.02)',
                              border: isCurrent ? '1px solid rgba(255,107,53,0.5)' : isDone ? '1px solid rgba(76,175,80,0.3)' : '1px solid rgba(255,255,255,0.05)'
                            }}>
                            {isCurrent && (
                              <motion.div
                                className="absolute -inset-0.5 rounded-xl"
                                style={{ border: '1px solid rgba(255,107,53,0.3)' }}
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity }} />
                            )}
                            <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-black relative z-10"
                              style={{
                                background: isCurrent ? 'linear-gradient(135deg, #FF6B35, #F7931E)' : isDone ? 'linear-gradient(135deg, #10b981, #6ee7b7)' : 'rgba(255,255,255,0.1)',
                                color: isDone || isCurrent ? 'white' : 'rgba(255,255,255,0.3)',
                                boxShadow: isCurrent ? '0 0 20px rgba(255,107,53,0.5)' : 'none'
                              }}>
                              {isDone || isCurrent ? '✓' : '·'}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-bold text-white">{step.label}</div>
                              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                                {isCurrent ? '⏳ In progress' : isDone ? '✅ Completed' : '⏳ Pending'}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Notifications Section */}
              {notifications.length > 0 && (
                <div className="rounded-3xl overflow-hidden"
                  style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="p-6" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(59,130,246,0.05))' }}>
                    <h3 className="text-sm font-black text-white mb-4 flex items-center gap-2">
                      <MessageCircle size={16} style={{ color: '#3b82f6' }} />
                      Notification History
                    </h3>
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {notifications.map((notif, i) => (
                        <motion.div key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 rounded-xl"
                          style={{
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(59,130,246,0.2)',
                            opacity: notif.isRead ? 0.7 : 1
                          }}>
                          <div className="flex items-start gap-3 mb-2">
                            <span className="text-lg bg-blue-500 bg-opacity-20 p-1.5 rounded-lg">
                              {notif.type === 'issue' && '⚠️'}
                              {notif.type === 'delay' && '⏱️'}
                              {notif.type === 'wrong' && '❌'}
                              {notif.type === 'quality' && '🍔'}
                              {notif.type === 'other' && '💬'}
                            </span>
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <p className="font-bold text-white text-sm">Your Message</p>
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  notif.priority === 'high' ? 'bg-red-500 bg-opacity-20 text-red-400' :
                                  notif.priority === 'normal' ? 'bg-yellow-500 bg-opacity-20 text-yellow-400' :
                                  'bg-green-500 bg-opacity-20 text-green-400'
                                }`}>
                                  {notif.priority === 'high' && '🔴'} {notif.priority === 'normal' && '🟡'} {notif.priority === 'low' && '🟢'} {notif.priority}
                                </span>
                              </div>
                              <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>{notif.message}</p>
                            </div>
                          </div>
                          {notif.adminResponse && (
                            <motion.div
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="ml-11 mt-3 p-3 rounded-lg"
                              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                              <div className="flex items-start gap-2">
                                <Zap size={14} style={{ color: '#10b981', marginTop: '2px' }} />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-bold" style={{ color: '#10b981' }}>Admin Response</p>
                                  <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{notif.adminResponse}</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 flex-wrap justify-center">
                <Link to="/menu">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="px-8 py-4 rounded-2xl font-black text-white flex items-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 8px 30px rgba(255,107,53,0.35)' }}>
                    <ShoppingBag size={18} />
                    Browse Menu
                  </motion.button>
                </Link>
                <Link to="/profile">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="px-8 py-4 rounded-2xl font-black text-white flex items-center gap-2"
                    style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)', color: '#FF6B35' }}>
                    Order History
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          )}

          {!order && !loading && !error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20">
              <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="text-9xl mb-8">
                📦
              </motion.div>
              <h2 className="text-4xl font-black text-white mb-4">Ready to Track?</h2>
              <p className="text-lg" style={{ color: 'rgba(255,255,255,0.5)' }}>
                Enter your Order ID and email above to see live updates
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Status Update Toast Notification */}
      <AnimatePresence>
        {statusToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: -200 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: -200 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed top-24 left-6 z-50 max-w-sm rounded-2xl overflow-hidden shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(10,184,138,0.08))',
              border: '2px solid rgba(16,185,129,0.4)',
              backdropFilter: 'blur(10px)'
            }}>
            <div className="p-5 flex items-center gap-4">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.6, repeat: Infinity }}
                className="text-3xl">
                {statusToast.emoji}
              </motion.div>
              <div className="flex-1">
                <p className="font-black text-white text-sm">Order Status Updated</p>
                <p className="text-xs mt-1" style={{ color: 'rgba(16,185,129,0.9)' }}>
                  {statusToast.label}
                </p>
              </div>
              <motion.button
                onClick={() => setStatusToast(null)}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                className="text-white"
              >
                <X size={18} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notification Modal */}
      <OrderNotificationModal
        isOpen={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
        order={order}
        customerEmail={customerEmail}
      />
    </div>
  );
};

export default TrackOrderPage;
