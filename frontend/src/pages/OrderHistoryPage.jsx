import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingBag, Clock, MapPin, ChefHat, Truck,
  CheckCircle, AlertCircle, Package, TrendingUp,
  Calendar, User, Phone, Mail, ChevronDown, ChevronUp,
  Zap, Home, Store
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const OrderHistoryPage = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, completed, cancelled

  // Orders are always loaded from the shared backend.
  useEffect(() => {
    const loadOrders = async () => {
      try {
        if (currentUser && currentUser.email) {
          const response = await fetch(`http://localhost:5000/api/orders/email/${encodeURIComponent(currentUser.email)}`);
          const data = await response.json();
          if (!response.ok || !data.success) throw new Error(data.message || 'Unable to load orders');
          setOrders(data.data || []);
        }
      } catch (error) {
        console.error('Error loading orders:', error);
      } finally { setLoading(false); }
    };

    loadOrders();
  }, [currentUser]);

  // Refresh shared order statuses while the history screen is open.
  useEffect(() => {
    if (!currentUser || !currentUser.email) return;
    const refresh = async () => {
      try { const r = await fetch(`http://localhost:5000/api/orders/email/${encodeURIComponent(currentUser.email)}`); const data = await r.json(); if (data.success) setOrders(data.data || []); } catch { /* retain last successful response */ }
    };
    const interval = setInterval(refresh, 15000);
    return () => clearInterval(interval);
  }, [currentUser?.email]);

  // Filter orders based on selected status
  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'pending') return order.status === 'pending' || order.status === 'preparing' || order.status === 'out_for_delivery';
    if (filter === 'completed') return order.status === 'completed';
    if (filter === 'cancelled') return order.status === 'cancelled';
    return true;
  });

  // Status config for styling
  const statusConfig = {
    pending: { label: 'Pending', color: '#F7931E', bg: 'rgba(247, 147, 30, 0.15)', emoji: '⏳' },
    preparing: { label: 'Preparing', color: '#FF6B35', bg: 'rgba(255, 107, 53, 0.15)', emoji: '👨‍🍳' },
    out_for_delivery: { label: 'Out for Delivery', color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.15)', emoji: '🚗' },
    completed: { label: 'Completed', color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)', emoji: '✅' },
    cancelled: { label: 'Cancelled', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)', emoji: '❌' },
  };

  const getStatusConfig = (status) => statusConfig[status] || statusConfig.pending;

  // Redirect if not logged in
  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12" style={{ background: '#0A0A0A' }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <ShoppingBag size={64} style={{ color: '#FF6B35', margin: '0 auto 20px' }} />
          <h2 className="text-2xl font-bold mb-4">Login to View Your Orders</h2>
          <p className="text-gray-400 mb-8">You need to be logged in to view your order history.</p>
          <Link
            to="/login"
            className="inline-block px-8 py-3 rounded-2xl font-bold transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
              color: 'white'
            }}
          >
            Go to Login
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-12" style={{ background: '#0A0A0A' }}>
      <div className="container mx-auto max-w-6xl">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-4">
            <div style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', borderRadius: '12px', padding: '12px' }}>
              <ShoppingBag size={28} style={{ color: 'white' }} />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Order History</h1>
              <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>View all your past and current orders</p>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        {orders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          >
            {/* Total Orders */}
            <div className="rounded-2xl p-6" style={{ background: '#111111', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', marginBottom: '8px' }}>Total Orders</p>
                  <p className="text-3xl font-bold">{orders.length}</p>
                </div>
                <ShoppingBag size={40} style={{ color: '#FF6B35', opacity: 0.3 }} />
              </div>
            </div>

            {/* Active Orders */}
            <div className="rounded-2xl p-6" style={{ background: '#111111', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', marginBottom: '8px' }}>Active Orders</p>
                  <p className="text-3xl font-bold">
                    {orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length}
                  </p>
                </div>
                <Clock size={40} style={{ color: '#F7931E', opacity: 0.3 }} />
              </div>
            </div>

            {/* Completed */}
            <div className="rounded-2xl p-6" style={{ background: '#111111', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', marginBottom: '8px' }}>Completed</p>
                  <p className="text-3xl font-bold">{orders.filter(o => o.status === 'completed').length}</p>
                </div>
                <CheckCircle size={40} style={{ color: '#10B981', opacity: 0.3 }} />
              </div>
            </div>

            {/* Total Spent */}
            <div className="rounded-2xl p-6" style={{ background: '#111111', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', marginBottom: '8px' }}>Total Spent</p>
                  <p className="text-3xl font-bold">₱{orders.reduce((sum, o) => sum + (o.total || 0), 0).toLocaleString()}</p>
                </div>
                <TrendingUp size={40} style={{ color: '#3B82F6', opacity: 0.3 }} />
              </div>
            </div>
          </motion.div>
        )}

        {/* Filter Buttons */}
        {orders.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-3 mb-8"
          >
            {['all', 'pending', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className="px-6 py-2 rounded-full font-semibold transition-all duration-300"
                style={{
                  background: filter === status ? 'linear-gradient(135deg, #FF6B35, #F7931E)' : '#1A1A1A',
                  color: filter === status ? 'white' : 'rgba(255, 255, 255, 0.6)',
                  border: filter === status ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                  cursor: 'pointer'
                }}
              >
                {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
              </button>
            ))}
          </motion.div>
        )}

        {/* Empty State */}
        {loading ? (
          <div className="text-center py-16">
            <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <ShoppingBag size={80} style={{ color: '#FF6B35', margin: '0 auto 20px', opacity: 0.2 }} />
            <h3 className="text-2xl font-bold mb-3">No Orders Yet</h3>
            <p style={{ color: 'rgba(255, 255, 255, 0.6)', marginBottom: '20px' }}>
              Start ordering delicious food from CrustCraft today!
            </p>
            <Link
              to="/menu"
              className="inline-block px-8 py-3 rounded-2xl font-bold transition-all duration-300"
              style={{
                background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                color: 'white'
              }}
            >
              Browse Menu
            </Link>
          </motion.div>
        ) : filteredOrders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <AlertCircle size={64} style={{ color: '#F7931E', margin: '0 auto 16px', opacity: 0.5 }} />
            <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>No orders found with this status</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order, index) => {
              const status = getStatusConfig(order.status);
              const isExpanded = expandedOrder === order.orderId;

              return (
                <motion.div
                  key={order.orderId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-2xl overflow-hidden cursor-pointer transition-all duration-300"
                  style={{
                    background: '#111111',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    boxShadow: isExpanded ? '0 20px 50px rgba(255, 107, 53, 0.1)' : 'none'
                  }}
                  onClick={() => setExpandedOrder(isExpanded ? null : order.orderId)}
                >
                  {/* Main Info */}
                  <div className="p-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      {/* Order ID and Date */}
                      <div>
                        <p className="text-sm font-bold text-gray-400 mb-1">Order ID</p>
                        <p className="text-xl font-bold">{order.orderId}</p>
                        <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                          <Calendar size={14} /> {order.createdAt || 'N/A'}
                        </p>
                      </div>

                      {/* Status Badge */}
                      <div
                        className="px-4 py-2 rounded-full flex items-center gap-2"
                        style={{ background: status.bg }}
                      >
                        <span style={{ fontSize: '16px' }}>{status.emoji}</span>
                        <span style={{ color: status.color, fontWeight: 'bold', fontSize: '14px' }}>
                          {status.label}
                        </span>
                      </div>

                      {/* Total and Items */}
                      <div className="text-right">
                        <p className="text-sm text-gray-400 mb-1">Total Amount</p>
                        <p className="text-2xl font-bold" style={{ color: '#FF6B35' }}>
                          ₱{order.total?.toLocaleString() || 0}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">{order.items || 0} items</p>
                      </div>

                      {/* Expand Icon */}
                      <div style={{ color: '#FF6B35' }}>
                        {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                      className="px-6 pb-6"
                      style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}
                    >
                      {/* Customer Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <p className="text-sm text-gray-400 mb-3 font-bold">Customer Details</p>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <User size={16} style={{ color: '#FF6B35' }} />
                              <span>{order.customerName || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail size={16} style={{ color: '#FF6B35' }} />
                              <span className="text-sm">{order.customerEmail || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone size={16} style={{ color: '#FF6B35' }} />
                              <span className="text-sm">{order.phone || 'N/A'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Delivery Details */}
                        <div>
                          <p className="text-sm text-gray-400 mb-3 font-bold">
                            {order.orderType === 'pickup' ? '🏪 Pickup' : '📍 Delivery'} Address
                          </p>
                          <div className="flex items-start gap-2">
                            {order.orderType === 'pickup' ? (
                              <Store size={16} style={{ color: '#FF6B35', marginTop: '4px', flexShrink: 0 }} />
                            ) : (
                              <MapPin size={16} style={{ color: '#FF6B35', marginTop: '4px', flexShrink: 0 }} />
                            )}
                            <span className="text-sm">{order.address || 'N/A'}</span>
                          </div>
                          {order.estimatedTime && (
                            <div className="flex items-center gap-2 mt-3">
                              <Clock size={16} style={{ color: '#F7931E' }} />
                              <span className="text-sm">Est. Time: {order.estimatedTime}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Items List */}
                      <div className="mb-6">
                        <p className="text-sm text-gray-400 mb-3 font-bold">Items Ordered</p>
                        <div className="space-y-2">
                          {order.fullItems && Array.isArray(order.fullItems) ? (
                            order.fullItems.map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center p-3 rounded-lg" style={{ background: '#1A1A1A' }}>
                                <div className="flex items-center gap-3">
                                  <span style={{ fontSize: '20px' }}>{item.emoji || '🍔'}</span>
                                  <div>
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                                  </div>
                                </div>
                                <p className="font-bold">₱{(item.price * item.quantity).toLocaleString()}</p>
                              </div>
                            ))
                          ) : (
                            <p className="text-gray-500">No items found</p>
                          )}
                        </div>
                      </div>

                      {/* Price Breakdown */}
                      <div className="p-4 rounded-lg" style={{ background: '#1A1A1A' }}>
                        <div className="flex justify-between mb-2 text-sm">
                          <span>Subtotal:</span>
                          <span>₱{(order.total * 0.9).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between mb-3 text-sm">
                          <span>Delivery Fee:</span>
                          <span>{order.orderType === 'pickup' ? 'Free (Pickup)' : '₱59'}</span>
                        </div>
                        <div className="flex justify-between font-bold border-t border-gray-600 pt-3" style={{ color: '#FF6B35' }}>
                          <span>Total:</span>
                          <span>₱{order.total?.toLocaleString() || 0}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistoryPage;
