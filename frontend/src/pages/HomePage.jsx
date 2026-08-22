import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  ChefHat, Clock, Star, Truck, 
  Flame, ArrowRight, Sparkles,
  Award
} from 'lucide-react';
import API_BASE from '../config';

const HomePage = () => {
  const [activeTab, setActiveTab] = useState('Burgers');
  const [menuItems, setMenuItems] = useState([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const rafRef = useRef(null);

  useEffect(() => {
    const handleMouse = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(() => {
          setMousePos(mouseRef.current);
          rafRef.current = null;
        });
      }
    };
    window.addEventListener('mousemove', handleMouse, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouse);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/menu?active=true`);
        setMenuItems(response.data.data || []);
      } catch {}
    };
    loadMenu();
  }, []);

  // Generate featured items from menu by category
  const getCategories = () => {
    return Array.from(new Set(menuItems.map(i => i.category))).slice(0, 2);
  };

  const getFeaturedByCategory = (category) => {
    return menuItems
      .filter(i => i.category === category)
      .slice(0, 3)
      .map(item => ({
        name: item.name,
        price: `₱${item.price}`,
        emoji: item.image || '🍔',
        tag: 'FEATURED',
        desc: `Premium ${category}`
      }));
  };

  const categories = getCategories();
  const activeCategory = activeTab;

  const featuredItems = categories.reduce((acc, cat) => {
    acc[cat.toLowerCase().replace(/\s+/g, '')] = getFeaturedByCategory(cat);
    return acc;
  }, {});

  const stats = [
    { value: '10K+', label: 'Happy Customers' },
    { value: '4.9★', label: 'Rating' },
    { value: '30min', label: 'Avg Delivery' },
    { value: '50+', label: 'Menu Items' },
  ];

  const features = [
    { icon: <ChefHat size={28} />, title: 'Master Chefs', desc: 'Handcrafted by experts', color: '#FF6B35' },
    { icon: <Clock size={28} />, title: '30 Min Delivery', desc: 'Hot & fresh always', color: '#F7931E' },
    { icon: <Award size={28} />, title: 'Premium Quality', desc: 'Finest ingredients', color: '#FF6B35' },
    { icon: <Truck size={28} />, title: 'Free Delivery', desc: 'Orders above ₱500', color: '#F7931E' },
  ];

  return (
    <div className="bg-dark-900 min-h-screen">

      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section className="relative min-h-screen overflow-hidden flex items-center">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-dark-900" />
          <motion.div
            animate={{ x: mousePos.x * 0.02, y: mousePos.y * 0.02 }}
            transition={{ type: 'spring', stiffness: 50, damping: 30 }}
            className="absolute inset-0"
          >
            <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
              style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-15"
              style={{ background: 'radial-gradient(circle, #F7931E, transparent)' }} />
          </motion.div>

          {/* Grid Pattern */}
          <div className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `linear-gradient(rgba(255,107,53,0.5) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,107,53,0.5) 1px, transparent 1px)`,
              backgroundSize: '60px 60px'
            }}
          />
        </div>

        {/* Floating Food Items */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {['🍕', '🍔', '🍟', '🧀', '🍅', '🥓'].map((emoji, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -30, 0], rotate: [0, 10, -10, 0] }}
              transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.5 }}
              className="absolute text-5xl opacity-20"
              style={{
                left: `${10 + i * 15}%`,
                top: `${20 + (i % 3) * 25}%`,
              }}
            >
              {emoji}
            </motion.div>
          ))}
        </div>

        <div className="container mx-auto px-6 relative z-10 pt-32 pb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left - Content */}
            <motion.div
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, type: 'spring' }}
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-3 mb-8"
              >
                <div className="flex items-center gap-2 px-5 py-2.5 rounded-full border"
                  style={{ 
                    background: 'rgba(255, 107, 53, 0.1)',
                    borderColor: 'rgba(255, 107, 53, 0.3)'
                  }}>
                  <Flame className="w-4 h-4 text-primary animate-pulse" />
                  <span className="text-sm font-bold text-primary">NOW OPEN</span>
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                </div>
              </motion.div>

              {/* Main Heading */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="text-5xl sm:text-7xl md:text-8xl font-black mb-6 leading-none tracking-tight"
              >
                <span className="text-white block">Craft Your</span>
                <span className="gradient-text block">Perfect</span>
                <span className="text-white block">Meal</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-xl text-muted mb-10 leading-relaxed max-w-lg"
              >
                Premium pizzas & gourmet burgers crafted with the finest ingredients. 
                Experience the fusion of flavors. 🍕🍔
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap gap-4 mb-14"
              >
                <Link to="/order">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn btn-primary flex items-center gap-3 text-lg px-10 py-5"
                  >
                    <Flame size={22} />
                    Order Now
                    <ArrowRight size={20} />
                  </motion.button>
                </Link>
                <Link to="/menu">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn btn-outline flex items-center gap-3 text-lg px-10 py-5"
                  >
                    View Menu
                  </motion.button>
                </Link>
              </motion.div>

              {/* Stats Row */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6"
              >
                {stats.map((stat, i) => (
                  <div key={i} className="text-center">
                    <div className="text-3xl font-black gradient-text">{stat.value}</div>
                    <div className="text-xs text-muted mt-1">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right - Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, type: 'spring', bounce: 0.3 }}
              className="relative flex items-center justify-center"
            >
              {/* Glow Ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute w-[500px] h-[500px] rounded-full border border-primary/20"
                style={{ borderStyle: 'dashed' }}
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                className="absolute w-[400px] h-[400px] rounded-full border border-secondary/20"
                style={{ borderStyle: 'dashed' }}
              />

              {/* Center Glow */}
              <div className="absolute w-72 h-72 rounded-full blur-3xl opacity-30"
                style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />

              {/* Food Icons */}
              <motion.div
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="relative z-10 text-center"
              >
                <div className="text-[200px] leading-none"
                  style={{ filter: 'drop-shadow(0 30px 60px rgba(255,107,53,0.5))' }}>
                  {activeTab === 'pizza' ? '🍕' : '🍔'}
                </div>
              </motion.div>

              {/* Toggle Buttons */}
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex gap-3">
                {categories.slice(0, 2).map((cat) => (
                  <motion.button
                    key={cat}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveTab(cat)}
                    className={`px-6 py-3 rounded-full font-bold text-sm transition-all ${
                      activeTab === cat
                        ? 'bg-primary text-white shadow-lg'
                        : 'bg-dark-700 text-muted hover:text-white'
                    }`}
                  >
                    {menuItems.find(i => i.category === cat)?.image || '🍔'} {cat}
                  </motion.button>
                ))}
              </div>

              {/* Floating Mini Cards */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute top-10 -left-10 card-dark p-4 rounded-2xl border border-subtle"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">⭐</span>
                  <div>
                    <div className="text-white font-bold">4.9 Rating</div>
                    <div className="text-muted text-xs">2,400+ reviews</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, delay: 1 }}
                className="absolute bottom-20 -right-10 card-dark p-4 rounded-2xl border border-subtle"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🚀</span>
                  <div>
                    <div className="text-white font-bold">Free Delivery</div>
                    <div className="text-muted text-xs">Orders over ₱500</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 text-muted"
        >
          <div className="text-xs font-semibold tracking-widest uppercase">Scroll</div>
          <div className="w-px h-8 bg-gradient-to-b from-primary to-transparent" />
        </motion.div>
      </section>

      {/* ═══════════════ FEATURED SECTION ═══════════════ */}
      <section className="py-24 bg-dark-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,107,53,0.15) 0%, transparent 60%)'
          }}
        />

        <div className="container mx-auto px-6 relative z-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="tag tag-primary mx-auto mb-6 w-fit">
              <Flame size={12} /> Fresh & Hot
            </div>
            <h2 className="text-5xl md:text-6xl font-black mb-4">
              Our <span className="gradient-text">Signature</span> Items
            </h2>
            <p className="text-muted text-xl max-w-2xl mx-auto">
              Handcrafted with premium ingredients for the ultimate dining experience
            </p>
          </motion.div>

          {/* Tab Switcher */}
          <div className="flex justify-center mb-12">
            <div className="flex gap-2 p-2 rounded-2xl" style={{ background: '#1A1A1A' }}>
              {categories.length > 0 ? (
                categories.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-10 py-4 rounded-xl font-bold text-lg capitalize transition-all duration-300 ${
                      activeTab === tab
                        ? 'text-white shadow-lg'
                        : 'text-muted hover:text-white'
                    }`}
                    style={activeTab === tab ? {
                      background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                      boxShadow: '0 8px 32px rgba(255, 107, 53, 0.35)'
                    } : {}}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))
              ) : (
                <div className="text-muted px-10 py-4">Loading items...</div>
              )}
            </div>
          </div>

          {/* Items Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            {featuredItems[activeCategory.toLowerCase().replace(/\s+/g, '')] && featuredItems[activeCategory.toLowerCase().replace(/\s+/g, '')].length > 0 ? (
              featuredItems[activeCategory.toLowerCase().replace(/\s+/g, '')].map((item, index) => (
              <motion.div
                key={`${activeTab}-${index}`}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -12 }}
                className="card p-8 group cursor-pointer relative overflow-hidden"
              >
                {/* Tag */}
                <div className="tag tag-primary mb-6 w-fit">
                  <Sparkles size={10} /> {item.tag}
                </div>

                {/* Food Emoji */}
                <motion.div
                  whileHover={{ scale: 1.2, rotate: 10 }}
                  transition={{ duration: 0.3 }}
                  className="text-8xl mb-6 text-center block"
                  style={{ filter: 'drop-shadow(0 10px 20px rgba(255,107,53,0.3))' }}
                >
                  {item.emoji}
                </motion.div>

                <h3 className="text-2xl font-black text-white mb-2">{item.name}</h3>
                <p className="text-muted mb-6">{item.desc}</p>

                <div className="flex items-center justify-between">
                  <div className="text-3xl font-black gradient-text">{item.price}</div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 rounded-xl font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}
                  >
                    Order
                  </motion.button>
                </div>

                {/* Hover Glow */}
                <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: 'radial-gradient(circle at 50% 0%, rgba(255,107,53,0.05), transparent 70%)' }}
                />
              </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted">
                <p>No items available for this category</p>
              </div>
            )}
          </div>

          {/* View All Button */}
          <div className="text-center mt-12">
            <Link to="/menu">
              <motion.button
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="btn btn-outline flex items-center gap-3 mx-auto"
              >
                View Full Menu
                <ArrowRight size={20} />
              </motion.button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURES SECTION ═══════════════ */}
      <section className="py-24 bg-dark-900">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl md:text-6xl font-black mb-4">
              Why Choose <span className="gradient-text">CrustBurger?</span>
            </h2>
            <p className="text-muted text-xl max-w-2xl mx-auto">
              We're not just a restaurant. We're an experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="card p-8 text-center group"
              >
                <motion.div
                  whileHover={{ scale: 1.15, rotate: 5 }}
                  transition={{ duration: 0.3 }}
                  className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-all duration-300"
                  style={{ 
                    background: 'rgba(255, 107, 53, 0.1)',
                    border: '1px solid rgba(255, 107, 53, 0.2)'
                  }}
                >
                  <span style={{ color: feature.color }}>{feature.icon}</span>
                </motion.div>
                <h3 className="text-xl font-black text-white mb-3">{feature.title}</h3>
                <p className="text-muted">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA SECTION ═══════════════ */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FF6B35 100%)', backgroundSize: '200% 200%', animation: 'gradientShift 5s ease infinite' }}
        />
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(0,0,0,0.3) 1px, transparent 1px)`,
            backgroundSize: '30px 30px'
          }}
        />

        {/* Floating Emojis */}
        {['🍕', '🍔', '🍟', '🥤', '🧀'].map((emoji, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -40, 0], rotate: [0, 20, -20, 0] }}
            transition={{ duration: 5 + i, repeat: Infinity, delay: i * 0.7 }}
            className="absolute text-6xl opacity-20"
            style={{ left: `${i * 20 + 5}%`, top: `${20 + (i % 3) * 20}%` }}
          >
            {emoji}
          </motion.div>
        ))}

        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', bounce: 0.4 }}
          >
            <div className="text-8xl mb-8">🍕🍔</div>
            <h2 className="text-6xl md:text-7xl font-black text-white mb-6 leading-tight">
              Double The Fun,
              <br />Double The Flavor!
            </h2>
            <p className="text-white/80 text-xl mb-10 max-w-2xl mx-auto">
              Order now and enjoy our special 2X1 offer on all large pizzas and burgers!
            </p>
            <motion.div
              animate={{ scale: [1, 1.05, 1], rotate: [-1, 1, -1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="inline-block mb-10"
            >
              <div className="px-10 py-5 bg-dark-900 rounded-full text-3xl font-black text-primary shadow-2xl">
                🎉 SPECIAL OFFER 2X1
              </div>
            </motion.div>
            <div>
              <Link to="/order">
                <motion.button
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.97 }}
                  className="px-14 py-6 bg-dark-900 text-white font-black text-2xl rounded-2xl shadow-2xl hover:shadow-3xl transition-all flex items-center gap-3 mx-auto"
                >
                  Order Now
                  <ArrowRight size={28} />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
