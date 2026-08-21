import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const CartPage = () => {
  const [cartItems, setCartItems] = useState([
    {
      id: 1,
      name: 'Supreme Deluxe',
      size: 'Large',
      crust: 'Stuffed Crust',
      toppings: ['pepperoni', 'mushrooms', 'olives'],
      price: 599,
      quantity: 2,
      image: '🍕'
    },
    {
      id: 2,
      name: 'Pepperoni',
      size: 'Medium',
      crust: 'Regular',
      toppings: ['extra cheese'],
      price: 399,
      quantity: 1,
      image: '🍕'
    },
    {
      id: 3,
      name: 'Hawaiian',
      size: 'Large',
      crust: 'Thin Crust',
      toppings: [],
      price: 449,
      quantity: 1,
      image: '🍕'
    }
  ]);

  const updateQuantity = (id, change) => {
    setCartItems(cartItems.map(item => {
      if (item.id === id) {
        const newQuantity = Math.max(1, item.quantity + change);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const removeItem = (id) => {
    setCartItems(cartItems.filter(item => item.id !== id));
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal >= 500 ? 0 : 50;
  const total = subtotal + deliveryFee;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white pt-8">
      <div className="container mx-auto px-6 py-12">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-6xl md:text-7xl font-black mb-4 flex items-center gap-4">
            <ShoppingCart className="w-16 h-16 text-[#FF6B35]" />
            Your <span className="gradient-text">Cart</span>
          </h1>
          <p className="text-xl text-gray-600">
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </motion.div>

        {cartItems.length === 0 ? (
          // Empty Cart
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-16 text-center"
          >
            <div className="text-9xl mb-6">🛒</div>
            <h2 className="text-4xl font-black mb-4">Your cart is empty</h2>
            <p className="text-xl text-gray-600 mb-8">
              Add some delicious pizzas to get started!
            </p>
            <Link to="/menu">
              <button className="btn btn-primary text-xl px-12 py-5">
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
                    key={item.id}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    layout
                    className="card p-6 relative overflow-hidden group"
                  >
                    <div className="flex gap-6">
                      {/* Pizza Image */}
                      <motion.div
                        whileHover={{ scale: 1.2, rotate: 360 }}
                        transition={{ duration: 0.6 }}
                        className="text-7xl flex-shrink-0"
                      >
                        {item.image}
                      </motion.div>

                      {/* Item Details */}
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold mb-2">{item.name}</h3>
                        <div className="space-y-1 text-gray-600">
                          <p>Size: <span className="font-semibold">{item.size}</span></p>
                          <p>Crust: <span className="font-semibold">{item.crust}</span></p>
                          {item.toppings.length > 0 && (
                            <p>Toppings: <span className="font-semibold">{item.toppings.join(', ')}</span></p>
                          )}
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-4 mt-4">
                          <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-2">
                            <motion.button
                              whileHover={{ scale: 1.2 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => updateQuantity(item.id, -1)}
                              className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:bg-[#FF6B35] hover:text-white transition-colors"
                            >
                              <Minus size={16} />
                            </motion.button>
                            <span className="text-xl font-bold w-8 text-center">{item.quantity}</span>
                            <motion.button
                              whileHover={{ scale: 1.2 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => updateQuantity(item.id, 1)}
                              className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:bg-[#FF6B35] hover:text-white transition-colors"
                            >
                              <Plus size={16} />
                            </motion.button>
                          </div>

                          <div className="text-3xl font-black gradient-text">
                            ₱{item.price * item.quantity}
                          </div>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeItem(item.id)}
                        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-red-100 text-red-600 hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center"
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
                className="card p-8 sticky top-24"
              >
                <h2 className="text-3xl font-black mb-6">Order Summary</h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-lg">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-bold">₱{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-lg">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-bold">
                      {deliveryFee === 0 ? (
                        <span className="text-green-600">FREE!</span>
                      ) : (
                        `₱${deliveryFee}`
                      )}
                    </span>
                  </div>
                  
                  {subtotal < 500 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
                    >
                      <p className="text-sm text-yellow-800">
                        Add ₱{500 - subtotal} more for FREE delivery! 🎉
                      </p>
                    </motion.div>
                  )}

                  <div className="h-px bg-gray-200" />

                  <div className="flex justify-between text-2xl">
                    <span className="font-bold">Total</span>
                    <span className="font-black gradient-text">₱{total}</span>
                  </div>
                </div>

                {/* Promo Code */}
                <div className="mb-6">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Promo code"
                      className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#FF6B35] focus:outline-none"
                    />
                    <button className="px-6 py-3 bg-gray-200 hover:bg-gray-300 rounded-lg font-semibold transition-colors">
                      Apply
                    </button>
                  </div>
                </div>

                {/* Checkout Button */}
                <Link to="/order">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full btn btn-primary text-xl py-5 flex items-center justify-center gap-2"
                  >
                    Proceed to Checkout
                    <ArrowRight size={24} />
                  </motion.button>
                </Link>

                <Link to="/menu">
                  <button className="w-full mt-4 px-6 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:border-[#FF6B35] hover:text-[#FF6B35] transition-colors">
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