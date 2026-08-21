import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartStore } from '../store/cartStore';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet's default icon path issues
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationPicker = ({ position, setPosition }) => {
  const map = useMap();
  React.useEffect(() => {
    if (position) {
      map.flyTo(position, map.getZoom(), { animate: true });
    }
  }, [position, map]);

  const updatePositionWithAddress = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
      const data = await response.json();
      if (data && data.address) {
        const road = data.address.road || data.address.suburb || data.address.neighbourhood || '';
        const hn = data.address.house_number ? `${data.address.house_number} ` : '';
        const address = `${hn}${road}`.trim() || (data.display_name ? data.display_name.split(',')[0] : '');
        const city = data.address.city || data.address.town || data.address.village || '';
        setPosition({ lat, lng, address, city, fromMapClick: true });
      } else {
        setPosition({ lat, lng, fromMapClick: true });
      }
    } catch (err) {
      setPosition({ lat, lng, fromMapClick: true });
    }
  };

  useMapEvents({
    click(e) {
      updatePositionWithAddress(e.latlng.lat, e.latlng.lng);
    },
  });

  return position ? (
    <Marker 
      position={[position.lat, position.lng]} 
      draggable={true}
      eventHandlers={{
        dragend: (e) => {
          const marker = e.target;
          const pos = marker.getLatLng();
          updatePositionWithAddress(pos.lat, pos.lng);
        },
      }}
    />
  ) : null;
};
import {
  ShoppingCart, User, MapPin, CreditCard, Check,
  ChevronRight, ChevronLeft, Plus, Minus, Trash2,
  Flame, Clock, Tag, Phone, Mail, Home, Building,
  Star, Sparkles, Gift, Truck, Store, X, ArrowRight,
  CheckCircle, Package, Zap
} from 'lucide-react';

// ─── CONFETTI COMPONENT ───
const Confetti = () => {
  const pieces = Array.from({ length: 80 });
  const colors = ['#FF6B35', '#F7931E', '#FFD700', '#FF4444', '#44FF88', '#4488FF', '#FF44FF'];
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((_, i) => (
        <motion.div
          key={i}
          initial={{
            x: `${Math.random() * 100}vw`,
            y: -20,
            rotate: 0,
            scale: Math.random() * 0.8 + 0.4,
            opacity: 1
          }}
          animate={{
            y: '110vh',
            rotate: Math.random() * 720 - 360,
            opacity: [1, 1, 0],
            x: `${Math.random() * 100}vw`,
          }}
          transition={{
            duration: Math.random() * 3 + 2,
            delay: Math.random() * 2,
            ease: 'easeIn',
          }}
          className="absolute w-3 h-3 rounded-sm"
          style={{ background: colors[Math.floor(Math.random() * colors.length)] }}
        />
      ))}
    </div>
  );
};

// ─── STEP INDICATOR ───
const StepIndicator = ({ currentStep, steps }) => (
  <div className="flex items-center justify-center mb-10">
    {steps.map((step, index) => (
      <React.Fragment key={index}>
        <motion.div
          animate={currentStep === index ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center"
        >
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-all duration-500"
            style={
              currentStep > index
                ? { background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', boxShadow: '0 4px 20px rgba(16,185,129,0.4)' }
                : currentStep === index
                ? { background: 'linear-gradient(135deg, #FF6B35, #F7931E)', color: 'white', boxShadow: '0 4px 20px rgba(255,107,53,0.4)' }
                : { background: '#1A1A1A', color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.08)' }
            }
          >
            {currentStep > index ? <Check size={20} /> : step.icon}
          </div>
          <div className="text-xs font-bold mt-2 text-center"
            style={{ color: currentStep >= index ? '#FF6B35' : 'rgba(255,255,255,0.3)' }}>
            {step.label}
          </div>
        </motion.div>
        {index < steps.length - 1 && (
          <div className="flex-1 h-0.5 mx-3 mb-5 rounded-full transition-all duration-500"
            style={{
              background: currentStep > index
                ? 'linear-gradient(90deg, #10b981, #FF6B35)'
                : 'rgba(255,255,255,0.06)'
            }}
          />
        )}
      </React.Fragment>
    ))}
  </div>
);

// ─── MAIN ORDER PAGE ───
const OrderPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [orderType, setOrderType] = useState('delivery');
  const [showConfetti, setShowConfetti] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [componentError, setComponentError] = useState(null);

  const promoCodes = {
    'CRUSTBURGER10': { discount: 0.10, label: '10% OFF your order!' },
    'NEWUSER20':     { discount: 0.20, label: '20% OFF for new users!' },
    'FREESHIP':      { discount: 0,    label: 'Free delivery!', freeShip: true },
    'COMBO50':       { discount: 0.50, label: '50% OFF combo deals!' },
  };

  // Cart synced from shared cartStore (filled by MenuPage → ItemModal)
  const [cartItems, setCartItems] = useState([]);
  
  useEffect(() => {
    try {
      console.log('📦 OrderPage: Initializing cart...');
      const fromStore = cartStore.getCart();
      console.log('📦 OrderPage: Cart from store:', fromStore);
      if (fromStore && fromStore.length > 0) {
        setCartItems(fromStore);
      }
      const unsub = cartStore.subscribe((updated) => {
        console.log('📦 OrderPage: Cart updated:', updated);
        setCartItems(updated);
      });
      return unsub;
    } catch (err) {
      console.error('❌ OrderPage: Error initializing cart:', err);
      setComponentError('Failed to load cart: ' + err.message);
    }
  }, []);

  const [customerDetails, setCustomerDetails] = useState({
    name: '', email: '', phone: '', address: '',
    city: '', landmark: '', notes: '', locationLat: null, locationLng: null,
  });

  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCustomerDetails(prev => ({
            ...prev,
            locationLat: position.coords.latitude,
            locationLng: position.coords.longitude,
            address: prev.address || "GPS Location Captured" 
          }));
          alert("📍 GPS Location captured successfully!");
        },
        (error) => {
          alert("❌ Error getting location. Please ensure location services are enabled.");
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  const [errors, setErrors] = useState({});

  const typingRef = useRef(false);
  const geocodeTimeoutRef = useRef(null);

  useEffect(() => {
    if (!typingRef.current) return;
    if (!customerDetails.address || customerDetails.address.length < 5) return;
    
    if (geocodeTimeoutRef.current) clearTimeout(geocodeTimeoutRef.current);

    geocodeTimeoutRef.current = setTimeout(async () => {
      typingRef.current = false;
      const query = `${customerDetails.address}${customerDetails.city ? `, ${customerDetails.city}` : ''}`;
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
        const data = await response.json();
        if (data && data.length > 0) {
          setCustomerDetails(prev => ({
            ...prev,
            locationLat: parseFloat(data[0].lat),
            locationLng: parseFloat(data[0].lon)
          }));
        }
      } catch (err) {
        console.error('Auto geocoding failed:', err);
      }
    }, 1500);

    return () => clearTimeout(geocodeTimeoutRef.current);
  }, [customerDetails.address, customerDetails.city]);

  const steps = [
    { label: 'Your Order', icon: <ShoppingCart size={18} /> },
    { label: 'Details',    icon: <User size={18} /> },
    { label: 'Delivery',   icon: <MapPin size={18} /> },
    { label: 'Review',     icon: <CreditCard size={18} /> },
  ];

  // ─── Cart calculations ───
  const subtotal     = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee  = promoApplied?.freeShip ? 0 : orderType === 'pickup' ? 0 : subtotal >= 500 ? 0 : 59;
  const discount     = promoApplied ? Math.round(subtotal * (promoApplied.discount || 0)) : 0;
  const total        = subtotal + deliveryFee - discount;

  const updateQty   = (id, size, d) => cartStore.updateQty(id, size, d);
  const removeItem = (id, size) => { cartStore.removeItem(id, size); };

  // ─── Promo handler ───
  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (promoCodes[code]) {
      setPromoApplied(promoCodes[code]);
      setPromoError('');
    } else {
      setPromoApplied(null);
      setPromoError('Invalid promo code. Try: CRUSTBURGER10');
    }
  };

  // ─── Validation ───
  const validateStep = (step) => {
    const e = {};
    if (step === 0 && cartItems.length === 0) e.cart = 'Add at least one item!';
    if (step === 1) {
      if (!customerDetails.name.trim())  e.name  = 'Name is required';
      if (!customerDetails.email.trim()) e.email = 'Email is required';
      if (!customerDetails.phone.trim()) e.phone = 'Phone is required';
    }
    if (step === 2 && orderType === 'delivery') {
      if (!customerDetails.address.trim()) e.address = 'Address is required';
      if (!customerDetails.city.trim())    e.city    = 'City is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => { if (validateStep(currentStep)) setCurrentStep(s => s + 1); };
  const prevStep = () => setCurrentStep(s => s - 1);

  // ─── ERROR FALLBACK UI ───
  if (componentError) {
    return (
      <div style={{ background: '#0A0A0A', minHeight: '100vh' }} className="flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-7xl mb-6">⚠️</div>
          <h1 className="text-3xl font-black text-white mb-3">Something Went Wrong</h1>
          <p className="text-lg mb-6" style={{ color: 'rgba(255,255,255,0.6)' }}>{componentError}</p>
          <a href="/menu">
            <button className="px-8 py-4 rounded-2xl font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
              Return to Menu
            </button>
          </a>
        </div>
      </div>
    );
  }

  // ─── Place Order ───
  const placeOrder = async () => {
    try {
      setLoading(true);
      console.log('🔔 placeOrder: Starting...');

      // Validate cart
      if (!cartItems || cartItems.length === 0) {
        alert('Cart is empty! Add items before placing an order.');
        setLoading(false);
        return;
      }

      console.log('✅ placeOrder: Cart valid, items:', cartItems.length);

      // Validate customer details
      if (!customerDetails.name || !customerDetails.email || !customerDetails.phone) {
        alert('Please fill in all required customer details!');
        setLoading(false);
        return;
      }

      // Validate delivery address if delivery
      if (orderType === 'delivery' && !customerDetails.address) {
        alert('Please enter your delivery address!');
        setLoading(false);
        return;
      }

      const now = new Date();
      const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD format

      // Create order object - MUST MATCH AdminDashboard expectations
      const newOrder = {
        id: Date.now(),
        orderId: `ORD-${Date.now().toString().slice(-6)}`,
        customerName: customerDetails.name,
        customerEmail: customerDetails.email,
        email: customerDetails.email,
        phone: customerDetails.phone || 'N/A',
        total: Math.round(total),
        status: 'pending',
        items: cartItems.length,
        fullItems: JSON.parse(JSON.stringify(cartItems)), // Deep copy to avoid reference issues
        orderType: orderType,
        paymentMethod: paymentMethod,
        address: customerDetails.address || 'Pickup',
        city: customerDetails.city || 'N/A',
        locationLat: customerDetails.locationLat,
        locationLng: customerDetails.locationLng,
        estimatedTime: orderType === 'pickup' ? '15-20 mins' : '30-45 mins',
        createdAt: dateStr,
      };

      // The database is authoritative. A failed API request must not create a browser-only order.
      const response = await axios.post('http://localhost:5000/api/orders/create', newOrder, { timeout: 10000 });
      if (!response.data?.success) throw new Error(response.data?.message || 'Failed to save order');

      // Set placed order for success screen
      setPlacedOrder(newOrder);
      
      // Clear cart and show success
      cartStore.clearCart();
      setOrderPlaced(true);
      setShowConfetti(true);
      console.log('🎉 placeOrder: Success! Order ID:', newOrder.orderId);
      
      setTimeout(() => setShowConfetti(false), 5000);

      // Auto-redirect after 5 seconds
      setTimeout(() => {
        navigate('/');
      }, 5000);

    } catch (error) {
      console.error('❌ placeOrder: FAILED:', error);
      setComponentError('Order failed: ' + error.message);
      alert('Failed to place order: ' + error.message);
      setLoading(false);
    }
  };

  // ─── SUCCESS SCREEN ───
  if (orderPlaced && placedOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-12"
        style={{ background: '#0A0A0A' }}>
        {showConfetti && <Confetti />}

        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 200 }}
          className="w-full max-w-lg text-center"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
            className="w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-8"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 0 60px rgba(16,185,129,0.5)' }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.5, type: 'spring' }}
            >
              <CheckCircle size={64} className="text-white" />
            </motion.div>
          </motion.div>

          {/* Animated Food */}
          <motion.div
            animate={{ y: [0, -15, 0], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-8xl mb-6"
          >
            {placedOrder.fullItems?.[0]?.emoji || '🍕'}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-5xl font-black text-white mb-3"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Order Confirmed! 🎉
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xl mb-8"
            style={{ color: 'rgba(255,255,255,0.5)' }}
          >
            Your food is being prepared with love!
          </motion.p>

          {/* Order Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="rounded-3xl p-6 mb-6 text-left"
            style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="flex items-center justify-between mb-5 pb-4"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <div className="text-xs font-bold mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>ORDER ID</div>
                <div className="text-2xl font-black" style={{ color: '#FF6B35' }}>
                  {placedOrder.orderId}
                </div>
              </div>
              <div className="px-4 py-2 rounded-xl text-sm font-bold"
                style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}>
                ✅ Confirmed
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-xs mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>CUSTOMER</div>
                <div className="text-white font-bold">{placedOrder.customerName || 'Customer'}</div>
              </div>
              <div>
                <div className="text-xs mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>ORDER TYPE</div>
                <div className="text-white font-bold capitalize flex items-center gap-2">
                  {orderType === 'delivery' ? <Truck size={14} style={{ color: '#FF6B35' }} /> : <Store size={14} style={{ color: '#FF6B35' }} />}
                  {orderType}
                </div>
              </div>
              <div>
                <div className="text-xs mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>TOTAL PAID</div>
                <div className="text-xl font-black" style={{ color: '#FF6B35' }}>
                  ₱{total.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>EST. TIME</div>
                <div className="text-white font-bold flex items-center gap-1">
                  <Clock size={14} style={{ color: '#FF6B35' }} />
                  {placedOrder.estimatedTime}
                </div>
              </div>
            </div>

            {/* Items */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} className="pt-4">
              <div className="text-xs font-bold mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>ITEMS ORDERED ({placedOrder.items})</div>
              {placedOrder.fullItems?.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{item.emoji}</span>
                    <div>
                      <div className="text-white font-semibold text-sm">{item.name}</div>
                      <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                        {item.size} · x{item.quantity}
                      </div>
                    </div>
                  </div>
                  <div className="font-bold" style={{ color: '#FF6B35' }}>
                    ₱{(item.price * item.quantity).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Status Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="rounded-3xl p-6 mb-8"
            style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="text-sm font-bold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>
              ORDER STATUS
            </div>
            {[
              { label: 'Order Received',    done: true,  active: false, icon: '✅' },
              { label: 'Preparing',         done: false, active: true,  icon: '👨‍🍳' },
              { label: orderType === 'delivery' ? 'Out for Delivery' : 'Ready for Pickup', done: false, active: false, icon: orderType === 'delivery' ? '🚗' : '🏪' },
              { label: orderType === 'delivery' ? 'Delivered!'       : 'Picked Up!',       done: false, active: false, icon: '🎉' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-4 py-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                  style={s.done
                    ? { background: 'rgba(16,185,129,0.2)' }
                    : s.active
                    ? { background: 'rgba(255,107,53,0.2)' }
                    : { background: 'rgba(255,255,255,0.04)' }
                  }>
                  {s.icon}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm"
                    style={{ color: s.done ? '#10b981' : s.active ? '#FF6B35' : 'rgba(255,255,255,0.3)' }}>
                    {s.label}
                  </div>
                  {s.active && (
                    <motion.div
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="text-xs mt-0.5"
                      style={{ color: 'rgba(255,107,53,0.7)' }}>
                      In progress...
                    </motion.div>
                  )}
                </div>
                {s.done && <Check size={16} style={{ color: '#10b981' }} />}
                {s.active && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 rounded-full border-2"
                    style={{ borderColor: '#FF6B35', borderTopColor: 'transparent' }}
                  />
                )}
              </div>
            ))}
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex gap-4"
          >
            <button
              onClick={() => { setOrderPlaced(false); setPlacedOrder(null); setCurrentStep(0); }}
              className="flex-1 py-4 rounded-2xl font-bold text-white border-2 transition-all hover:border-primary"
              style={{ border: '2px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)' }}
            >
              New Order
            </button>
            <a href="/track" className="flex-1">
              <button
                className="w-full py-4 rounded-2xl font-black text-white flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 8px 30px rgba(255,107,53,0.35)' }}
              >
                <Package size={20} />
                Track Order
              </button>
            </a>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // ─── MAIN ORDER FORM ───
  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh' }}>

      {/* Header */}
      <div className="relative py-16 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a0f0a 50%, #0A0A0A 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,107,53,0.4) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,107,53,0.4) 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
            style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)' }}
          >
            <Flame size={14} style={{ color: '#FF6B35' }} />
            <span className="text-sm font-bold" style={{ color: '#FF6B35' }}>
              Fast & Easy Ordering
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-7xl font-black text-white mb-4"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Place Your
            <span style={{
              background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'block'
            }}>
              Order
            </span>
          </motion.h1>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10 max-w-5xl">

        {/* Step Indicator */}
        <StepIndicator currentStep={currentStep} steps={steps} />

        <div className="grid lg:grid-cols-3 gap-8">

          {/* ─── LEFT: FORM STEPS ─── */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">

              {/* ══ STEP 0: YOUR ORDER ══ */}
              {currentStep === 0 && (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  className="rounded-3xl p-8"
                  style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <h2 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Your Order 🛒
                  </h2>
                  <p className="mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    Review and customize your items
                  </p>

                  {cartItems.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="text-7xl mb-4">🛒</div>
                      <p className="text-xl font-bold text-white mb-2">Your cart is empty!</p>
                      <p style={{ color: 'rgba(255,255,255,0.4)' }} className="mb-6">Add items from the menu</p>
                      <a href="/menu">
                        <button className="px-8 py-4 rounded-2xl font-bold text-white"
                          style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                          Browse Menu
                        </button>
                      </a>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cartItems.map(item => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="flex items-center gap-5 p-5 rounded-2xl group"
                          style={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.06)' }}
                        >
                          <div className="text-5xl flex-shrink-0"
                            style={{ filter: 'drop-shadow(0 4px 12px rgba(255,107,53,0.3))' }}>
                            {item.emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-black text-white text-lg">{item.name}</div>
                            <div className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                              {item.size}
                              {item.crust !== '-' && ` · ${item.crust}`}
                              {item.toppings.length > 0 && ` · ${item.toppings.join(', ')}`}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                              style={{ background: '#222222' }}>
                              <motion.button whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}
                                onClick={() => updateQty(item.id, item.size, -1)}
                                className="w-6 h-6 rounded-full flex items-center justify-center transition-all"
                                style={{ background: 'rgba(255,107,53,0.2)', color: '#FF6B35' }}>
                                <Minus size={12} />
                              </motion.button>
                              <span className="font-black text-white w-5 text-center">{item.quantity}</span>
                              <motion.button whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}
                                onClick={() => updateQty(item.id, item.size, 1)}
                                className="w-6 h-6 rounded-full flex items-center justify-center"
                                style={{ background: 'rgba(255,107,53,0.2)', color: '#FF6B35' }}>
                                <Plus size={12} />
                              </motion.button>
                            </div>
                            <div className="text-right w-20">
                              <div className="font-black" style={{ color: '#FF6B35' }}>
                                ₱{(item.price * item.quantity).toLocaleString()}
                              </div>
                              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
                                ₱{item.price} each
                              </div>
                            </div>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => removeItem(item.id, item.size)}
                              className="w-8 h-8 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>
                              <Trash2 size={14} />
                            </motion.button>
                          </div>
                        </motion.div>
                      ))}

                      {/* Add More */}
                      <a href="/menu">
                        <motion.div
                          whileHover={{ scale: 1.01 }}
                          className="flex items-center justify-center gap-3 p-5 rounded-2xl cursor-pointer transition-all"
                          style={{ border: '2px dashed rgba(255,107,53,0.3)', color: 'rgba(255,107,53,0.7)' }}
                        >
                          <Plus size={20} />
                          <span className="font-bold">Add More Items</span>
                        </motion.div>
                      </a>

                      {errors.cart && (
                        <p className="text-sm font-bold" style={{ color: '#ef4444' }}>{errors.cart}</p>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ══ STEP 1: CUSTOMER DETAILS ══ */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  className="rounded-3xl p-8"
                  style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <h2 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Your Details 👤
                  </h2>
                  <p className="mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    Tell us who you are
                  </p>

                  <div className="space-y-5">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-bold mb-2 text-white">Full Name *</label>
                      <div className="relative">
                        <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2"
                          style={{ color: 'rgba(255,255,255,0.3)' }} />
                        <input
                          type="text"
                          placeholder="Juan Dela Cruz"
                          value={customerDetails.name}
                          onChange={e => setCustomerDetails(p => ({ ...p, name: e.target.value }))}
                          className="w-full pl-12 pr-4 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
                          style={{
                            background: '#1A1A1A',
                            border: `2px solid ${errors.name ? '#ef4444' : 'rgba(255,255,255,0.06)'}`,
                            caretColor: '#FF6B35'
                          }}
                          onFocus={e => e.target.style.borderColor = '#FF6B35'}
                          onBlur={e => e.target.style.borderColor = errors.name ? '#ef4444' : 'rgba(255,255,255,0.06)'}
                        />
                      </div>
                      {errors.name && <p className="text-xs mt-1.5 font-semibold" style={{ color: '#ef4444' }}>{errors.name}</p>}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-bold mb-2 text-white">Email Address *</label>
                      <div className="relative">
                        <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2"
                          style={{ color: 'rgba(255,255,255,0.3)' }} />
                        <input
                          type="email"
                          placeholder="juan@email.com"
                          value={customerDetails.email}
                          onChange={e => setCustomerDetails(p => ({ ...p, email: e.target.value }))}
                          className="w-full pl-12 pr-4 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
                          style={{
                            background: '#1A1A1A',
                            border: `2px solid ${errors.email ? '#ef4444' : 'rgba(255,255,255,0.06)'}`,
                            caretColor: '#FF6B35'
                          }}
                          onFocus={e => e.target.style.borderColor = '#FF6B35'}
                          onBlur={e => e.target.style.borderColor = errors.email ? '#ef4444' : 'rgba(255,255,255,0.06)'}
                        />
                      </div>
                      {errors.email && <p className="text-xs mt-1.5 font-semibold" style={{ color: '#ef4444' }}>{errors.email}</p>}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-bold mb-2 text-white">Phone Number *</label>
                      <div className="relative">
                        <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2"
                          style={{ color: 'rgba(255,255,255,0.3)' }} />
                        <input
                          type="tel"
                          placeholder="+63 917 123 4567"
                          value={customerDetails.phone}
                          onChange={e => setCustomerDetails(p => ({ ...p, phone: e.target.value }))}
                          className="w-full pl-12 pr-4 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
                          style={{
                            background: '#1A1A1A',
                            border: `2px solid ${errors.phone ? '#ef4444' : 'rgba(255,255,255,0.06)'}`,
                            caretColor: '#FF6B35'
                          }}
                          onFocus={e => e.target.style.borderColor = '#FF6B35'}
                          onBlur={e => e.target.style.borderColor = errors.phone ? '#ef4444' : 'rgba(255,255,255,0.06)'}
                        />
                      </div>
                      {errors.phone && <p className="text-xs mt-1.5 font-semibold" style={{ color: '#ef4444' }}>{errors.phone}</p>}
                    </div>

                    {/* Special Notes */}
                    <div>
                      <label className="block text-sm font-bold mb-2 text-white">Special Instructions
                        <span className="font-normal ml-1" style={{ color: 'rgba(255,255,255,0.3)' }}>(Optional)</span>
                      </label>
                      <textarea
                        placeholder="Allergies, preferences, special requests..."
                        rows={3}
                        value={customerDetails.notes}
                        onChange={e => setCustomerDetails(p => ({ ...p, notes: e.target.value }))}
                        className="w-full px-5 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all resize-none"
                        style={{
                          background: '#1A1A1A',
                          border: '2px solid rgba(255,255,255,0.06)',
                          caretColor: '#FF6B35'
                        }}
                        onFocus={e => e.target.style.borderColor = '#FF6B35'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ══ STEP 2: DELIVERY ══ */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  className="rounded-3xl p-8"
                  style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <h2 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Delivery Details 📍
                  </h2>
                  <p className="mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    Where should we bring your order?
                  </p>

                  {/* Delivery / Pickup Toggle */}
                  <div className="flex gap-3 mb-8 p-1.5 rounded-2xl"
                    style={{ background: '#1A1A1A' }}>
                    {[
                      { id: 'delivery', label: 'Delivery 🚗', desc: 'Delivered to your door' },
                      { id: 'pickup',   label: 'Pickup 🏪',   desc: 'Ready in 15 mins' },
                    ].map(opt => (
                      <button
                        key={opt.id}
                        onClick={() => setOrderType(opt.id)}
                        className="flex-1 py-4 rounded-xl font-bold text-sm transition-all duration-300"
                        style={orderType === opt.id ? {
                          background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                          color: 'white',
                          boxShadow: '0 4px 20px rgba(255,107,53,0.35)'
                        } : {
                          color: 'rgba(255,255,255,0.5)'
                        }}
                      >
                        {opt.label}
                        <div className="text-xs font-normal mt-0.5 opacity-80">{opt.desc}</div>
                      </button>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    {orderType === 'delivery' ? (
                      <motion.div
                        key="delivery-form"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-5"
                      >
                        {/* Address */}
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-bold text-white">Street Address *</label>
                            <button 
                              type="button" 
                              onClick={detectLocation}
                              className="text-xs font-bold text-[#FF6B35] flex items-center gap-1 hover:text-[#F7931E]"
                            >
                              <MapPin size={12} /> Use My Location
                            </button>
                          </div>
                          <div className="relative">
                            <Home size={18} className="absolute left-4 top-1/2 -translate-y-1/2"
                              style={{ color: 'rgba(255,255,255,0.3)' }} />
                            <input
                              type="text"
                              placeholder="123 Ayala Avenue, Unit 4B"
                              value={customerDetails.address}
                              onChange={e => {
                                typingRef.current = true;
                                setCustomerDetails(p => ({ ...p, address: e.target.value }));
                              }}
                              className="w-full pl-12 pr-4 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
                              style={{
                                background: '#1A1A1A',
                                border: `2px solid ${errors.address ? '#ef4444' : 'rgba(255,255,255,0.06)'}`,
                                caretColor: '#FF6B35'
                              }}
                              onFocus={e => e.target.style.borderColor = '#FF6B35'}
                              onBlur={e => e.target.style.borderColor = errors.address ? '#ef4444' : 'rgba(255,255,255,0.06)'}
                            />
                          </div>
                          {errors.address && <p className="text-xs mt-1.5 font-semibold" style={{ color: '#ef4444' }}>{errors.address}</p>}
                        </div>

                        {/* City */}
                        <div>
                          <label className="block text-sm font-bold mb-2 text-white">City *</label>
                          <div className="relative">
                            <Building size={18} className="absolute left-4 top-1/2 -translate-y-1/2"
                              style={{ color: 'rgba(255,255,255,0.3)' }} />
                            <input
                              type="text"
                              placeholder="Makati City"
                              value={customerDetails.city}
                              onChange={e => {
                                typingRef.current = true;
                                setCustomerDetails(p => ({ ...p, city: e.target.value }));
                              }}
                              className="w-full pl-12 pr-4 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
                              style={{
                                background: '#1A1A1A',
                                border: `2px solid ${errors.city ? '#ef4444' : 'rgba(255,255,255,0.06)'}`,
                                caretColor: '#FF6B35'
                              }}
                              onFocus={e => e.target.style.borderColor = '#FF6B35'}
                              onBlur={e => e.target.style.borderColor = errors.city ? '#ef4444' : 'rgba(255,255,255,0.06)'}
                            />
                          </div>
                          {errors.city && <p className="text-xs mt-1.5 font-semibold" style={{ color: '#ef4444' }}>{errors.city}</p>}
                        </div>

                        {/* Landmark */}
                        <div>
                          <label className="block text-sm font-bold mb-2 text-white">
                            Landmark
                            <span className="font-normal ml-1" style={{ color: 'rgba(255,255,255,0.3)' }}>(Optional)</span>
                          </label>
                          <div className="relative">
                            <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2"
                              style={{ color: 'rgba(255,255,255,0.3)' }} />
                            <input
                              type="text"
                              placeholder="Near SM Makati, beside 7-Eleven..."
                              value={customerDetails.landmark}
                              onChange={e => setCustomerDetails(p => ({ ...p, landmark: e.target.value }))}
                              className="w-full pl-12 pr-4 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
                              style={{
                                background: '#1A1A1A',
                                border: '2px solid rgba(255,255,255,0.06)',
                                caretColor: '#FF6B35'
                              }}
                              onFocus={e => e.target.style.borderColor = '#FF6B35'}
                              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
                            />
                          </div>
                        </div>

                        {/* Interactive Map */}
                        <div className="rounded-2xl overflow-hidden relative"
                          style={{ height: '300px', background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.06)', zIndex: 1 }}>
                          <MapContainer 
                            center={
                              customerDetails.locationLat 
                              ? [customerDetails.locationLat, customerDetails.locationLng] 
                              : [14.5547, 121.0244]
                            } 
                            zoom={15} 
                            style={{ height: '100%', width: '100%' }}
                          >
                            <>
                              <TileLayer
                                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                              />
                              <LocationPicker 
                                position={
                                  customerDetails.locationLat 
                                  ? { lat: customerDetails.locationLat, lng: customerDetails.locationLng } 
                                  : null
                                }
                                setPosition={(pos) => {
                                  typingRef.current = false;
                                  setCustomerDetails(prev => ({
                                    ...prev,
                                    locationLat: pos.lat,
                                    locationLng: pos.lng,
                                    ...(pos.fromMapClick && pos.address && { address: pos.address }),
                                    ...(pos.fromMapClick && pos.city && { city: pos.city })
                                  }));
                                }}
                              />
                            </>
                          </MapContainer>
                          {!customerDetails.locationLat && (
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] px-4 py-2 rounded-xl text-sm font-bold shadow-xl text-center"
                              style={{ background: 'rgba(255,107,53,0.9)', color: 'white', backdropFilter: 'blur(4px)', width: 'max-content' }}>
                              Click map to set exact location
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="pickup-info"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="rounded-2xl p-6"
                        style={{ background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.2)' }}
                      >
                        <div className="text-center">
                          <div className="text-6xl mb-4">🏪</div>
                          <h3 className="text-2xl font-black text-white mb-2">Pick Up at Store</h3>
                          <p style={{ color: 'rgba(255,255,255,0.6)' }} className="mb-6">
                            Your order will be ready in <span style={{ color: '#FF6B35' }} className="font-black">15-20 minutes</span>
                          </p>
                          <div className="p-4 rounded-xl text-left"
                            style={{ background: '#1A1A1A' }}>
                            <div className="flex items-start gap-3">
                              <MapPin size={20} style={{ color: '#FF6B35' }} className="mt-0.5 flex-shrink-0" />
                              <div>
                                <div className="font-black text-white">CrustBurger - Main Branch</div>
                                <div style={{ color: 'rgba(255,255,255,0.5)' }} className="text-sm">
                                  123 Ayala Avenue, Makati City
                                </div>
                                <div className="mt-2 flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                  <span className="text-green-400 text-xs font-bold">Open Now · Until 11PM</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* ══ STEP 3: REVIEW & PAY ══ */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  className="rounded-3xl p-8"
                  style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <h2 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Review Order ✅
                  </h2>
                  <p className="mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    Everything look good? Place your order!
                  </p>

                  {/* Summary Sections */}
                  {[
                    {
                      title: 'Customer', icon: <User size={16} />, items: [
                        { label: 'Name',  value: customerDetails.name },
                        { label: 'Email', value: customerDetails.email },
                        { label: 'Phone', value: customerDetails.phone },
                      ]
                    },
                    {
                      title: orderType === 'delivery' ? 'Delivery Address' : 'Pickup', icon: <MapPin size={16} />,
                      items: orderType === 'delivery' ? [
                        { label: 'Address',  value: customerDetails.address },
                        { label: 'City',     value: customerDetails.city },
                        { label: 'Landmark', value: customerDetails.landmark || '—' },
                      ] : [
                        { label: 'Branch', value: 'CrustBurger - Main Branch' },
                        { label: 'Ready In', value: '15-20 minutes' },
                      ]
                    },
                  ].map((section, si) => (
                    <div key={si} className="rounded-2xl p-5 mb-4"
                      style={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex items-center gap-2 mb-4"
                        style={{ color: '#FF6B35' }}>
                        {section.icon}
                        <span className="font-black text-sm uppercase tracking-wider">{section.title}</span>
                      </div>
                      <div className="space-y-2">
                        {section.items.map((item, ii) => (
                          <div key={ii} className="flex justify-between items-center">
                            <span className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>{item.label}</span>
                            <span className="text-sm font-semibold text-white">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Promo Code */}
                  <div className="rounded-2xl p-5 mb-4"
                    style={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center gap-2 mb-4" style={{ color: '#F7931E' }}>
                      <Tag size={16} />
                      <span className="font-black text-sm uppercase tracking-wider">Promo Code</span>
                    </div>
                    {promoApplied ? (
                      <motion.div
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        className="flex items-center justify-between p-3 rounded-xl"
                        style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}
                      >
                        <div className="flex items-center gap-2">
                          <Gift size={18} style={{ color: '#10b981' }} />
                          <div>
                            <div className="font-black text-sm" style={{ color: '#10b981' }}>
                              {promoCode.toUpperCase()}
                            </div>
                            <div className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>
                              {promoApplied.label}
                            </div>
                          </div>
                        </div>
                        <button onClick={() => { setPromoApplied(null); setPromoCode(''); }}
                          style={{ color: 'rgba(255,255,255,0.4)' }}>
                          <X size={16} />
                        </button>
                      </motion.div>
                    ) : (
                      <div className="flex gap-3">
                        <input
                          type="text"
                          placeholder="Enter promo code..."
                          value={promoCode}
                          onChange={e => setPromoCode(e.target.value.toUpperCase())}
                          className="flex-1 px-4 py-3 rounded-xl text-white font-bold focus:outline-none text-sm tracking-widest"
                          style={{ background: '#222222', border: '1px solid rgba(255,255,255,0.06)', caretColor: '#FF6B35' }}
                          onFocus={e => e.target.style.borderColor = '#FF6B35'}
                          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
                        />
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={applyPromo}
                          className="px-6 py-3 rounded-xl font-bold text-sm text-white"
                          style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}
                        >
                          Apply
                        </motion.button>
                      </div>
                    )}
                    {promoError && (
                      <p className="text-xs mt-2 font-semibold" style={{ color: '#ef4444' }}>{promoError}</p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {['CRUSTBURGER10', 'NEWUSER20', 'FREESHIP'].map(code => (
                        <button key={code}
                          onClick={() => setPromoCode(code)}
                          className="px-3 py-1 rounded-lg text-xs font-bold transition-all"
                          style={{ background: 'rgba(255,107,53,0.1)', color: 'rgba(255,107,53,0.7)', border: '1px solid rgba(255,107,53,0.2)' }}>
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="rounded-2xl p-5"
                    style={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center gap-2 mb-4" style={{ color: '#FF6B35' }}>
                      <CreditCard size={16} />
                      <span className="font-black text-sm uppercase tracking-wider">Payment Method</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'cod',          label: 'Cash on Delivery', emoji: '💵', desc: 'Pay when delivered' },
                        { id: 'gcash',        label: 'GCash',            emoji: '📱', desc: 'Mobile payment' },
                        { id: 'online_cash',  label: 'Online Cash',      emoji: '💳', desc: 'Bank transfer' },
                      ].map(method => (
                        <motion.div key={method.id}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setPaymentMethod(method.id)}
                          className="p-4 rounded-xl cursor-pointer transition-all"
                          style={{
                            background: method.id === paymentMethod ? 'rgba(255,107,53,0.15)' : '#222222',
                            border: method.id === paymentMethod ? '2px solid rgba(255,107,53,0.5)' : '2px solid rgba(255,255,255,0.06)'
                          }}>
                          <div className="text-2xl mb-2">{method.emoji}</div>
                          <div className="font-bold text-white text-sm">{method.label}</div>
                          <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{method.desc}</div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Payment Instructions for GCASH or ONLINE CASH */}
                    {(paymentMethod === 'gcash' || paymentMethod === 'online_cash') && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-4 rounded-xl"
                        style={{ background: 'rgba(16,185,129,0.1)', border: '2px solid rgba(16,185,129,0.3)' }}>
                        <div className="flex gap-3">
                          <div className="text-2xl">📱</div>
                          <div>
                            <p className="font-black text-white text-sm mb-2">
                              {paymentMethod === 'gcash' ? 'GCash Payment' : 'Online Cash Payment'}
                            </p>
                            <p className="text-xs text-white leading-relaxed mb-3">
                              {paymentMethod === 'gcash' 
                                ? 'Send payment to the assigned GCash account after order confirmation. Your order will be prepared once payment is verified.'
                                : 'Transfer payment to our bank account after order confirmation. Your order will be prepared once payment is verified.'}
                            </p>
                            <div className="bg-black bg-opacity-40 p-3 rounded-lg">
                              <p className="text-xs font-bold text-white mb-1">Account Details:</p>
                              <p className="text-xs text-gray-300">
                                {paymentMethod === 'gcash' 
                                  ? '-Account-: 0917-XXXX-XXXX  (Provided after confirmation)'
                                  : 'Bank Name: BDO Unibank  |  Account: 012XXXXXXXX (Provided after confirmation)'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-6">
              {currentStep > 0 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={prevStep}
                  className="flex-1 py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 transition-all"
                  style={{ border: '2px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)' }}
                >
                  <ChevronLeft size={20} />
                  Back
                </motion.button>
              )}

              {currentStep < steps.length - 1 ? (
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={nextStep}
                  className="flex-1 py-4 rounded-2xl font-black text-white flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 8px 30px rgba(255,107,53,0.35)' }}
                >
                  Continue
                  <ChevronRight size={20} />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={placeOrder}
                  disabled={loading}
                  className="flex-1 py-4 rounded-2xl font-black text-white flex items-center justify-center gap-2 disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 8px 30px rgba(255,107,53,0.35)' }}
                >
                  {loading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-5 h-5 rounded-full border-2"
                        style={{ borderColor: 'white', borderTopColor: 'transparent' }}
                      />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <Zap size={20} />
                      Place Order · ₱{total.toLocaleString()}
                    </>
                  )}
                </motion.button>
              )}
            </div>
          </div>

          {/* ─── RIGHT: ORDER SUMMARY ─── */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="rounded-3xl p-6"
                style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="text-xl font-black text-white mb-5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  Order Summary
                </h3>

                {/* Items */}
                <div className="space-y-3 mb-5">
                  {cartItems.map(item => (
                    <div key={item.id} className="flex items-center gap-3">
                      <span className="text-2xl">{item.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-white truncate">{item.name}</div>
                        <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                          x{item.quantity}
                        </div>
                      </div>
                      <div className="text-sm font-black flex-shrink-0" style={{ color: '#FF6B35' }}>
                        ₱{(item.price * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="h-px mb-5" style={{ background: 'rgba(255,255,255,0.06)' }} />

                {/* Price Breakdown */}
                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'rgba(255,255,255,0.5)' }}>Subtotal</span>
                    <span className="font-semibold text-white">₱{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'rgba(255,255,255,0.5)' }}>
                      {orderType === 'pickup' ? 'Pickup' : 'Delivery Fee'}
                    </span>
                    <span className="font-semibold" style={{ color: deliveryFee === 0 ? '#10b981' : 'white' }}>
                      {deliveryFee === 0 ? 'FREE' : `₱${deliveryFee}`}
                    </span>
                  </div>
                  {discount > 0 && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex justify-between text-sm"
                    >
                      <span style={{ color: '#10b981' }}>Promo Discount</span>
                      <span className="font-semibold" style={{ color: '#10b981' }}>-₱{discount.toLocaleString()}</span>
                    </motion.div>
                  )}
                  {subtotal < 500 && orderType === 'delivery' && !promoApplied?.freeShip && (
                    <div className="text-xs p-3 rounded-xl"
                      style={{ background: 'rgba(247,147,30,0.1)', color: 'rgba(255,200,100,0.8)', border: '1px solid rgba(247,147,30,0.2)' }}>
                      Add ₱{(500 - subtotal).toLocaleString()} more for FREE delivery!
                    </div>
                  )}
                </div>

                <div className="h-px mb-5" style={{ background: 'rgba(255,255,255,0.06)' }} />

                <div className="flex justify-between items-center mb-6">
                  <span className="font-black text-white text-lg">Total</span>
                  <motion.span
                    key={total}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    className="text-3xl font-black"
                    style={{ color: '#FF6B35' }}
                  >
                    ₱{total.toLocaleString()}
                  </motion.span>
                </div>

                {/* Type Badge */}
                <div className="flex items-center gap-3 p-4 rounded-2xl mb-4"
                  style={{ background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.2)' }}>
                  {orderType === 'delivery'
                    ? <Truck size={20} style={{ color: '#FF6B35' }} />
                    : <Store size={20} style={{ color: '#FF6B35' }} />}
                  <div>
                    <div className="text-sm font-bold text-white capitalize">{orderType}</div>
                    <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      {orderType === 'delivery' ? '30-45 min • Delivered to door' : '15-20 min • In-store pickup'}
                    </div>
                  </div>
                </div>

                {/* Security Badge */}
                <div className="flex items-center justify-center gap-2 text-xs"
                  style={{ color: 'rgba(255,255,255,0.3)' }}>
                  <Sparkles size={12} />
                  Secure & encrypted checkout
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
