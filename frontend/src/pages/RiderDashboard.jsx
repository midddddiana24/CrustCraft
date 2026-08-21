import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import io from 'socket.io-client';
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

import {
  LogOut, MapPin, Navigation, Phone, Clock,
  CheckCircle, Package, User, ChevronRight, AlertCircle, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const statusConfig = {
  preparing: { label: 'Waiting for Pickup', color: '#F7931E', action: 'Pick Up Order', nextStatus: 'out_for_delivery', icon: <Package size={18} /> },
  out_for_delivery: { label: 'Out for Delivery', color: '#3b82f6', action: 'Complete Delivery', nextStatus: 'completed', icon: <Navigation size={18} /> },
};

const RiderDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [currentRiderLocation, setCurrentRiderLocation] = useState(null);
  const [isTransmittingLocation, setIsTransmittingLocation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const socketRef = useRef(null);
  const watchIdRef = useRef(null);

  useEffect(() => {
    // Basic auth check
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    // Check if the user is a rider. We assume they are if they reached this page specifically or they have a rider role
    if (currentUser.role !== 'rider' && !currentUser.email.includes('rider')) {
       // Just a fallback check if the role isn't strictly set in the app state yet.
       console.warn('User may not be a rider. Proceeding anyway for demo purposes.');
    }

    loadAssignedOrders();

    // Socket Setup
    const socket = io('http://localhost:5000', {
      reconnection: true
    });
    
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Rider connected to WebSocket:', socket.id);
      socket.emit('track_order', `rider_${currentUser.id}`);
    });

    socket.on('rider_assigned', (data) => {
      if (data.riderId === currentUser.id) {
        console.log('🔔 New order assigned:', data);
        loadAssignedOrders();
      }
    });

    return () => {
      if (socket) socket.disconnect();
      stopLocationTracking();
    };
  }, [currentUser, navigate]);

  const loadAssignedOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/orders/rider/${currentUser.id}`);
      if (response.data.success) {
        const activeOrders = response.data.data.filter(o => o.status !== 'completed' && o.status !== 'cancelled' && o.status !== 'failed');
        setOrders(activeOrders);
        if (activeOrders.length > 0 && !activeOrder) {
          setActiveOrder(activeOrders[0]);
        } else if (activeOrders.length === 0) {
          setActiveOrder(null);
          stopLocationTracking();
        }
      }
    } catch (err) {
      console.error('Failed to load rider orders:', err);
      setError('Could not load assigned orders.');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, currentStatus) => {
    if (!statusConfig[currentStatus]) return;
    const nextStatus = statusConfig[currentStatus].nextStatus;

    try {
      const response = await axios.patch(`http://localhost:5000/api/orders/${orderId}/status`, {
        status: nextStatus,
        customerEmail: activeOrder.customerEmail,
        customerPhone: activeOrder.phone,
        customerName: activeOrder.customerName || 'Customer'
      });
      
      if (response.data.success) {
        // Also update the local storage to emulate the internal sync
        const savedOrders = JSON.parse(localStorage.getItem('crustburger_orders') || '[]');
        const updatedOrders = savedOrders.map(o => o.orderId === orderId ? { ...o, status: nextStatus } : o);
        localStorage.setItem('crustburger_orders', JSON.stringify(updatedOrders));
        
        // Notify via WebSocket manually just in case
        if (socketRef.current) {
           socketRef.current.emit('order_status_update_event', { orderId, status: nextStatus });
        }

        if (nextStatus === 'out_for_delivery') {
          startLocationTracking(orderId);
        } else if (nextStatus === 'completed') {
          stopLocationTracking();
          setActiveOrder(null);
        }
        
        loadAssignedOrders();
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status.');
    }
  };

  const startLocationTracking = (orderId) => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    if (!isTransmittingLocation) {
      setIsTransmittingLocation(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setCurrentRiderLocation({ lat, lng });
          
          // Send to API
          axios.post(`http://localhost:5000/api/rider/${currentUser.id}/location`, {
             lat, lng, orderId
          }).catch(console.error);

          console.log(`📍 Transmitting location: ${lat}, ${lng}`);
        },
        (error) => {
          console.error("Error watching location:", error);
          setIsTransmittingLocation(false);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );
    }
  };

  const stopLocationTracking = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTransmittingLocation(false);
    setCurrentRiderLocation(null);
  };

  const handleLogout = () => {
    stopLocationTracking();
    logout();
    navigate('/login');
  };

  if (!currentUser) return null;

  return (
    <div className="w-full min-h-screen flex flex-col" style={{ background: '#0A0A0A' }}>
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between sticky top-0 z-20" style={{ background: 'rgba(10,10,10,0.8)', backdropFilter: 'blur(10px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-500/20 text-blue-400">
            <span className="text-xl">🏍️</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-sm leading-tight">{currentUser.name}</h1>
            <p className="text-xs text-white/50">Rider Panel</p>
          </div>
        </div>
        <button onClick={handleLogout} className="p-2 rounded-full hover:bg-white/10 text-white/60">
          <LogOut size={18} />
        </button>
      </div>

      <div className="flex-1 p-4 max-w-lg mx-auto w-full">
        {loading ? (
          <div className="h-40 flex items-center justify-center">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
              <RefreshCw className="text-orange-500" size={24} />
            </motion.div>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-3 text-red-500">
            <AlertCircle size={20} />
            <p className="font-semibold text-sm">{error}</p>
          </div>
        ) : activeOrder ? (
          <div className="space-y-6 pb-24">
            {/* Transmission Status */}
            {isTransmittingLocation && (
              <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} 
                className="bg-green-500/10 border border-green-500/30 rounded-xl p-3 flex justify-between items-center">
                <div className="flex items-center gap-2 text-green-400 text-xs font-bold">
                  <motion.div animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="w-2 h-2 rounded-full bg-green-500" />
                  Live Location Active
                </div>
                <div className="text-[10px] text-green-400/70">Connecting to customer...</div>
              </motion.div>
            )}

            {/* Current Order Card */}
            <div className="bg-[#111] rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
              <div className="p-5" style={{ background: 'linear-gradient(135deg, rgba(255,107,53,0.1), transparent)' }}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-black text-white">{activeOrder.orderId}</h2>
                    <p className="text-orange-500 font-bold text-sm mt-1 flex items-center gap-1">
                      {statusConfig[activeOrder.status]?.icon}
                      {statusConfig[activeOrder.status]?.label || activeOrder.status}
                    </p>
                  </div>
                  <div className="bg-white/5 px-3 py-1 rounded-full border border-white/10 text-xs font-bold text-white/70">
                    <Clock size={10} className="inline mr-1" /> Ready
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Customer Info */}
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-500 flex items-center justify-center flex-shrink-0 mt-1">
                        <User size={16} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white font-bold text-base">{activeOrder.customerName}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <a href={`tel:${activeOrder.phone}`} className="flex-1 bg-white/10 hover:bg-white/15 px-3 py-2 rounded-xl flex justify-center items-center gap-2 text-sm text-white font-semibold transition-colors">
                            <Phone size={14} className="text-green-400" /> Call
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 mt-1">
                        <MapPin size={16} />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-white/50 font-bold mb-1">Delivery Address</p>
                        <p className="text-white text-sm font-semibold">{activeOrder.address}</p>
                        <p className="text-white/60 text-xs mt-1">{activeOrder.city}</p>
                        
                        {activeOrder.locationLat && activeOrder.locationLng ? (
                          <>
                            <div className="mt-3 p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                              <a href={`https://www.google.com/maps/dir/?api=1&destination=${activeOrder.locationLat},${activeOrder.locationLng}`} target="_blank" rel="noreferrer"
                                className="w-full flex justify-between items-center text-blue-400 text-xs font-bold hover:text-blue-300">
                                <span className="flex items-center gap-1"><Navigation size={12} /> Google Maps Directions</span>
                                <ChevronRight size={14} />
                              </a>
                            </div>

                            {/* Live Map for Rider */}
                            <div className="mt-3 rounded-xl overflow-hidden relative" style={{ height: '300px', zIndex: 1, border: '1px solid rgba(59,130,246,0.2)' }}>
                              <MapContainer 
                                center={
                                  currentRiderLocation 
                                  ? [currentRiderLocation.lat, currentRiderLocation.lng] 
                                  : [activeOrder.locationLat, activeOrder.locationLng]
                                } 
                                zoom={15} 
                                style={{ height: '100%', width: '100%' }}
                              >
                                <>
                                  <TileLayer
                                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                    attribution='&copy; CARTO'
                                  />
                                  {currentRiderLocation && (
                                    <Marker position={[currentRiderLocation.lat, currentRiderLocation.lng]} icon={riderIcon} />
                                  )}
                                  <Marker position={[activeOrder.locationLat, activeOrder.locationLng]} icon={destIcon} />
                                  {currentRiderLocation && (
                                    <Polyline 
                                      positions={[
                                        [currentRiderLocation.lat, currentRiderLocation.lng], 
                                        [activeOrder.locationLat, activeOrder.locationLng]
                                      ]} 
                                      color="#3b82f6" 
                                      weight={4} 
                                      dashArray="10, 10" 
                                    />
                                  )}
                                  <MapUpdater 
                                    riderPos={currentRiderLocation ? [currentRiderLocation.lat, currentRiderLocation.lng] : null} 
                                    destPos={[activeOrder.locationLat, activeOrder.locationLng]} 
                                  />
                                </>
                              </MapContainer>
                            </div>
                          </>
                        ) : (
                          <div className="mt-3 p-2 bg-yellow-500/10 rounded-lg text-yellow-500/80 text-xs font-semibold flex items-center gap-2">
                            <AlertCircle size={12} /> No GPS data provided
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Items Summary (Compact) */}
                  <div className="bg-white/5 rounded-2xl px-4 py-3 flex justify-between items-center">
                     <span className="text-white/70 text-sm font-semibold flex items-center gap-2">
                        <Package size={14}/> {activeOrder.fullItems?.length || activeOrder.items} items
                     </span>
                     <span className="text-orange-500 font-black">₱{(activeOrder.total || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A] to-transparent z-10 md:static md:bg-none md:p-0">
              {statusConfig[activeOrder.status] && (
                <button 
                  onClick={() => updateOrderStatus(activeOrder.orderId, activeOrder.status)}
                  className="w-full max-w-lg mx-auto block py-4 rounded-2xl text-white font-black text-lg transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-2xl relative overflow-hidden group"
                  style={{ background: `linear-gradient(135deg, ${statusConfig[activeOrder.status].color}, ${statusConfig[activeOrder.status].color}dd)` }}>
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"/>
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {statusConfig[activeOrder.status].action} <ChevronRight size={20} />
                  </span>
                </button>
              )}
            </div>
            
            {/* Queued Orders */}
            {orders.length > 1 && (
               <div className="mt-8">
                  <h3 className="text-white/50 text-xs font-bold uppercase tracking-wider mb-3 px-2">Next in Queue ({orders.length - 1})</h3>
                  <div className="space-y-2">
                     {orders.slice(1).map(o => (
                        <div key={o.orderId} className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                           <div>
                              <p className="text-sm font-bold text-white">{o.orderId}</p>
                              <p className="text-xs text-white/50">{o.address}</p>
                           </div>
                           <span className="text-xs px-2 py-1 bg-white/10 rounded-full font-semibold text-white/70">
                              {statusConfig[o.status] ? statusConfig[o.status].label : o.status}
                           </span>
                        </div>
                     ))}
                  </div>
               </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center px-6">
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center text-4xl mb-6 shadow-xl border border-white/10">
              🏍️
            </motion.div>
            <h2 className="text-3xl font-black text-white mb-2 tracking-tight">You're Online</h2>
            <p className="text-white/50 text-sm max-w-[250px] leading-relaxed">Wait here for your next delivery assignment. Make sure your volume is up.</p>
            
            <button onClick={loadAssignedOrders} className="mt-8 px-6 py-2 rounded-full border border-white/10 text-white/50 text-xs font-semibold hover:bg-white/5 hover:text-white transition-colors flex items-center gap-2">
               <RefreshCw size={12}/> Check for updates
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiderDashboard;
