import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cartStore } from '../store/cartStore';

const DELIVERY_FEE = 59;
const FREE_DELIVERY_THRESHOLD = 500;

const CartPage = () => {
  const [cartItems, setCartItems] = useState(cartStore.getCart());

  useEffect(() => {
    const unsub = cartStore.subscribe(setCartItems);
    return unsub;
  }, []);

  const updateQuantity = useCallback((id, size, change) => {
    cartStore.updateQty(id, size, change);
  }, []);

  const removeItem = useCallback((id, size) => {
    cartStore.removeItem(id, size);
  }, []);

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  return (
    <div className="min-h-screen pt-8" style={{ background: '#0A0A0A' }}>
      <div className="container mx-auto px-6 py-12">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-6xl md:text-7xl font-black mb-4 flex items-center gap-4">
            <ShoppingCart className="w-16 h-16" style={{ color: '#FF6B35' }} />
            Your <span style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Cart</span>
          </h1>
          <p className="text-xl" style={{ color: 'rgba(255,255,255,0.5)' }}>
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </motion.div>

        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-16 text-center rounded-3xl"
            style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="text-9xl mb-6">🛒</div>
            <h2 className="text-4xl font-black mb-4 text-white">Your cart is empty</h2>
            <p className="text-xl mb-8" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Add some delicious pizzas to get started!
            </p>
            <Link to="/menu">
              <button className="px-12 py-5 rounded-2xl font-bold text-white text-xl"
                style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                Browse Menu
              </button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {cartItems.map((item) => (
                  <motion.div
                    key={`${item.id}-${item.size}`}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    layout
                    className="p-6 relative overflow-hidden rounded-3xl"
                    style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <div className="flex gap-6">
                      <motion.div
                        whileHover={{ scale: 1.2, rotate: 360 }}
                        transition={{ duration: 0.6 }}
                        className="text-7xl flex-shrink-0"
                      >
                        {item.emoji || '🍔'}
                      </motion.div>

                      <div className="flex-1">
                        <h3 className="text-2xl font-bold mb-2 text-white">{item.name}</h3>
                        <div className="space-y-1" style={{ color: 'rgba(255,255,255,0.5)' }}>
                          {item.size && <p>Size: <span className="font-semibold text-white">{item.size}</span></p>}
                          {item.crust && item.crust !== '-' && <p>Crust: <span className="font-semibold text-white">{item.crust}</span></p>}
                          {item.toppings && item.toppings.length > 0 && (
                            <p>Toppings: <span className="font-semibold text-white">{item.toppings.join(', ')}</span></p>
                          )}
                          {item.instructions && (
                            <p>Notes: <span className="font-semibold text-white">{item.instructions}</span></p>
                          )}
                        </div>

                        <div className="flex items-center gap-4 mt-4">
                          <div className="flex items-center gap-3 rounded-lg p-2" style={{ background: 'rgba(255,255,255,0.05)' }}>
                            <motion.button
                              whileHover={{ scale: 1.2 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => updateQuantity(item.id, item.size, -1)}
                              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                              style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}
                            >
                              <Minus size={16} />
                            </motion.button>
                            <span className="text-xl font-bold w-8 text-center text-white">{item.quantity}</span>
                            <motion.button
                              whileHover={{ scale: 1.2 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => updateQuantity(item.id, item.size, 1)}
                              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                              style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}
                            >
                              <Plus size={16} />
                            </motion.button>
                          </div>

                          <div className="text-3xl font-black" style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            ₱{item.price * item.quantity}
                          </div>
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeItem(item.id, item.size)}
                        className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
                        style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}
                      >
                        <Trash2 size={18} />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-8 sticky top-24 rounded-3xl"
                style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <h2 className="text-3xl font-black mb-6 text-white">Order Summary</h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-lg">
                    <span style={{ color: 'rgba(255,255,255,0.5)' }}>Subtotal</span>
                    <span className="font-bold text-white">₱{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-lg">
                    <span style={{ color: 'rgba(255,255,255,0.5)' }}>Delivery Fee</span>
                    <span className="font-bold">
                      {deliveryFee === 0 ? (
                        <span style={{ color: '#10B981' }}>FREE!</span>
                      ) : (
                        <span className="text-white">₱{deliveryFee}</span>
                      )}
                    </span>
                  </div>
                  
                  {subtotal < FREE_DELIVERY_THRESHOLD && subtotal > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 rounded-lg"
                      style={{ background: 'rgba(247,147,30,0.1)', border: '1px solid rgba(247,147,30,0.2)' }}
                    >
                      <p className="text-sm" style={{ color: '#F7931E' }}>
                        Add ₱{FREE_DELIVERY_THRESHOLD - subtotal} more for FREE delivery!
                      </p>
                    </motion.div>
                  )}

                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />

                  <div className="flex justify-between text-2xl">
                    <span className="font-bold text-white">Total</span>
                    <span className="font-black" style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>₱{total}</span>
                  </div>
                </div>

                <Link to="/order">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-5 rounded-2xl font-bold text-white text-xl flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}
                  >
                    Proceed to Checkout
                    <ArrowRight size={24} />
                  </motion.button>
                </Link>

                <Link to="/menu">
                  <button className="w-full mt-4 py-3 rounded-xl font-semibold transition-colors"
                    style={{ border: '2px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }}>
                    Continue Shopping
                  </button>
                </Link>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
