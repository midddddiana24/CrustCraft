import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Send, Check, AlertCircle, Clock, MessageCircle, Trash2 } from 'lucide-react';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const CustomerNotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showPanel, setShowPanel] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const socketRef = useRef(null);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const { currentUser } = useAuth();

  // Initialize WebSocket connection
  useEffect(() => {
    if (!currentUser?.email) {
      setLoadingNotifications(false);
      return;
    }

    // Set timeout to stop loading after 3 seconds regardless
    const loadingTimeout = setTimeout(() => {
      setLoadingNotifications(false);
    }, 3000);

    try {
      socketRef.current = io('http://localhost:5000', {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 3,
        timeout: 3000,
      });

      socketRef.current.on('connect', () => {
        console.log('✅ Customer connected to notifications');
        clearTimeout(loadingTimeout);
        setLoadingNotifications(false);
      });

      socketRef.current.on('connect_error', (error) => {
        console.log('❌ Socket connection error:', error);
        clearTimeout(loadingTimeout);
        setLoadingNotifications(false);
      });

      // Listen for admin responses
      socketRef.current.on('admin_response', (data) => {
        console.log('💬 Admin response received:', data);
        // Find the notification and add the response
        setNotifications((prev) =>
          prev.map((n) =>
            n.notificationId === data.notificationId
              ? { ...n, adminResponse: data.response, isRead: 0 }
              : n
          )
        );
        // If no notification found, add it as new
        setUnreadCount((prev) => prev + 1);
      });
    } catch (error) {
      console.error('Socket initialization error:', error);
      clearTimeout(loadingTimeout);
      setLoadingNotifications(false);
    }

    return () => {
      clearTimeout(loadingTimeout);
      if (socketRef.current) {
        socketRef.current.off('connect');
        socketRef.current.off('admin_response');
        socketRef.current.off('connect_error');
      }
    };
  }, [currentUser?.email]);

  // Fetch customer's notifications on mount
  useEffect(() => {
    if (!currentUser?.email) return;
    fetchNotifications();
  }, [currentUser?.email]);

  // Listen for notification changes from localStorage (real-time from admin)
  useEffect(() => {
    if (!currentUser?.email) return;

    const handleStorageChange = () => {
      const localNotifications = JSON.parse(localStorage.getItem(`notifications_${currentUser.email}`) || '[]');
      const hasChanges = localNotifications.length !== notifications.length || 
        localNotifications.some((notif, idx) => notif.id !== notifications[idx]?.id);
      
      if (hasChanges) {
        console.log('🔔 Notifications updated from admin');
        setNotifications(localNotifications);
        const unread = localNotifications.filter((n) => !n.read).length;
        setUnreadCount(unread);
      }
    };

    // Listen for storage changes
    window.addEventListener('storage', handleStorageChange);
    
    // Poll for changes every 2 seconds
    const interval = setInterval(handleStorageChange, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [currentUser?.email, notifications]);

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      
      // First load from localStorage
      const localNotifications = JSON.parse(localStorage.getItem(`notifications_${currentUser.email}`) || '[]');
      
      // Then fetch from backend API
      const ordersResponse = await fetch(`http://localhost:5000/api/orders/email/${currentUser.email}`);
      const ordersData = await ordersResponse.json();

      let apiNotifications = [];
      if (ordersData.success && ordersData.data) {
        // Get all notifications for these orders
        for (const order of ordersData.data) {
          try {
            const notifResponse = await fetch(
              `http://localhost:5000/api/notifications/${order.orderId}`
            );
            const notifData = await notifResponse.json();

            if (notifData.success && notifData.data) {
              apiNotifications.push(...notifData.data);
            }
          } catch (err) {
            console.warn('Error fetching notifications for order:', order.orderId);
          }
        }
      }

      // Merge local and API notifications (local takes priority for duplicates)
      const mergedNotifications = [
        ...localNotifications,
        ...apiNotifications.filter(api => !localNotifications.some(local => local.id === api.notificationId))
      ];

      setNotifications(mergedNotifications);
      const unread = mergedNotifications.filter((n) => !n.isRead && !n.read).length;
      setUnreadCount(unread);
      console.log(`📊 Loaded ${mergedNotifications.length} notifications for customer`);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      // Fallback to localStorage only
      const localNotifications = JSON.parse(localStorage.getItem(`notifications_${currentUser.email}`) || '[]');
      setNotifications(localNotifications);
      const unread = localNotifications.filter((n) => !n.isRead && !n.read).length;
      setUnreadCount(unread);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      // Update locally first
      setNotifications((prev) =>
        prev.map((n) =>
          (n.notificationId === notificationId || n.id === notificationId) 
            ? { ...n, isRead: 1, read: true } 
            : n
        )
      );
      
      // Also try backend if it exists
      await fetch(
        `http://localhost:5000/api/notifications/${notificationId}/read`,
        { method: 'PATCH', headers: { 'Content-Type': 'application/json' } }
      ).catch(err => console.warn('Backend mark as read failed:', err));
      
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleDeleteNotification = (notificationId) => {
    setNotifications((prev) =>
      prev.filter((n) => n.notificationId !== notificationId && n.id !== notificationId)
    );
  };

  const getTypeIcon = (type) => {
    const icons = {
      issue: '⚠️',
      delay: '⏱️',
      wrong: '❌',
      quality: '🍔',
      other: '💬',
    };
    return icons[type] || '📢';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: { bg: 'rgba(239,68,68,0.1)', border: '#ef4444', text: '#ef4444' },
      normal: { bg: 'rgba(245,158,11,0.1)', border: '#f59e0b', text: '#f59e0b' },
      low: { bg: 'rgba(16,185,129,0.1)', border: '#10b981', text: '#10b981' },
    };
    return colors[priority] || colors.normal;
  };

  // Filter notifications (show all including order status updates)
  const validNotifications = notifications || [];

  if (!currentUser?.email) return null;

  return (
    <>
      {/* Notification Bell Button - Enhanced */}
      <motion.button
        whileHover={{ scale: 1.15, rotate: 10 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowPanel(!showPanel)}
        className="relative p-2.5 rounded-full transition-all lg:p-3 group"
        style={{
          background: 'linear-gradient(135deg, rgba(255,107,53,0.2), rgba(247,147,30,0.1))',
          border: '2px solid rgba(255,107,53,0.4)',
        }}>
        <motion.div
          animate={unreadCount > 0 ? { rotate: [0, 10, -10, 0] } : {}}
          transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2 }}>
          <Bell size={20} style={{ color: '#FF6B35' }} />
        </motion.div>
        
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-black shadow-lg">
            {unreadCount > 99 ? '99+' : unreadCount}
          </motion.span>
        )}
        
        {/* Glow effect */}
        {unreadCount > 0 && (
          <motion.div
            animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full"
            style={{ border: '2px solid rgba(255,107,53,0.3)' }}
          />
        )}
      </motion.button>

      {/* Notification Panel - Enhanced Design */}
      <AnimatePresence>
        {showPanel && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPanel(false)}
              className="fixed inset-0 z-40 md:hidden"
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, x: 400, y: -100 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 400, y: -100 }}
              className="fixed right-4 top-24 z-50 w-96 max-h-96 overflow-hidden flex flex-col rounded-3xl shadow-2xl md:right-6 sm:w-full sm:max-w-sm"
              style={{
                background: 'linear-gradient(135deg, #1A1A1A 0%, #0F0F0F 100%)',
                border: '2px solid rgba(255,107,53,0.3)',
                boxShadow: '0 20px 60px rgba(255,107,53,0.2)'
              }}>

              {/* Header - Enhanced */}
              <div
                className="p-6 border-b"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,107,53,0.15), rgba(247,147,30,0.08))',
                  borderColor: 'rgba(255,107,53,0.3)'
                }}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                      <Bell size={24} className="text-white" />
                    </motion.div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-black text-white truncate">Notifications</h2>
                      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>
                        {unreadCount > 0 ? `${unreadCount} new` : 'All read'}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.2, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowPanel(false)}
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(255,255,255,0.1)' }}>
                    <X size={20} style={{ color: 'rgba(255,255,255,0.7)' }} />
                  </motion.button>
                </div>
              </div>

              {/* Notifications List - Enhanced */}
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                {loadingNotifications ? (
                  <div className="flex items-center justify-center h-32">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      className="w-8 h-8 rounded-full border-3 border-white border-t-orange-500"
                    />
                  </div>
                ) : validNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 p-6 text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-5xl mb-3">
                      🔔
                    </motion.div>
                    <p className="font-bold text-white mb-1">No Notifications</p>
                    <p style={{ color: 'rgba(255,255,255,0.4)' }} className="text-sm">
                      We'll notify you about your order updates here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 p-4">
                    <AnimatePresence mode="popLayout">
                      {validNotifications.map((notif, idx) => {
                        const isUnread = !notif.isRead && !notif.read;
                        const notifId = notif.notificationId || notif.id;
                        const displayMessage = notif.message || notif.adminResponse || 'Order Update';
                        const displayEmoji = notif.type === 'order_status' ? (notif.status === 'preparing' ? '👨‍🍳' : notif.status === 'out_for_delivery' ? '🚗' : notif.status === 'completed' ? '🎉' : '📦') : getTypeIcon(notif.type);
                        
                        return (
                          <motion.div
                            key={notifId}
                            layout
                            initial={{ opacity: 0, scale: 0.8, x: -30 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.8, x: 30 }}
                            transition={{ delay: idx * 0.08, type: 'spring', stiffness: 300, damping: 25 }}
                            onClick={() => setSelectedNotif(notif)}
                            className="p-4 rounded-2xl cursor-pointer transition-all group hover:shadow-xl"
                            style={{
                              background: isUnread
                                ? 'linear-gradient(135deg, rgba(255,107,53,0.2), rgba(247,147,30,0.1))'
                                : 'rgba(255,255,255,0.04)',
                              border: isUnread
                                ? '2px solid rgba(255,107,53,0.5)'
                                : '1px solid rgba(255,255,255,0.1)',
                              transform: 'translateY(0)',
                            }}
                            whileHover={{ scale: 1.03, y: -3 }}>
                            
                            <div className="flex gap-3">
                              <motion.div 
                                className="text-3xl flex-shrink-0"
                                whileHover={{ scale: 1.15, rotate: 10 }}>
                                {displayEmoji}
                              </motion.div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <p className="font-black text-white text-sm truncate">
                                    Order #{notif.orderId?.slice(-6) || 'Update'}
                                  </p>
                                  {isUnread && (
                                    <motion.span
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="text-xs px-2 py-1 rounded-full font-black flex-shrink-0"
                                      style={{
                                        background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                                        color: 'white'
                                      }}>
                                      🆕 NEW
                                    </motion.span>
                                  )}
                                </div>
                                <p
                                  className="text-xs line-clamp-2 leading-relaxed"
                                  style={{ color: 'rgba(255,255,255,0.7)' }}>
                                  {displayMessage}
                                </p>
                                <p
                                  className="text-xs mt-1 flex items-center gap-1"
                                  style={{ color: 'rgba(255,255,255,0.3)' }}>
                                  <Clock size={12} />
                                  {new Date(notif.timestamp || notif.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Detailed Response Modal - Enhanced with Proper Centering */}
      <AnimatePresence>
        {selectedNotif && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNotif(null)}
              className="fixed inset-0 z-40 flex items-center justify-center"
              style={{ backdropFilter: 'blur(8px)', backgroundColor: 'rgba(0,0,0,0.7)' }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: -50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 50 }}
                transition={{ type: 'spring', stiffness: 350, damping: 35 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl mx-4"
              >
              
              <div
                className="rounded-3xl overflow-hidden shadow-2xl"
                style={{
                  background: 'linear-gradient(135deg, #1A1A1A 0%, #0F0F0F 100%)',
                  border: '2px solid rgba(255,107,53,0.3)',
                  boxShadow: '0 25px 50px rgba(255,107,53,0.3)'
                }}>

                {/* Header - Dynamic Based on Notification Type */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  className="p-6 text-center border-b relative overflow-hidden"
                  style={{
                    background: selectedNotif.type === 'order_status' 
                      ? 'linear-gradient(135deg, rgba(255,107,53,0.15), rgba(247,147,30,0.08))'
                      : 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(10,184,138,0.08))',
                    borderColor: selectedNotif.type === 'order_status' 
                      ? 'rgba(255,107,53,0.3)'
                      : 'rgba(16,185,129,0.3)'
                  }}>
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                    className="text-6xl mb-3">
                    {selectedNotif.type === 'order_status' 
                      ? (selectedNotif.status === 'preparing' ? '👨‍🍳' : selectedNotif.status === 'out_for_delivery' ? '🚗' : selectedNotif.status === 'completed' ? '🎉' : '📦')
                      : '✅'}
                  </motion.div>
                  <motion.h3 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25 }}
                    className="text-2xl font-black text-white mb-1">
                    {selectedNotif.type === 'order_status' ? 'Order Update' : 'Admin Response'}
                  </motion.h3>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-sm" 
                    style={{ color: selectedNotif.type === 'order_status' ? 'rgba(255,107,53,0.8)' : 'rgba(16,185,129,0.8)' }}>
                    Order #{selectedNotif.orderId?.slice(-6) || 'Update'}
                  </motion.p>
                </motion.div>

                {/* Content */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3, staggerChildren: 0.1, delayChildren: 0.35 }}
                  className="p-6 space-y-4 max-h-96 overflow-y-auto">
                  
                  {/* Message Display - Works for both types */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-2xl"
                    style={{ 
                      background: selectedNotif.type === 'order_status' 
                        ? 'rgba(255,107,53,0.1)'
                        : 'rgba(16,185,129,0.1)',
                      border: selectedNotif.type === 'order_status'
                        ? '1px solid rgba(255,107,53,0.3)'
                        : '1px solid rgba(16,185,129,0.3)'
                    }}>
                    <p className="text-xs font-black uppercase tracking-widest mb-2" 
                      style={{ color: selectedNotif.type === 'order_status' ? '#FF6B35' : '#10b981' }}>
                      {selectedNotif.type === 'order_status' ? '📦 Status Update' : '📝 Message'}
                    </p>
                    <p className="text-sm text-white leading-relaxed">
                      {selectedNotif.message || selectedNotif.adminResponse || 'No message'}
                    </p>
                  </motion.div>

                  {/* Admin Response - Only show if exists */}
                  {selectedNotif.adminResponse && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      className="p-4 rounded-2xl"
                      style={{
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(10,184,138,0.08))',
                        border: '2px solid rgba(16,185,129,0.3)',
                      }}>
                      <p className="text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2" style={{ color: '#10b981' }}>
                        <Check size={14} /> 💬 Admin Response
                      </p>
                      <p className="text-sm text-white leading-relaxed font-medium">
                        {selectedNotif.adminResponse}
                      </p>
                    </motion.div>
                  )}

                  {/* Priority & Type - Only show for non-order_status or if priority exists */}
                  {(selectedNotif.priority || selectedNotif.type !== 'order_status') && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <p className="text-xs font-bold mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Type</p>
                        <p className="text-sm font-black text-white capitalize">{selectedNotif.type}</p>
                      </div>
                      {selectedNotif.priority && (
                        <div className="p-3 rounded-xl"
                          style={{
                            background: getPriorityColor(selectedNotif.priority).bg,
                            border: `1px solid ${getPriorityColor(selectedNotif.priority).border}`
                          }}>
                          <p className="text-xs font-bold mb-1" style={{ color: getPriorityColor(selectedNotif.priority).text }}>Priority</p>
                          <p className="text-sm font-black" style={{ color: getPriorityColor(selectedNotif.priority).text }}>
                            {selectedNotif.priority === 'high' && '🔴 HIGH'}
                            {selectedNotif.priority === 'normal' && '🟡 NORMAL'}
                            {selectedNotif.priority === 'low' && '🟢 LOW'}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Timestamp */}
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25 }}
                    className="text-xs flex items-center gap-2 justify-center" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    <Clock size={14} />
                    {new Date(selectedNotif.timestamp || selectedNotif.createdAt).toLocaleString()}
                  </motion.p>

                  {/* Actions */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex gap-2 pt-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                    {!selectedNotif.isRead && !selectedNotif.read && (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          handleMarkAsRead(selectedNotif.notificationId || selectedNotif.id);
                          setSelectedNotif(null);
                        }}
                        className="flex-1 px-4 py-2.5 rounded-xl font-black text-white flex items-center justify-center gap-2 text-sm"
                        style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                        <Check size={16} /> Mark Read
                      </motion.button>
                    )}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        handleDeleteNotification(selectedNotif.notificationId || selectedNotif.id);
                        setSelectedNotif(null);
                      }}
                      className="px-4 py-2.5 rounded-xl font-black text-red-400 flex items-center justify-center gap-2"
                      style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                      <Trash2 size={16} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedNotif(null)}
                      className="px-4 py-2.5 rounded-xl font-black text-white flex items-center justify-center gap-2"
                      style={{ background: 'rgba(255,107,53,0.15)', border: '1px solid rgba(255,107,53,0.3)' }}>
                      <X size={16} />
                    </motion.button>
                  </motion.div>
                </motion.div>
              </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,107,53,0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255,107,53,0.5);
        }
      `}</style>
    </>
  );
};

export default CustomerNotificationBell;
