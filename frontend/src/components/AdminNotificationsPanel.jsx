import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, X, Send, Check, AlertCircle, Clock, MessageCircle,
  Trash2, Reply, Eye, EyeOff, Filter, Archive, Inbox, AlertTriangle
} from 'lucide-react';
import io from 'socket.io-client';

const AdminNotificationsPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [sendingResponse, setSendingResponse] = useState(false);
  const socketRef = useRef(null);
  const [filter, setFilter] = useState('all'); // all, high, normal, low, unread, responded
  const [searchTerm, setSearchTerm] = useState('');

  // Initialize WebSocket connection for real-time notifications
  useEffect(() => {
    socketRef.current = io('http://localhost:5000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 10,
    });

    socketRef.current.on('connect', () => {
      console.log('✅ Admin connected to notifications');
    });

    socketRef.current.on('customer_notification', (data) => {
      console.log('🔔 New customer notification received:', data);
      const newNotif = {
        notificationId: data.notificationId,
        orderId: data.orderId,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        message: data.message,
        type: data.type,
        priority: data.priority,
        isRead: 0,
        adminResponse: null,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [newNotif, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.off('connect');
        socketRef.current.off('customer_notification');
      }
    };
  }, []);

  // Fetch all notifications on mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const response = await fetch('http://localhost:5000/api/notifications/admin/all');
      const data = await response.json();
      
      if (data.success) {
        const allNotifs = data.data || [];
        setNotifications(allNotifs);
        // Calculate unread count from the response
        const unread = data.unreadCount || allNotifs.filter((n) => !n.isRead).length;
        setUnreadCount(unread);
        console.log(`📊 Loaded ${allNotifs.length} notifications, ${unread} unread`);
      } else {
        console.error('Failed to fetch notifications:', data.message);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((n) =>
            n.notificationId === notificationId ? { ...n, isRead: 1 } : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleSendResponse = async (notificationId) => {
    if (!adminResponse.trim()) return;

    setSendingResponse(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/notifications/${notificationId}/read`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminResponse: adminResponse.trim() }),
        }
      );

      if (response.ok) {
        // Emit response via WebSocket
        if (socketRef.current) {
          socketRef.current.emit('admin_response', {
            notificationId,
            response: adminResponse.trim(),
          });
        }

        setNotifications((prev) =>
          prev.map((n) =>
            n.notificationId === notificationId
              ? { ...n, adminResponse: adminResponse.trim(), isRead: 1 }
              : n
          )
        );

        setAdminResponse('');
        setSelectedNotif(null);

        // Show success message
        alert('✅ Response sent to customer!');
      }
    } catch (err) {
      console.error('Error sending response:', err);
      alert('❌ Failed to send response');
    } finally {
      setSendingResponse(false);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    if (!window.confirm('Delete this notification?')) return;

    try {
      setNotifications((prev) =>
        prev.filter((n) => n.notificationId !== notificationId)
      );
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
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

  const filteredNotifications = notifications
    .filter((notif) => {
      // Filter by type and status
      if (filter === 'unread') return !notif.isRead;
      if (filter === 'responded') return notif.adminResponse;
      if (filter === 'high' || filter === 'normal' || filter === 'low') {
        return notif.priority === filter;
      }
      return true;
    })
    .filter((notif) => {
      // Filter by search term
      if (!searchTerm) return true;
      const searchLower = searchTerm.toLowerCase();
      return (
        notif.customerName.toLowerCase().includes(searchLower) ||
        notif.orderId.toLowerCase().includes(searchLower) ||
        notif.customerEmail.toLowerCase().includes(searchLower) ||
        notif.message.toLowerCase().includes(searchLower)
      );
    });

  return (
    <div className="w-full min-h-screen" style={{ background: '#0A0A0A' }}>
      {/* HEAD ER */}
      <div className="sticky top-0 z-40 p-6 border-b border-white border-opacity-10" 
        style={{ background: 'linear-gradient(135deg, #111111, rgba(17,17,17,0.8))', backdropFilter: 'blur(10px)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-white flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center" 
                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                    <Bell size={24} className="text-white" />
                  </div>
                  {unreadCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </motion.span>
                  )}
                </div>
                Notifications
              </h1>
              <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Manage customer notifications and responses
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
              <div className="px-4 py-2 rounded-xl font-black text-white" 
                style={{ background: 'rgba(255,107,53,0.15)', border: '1px solid rgba(255,107,53,0.3)' }}>
                {notifications.length} Total
              </div>
              <div className="px-4 py-2 rounded-xl font-black" 
                style={{ 
                  background: unreadCount > 0 ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
                  border: unreadCount > 0 ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(16,185,129,0.3)',
                  color: unreadCount > 0 ? '#ef4444' : '#10b981'
                }}>
                {unreadCount} Unread
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="p-6 border-b border-white border-opacity-10 sticky top-24 z-30 bg-[#111111]">
        <div className="max-w-7xl mx-auto space-y-4">
          {/* Search Bar */}
          <input 
            type="text" 
            placeholder="Search by customer name or order ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-white focus:outline-none transition-all"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              caretColor: '#FF6B35'
            }}
            onFocus={(e) => e.target.style.borderColor = 'rgba(255,107,53,0.5)'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
          />

          {/* Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 flex-wrap">
            {['all', 'unread', 'responded', 'high', 'normal', 'low'].map((f) => {
              const filterConfig = {
                all: { icon: '📋', label: 'All' },
                unread: { icon: '🆕', label: 'Unread' },
                responded: { icon: '✅', label: 'Responded' },
                high: { icon: '🔴', label: 'High' },
                normal: { icon: '🟡', label: 'Normal' },
                low: { icon: '🟢', label: 'Low' }
              };
              const config = filterConfig[f];
              
              return (
                <motion.button
                  key={f}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFilter(f)}
                  className="px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all"
                  style={{
                    background: filter === f ? 'linear-gradient(135deg, #FF6B35, #F7931E)' : 'rgba(255,255,255,0.05)',
                    color: filter === f ? 'white' : 'rgba(255,255,255,0.6)',
                    border: filter === f ? '1px solid #FF6B35' : '1px solid rgba(255,255,255,0.1)'
                  }}>
                  {config.icon} {config.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* NOTIFICATIONS GRID */}
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {loadingNotifications ? (
            <div className="flex items-center justify-center py-20">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 rounded-full border-4 border-white border-opacity-10 border-t-orange-500" />
            </div>
          ) : filteredNotifications.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20 rounded-2xl" 
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Bell size={64} className="mx-auto mb-4" style={{ color: 'rgba(255,255,255,0.2)' }} />
              <h3 className="text-xl font-bold text-white mb-2">No Notifications</h3>
              <p style={{ color: 'rgba(255,255,255,0.4)' }}>
                {filter === 'unread' ? 'All notifications have been read!' : 'No notifications to display'}
              </p>
            </motion.div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredNotifications.map((notif) => {
                  const priorityColor = getPriorityColor(notif.priority);
                  const isUnread = !notif.isRead;
                  
                  return (
                    <motion.div
                      key={notif.notificationId}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="rounded-2xl overflow-hidden cursor-pointer group transition-all hover:shadow-2xl"
                      style={{ 
                        background: isUnread 
                          ? 'linear-gradient(135deg, rgba(255,107,53,0.1), rgba(247,147,30,0.05))'
                          : 'rgba(255,255,255,0.03)',
                        border: isUnread 
                          ? '2px solid rgba(255,107,53,0.4)'
                          : '1px solid rgba(255,255,255,0.1)',
                        opacity: isUnread ? 1 : 0.8
                      }}>
                      
                      {/* Unread Indicator */}
                      {isUnread && (
                        <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #FF6B35, #F7931E)' }} />
                      )}

                      <div className="p-6 space-y-4">
                        {/* Top Bar */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <span className="text-4xl flex-shrink-0">{getTypeIcon(notif.type)}</span>
                            <div className="min-w-0 flex-1">
                              <h3 className="text-lg font-black text-white truncate">{notif.customerName}</h3>
                              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                                {notif.customerEmail}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2 flex-shrink-0">
                            <span
                              className="text-xs px-3 py-1.5 rounded-full font-bold"
                              style={{
                                background: priorityColor.bg,
                                color: priorityColor.text,
                                border: `1px solid ${priorityColor.border}`
                              }}>
                              {notif.priority === 'high' && '🔴 HIGH'}
                              {notif.priority === 'normal' && '🟡 NORMAL'}
                              {notif.priority === 'low' && '🟢 LOW'}
                            </span>
                            {isUnread && (
                              <span className="text-xs px-2 py-1 rounded-lg font-bold" 
                                style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>
                                🆕 NEW
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Order Info */}
                        <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
                            Order ID
                          </p>
                          <p className="text-white font-black">{notif.orderId}</p>
                        </div>

                        {/* Message */}
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                            Issue Type: <span className="capitalize">{notif.type}</span>
                          </p>
                          <p className="text-white leading-relaxed line-clamp-3">{notif.message}</p>
                        </div>

                        {/* Admin Response Status */}
                        {notif.adminResponse ? (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="p-3 rounded-lg" 
                            style={{ 
                              background: 'rgba(16,185,129,0.1)', 
                              border: '1px solid rgba(16,185,129,0.3)' 
                            }}>
                            <p className="text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2" 
                              style={{ color: '#10b981' }}>
                              <Check size={14} /> Response Sent
                            </p>
                            <p className="text-sm text-white line-clamp-2">{notif.adminResponse}</p>
                          </motion.div>
                        ) : (
                          <div className="p-3 rounded-lg" 
                            style={{ 
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid rgba(255,255,255,0.08)'
                            }}>
                            <p className="text-xs font-bold text-yellow-400 flex items-center gap-2">
                              <AlertCircle size={14} /> Awaiting Response
                            </p>
                          </div>
                        )}

                        {/* Timestamp */}
                        <p className="text-xs flex items-center gap-2" style={{ color: 'rgba(255,255,255,0.3)' }}>
                          <Clock size={12} />
                          {new Date(notif.createdAt).toLocaleString()}
                        </p>

                        {/* Actions */}
                        <div className="flex gap-2 pt-4">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedNotif(notif)}
                            className="flex-1 px-4 py-2.5 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition-all"
                            style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                            <Reply size={16} /> Reply
                          </motion.button>
                          {isUnread && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleMarkAsRead(notif.notificationId)}
                              className="px-4 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2"
                              style={{ background: 'rgba(255,255,255,0.1)' }}>
                              <Check size={16} style={{ color: 'rgba(255,255,255,0.6)' }} />
                            </motion.button>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDeleteNotification(notif.notificationId)}
                            className="px-4 py-2.5 rounded-lg font-bold text-red-400 flex items-center justify-center gap-2"
                            style={{ background: 'rgba(239,68,68,0.1)' }}>
                            <Trash2 size={16} />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* DETAILED RESPONSE MODAL */}
      <AnimatePresence>
        {selectedNotif && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNotif(null)}
              className="fixed inset-0 bg-black bg-opacity-60 z-50"
              style={{ backdropFilter: 'blur(8px)' }}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4">
              
              <div className="max-w-2xl w-full rounded-3xl overflow-hidden"
                style={{ background: '#111111', border: '2px solid rgba(255,107,53,0.3)' }}>
                
                {/* Header */}
                <div className="p-8 border-b border-white border-opacity-10"
                  style={{ background: 'linear-gradient(135deg, rgba(255,107,53,0.15), rgba(247,147,30,0.1))' }}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="text-5xl">{getTypeIcon(selectedNotif.type)}</div>
                      <div>
                        <h2 className="text-2xl font-black text-white">{selectedNotif.customerName}</h2>
                        <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.5)' }}>
                          {selectedNotif.customerEmail}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setSelectedNotif(null)}
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(255,255,255,0.1)' }}>
                      <X size={24} style={{ color: 'rgba(255,255,255,0.6)' }} />
                    </motion.button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8 space-y-6 max-h-96 overflow-y-auto">
                  
                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Order ID</p>
                      <p className="text-lg font-black text-white">{selectedNotif.orderId}</p>
                    </div>
                    <div 
                      className="p-4 rounded-xl"
                      style={{
                        background: getPriorityColor(selectedNotif.priority).bg,
                        border: `1px solid ${getPriorityColor(selectedNotif.priority).border}`
                      }}>
                      <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: getPriorityColor(selectedNotif.priority).text }}>Priority</p>
                      <p className="text-lg font-black" style={{ color: getPriorityColor(selectedNotif.priority).text }}>
                        {selectedNotif.priority.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  {/* Issue Type & Time */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Issue Type</p>
                      <p className="text-white font-bold capitalize">{selectedNotif.type}</p>
                    </div>
                    <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Received</p>
                      <p className="text-white font-bold text-sm">{new Date(selectedNotif.createdAt).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Customer Message */}
                  <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>Customer's Message</p>
                    <p className="text-white leading-relaxed">{selectedNotif.message}</p>
                  </div>

                  {/* Admin Response or Response Form */}
                  {selectedNotif.adminResponse ? (
                    <div className="p-4 rounded-xl" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
                      <p className="text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: '#10b981' }}>
                        <Check size={14} /> Your Response
                      </p>
                      <p className="text-white leading-relaxed">{selectedNotif.adminResponse}</p>
                    </div>
                  ) : (
                    <div className="space-y-3 border-t border-white border-opacity-10 pt-6">
                      <p className="text-sm font-bold text-white">📧 Send Response to Customer</p>
                      <textarea
                        value={adminResponse}
                        onChange={(e) => setAdminResponse(e.target.value)}
                        placeholder="Type your response to this customer..."
                        className="w-full p-4 rounded-xl resize-none text-white focus:outline-none transition-all"
                        rows="5"
                        style={{
                          background: '#0A0A0A',
                          border: '1px solid rgba(255,255,255,0.1)',
                          caretColor: '#FF6B35'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'rgba(255,107,53,0.5)'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                      />
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSendResponse(selectedNotif.notificationId)}
                        disabled={sendingResponse || !adminResponse.trim()}
                        className="w-full py-3 rounded-xl font-black text-white disabled:opacity-60 flex items-center justify-center gap-2 transition-all"
                        style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                        {sendingResponse ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                              className="w-4 h-4 rounded-full border-2 border-white border-t-transparent" />
                            Sending Response...
                          </>
                        ) : (
                          <>
                            <Send size={18} />
                            Send Response to Customer
                          </>
                        )}
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminNotificationsPanel;
