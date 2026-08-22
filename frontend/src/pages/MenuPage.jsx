import React, { useState, useEffect, useRef, useCallback } from 'react';
import ItemModal from '../components/ItemModal';
import { cartStore } from '../store/cartStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Heart, Plus, Check
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE from '../config';

const MenuPage = () => {
  const { currentUser } = useAuth();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [addedItems, setAddedItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const searchTimeout = useRef(null);

  // Menu and favorites are account data, not browser data.
  useEffect(() => {
    const loadMenuItems = async () => {
      setLoading(true);
      try {
        const menuResponse = await axios.get(`${API_BASE}/api/menu?active=true`);
        setMenuItems(menuResponse.data.data || []);
        if (currentUser?.id) {
          const favoriteResponse = await axios.get(`${API_BASE}/api/users/${currentUser.id}/favorites`);
          setFavorites(favoriteResponse.data.data || []);
        } else setFavorites([]);
      } catch {}
      setLoading(false);
    };

    loadMenuItems();
  }, [currentUser?.id]);

  // Filter and sort menu items
  const filteredItems = menuItems
    .filter(item => item.status === 'active')
    .filter(item => !searchTerm || item.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'popular') return b.stock - a.stock; // Use stock as popularity
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return 0;
    });

  // Generate dynamic categories from menu items
  const categories = [
    { id: 'all', label: 'All Items', emoji: '✨', count: filteredItems.length },
    ...Array.from(new Set(menuItems.map(item => item.category))).map(cat => ({
      id: cat.toLowerCase().replace(/\s+/g, ''),
      label: cat,
      emoji: menuItems.find(i => i.category === cat)?.image || '🍔',
      count: filteredItems.filter(item => item.category === cat).length
    }))
  ];

  const filteredByCategory = activeCategory === 'all'
    ? filteredItems
    : filteredItems.filter(item => item.category.toLowerCase().replace(/\s+/g, '') === activeCategory);

  const handleAddToCart = useCallback((e, item) => {
    e.stopPropagation();
    cartStore.addItem({
      id: item.id,
      name: item.name,
      emoji: item.emoji || item.image || '🍔',
      price: item.price,
      quantity: 1,
      size: item.category?.toLowerCase().includes('burger') ? 'Regular' : 'Medium',
      crust: '-',
      toppings: [],
    });
    setAddedItems(prev => [...prev, item.id]);
    setCartCount(prev => prev + 1);
    setTimeout(() => setAddedItems(prev => prev.filter(i => i !== item.id)), 2000);
  }, []);

  const toggleFavorite = async (e, item) => {
    e.stopPropagation();
    if (!currentUser?.id) return;
    const isFavorited = favorites.some(f => f.id === item.id);
    try {
      if (isFavorited) {
        await axios.delete(`${API_BASE}/api/users/${currentUser.id}/favorites/${item.id}`);
        setFavorites(prev => prev.filter(f => f.id !== item.id));
      } else {
        const response = await axios.post(`${API_BASE}/api/users/${currentUser.id}/favorites/${item.id}`);
        setFavorites(response.data.data || []);
      }
      window.dispatchEvent(new Event('favorites-updated'));
    } catch {}
  };

  const handleOpenModal = (item) => {
    setSelectedItem(item);
  };

  const handleModalAddToCart = (customizedItem) => {
    setCartCount(prev => prev + customizedItem.quantity);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => setSearchTerm(value), 300);
  }, []);

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh' }}>
      <section ref={heroRef} className="relative overflow-hidden py-24"
        style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a0f0a 50%, #0A0A0A 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,107,53,0.4) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,107,53,0.4) 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
            style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15"
            style={{ background: 'radial-gradient(circle, #F7931E, transparent)' }} />
        </motion.div>
        <motion.div style={{ y: heroY }} className="container mx-auto px-6 relative z-10 text-center">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-7xl md:text-9xl font-black text-white mb-6 leading-none"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Our<span style={{
              background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'block'
            }}>Menu</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="text-xl max-w-2xl mx-auto mb-10" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Handcrafted pizzas & gourmet burgers made with premium ingredients. Every bite tells a story. 🍕🍔
          </motion.p>
        </motion.div>
      </section>

      <div className="container mx-auto px-6 py-12">
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'rgba(255,255,255,0.3)' }} />
          <input type="text" placeholder="Search items..." defaultValue={searchTerm} onChange={handleSearchChange}
            className="w-full pl-12 pr-4 py-3 rounded-xl font-medium focus:outline-none"
            style={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }} />
        </div>

        <div className="flex gap-3 overflow-x-auto pb-4 mb-6">
          {categories.map(cat => (
            <motion.button key={cat.id} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
              onClick={() => setActiveCategory(cat.id)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all duration-300 flex-shrink-0"
              style={activeCategory === cat.id ? {
                background: 'linear-gradient(135deg, #FF6B35, #F7931E)', color: 'white',
                boxShadow: '0 4px 20px rgba(255,107,53,0.35)'
              } : { background: '#1A1A1A', color: 'rgba(255,255,255,0.5)',
                border: '1px solid rgba(255,255,255,0.06)' }}>
              <span>{cat.emoji}</span>{cat.label}
              <span className="px-2 py-0.5 rounded-full text-xs"
                style={{ background: activeCategory === cat.id ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
                  color: activeCategory === cat.id ? 'white' : 'rgba(255,255,255,0.4)' }}>
                {cat.count}
              </span>
            </motion.button>
          ))}
        </div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible"
          key={`${activeCategory}-${searchTerm}-${sortBy}`}
          className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 rounded-full border-2 mb-4"
                style={{ borderColor: '#FF6B35', borderTopColor: 'transparent' }}
              />
              <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading menu...</p>
            </div>
          ) : filteredByCategory.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20">
              <Search size={64} className="text-white/20 mb-4" />
              <p className="text-white/50 text-xl font-bold">No items found</p>
              <p className="text-white/30 text-sm">Try adjusting your search or category</p>
            </div>
          ) : (
            filteredByCategory.map(item => (
              <motion.div key={item.id} variants={itemVariants} whileHover={{ y: -8 }}
                onClick={() => handleOpenModal(item)}
                className="group relative rounded-3xl overflow-hidden cursor-pointer"
                style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}>
                
                {/* Favorite Button */}
                <motion.button
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => toggleFavorite(e, item)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all"
                  style={{ background: 'rgba(255,107,53,0.15)' }}
                >
                  <Heart
                    size={18}
                    style={{
                      color: '#FF6B35',
                      fill: favorites.some(f => f.id === item.id) ? '#FF6B35' : 'none'
                    }}
                  />
                </motion.button>

                <div className="relative pb-4 overflow-hidden bg-gradient-to-br from-white/10 to-white/5 h-64">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" onError={(e) => {e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'flex'}} />
                  ) : null}
                  <div className="absolute inset-0 flex items-center justify-center text-7xl bg-gradient-to-br from-white/5 to-white/2" style={item.imageUrl ? {display: 'none'} : {}}>
                    {item.image || '🍔'}
                  </div>
                </div>
                <div className="p-6 pt-2">
                  <h3 className="text-lg font-black text-white">{item.name}</h3>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-2xl font-black" style={{ color: '#FF6B35' }}>₱{item.price}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={e => { e.stopPropagation(); handleOpenModal(item); }}
                      className="px-4 py-3 rounded-xl font-bold text-sm transition-all flex-1"
                      style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)', color: '#FF6B35' }}>
                      Customize
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={e => handleAddToCart(e, item)}
                      className="w-12 h-12 rounded-xl font-bold transition-all flex items-center justify-center flex-shrink-0"
                      style={{ background: addedItems.includes(item.id) ? '#4CAF50' : 'linear-gradient(135deg, #FF6B35, #F7931E)', color: 'white' }}>
                      <AnimatePresence mode="wait">
                        {addedItems.includes(item.id) ? (
                          <motion.span key="check" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}>
                            <Check size={20} />
                          </motion.span>
                        ) : (
                          <motion.span key="add" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}>
                            <Plus size={15} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'linear-gradient(90deg, transparent, #FF6B35, transparent)' }} />
              </motion.div>
            ))
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedItem && (
          <ItemModal item={selectedItem} onClose={() => setSelectedItem(null)} onAddToCart={handleModalAddToCart} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default MenuPage;
