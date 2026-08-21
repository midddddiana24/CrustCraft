import { useEffect, useState, useCallback } from 'react';

let ioFunc = null;

try {
  const socketIO = require('socket.io-client');
  ioFunc = socketIO.default || socketIO;
} catch (e) {
  console.warn('socket.io-client not available in browser');
}

function useAdminSocket() {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  const addNotification = useCallback((message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [{ id, message, type, timestamp: new Date() }, ...prev].slice(0, 50));
    setTimeout(() => removeNotification(id), 5000);
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  useEffect(() => {
    if (!ioFunc) return;

    try {
      const newSocket = ioFunc('http://localhost:5000', {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });

      newSocket.on('connect', () => setIsConnected(true));
      newSocket.on('disconnect', () => setIsConnected(false));
      newSocket.on('new_order', (data) => addNotification(`New order from ${data?.customerName}`, 'order'));
      newSocket.on('order_status_update', (data) => addNotification(`Order updated`, 'update'));
      newSocket.on('new_customer', (data) => addNotification(`New customer: ${data?.name}`, 'customer'));
      newSocket.on('low_stock', () => addNotification('Low stock alert', 'warning'));

      setSocket(newSocket);
      return () => newSocket.disconnect();
    } catch (error) {
      console.error('Socket error:', error);
    }
  }, [addNotification]);

  return { socket, notifications, isConnected, addNotification, removeNotification };
}

export default useAdminSocket;
