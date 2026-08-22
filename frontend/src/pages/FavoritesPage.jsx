import React, { useState, useEffect } from 'react';
import ItemModal from '../components/ItemModal';
import { cartStore } from '../store/cartStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Heart, Plus, Check, Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE from '../config';

const FavoritesPage = () => {
  const { currentUser } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [addedItems, setAddedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.id) { setFavorites([]); setLoading(false); return; }
    const loadData = async () => {
      setLoading(true);
      try {
        const [menuResponse, favoriteResponse] = await Promise.all([
          axios.get(`${API_BASE}/api/menu?active=true`),
          axios.get(`${API_BASE}/api/users/${currentUser.id}/favorites`)
        ]);
        setMenuItems(menuResponse.data.data || []);
        setFavorites(favoriteResponse.data.data || []);
      } catch {}
      setLoading(false);
    };
    loadData();
  }, [currentUser?.id]);

  const filteredFavorites = favorites
    .filter(item => menuItems.find(m => m.id === item.id))
    .filter(item => !searchTerm || item.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const toggleFavorite = async (itemId) => {
    if (!currentUser?.id) return;
    try {
      await axios.delete(`${API_BASE}/api/users/${currentUser.id}/favorites/${itemId}`);
      setFavorites(prev => prev.filter(f => f.id !== itemId));
      window.dispatchEvent(new Event('favorites-updated'));
    } catch {}
  };

  const handleAddToCart = (e, item) => {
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
    setTimeout(() => setAddedItems(prev => prev.filter(i => i !== item.id)), 2000);
  };

  const handleOpenModal = (item) => {
    setSelectedItem(item);
  };

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh' }}>
      {/* Header */}
      <section className="relative overflow-hidden py-24"
        style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a0f0a 50%, #0A0A0A 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,107,53,0.4) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,107,53,0.4) 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
            style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
            style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />
        </div>
        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
            style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)' }}
          >
            <Heart size={14} style={{ color: '#FF6B35' }} />
            <span className="text-sm font-bold" style={{ color: '#FF6B35' }}>
              Your Favorites Collection
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-7xl font-black text-white mb-4"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Saved
            <span style={{
              background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'block'
            }}>
              Favorites
            </span>
          </motion.h1>
        </div>
      </section>

      <div className="container mx-auto px-6 py-10 max-w-6xl">
        
        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2"
              style={{ color: 'rgba(255,255,255,0.3)' }} />
            <input
              type="text"
              placeholder="Search favorites..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
              style={{
                background: '#111111',
                border: '1px solid rgba(255,255,255,0.06)',
                caretColor: '#FF6B35'
              }}
              onFocus={e => e.target.style.borderColor = '#FF6B35'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
            />
          </div>
        </motion.div>

        {/* Empty State */}
        {loading ? (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-12 h-12 rounded-full border-2 mx-auto mb-4"
              style={{ borderColor: '#FF6B35', borderTopColor: 'transparent' }}
            />
            <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading favorites...</p>
          </div>
        ) : filteredFavorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-8xl mb-6"
            >
              💔
            </motion.div>
            <h2 className="text-3xl font-black text-white mb-2">No Favorites Yet</h2>
            <p className="text-lg mb-8" style={{ color: 'rgba(255,255,255,0.5)' }}>
              {favorites.length === 0 
                ? 'Start adding items to your favorites from the menu!'
                : 'No items match your search'}
            </p>
            <Link to="/menu">
              <button className="px-8 py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 mx-auto"
                style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 8px 30px rgba(255,107,53,0.35)' }}>
                <Sparkles size={20} />
                Explore Menu
              </button>
            </Link>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence>
              {filteredFavorites.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.05 }}
                  layout
                  whileHover={{ y: -5 }}
                  onClick={() => handleOpenModal(item)}
                  className="group rounded-3xl p-6 cursor-pointer transition-all"
                  style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  {/* Favorite Button */}
                  <motion.button
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(item.id);
                    }}
                    className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all"
                    style={{ background: 'rgba(255,107,53,0.15)' }}
                  >
                    <Heart size={18} style={{ color: '#FF6B35', fill: '#FF6B35' }} />
                  </motion.button>

                  {/* Image Container */}
                  <div className="relative pb-4 overflow-hidden bg-gradient-to-br from-white/10 to-white/5 h-64 rounded-2xl mb-6">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" 
                        onError={(e) => {e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'flex'}} />
                    ) : null}
                    <div className="absolute inset-0 flex items-center justify-center text-7xl bg-gradient-to-br from-white/5 to-white/2" 
                      style={item.imageUrl ? {display: 'none'} : {}}>
                      {item.emoji || item.image || '🍔'}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-black text-white mb-1">{item.name}</h3>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-2xl font-black" style={{ color: '#FF6B35' }}>₱{item.price}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-6">
                    {item.category && (
                      <span className="text-xs font-bold px-3 py-1 rounded-full" 
                        style={{ background: 'rgba(255,107,53,0.15)', color: '#FF6B35' }}>
                        {item.category}
                      </span>
                    )}
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={e => { e.stopPropagation(); handleOpenModal(item); }}
                      className="px-4 py-3 rounded-xl font-bold text-sm transition-all flex-1"
                      style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)', color: '#FF6B35' }}>
                      Customize
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={e => handleAddToCart(e, item)}
                      className="w-12 h-12 rounded-xl font-bold transition-all flex items-center justify-center"
                      style={{ background: addedItems.includes(item.id) ? '#4CAF50' : 'linear-gradient(135deg, #FF6B35, #F7931E)', color: 'white' }}>
                      <AnimatePresence mode="wait">
                        {addedItems.includes(item.id) ? (
                          <motion.span key="check" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}>
                            <Check size={20} />
                          </motion.span>
                        ) : (
                          <motion.span key="add" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}>
                            <Plus size={18} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Modal */}
      {selectedItem && (
        <ItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
};

export default FavoritesPage;
