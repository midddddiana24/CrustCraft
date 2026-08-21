import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, CheckCircle, AlertTriangle, Info, ShoppingBag, User, Update } from 'lucide-react';

const NotificationCenter = ({ notifications = [], onRemove }) => {
  if (!notifications || notifications.length === 0) {
    return null;
  }

  const getNotificationStyle = (type) => {
    const styles = {
      success: { 
        bg: 'rgba(16, 185, 129, 0.15)', 
        border: '#10b981',
        icon: CheckCircle,
        color: '#10b981'
      },
      error: { 
        bg: 'rgba(239, 68, 68, 0.15)', 
        border: '#ef4444',
        icon: AlertCircle,
        color: '#ef4444'
      },
      warning: { 
        bg: 'rgba(245, 158, 11, 0.15)', 
        border: '#f59e0b',
        icon: AlertTriangle,
        color: '#f59e0b'
      },
      info: { 
        bg: 'rgba(59, 130, 246, 0.15)', 
        border: '#3b82f6',
        icon: Info,
        color: '#3b82f6'
      },
      order: { 
        bg: 'rgba(255, 107, 53, 0.15)', 
        border: '#FF6B35',
        icon: ShoppingBag,
        color: '#FF6B35'
      },
      customer: { 
        bg: 'rgba(168, 85, 247, 0.15)', 
        border: '#a855f7',
        icon: User,
        color: '#a855f7'
      },
      update: { 
        bg: 'rgba(59, 130, 246, 0.15)', 
        border: '#3b82f6',
        icon: Update,
        color: '#3b82f6'
      }
    };

    return styles[type] || styles.info;
  };

  return (
    <div 
      className="fixed top-24 right-6 z-50 max-w-md space-y-3 pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {notifications.map((notification, index) => {
          const style = getNotificationStyle(notification.type);
          const Icon = style.icon;

          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: 400 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 400 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-auto"
            >
              <div
                className="rounded-xl p-4 flex items-start gap-3 backdrop-blur-md border"
                style={{
                  background: style.bg,
                  borderColor: style.border,
                  boxShadow: `0 8px 32px rgba(0, 0, 0, 0.2)`
                }}
              >
                <Icon size={20} style={{ color: style.color, flexShrink: 0, marginTop: '2px' }} />
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium break-words">
                    {notification.message}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                    {new Date(notification.timestamp).toLocaleTimeString()}
                  </p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onRemove(notification.id)}
                  className="flex-shrink-0 p-1 rounded-lg hover:bg-white/20 transition-colors"
                  style={{ 
                    color: style.color,
                    background: 'rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <X size={16} />
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default NotificationCenter;
