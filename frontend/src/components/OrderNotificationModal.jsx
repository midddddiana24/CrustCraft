import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, AlertCircle, CheckCircle, Loader } from 'lucide-react';

const OrderNotificationModal = ({ isOpen, onClose, order, customerEmail }) => {
  const [message, setMessage] = useState('');
  const [type, setType] = useState('issue');
  const [priority, setPriority] = useState('normal');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const notificationTypes = [
    { value: 'issue', label: '⚠️ Issue', description: 'Report a problem' },
    { value: 'delay', label: '⏱️ Delay', description: 'Order is delayed' },
    { value: 'wrong', label: '❌ Wrong Item', description: 'Received wrong item' },
    { value: 'quality', label: '🍔 Quality', description: 'Quality issue' },
    { value: 'other', label: '💬 Other', description: 'Other inquiry' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/notifications/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: order.orderId || order.id,
          customerEmail,
          customerName: order.customerName,
          message: message.trim(),
          type,
          priority,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setMessage('');
        setType('issue');
        setPriority('normal');
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 2000);
      } else {
        setError(data.message || 'Failed to send notification');
      }
    } catch (err) {
      console.error('Error sending notification:', err);
      setError('Failed to send notification. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            style={{ backdropFilter: 'blur(4px)' }}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="max-w-2xl w-full rounded-3xl overflow-hidden"
              style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}>
              
              {/* Header */}
              <div className="p-6 border-b border-white border-opacity-10 flex items-center justify-between bg-gradient-to-r"
                style={{ background: 'linear-gradient(135deg, rgba(255,107,53,0.1), rgba(247,147,30,0.05))' }}>
                <div>
                  <h2 className="text-2xl font-black text-white">Notify Admin</h2>
                  <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Order: <span style={{ color: '#FF6B35' }}>{order.orderId || order.id}</span></p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <X size={20} style={{ color: 'rgba(255,255,255,0.6)' }} />
                </motion.button>
              </div>

              {/* Content */}
              <div className="p-6">
                <AnimatePresence mode="wait">
                  {success ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center justify-center gap-4 py-12">
                      <CheckCircle size={48} style={{ color: '#10b981' }} />
                      <div>
                        <h3 className="text-xl font-black text-white">Message Sent!</h3>
                        <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Admin will review shortly</p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      onSubmit={handleSubmit}
                      className="space-y-6">
                      
                      {/* Error Message */}
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 rounded-xl flex items-start gap-3"
                          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                          <AlertCircle size={18} style={{ color: '#ef4444', marginTop: '2px' }} />
                          <p className="text-sm" style={{ color: '#ef4444' }}>{error}</p>
                        </motion.div>
                      )}

                      {/* Notification Type */}
                      <div>
                        <label className="text-sm font-bold text-white mb-3 block">What's the issue?</label>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                          {notificationTypes.map((notifType) => (
                            <motion.button
                              key={notifType.value}
                              type="button"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setType(notifType.value)}
                              className="p-3 rounded-xl text-center font-bold text-sm transition-all cursor-pointer"
                              style={{
                                background: type === notifType.value ? 'linear-gradient(135deg, #FF6B35, #F7931E)' : 'rgba(255,255,255,0.05)',
                                color: type === notifType.value ? 'white' : 'rgba(255,255,255,0.6)',
                                border: type === notifType.value ? '1px solid #FF6B35' : '1px solid rgba(255,255,255,0.1)'
                              }}>
                              {notifType.label}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Priority */}
                      <div>
                        <label className="text-sm font-bold text-white mb-3 block">Priority</label>
                        <div className="flex gap-3">
                          {['low', 'normal', 'high'].map((p) => (
                            <motion.button
                              key={p}
                              type="button"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setPriority(p)}
                              className="px-4 py-2 rounded-lg font-bold text-sm transition-all cursor-pointer capitalize"
                              style={{
                                background: priority === p ? 'linear-gradient(135deg, #FF6B35, #F7931E)' : 'rgba(255,255,255,0.05)',
                                color: priority === p ? 'white' : 'rgba(255,255,255,0.6)',
                                border: priority === p ? '1px solid #FF6B35' : '1px solid rgba(255,255,255,0.1)'
                              }}>
                              {p === 'low' && '🟢'} {p === 'normal' && '🟡'} {p === 'high' && '🔴'} {p}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Message */}
                      <div>
                        <label className="text-sm font-bold text-white mb-3 block">Your Message</label>
                        <textarea
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Describe your issue in detail..."
                          className="w-full p-4 rounded-xl resize-none text-white focus:outline-none transition-all"
                          rows="5"
                          style={{
                            background: '#0A0A0A',
                            border: '1px solid rgba(255,255,255,0.1)',
                            caretColor: '#FF6B35'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
                          onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                        />
                        <p className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                          {message.length}/500 characters
                        </p>
                      </div>

                      {/* Buttons */}
                      <div className="flex gap-3 pt-4">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={onClose}
                          className="flex-1 px-6 py-3 rounded-xl font-bold transition-all"
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'rgba(255,255,255,0.6)'
                          }}>
                          Cancel
                        </motion.button>

                        <motion.button
                          type="submit"
                          disabled={loading || !message.trim()}
                          whileHover={!loading ? { scale: 1.05, y: -2 } : {}}
                          whileTap={!loading ? { scale: 0.95 } : {}}
                          className="flex-1 px-6 py-3 rounded-xl font-black text-white disabled:opacity-60 flex items-center justify-center gap-2"
                          style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 8px 30px rgba(255,107,53,0.35)' }}>
                          {loading ? (
                            <>
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                className="w-4 h-4 rounded-full border-2"
                                style={{ borderColor: 'white', borderTopColor: 'transparent' }} />
                              Sending...
                            </>
                          ) : (
                            <>
                              <Send size={18} />
                              Send to Admin
                            </>
                          )}
                        </motion.button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default OrderNotificationModal;
