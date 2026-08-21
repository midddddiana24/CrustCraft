import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  LayoutDashboard, ShoppingBag, Users, Bell, Settings, LogOut,
  Package, DollarSign, Clock, ArrowUpRight, Menu, X, Plus, Edit2, Trash2, Eye, Check,
  TrendingUp, AlertCircle, Zap, Bike, MapPin
} from 'lucide-react';
import AdminNotificationsPanel from '../components/AdminNotificationsPanel';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, logout, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // State management
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [riders, setRiders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  // Modal states
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [newItemForm, setNewItemForm] = useState({ name: '', price: '', category: '', stock: '', image: '', imageUrl: '' });
  const [newRiderForm, setNewRiderForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [searchQuery, setSearchQuery] = useState('');

  // Load data on mount and auto-refresh
  useEffect(() => {
    if (isAdmin) {
      loadAllData();
      const interval = setInterval(() => {
        loadAllData();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isAdmin]);

  // Redirect if not admin
  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
    }
  }, [isAdmin, navigate]);

  const loadAllData = async () => {
    const todayDate = new Date().toISOString().split('T')[0];

    // Every admin works from the same database-backed users, orders, and menu.
    try {
      const [usersResponse, ordersResponse, menuResponse] = await Promise.all([
        axios.get('http://localhost:5000/api/auth/users'),
        axios.get('http://localhost:5000/api/orders'),
        axios.get('http://localhost:5000/api/menu')
      ]);
      const sharedOrders = ordersResponse.data.data || [];
      setOrders(sharedOrders);
      generateSuggestions(sharedOrders);
      let sharedMenu = menuResponse.data.data || [];
      if (!sharedMenu.length) sharedMenu = (await axios.post('http://localhost:5000/api/menu/seed')).data.data || [];
      setMenuItems(sharedMenu);
      const formattedCustomers = (usersResponse.data.users || []).filter(user => user.role === 'customer').map((user, idx) => {
        const userOrders = sharedOrders.filter(o => o.customerEmail === user.email);
        return {
          id: user.id || idx + 1,
          name: user.name,
          email: user.email,
          phone: user.phone || 'N/A',
          orders: userOrders.length,
          totalSpent: userOrders.reduce((sum, o) => sum + (o.total || 0), 0),
          status: 'active',
          joinDate: user.createdAt ? user.createdAt.split('T')[0] : todayDate,
        };
      });
      setCustomers(formattedCustomers);
    } catch (err) {
      console.error('Error loading customers:', err);
    }

    // Load riders
    try {
      const response = await axios.get('http://localhost:5000/api/admin/riders');
      if (response.data.success) {
        setRiders(response.data.data);
      }
    } catch (err) {
      console.error('Error loading riders:', err);
    }

    // Load notifications
    try {
      const savedNotifications = JSON.parse(localStorage.getItem('crustburger_notifications') || '[]');
      setNotifications(savedNotifications.length > 0 ? savedNotifications : []);
    } catch (err) {
      console.error('Error loading notifications:', err);
    }
  };

  // Load all data EXCEPT orders (to preserve status updates)

  // Generate AI-like suggestions
  const generateSuggestions = (ordersList) => {
    const newSuggestions = [];

    // Suggestion 1: Pending orders
    const pendingOrders = ordersList.filter(o => o.status === 'pending');
    if (pendingOrders.length > 0) {
      newSuggestions.push({
        id: 'pending',
        type: 'alert',
        title: `${pendingOrders.length} Pending Orders`,
        message: `You have ${pendingOrders.length} orders waiting to be confirmed. Review and start preparing them.`,
        action: 'View Orders',
        tab: 'orders',
        priority: 'high'
      });
    }

    // Suggestion 2: Low stock items
    const lowStockItems = menuItems.filter(m => m.stock < 20);
    if (lowStockItems.length > 0) {
      newSuggestions.push({
        id: 'lowstock',
        type: 'warning',
        title: `${lowStockItems.length} Low Stock Items`,
        message: `Items like ${lowStockItems.map(i => i.name).join(', ')} are running low.`,
        action: 'Manage Inventory',
        tab: 'items',
        priority: 'medium'
      });
    }

    // Suggestion 3: Orders for delivery
    const deliveryOrders = ordersList.filter(o => o.orderType === 'delivery' && o.status === 'preparing');
    if (deliveryOrders.length > 0) {
      newSuggestions.push({
        id: 'delivery',
        type: 'info',
        title: `${deliveryOrders.length} Ready for Delivery`,
        message: `These orders are ready and waiting to be marked as "out for delivery".`,
        action: 'View Orders',
        tab: 'orders',
        priority: 'medium'
      });
    }

    // Suggestion 4: Revenue opportunity
    const totalRevenue = ordersList.reduce((sum, o) => sum + (o.total || 0), 0);
    if (totalRevenue > 1000) {
      newSuggestions.push({
        id: 'revenue',
        type: 'success',
        title: 'Great Revenue!',
        message: `Your store has generated ₱${totalRevenue.toLocaleString()} in total revenue. Keep it up!`,
        action: 'View Analytics',
        tab: 'dashboard',
        priority: 'low'
      });
    }

    setSuggestions(newSuggestions);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const order = orders.find(o => o.orderId === orderId);
    if (!order) return;
    
    console.log('✅ Status updated to:', newStatus);

    // Create notification for customer
    const statusMessages = {
      pending: '⏳ Order Received - Waiting for confirmation',
      confirmed: '✅ Order Confirmed - Starting preparation',
      preparing: '👨‍🍳 Being Prepared - Your order is cooking',
      out_for_delivery: '🚗 Out for Delivery - On the way to you',
      completed: '🎉 Order Completed - Enjoy your meal!',
      cancelled: '❌ Order Cancelled',
    };

    const notificationMessage = statusMessages[newStatus] || `Status updated to ${newStatus}`;

    // Create customer notification
    const customerNotification = {
      id: `notif-${Date.now()}-${Math.random()}`,
      type: 'order_status',
      orderId: orderId,
      customerEmail: order.customerEmail || order.email,
      customerName: order.customerName,
      message: notificationMessage,
      status: newStatus,
      timestamp: new Date().toISOString(),
      read: false,
    };

    try {
      await axios.patch(`http://localhost:5000/api/orders/${orderId}/status`, {
          status: newStatus,
          customerEmail: order.customerEmail,
          customerPhone: order.phone,
          customerName: order.customerName || 'Customer'
      }, { timeout: 5000 });
      const updated = orders.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o);
      setOrders(updated);
      setSelectedOrder(null);
      generateSuggestions(updated);
    } catch (err) { alert(err.response?.data?.message || 'Unable to update order status'); }
  };

  const assignRiderToOrder = async (orderId, riderId) => {
    try {
      const rider = riders.find(r => String(r.id) === String(riderId));
      if (!rider) return;

      // Update local state immediately
      const updated = orders.map(o => {
        if (o.orderId === orderId) {
          return {
            ...o,
            status: 'preparing', // Typically assigning rider means preparing or dispatching
            riderId: riderId,
            riderName: rider.name
          };
        }
        return o;
      });
      setOrders(updated);
      
      // Update the modal if it's open
      if (selectedOrder && selectedOrder.orderId === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          status: 'preparing',
          riderId: riderId,
          riderName: rider.name
        });
      }
      
      alert(`Rider ${rider.name} assigned successfully!`);

      try {
        await axios.patch(`http://localhost:5000/api/admin/orders/${orderId}/assign`, {
          riderId: riderId,
          riderName: rider.name
        });
      } catch (err) { throw err; }
    } catch (error) {
      console.error('Error assigning rider:', error);
      alert('Failed to assign rider. Please try again.');
    }
  };

  const createRider = async (e) => {
    e.preventDefault();
    if (!newRiderForm.name || !newRiderForm.email) {
      alert('Name and Email are required.');
      return;
    }
    
    try {
      const response = await axios.post('http://localhost:5000/api/admin/riders', newRiderForm);
      if (response.data.success) {
        alert('Rider created successfully!');
        setNewRiderForm({ name: '', email: '', phone: '', password: '' });
        loadAllData(); // Refresh list
      }
    } catch (error) {
      console.error('Error creating rider:', error);
      alert(error.response?.data?.error || 'Failed to create rider');
    }
  };

  const deleteOrder = async (orderId) => {
    await axios.delete(`http://localhost:5000/api/orders/${orderId}`);
    const updated = orders.filter(o => o.orderId !== orderId);
    setOrders(updated);
    generateSuggestions(updated);
  };

  const addMenuItem = async () => {
    if (newItemForm.name && newItemForm.price) {
      const newItem = {
        name: newItemForm.name,
        price: parseFloat(newItemForm.price),
        category: newItemForm.category || 'Other',
        stock: parseInt(newItemForm.stock) || 0,
        image: newItemForm.image || '🍔',
        imageUrl: newItemForm.imageUrl || '',
        status: 'active'
      };
      const response = await axios.post('http://localhost:5000/api/menu', newItem);
      const updated = [...menuItems, response.data.data];
      setMenuItems(updated);
      setNewItemForm({ name: '', price: '', category: '', stock: '', image: '', imageUrl: '' });
      generateSuggestions(orders);
    }
  };

  const loadSampleItems = async () => {
    const sampleItems = [
      // Burgers - Using local image paths with .png extension
      { id: 1, name: 'Classic Burger', price: 199, category: 'Burgers', stock: 50, image: '🍔', emoji: '🍔', calories: 520, imageUrl: '/menu-images/burgers/classic-burger.png', status: 'active' },
      { id: 2, name: 'Cheese Burger', price: 229, category: 'Burgers', stock: 45, image: '🍔', emoji: '🍔', calories: 580, imageUrl: '/menu-images/burgers/cheese-burger.png', status: 'active' },
      { id: 3, name: 'Spicy Wings', price: 249, category: 'Burgers', stock: 30, image: '🍗', emoji: '🍗', calories: 450, imageUrl: '/menu-images/burgers/spicy-wings.png', status: 'active' },
      { id: 4, name: 'Double Burger', price: 349, category: 'Burgers', stock: 25, image: '🍔', emoji: '🍔', calories: 780, imageUrl: '/menu-images/burgers/double-burger.png', status: 'active' },
      { id: 5, name: 'Bacon Burger', price: 299, category: 'Burgers', stock: 40, image: '🥓', emoji: '🥓', calories: 620, imageUrl: '/menu-images/burgers/bacon-burger.png', status: 'active' },
      // Sides
      { id: 6, name: 'Crispy Fries', price: 79, category: 'Sides', stock: 100, image: '🍟', emoji: '🍟', calories: 320, imageUrl: '/menu-images/sides/crispy-fries.png', status: 'active' },
      { id: 7, name: 'Loaded Fries', price: 129, category: 'Sides', stock: 60, image: '🍟', emoji: '🍟', calories: 480, imageUrl: '/menu-images/sides/loaded-fries.png', status: 'active' },
      { id: 8, name: 'Onion Rings', price: 99, category: 'Sides', stock: 50, image: '🧅', emoji: '🧅', calories: 350, imageUrl: '/menu-images/sides/onion-rings.png', status: 'active' },
      { id: 9, name: 'Cheese Fries', price: 119, category: 'Sides', stock: 55, image: '🧀', emoji: '🧀', calories: 420, imageUrl: '/menu-images/sides/cheese-fries.png', status: 'active' },
      // Pizza
      { id: 10, name: 'Margherita Pizza', price: 299, category: 'Pizza', stock: 35, image: '🍕', emoji: '🍕', calories: 560, imageUrl: '/menu-images/pizza/margherita-pizza.png', status: 'active' },
      { id: 11, name: 'Pepperoni Pizza', price: 349, category: 'Pizza', stock: 40, image: '🍕', emoji: '🍕', calories: 650, imageUrl: '/menu-images/pizza/pepperoni-pizza.png', status: 'active' },
      { id: 12, name: 'Veggie Pizza', price: 279, category: 'Pizza', stock: 30, image: '🫒', emoji: '🫒', calories: 480, imageUrl: '/menu-images/pizza/veggie-pizza.png', status: 'active' },
      { id: 13, name: 'BBQ Chicken Pizza', price: 379, category: 'Pizza', stock: 25, image: '🍗', emoji: '🍗', calories: 720, imageUrl: '/menu-images/pizza/bbq-chicken-pizza.png', status: 'active' },
      // Drinks
      { id: 14, name: 'Iced Tea', price: 49, category: 'Drinks', stock: 150, image: '🧋', emoji: '🧋', calories: 140, imageUrl: '/menu-images/drinks/iced-tea.png', status: 'active' },
      { id: 15, name: 'Coca Cola', price: 39, category: 'Drinks', stock: 200, image: '🥤', emoji: '🥤', calories: 210, imageUrl: '/menu-images/drinks/coca-cola.png', status: 'active' },
      { id: 16, name: 'Lemonade', price: 59, category: 'Drinks', stock: 120, image: '🍋', emoji: '🍋', calories: 160, imageUrl: '/menu-images/drinks/lemonade.png', status: 'active' },
      { id: 17, name: 'Mango Shake', price: 89, category: 'Drinks', stock: 80, image: '🥤', emoji: '🥤', calories: 280, imageUrl: '/menu-images/drinks/mango-shake.png', status: 'active' },
      { id: 18, name: 'Iced Coffee', price: 69, category: 'Drinks', stock: 100, image: '☕', emoji: '☕', calories: 120, imageUrl: '/menu-images/drinks/iced-coffee.png', status: 'active' },
    ];
    try {
      const created = await Promise.all(sampleItems.map(({ id, emoji, ...item }) => axios.post('http://localhost:5000/api/menu', item)));
      setMenuItems(created.map(response => response.data.data));
      generateSuggestions(orders);
    } catch (error) { console.error('Unable to load sample menu:', error); }
  };

  const updateMenuItem = async (id, updates) => {
    const response = await axios.patch(`http://localhost:5000/api/menu/${id}`, updates);
    setMenuItems(menuItems.map(m => m.id === id ? response.data.data : m));
    setEditingItem(null);
  };

  const deleteMenuItem = async (id) => {
    await axios.delete(`http://localhost:5000/api/menu/${id}`);
    setMenuItems(menuItems.filter(m => m.id !== id));
  };

  const markNotificationAsRead = (id) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
    localStorage.setItem('crustburger_notifications', JSON.stringify(updated));
  };

  const deleteNotification = (id) => {
    const updated = notifications.filter(n => n.id !== id);
    setNotifications(updated);
    localStorage.setItem('crustburger_notifications', JSON.stringify(updated));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={20} /> },
    { id: 'customers', label: 'Customers', icon: <Users size={20} /> },
    { id: 'riders', label: 'Riders', icon: <Bike size={20} /> },
    { id: 'items', label: 'Menu Items', icon: <Package size={20} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  const getStatusColor = (status) => {
    const colors = {
      pending: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
      confirmed: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
      preparing: { bg: 'bg-purple-500/20', text: 'text-purple-400' },
      out_for_delivery: { bg: 'bg-orange-500/20', text: 'text-orange-400' },
      completed: { bg: 'bg-green-500/20', text: 'text-green-400' },
      cancelled: { bg: 'bg-red-500/20', text: 'text-red-400' },
      active: { bg: 'bg-green-500/20', text: 'text-green-400' },
      inactive: { bg: 'bg-gray-500/20', text: 'text-gray-400' },
    };
    return colors[status] || colors.pending;
  };

  const getSuggestionIcon = (type) => {
    switch(type) {
      case 'alert': return <AlertCircle className="text-red-400" size={20} />;
      case 'warning': return <Zap className="text-yellow-400" size={20} />;
      case 'success': return <Check className="text-green-400" size={20} />;
      default: return <TrendingUp className="text-blue-400" size={20} />;
    }
  };

  const statCards = [
    { label: 'Total Customers', value: customers.length, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/20' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-orange-500', bg: 'bg-orange-500/20' },
    { label: 'Revenue', value: `₱${orders.reduce((sum, o) => sum + (o.total || 0), 0)}`, icon: DollarSign, color: 'text-amber-500', bg: 'bg-amber-500/20' },
    { label: 'Pending Orders', value: orders.filter(o => o.status === 'pending').length, icon: Clock, color: 'text-red-500', bg: 'bg-red-500/20' },
  ];

  return (
    <div className="w-screen h-screen overflow-hidden flex" style={{ background: '#0A0A0A' }}>
      {/* SIDEBAR */}
      <aside className="flex-shrink-0 bg-[#111111] border-r border-white/10 flex flex-col transition-all duration-300"
        style={{ width: sidebarOpen ? '280px' : '80px' }}>
        
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          {sidebarOpen && (
            <div>
              <h1 className="text-lg font-black text-white">CrustCraft</h1>
              <p className="text-xs text-white/40">Admin Panel</p>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <Menu size={18} className="text-white/60" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-semibold"
              style={{
                background: activeTab === tab.id ? 'rgba(255, 107, 53, 0.15)' : 'transparent',
                color: activeTab === tab.id ? '#FF6B35' : 'rgba(255,255,255,0.5)',
              }}>
              {tab.icon}
              {sidebarOpen && <span>{tab.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-white/5">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl bg-gradient-to-br from-orange-500 to-amber-500">
                👑
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-white text-sm truncate">{currentUser?.name || 'Admin'}</p>
                <p className="text-xs text-white/40">Administrator</p>
              </div>
            </div>
          ) : null}
          <button onClick={handleLogout}
            className="w-full px-4 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all"
            style={{ background: 'rgba(255, 107, 53, 0.15)', color: '#FF6B35' }}>
            <LogOut size={18} />
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">

        <div className="flex-shrink-0 bg-[#111111] border-b border-white/10 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-white capitalize">{activeTab}</h2>
            <p className="text-sm text-white/40">Admin Dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            {['orders', 'customers', 'items', 'riders'].includes(activeTab) && (
              <input type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="px-4 py-2 rounded-xl text-sm text-white focus:outline-none"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6">

          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="p-6 rounded-2xl bg-[#1A1A1A] border border-white/10">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`p-3 rounded-xl ${stat.bg}`}>
                          <Icon size={24} className={stat.color} />
                        </div>
                        <div className="flex items-center gap-1 text-xs font-bold text-green-400">
                          <ArrowUpRight size={14} /> 12%
                        </div>
                      </div>
                      <p className="text-sm text-white/50 font-medium mb-1">{stat.label}</p>
                      <p className="text-2xl font-black text-white">{stat.value}</p>
                    </div>
                  );
                })}
              </div>

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-white">📊 Suggestions</h3>
                  {suggestions.map(suggestion => (
                    <div key={suggestion.id} className={`p-4 rounded-xl border ${
                      suggestion.priority === 'high' ? 'bg-red-500/10 border-red-500/30' :
                      suggestion.priority === 'medium' ? 'bg-orange-500/10 border-orange-500/30' :
                      'bg-blue-500/10 border-blue-500/30'
                    }`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          {getSuggestionIcon(suggestion.type)}
                          <div>
                            <h4 className="font-bold text-white">{suggestion.title}</h4>
                            <p className="text-sm text-white/60 mt-1">{suggestion.message}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => setActiveTab(suggestion.tab)}
                          className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-sm whitespace-nowrap ml-4">
                          {suggestion.action}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent Orders */}
              <div className="rounded-2xl bg-[#1A1A1A] border border-white/10 overflow-hidden">
                <div className="p-6 border-b border-white/10">
                  <h3 className="text-lg font-black text-white">Recent Orders</h3>
                </div>
                <div className="divide-y divide-white/10">
                  {orders.length === 0 ? (
                    <div className="p-6 text-center text-white/50">No orders yet</div>
                  ) : (
                    orders.slice(0, 5).map((order) => (
                      <div key={order.id || order.orderId} className="p-6 flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div>
                          <p className="font-bold text-white">{order.orderId || 'N/A'}</p>
                          <p className="text-sm text-white/50">{order.customerName || 'Unknown'}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="font-bold text-white">₱{(order.total || 0).toLocaleString()}</p>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status || 'pending').bg} ${getStatusColor(order.status || 'pending').text}`}>
                            {(order.status || 'pending').replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#1A1A1A] border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/5">
                        <th className="px-6 py-4 text-left font-bold text-white">Order ID</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Customer</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Total</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Status</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Date</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.filter(o => !searchQuery || o.orderId.includes(searchQuery) || (o.customerName && o.customerName.toLowerCase().includes(searchQuery.toLowerCase()))).map((order) => (
                        <tr key={order.id || order.orderId} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4 font-semibold text-white">{order.orderId || 'N/A'}</td>
                          <td className="px-6 py-4 text-white">{order.customerName || 'Unknown'}</td>
                          <td className="px-6 py-4 font-bold text-white">₱{(order.total || 0).toLocaleString()}</td>
                          <td className="px-6 py-4">
                            <select value={order.status || 'pending'} onChange={(e) => updateOrderStatus(order.orderId, e.target.value)}
                              className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer focus:outline-none border ${getStatusColor(order.status || 'pending').bg} ${getStatusColor(order.status || 'pending').text} border-white/20 hover:border-white/40 transition-colors`}>
                              <option value="pending" className="bg-[#1A1A1A] text-white">Pending</option>
                              <option value="confirmed" className="bg-[#1A1A1A] text-white">Confirmed</option>
                              <option value="preparing" className="bg-[#1A1A1A] text-white">Preparing</option>
                              <option value="out_for_delivery" className="bg-[#1A1A1A] text-white">Out for Delivery</option>
                              <option value="completed" className="bg-[#1A1A1A] text-white">Completed</option>
                              <option value="cancelled" className="bg-[#1A1A1A] text-white">Cancelled</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-white/50">{order.createdAt || new Date().toISOString().split('T')[0]}</td>
                          <td className="px-6 py-4 flex gap-2">
                            <button onClick={() => setSelectedOrder(order)}
                              className="p-2 rounded-lg hover:bg-white/10 transition-colors text-blue-400">
                              <Eye size={16} />
                            </button>
                            <button onClick={() => deleteOrder(order.orderId)}
                              className="p-2 rounded-lg hover:bg-white/10 transition-colors text-red-400">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* CUSTOMERS TAB */}
          {activeTab === 'customers' && (
            <div className="rounded-2xl bg-[#1A1A1A] border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="px-6 py-4 text-left font-bold text-white">Name</th>
                      <th className="px-6 py-4 text-left font-bold text-white">Email</th>
                      <th className="px-6 py-4 text-left font-bold text-white">Phone</th>
                      <th className="px-6 py-4 text-left font-bold text-white">Orders</th>
                      <th className="px-6 py-4 text-left font-bold text-white">Total Spent</th>
                      <th className="px-6 py-4 text-left font-bold text-white">Status</th>
                      <th className="px-6 py-4 text-left font-bold text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.filter(c => !searchQuery || c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.email.includes(searchQuery)).map((customer) => (
                      <tr key={customer.id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">{customer.name}</td>
                        <td className="px-6 py-4 text-white">{customer.email}</td>
                        <td className="px-6 py-4 text-white">{customer.phone}</td>
                        <td className="px-6 py-4 text-white font-bold">{customer.orders}</td>
                        <td className="px-6 py-4 text-white font-bold">₱{customer.totalSpent.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(customer.status).bg} ${getStatusColor(customer.status).text}`}>
                            {customer.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button onClick={() => setSelectedCustomer(customer)}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors text-blue-400">
                            <Eye size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* RIDERS TAB */}
          {activeTab === 'riders' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-[#1A1A1A] border border-white/10 flex-1">
                <h3 className="text-lg font-black text-white mb-4">Add New Rider</h3>
                <form onSubmit={createRider} className="grid md:grid-cols-5 gap-3">
                  <input type="text" placeholder="Name *" value={newRiderForm.name} required
                    onChange={(e) => setNewRiderForm({...newRiderForm, name: e.target.value})}
                    className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                  <input type="email" placeholder="Email *" value={newRiderForm.email} required
                    onChange={(e) => setNewRiderForm({...newRiderForm, email: e.target.value})}
                    className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                  <input type="text" placeholder="Phone" value={newRiderForm.phone}
                    onChange={(e) => setNewRiderForm({...newRiderForm, phone: e.target.value})}
                    className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                  <input type="password" placeholder="Password (default: password123)" value={newRiderForm.password}
                    onChange={(e) => setNewRiderForm({...newRiderForm, password: e.target.value})}
                    className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                  <button type="submit"
                    className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold flex items-center gap-2 justify-center col-span-1 md:col-span-1">
                    <Plus size={16} /> Add Rider
                  </button>
                </form>
              </div>

              <div className="rounded-2xl bg-[#1A1A1A] border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/5">
                        <th className="px-6 py-4 text-left font-bold text-white">ID</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Name</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Email</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Phone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {riders.filter(r => !searchQuery || r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.email.includes(searchQuery)).map((rider) => (
                        <tr key={rider.id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4 font-semibold text-white">#{rider.id}</td>
                          <td className="px-6 py-4 text-white">{rider.name}</td>
                          <td className="px-6 py-4 text-white">{rider.email}</td>
                          <td className="px-6 py-4 text-white">{rider.phone || 'N/A'}</td>
                        </tr>
                      ))}
                      {riders.length === 0 && (
                        <tr>
                          <td colSpan="4" className="px-6 py-4 text-center text-white/50">No riders found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* MENU ITEMS TAB */}
          {activeTab === 'items' && (
            <div className="space-y-6">
              <div className="flex gap-3 items-center">
                <div className="p-6 rounded-2xl bg-[#1A1A1A] border border-white/10 flex-1">
                  <h3 className="text-lg font-black text-white mb-4">Add New Menu Item</h3>
                  <div className="grid md:grid-cols-5 gap-3">
                    <input type="text" placeholder="Item Name" value={newItemForm.name}
                      onChange={(e) => setNewItemForm({...newItemForm, name: e.target.value})}
                      className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                    <input type="number" placeholder="Price" value={newItemForm.price}
                      onChange={(e) => setNewItemForm({...newItemForm, price: e.target.value})}
                      className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                    <input type="text" placeholder="Category" value={newItemForm.category}
                      onChange={(e) => setNewItemForm({...newItemForm, category: e.target.value})}
                      className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                    <input type="number" placeholder="Stock" value={newItemForm.stock}
                      onChange={(e) => setNewItemForm({...newItemForm, stock: e.target.value})}
                      className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                    <input type="text" placeholder="Image URL" value={newItemForm.imageUrl}
                      onChange={(e) => setNewItemForm({...newItemForm, imageUrl: e.target.value})}
                      className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                    <button onClick={addMenuItem}
                      className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold flex items-center gap-2 justify-center col-span-1 md:col-span-2">
                      <Plus size={16} /> Add
                    </button>
                  </div>
                </div>
                <button onClick={loadSampleItems}
                  className="px-6 py-6 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold h-full flex items-center gap-2 transition-all hover:shadow-lg"
                  title="Load 18 sample items including burgers, pizza, sides & drinks">
                  <Zap size={18} />
                  <div className="text-center">
                    <div className="text-sm">Load</div>
                    <div className="text-xs">Examples</div>
                  </div>
                </button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menuItems.filter(m => !searchQuery || m.name.toLowerCase().includes(searchQuery.toLowerCase())).map((item) => (
                  <div key={item.id} className="p-6 rounded-2xl bg-[#1A1A1A] border border-white/10 hover:border-orange-500/30 transition-colors overflow-hidden">
                    <div className="mb-3 relative h-48 rounded-lg overflow-hidden bg-white/5">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                      ) : <div className="text-6xl flex items-center justify-center h-full">{item.image}</div>}
                    </div>
                    <h4 className="text-lg font-bold text-white mb-1">{item.name}</h4>
                    <p className="text-sm text-white/50 mb-3">{item.category}</p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black text-orange-500">₱{item.price}</span>
                      <span className={`text-xs font-bold ${item.stock < 20 ? 'text-red-400' : 'text-white/50'}`}>
                        Stock: {item.stock}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setEditingItem(item)}
                        className="flex-1 px-3 py-2 rounded-lg bg-blue-500/20 text-blue-400 text-sm font-bold hover:bg-blue-500/30 transition-colors flex items-center gap-2 justify-center">
                        <Edit2 size={14} /> Edit
                      </button>
                      <button onClick={() => deleteMenuItem(item.id)}
                        className="flex-1 px-3 py-2 rounded-lg bg-red-500/20 text-red-400 text-sm font-bold hover:bg-red-500/30 transition-colors flex items-center gap-2 justify-center">
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="max-w-6xl">
              <AdminNotificationsPanel />
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-[#1A1A1A] border border-white/10">
                <h3 className="text-lg font-black text-white mb-6">Store Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-white mb-2">Store Name</label>
                    <input type="text" defaultValue="CrustCraft Burgers"
                      className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-white mb-2">Store Phone</label>
                    <input type="text" defaultValue="+63 2 1234 5678"
                      className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-white mb-2">Store Email</label>
                    <input type="email" defaultValue="support@crustcraft.com"
                      className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-white mb-2">Auto-refresh Interval (seconds)</label>
                    <input type="number" defaultValue="3"
                      className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                  </div>
                  <button className="w-full px-6 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold transition-colors">
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODALS */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#1A1A1A] rounded-2xl border border-white/10 p-8 max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-black text-white">{selectedOrder.orderId}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-white/60 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="text-sm text-white/50">Customer</p>
                  <p className="text-white font-bold">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-white/50">Email</p>
                  <p className="text-white text-sm">{selectedOrder.email || selectedOrder.customerEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-white/50">Phone</p>
                  <p className="text-white text-sm">{selectedOrder.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-white/50">Date</p>
                  <p className="text-white text-sm">{selectedOrder.createdAt || 'N/A'}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-white/50 mb-2">Order Items</p>
                <div className="bg-white/5 rounded-lg p-3 border border-white/10 max-h-40 overflow-y-auto">
                  {selectedOrder.fullItems && selectedOrder.fullItems.length > 0 ? (
                    <div className="space-y-2">
                      {selectedOrder.fullItems.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm border-b border-white/10 pb-2 last:border-b-0">
                          <div className="flex-1">
                            <p className="text-white font-semibold">{item.name}</p>
                            {item.size && <p className="text-xs text-white/50">Size: {item.size}</p>}
                          </div>
                          <div className="text-right">
                            <p className="text-white">x{item.quantity}</p>
                            <p className="text-orange-400 font-bold">₱{(item.price * item.quantity).toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/50">{selectedOrder.items} items ordered</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-white/50">Address</p>
                  <p className="text-white text-sm">{selectedOrder.address || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-white/50">Order Type</p>
                  <p className="text-white text-sm">
                    <span className="capitalize">{selectedOrder.orderType || 'N/A'}</span>
                    {selectedOrder.locationLat && selectedOrder.locationLng && (
                      <span className="ml-2 text-xs text-green-400 border border-green-500/30 bg-green-500/10 px-2 py-0.5 rounded flex items-center gap-1 inline-flex">
                        <MapPin size={10} /> GPS Set
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-white/50">Total Amount</p>
                  <p className="text-2xl font-black text-orange-500">₱{(selectedOrder.total || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-white/50">Payment Method</p>
                  <p className="text-white font-bold">
                    {selectedOrder.paymentMethod === 'cod' && '💵 Cash on Delivery'}
                    {selectedOrder.paymentMethod === 'gcash' && '📱 GCash'}
                    {selectedOrder.paymentMethod === 'online_cash' && '📊 Online Cash'}
                    {!selectedOrder.paymentMethod && '💵 Cash on Delivery'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-white/50 mb-2">Change Status</p>
                  <select value={selectedOrder.status} onChange={(e) => {
                    updateOrderStatus(selectedOrder.orderId, e.target.value);
                    setSelectedOrder({...selectedOrder, status: e.target.value});
                  }}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 hover:border-white/40 transition-colors text-white text-sm focus:outline-none">
                    <option value="pending" className="bg-[#1A1A1A]">Pending</option>
                    <option value="confirmed" className="bg-[#1A1A1A]">Confirmed</option>
                    <option value="preparing" className="bg-[#1A1A1A]">Preparing</option>
                    <option value="out_for_delivery" className="bg-[#1A1A1A]">Out for Delivery</option>
                    <option value="completed" className="bg-[#1A1A1A]">Completed</option>
                    <option value="cancelled" className="bg-[#1A1A1A]">Cancelled</option>
                  </select>
                </div>
                {selectedOrder.orderType === 'delivery' && (
                  <div>
                    <p className="text-sm text-white/50 mb-2">Assigned Rider</p>
                    {selectedOrder.riderId ? (
                      <div className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-blue-400 font-bold text-sm flex items-center justify-between">
                        <span><Bike size={14} className="inline mr-2" />{selectedOrder.riderName}</span>
                      </div>
                    ) : (
                      <select onChange={(e) => {
                        if (e.target.value) assignRiderToOrder(selectedOrder.orderId, e.target.value);
                      }}
                        defaultValue=""
                        className="w-full px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 transition-colors text-sm focus:outline-none hover:bg-blue-500/20">
                        <option value="" disabled className="bg-[#1A1A1A]">Assign Rider...</option>
                        {riders.map(r => (
                          <option key={r.id} value={r.id} className="bg-[#1A1A1A]">{r.name}</option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#1A1A1A] rounded-2xl border border-white/10 p-8 max-w-md w-full max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-black text-white">{selectedCustomer.name}</h3>
              <button onClick={() => setSelectedCustomer(null)} className="text-white/60 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-3">
              <div className="border-t border-white/10 pt-3">
                <p className="text-sm text-white/50">Email</p>
                <p className="text-white text-sm">{selectedCustomer.email}</p>
              </div>
              <div>
                <p className="text-sm text-white/50">Phone</p>
                <p className="text-white text-sm">{selectedCustomer.phone}</p>
              </div>
              <div>
                <p className="text-sm text-white/50">Total Orders</p>
                <p className="text-white font-bold">{selectedCustomer.orders}</p>
              </div>
              <div>
                <p className="text-sm text-white/50">Total Spent</p>
                <p className="text-2xl font-black text-green-400">₱{selectedCustomer.totalSpent.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-white/50">Join Date</p>
                <p className="text-white text-sm">{selectedCustomer.joinDate}</p>
              </div>
              <div>
                <p className="text-sm text-white/50">Status</p>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(selectedCustomer.status).bg} ${getStatusColor(selectedCustomer.status).text}`}>
                  {selectedCustomer.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#1A1A1A] rounded-2xl border border-white/10 p-8 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-black text-white">Edit {editingItem.name}</h3>
              <button onClick={() => setEditingItem(null)} className="text-white/60 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-white mb-2">Price</label>
                <input type="number" defaultValue={editingItem.price}
                  onChange={(e) => updateMenuItem(editingItem.id, {price: parseFloat(e.target.value)})}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-white mb-2">Stock</label>
                <input type="number" defaultValue={editingItem.stock}
                  onChange={(e) => updateMenuItem(editingItem.id, {stock: parseInt(e.target.value)})}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-white mb-2">Status</label>
                <select defaultValue={editingItem.status}
                  onChange={(e) => updateMenuItem(editingItem.id, {status: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <button onClick={() => setEditingItem(null)}
                className="w-full px-4 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold transition-colors">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
