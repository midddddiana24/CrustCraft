import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { cartStore } from '../store/cartStore';
import {
  X, Star, Clock, Flame, ShoppingCart,
  Plus, Minus, Check, Trash2, ChefHat, Info, Heart, ArrowRight
} from 'lucide-react';

const ItemModal = ({ item, onClose }) => {
  const navigate = useNavigate();
  const [quantity, setQuantity]                     = useState(1);
  const [selectedSize, setSelectedSize]             = useState('Medium');
  const [removedIngredients, setRemovedIngredients] = useState([]);
  const [extraToppings, setExtraToppings]           = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [added, setAdded]                           = useState(false);
  const [activeTab, setActiveTab]                   = useState('customize');

  const ingredientPrices = {
    'Pepperoni':35,'Premium Pepperoni':40,'Sausage':30,'Bell Peppers':20,'Mushrooms':25,
    'Olives':20,'Mozzarella':30,'Cheddar':30,'Parmesan':35,'Feta':35,'Swiss Cheese':35,
    'Grilled Chicken':45,'BBQ Sauce':15,'Red Onions':15,'Ham':35,'Pineapple':20,
    'Tomato Sauce':15,'Spinach':15,'Tomatoes':15,'Zucchini':20,'Pesto':25,
    'Beef Patty x2':80,'Beef Patty':60,'Beef x3':100,'Plant Patty':55,'Special Sauce':15,
    'Pickles':10,'Crispy Chicken':55,'Spicy Mayo':15,'Coleslaw':20,'Jalapeños':15,
    'Sautéed Mushrooms':25,'Truffle Aioli':30,'Crispy Bacon':35,'Onion Rings':25,
    'Avocado':30,'Tomato':15,'Vegan Sauce':15,'Fries':40,'Cheese Sauce':20,'Bacon':35,
    'Breadcrumbs':10,'Marinara':15,'Onions':15,'Beer Batter':10,'Dipping Sauce':15,
    'Fresh Lemon':15,'Mint':10,'Ginger':10,'Cane Sugar':10,'Premium Ice Cream':40,
    'Whole Milk':15,'Flavoring':10,
  };

  const extraOptions = [
    { name:'Extra Cheese',       price:30, emoji:'🧀' },
    { name:'Extra Sauce',        price:20, emoji:'🥫' },
    { name:'Bacon Bits',         price:35, emoji:'🥓' },
    { name:'Jalapeños',          price:15, emoji:'🌶️' },
    { name:'Caramelized Onions', price:20, emoji:'🧅' },
    { name:'Avocado',            price:30, emoji:'🥑' },
  ];

  const categoryLower = (item.category || '').toLowerCase();
  const sizes = categoryLower.includes('burger') || categoryLower === 'burgers'
    ? [{ name:'Regular', multiplier:1.0 },{ name:'Large', multiplier:1.3 },{ name:'XL Meal', multiplier:1.6 }]
    : [{ name:'Small (8")', multiplier:0.8 },{ name:'Medium (10")', multiplier:1.0 },{ name:'Large (12")', multiplier:1.3 },{ name:'XL (14")', multiplier:1.6 }];

  // Default to first size for burgers / medium for pizza
  useEffect(() => {
    setSelectedSize(categoryLower.includes('burger') || categoryLower === 'burgers' ? 'Regular' : 'Medium');
  }, [item]);

  const sizeMultiplier  = sizes.find(s => s.name === selectedSize)?.multiplier || 1;
  const removedTotal    = removedIngredients.reduce((s, ing) => s + (ingredientPrices[ing] || 20), 0);
  const extraTotal      = extraToppings.reduce((s, t) => { const o = extraOptions.find(x => x.name === t); return s + (o?.price || 0); }, 0);
  const basePrice       = Math.round(item.price * sizeMultiplier);
  const adjustedPrice   = Math.max(basePrice - removedTotal + extraTotal, Math.round(item.price * 0.5));
  const totalPrice      = adjustedPrice * quantity;

  const toggleIngredient = (ing) => setRemovedIngredients(p => p.includes(ing) ? p.filter(i => i !== ing) : [...p, ing]);
  const toggleExtra      = (t)   => setExtraToppings(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const handleAddAndOrder = () => {
    cartStore.addItem({
      id:                 item.id,
      name:               item.name,
      emoji:              item.emoji || item.image || '🍔',
      category:           item.category,
      size:               selectedSize,
      crust:              '-',
      toppings:           extraToppings,
      removedIngredients,
      instructions:       specialInstructions,
      price:              adjustedPrice,
      quantity,
    });
    setAdded(true);
    setTimeout(() => {
      onClose();
      navigate('/order');
    }, 800);
  };

  const itemCalories = item.calories || 400;
  const nutritionData = [
    { label:'Calories', value:`${itemCalories} kcal`, icon:'🔥' },
    { label:'Protein',  value:`${Math.round(itemCalories*0.05)}g`,  icon:'💪' },
    { label:'Carbs',    value:`${Math.round(itemCalories*0.12)}g`,  icon:'🌾' },
    { label:'Fat',      value:`${Math.round(itemCalories*0.04)}g`,  icon:'🧈' },
    { label:'Sodium',   value:`${Math.round(itemCalories*1.5)}mg`,  icon:'🧂' },
    { label:'Sugar',    value:`${Math.round(itemCalories*0.02)}g`,  icon:'🍬' },
  ];

  const reviews = [
    { name:'Maria C.', rating:5, comment:"Absolutely amazing! Best I've had in Manila!", date:'2 days ago', avatar:'👩' },
    { name:'Juan D.',  rating:5, comment:'So fresh and delicious. Will order again!',    date:'1 week ago',  avatar:'👨' },
    { name:'Ana R.',   rating:4, comment:'Removed the onions and it was perfect!',       date:'2 weeks ago', avatar:'👩' },
  ];

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background:'rgba(0,0,0,0.85)', backdropFilter:'blur(8px)' }}>

        {/* Modal */}
        <motion.div
          initial={{ opacity:0, scale:0.9, y:40 }}
          animate={{ opacity:1, scale:1, y:0 }}
          exit={{ opacity:0, scale:0.9, y:40 }}
          transition={{ type:'spring', damping:25, stiffness:300 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-3xl flex flex-col"
          style={{ background:'#111111', border:'1px solid rgba(255,255,255,0.08)' }}>

          {/* ── HEADER ── */}
          <div className="relative p-6 pb-0 flex-shrink-0">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1.5 rounded-full text-xs font-black"
                  style={{ background:`${item.tagColor}20`, color:item.tagColor, border:`1px solid ${item.tagColor}40` }}>
                  {item.tag}
                </span>
                {item.veg   && <span className="px-3 py-1.5 rounded-full text-xs font-bold" style={{ background:'rgba(16,185,129,0.15)', color:'#10b981', border:'1px solid rgba(16,185,129,0.3)' }}>🌿 Veg</span>}
                {item.spicy && <span className="px-3 py-1.5 rounded-full text-xs font-bold" style={{ background:'rgba(239,68,68,0.15)', color:'#ef4444', border:'1px solid rgba(239,68,68,0.3)' }}>🌶️ Spicy</span>}
              </div>
              <div className="flex items-center gap-2">
                <motion.button whileHover={{ scale:1.1 }} whileTap={{ scale:0.9 }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background:'rgba(255,255,255,0.05)' }}>
                  <Heart size={16} style={{ color:'rgba(255,255,255,0.5)' }}/>
                </motion.button>
                <motion.button whileHover={{ scale:1.1 }} whileTap={{ scale:0.9 }} onClick={onClose}
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background:'rgba(255,255,255,0.05)' }}>
                  <X size={18} style={{ color:'rgba(255,255,255,0.7)' }}/>
                </motion.button>
              </div>
            </div>

            <div className="flex items-start gap-5">
              <motion.div animate={{ y:[0,-8,0] }} transition={{ duration:3, repeat:Infinity }}
                className="text-8xl flex-shrink-0"
                style={{ filter:'drop-shadow(0 10px 20px rgba(255,107,53,0.4))' }}>
                {item.emoji}
              </motion.div>
              <div className="flex-1 min-w-0">
                <h2 className="text-3xl font-black text-white mb-2" style={{ fontFamily:'Space Grotesk, sans-serif' }}>{item.name}</h2>
                <p className="text-sm leading-relaxed mb-3" style={{ color:'rgba(255,255,255,0.5)' }}>{item.desc}</p>
                <div className="flex items-center gap-4" style={{ color:'rgba(255,255,255,0.4)', fontSize:'13px' }}>
                  <div className="flex items-center gap-1.5">
                    <Star size={13} className="fill-yellow-400 text-yellow-400"/>
                    <span className="font-bold text-white">{item.rating}</span>
                    <span>({item.reviews?.toLocaleString()})</span>
                  </div>
                  <span>·</span>
                  <div className="flex items-center gap-1.5"><Clock size={13}/><span>{item.time} min</span></div>
                  <span>·</span>
                  <div className="flex items-center gap-1.5"><Flame size={13}/><span>{item.calories} cal</span></div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mt-5 p-1 rounded-2xl" style={{ background:'#1A1A1A' }}>
              {['customize','nutrition','reviews'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold capitalize transition-all duration-200"
                  style={activeTab===tab ? { background:'linear-gradient(135deg,#FF6B35,#F7931E)', color:'white' } : { color:'rgba(255,255,255,0.4)' }}>
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* ── BODY ── */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6"
            style={{ scrollbarWidth:'thin', scrollbarColor:'#FF6B35 #1A1A1A' }}>

            {/* CUSTOMIZE */}
            {activeTab === 'customize' && (
              <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} className="space-y-6">

                {/* Size */}
                <div>
                  <h4 className="text-base font-black text-white mb-3">📏 Choose Size <span className="text-xs font-normal" style={{ color:'rgba(255,255,255,0.4)' }}>(affects price)</span></h4>
                  <div className="grid grid-cols-2 gap-3">
                    {sizes.map(size => (
                      <motion.button key={size.name} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
                        onClick={() => setSelectedSize(size.name)}
                        className="p-4 rounded-2xl text-left transition-all"
                        style={selectedSize===size.name
                          ? { background:'rgba(255,107,53,0.15)', border:'2px solid #FF6B35' }
                          : { background:'#1A1A1A', border:'2px solid rgba(255,255,255,0.06)' }}>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold text-white text-sm">{size.name}</div>
                            <div className="text-xs mt-0.5" style={{ color:'rgba(255,255,255,0.4)' }}>
                              {size.multiplier===1 ? 'Base price' : `×${size.multiplier}`}
                            </div>
                          </div>
                          <div className="font-black text-sm" style={{ color:'#FF6B35' }}>₱{Math.round(item.price*size.multiplier)}</div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Remove Ingredients */}
                <div>
                  <h4 className="text-base font-black text-white mb-1 flex items-center gap-2">
                    <Trash2 size={16} style={{ color:'#ef4444' }}/> Remove Ingredients
                  </h4>
                  <p className="text-xs mb-3" style={{ color:'rgba(255,255,255,0.4)' }}>Click to remove — price reduces accordingly</p>
                  <div className="flex flex-wrap gap-2">
                    {item.ingredients?.map(ing => {
                      const removed = removedIngredients.includes(ing);
                      const price   = ingredientPrices[ing] || 20;
                      return (
                        <motion.button key={ing} whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
                          onClick={() => toggleIngredient(ing)}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
                          style={removed
                            ? { background:'rgba(239,68,68,0.1)', border:'1.5px solid rgba(239,68,68,0.5)', color:'rgba(239,68,68,0.6)', textDecoration:'line-through' }
                            : { background:'#1A1A1A', border:'1.5px solid rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.8)' }}>
                          {removed ? <X size={14} style={{ color:'#ef4444' }}/> : <Check size={14} style={{ color:'#10b981' }}/>}
                          {ing}
                          <span className="text-xs" style={{ color: removed ? '#ef4444' : 'rgba(255,255,255,0.3)' }}>
                            {removed ? `-₱${price}` : `₱${price}`}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                  {removedIngredients.length > 0 && (
                    <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
                      className="mt-3 p-4 rounded-2xl flex items-center justify-between"
                      style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
                      <div>
                        <div className="text-sm font-bold" style={{ color:'#ef4444' }}>{removedIngredients.length} ingredient{removedIngredients.length>1?'s':''} removed</div>
                        <div className="text-xs" style={{ color:'rgba(255,255,255,0.4)' }}>{removedIngredients.join(', ')}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black" style={{ color:'#10b981' }}>-₱{removedTotal}</div>
                        <button onClick={() => setRemovedIngredients([])} className="text-xs underline" style={{ color:'rgba(255,255,255,0.3)' }}>Restore all</button>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Extra Toppings */}
                <div>
                  <h4 className="text-base font-black text-white mb-1 flex items-center gap-2">
                    <Plus size={16} style={{ color:'#FF6B35' }}/> Add Extra Toppings
                  </h4>
                  <p className="text-xs mb-3" style={{ color:'rgba(255,255,255,0.4)' }}>Optional add-ons</p>
                  <div className="grid grid-cols-3 gap-2">
                    {extraOptions.map(opt => {
                      const isAdded = extraToppings.includes(opt.name);
                      return (
                        <motion.button key={opt.name} whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}
                          onClick={() => toggleExtra(opt.name)}
                          className="p-3 rounded-xl text-center transition-all"
                          style={isAdded
                            ? { background:'rgba(255,107,53,0.15)', border:'1.5px solid rgba(255,107,53,0.5)' }
                            : { background:'#1A1A1A', border:'1.5px solid rgba(255,255,255,0.06)' }}>
                          <div className="text-2xl mb-1">{opt.emoji}</div>
                          <div className="text-xs font-bold text-white leading-tight">{opt.name}</div>
                          <div className="text-xs font-black mt-1" style={{ color: isAdded ? '#FF6B35' : 'rgba(255,255,255,0.4)' }}>+₱{opt.price}</div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Special Instructions */}
                <div>
                  <h4 className="text-base font-black text-white mb-3 flex items-center gap-2">
                    <ChefHat size={16} style={{ color:'#F7931E' }}/> Special Instructions
                  </h4>
                  <textarea placeholder="Allergies, extra crispy, less salt..."
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    rows={3} className="w-full px-5 py-4 rounded-2xl text-white font-medium focus:outline-none resize-none"
                    style={{ background:'#1A1A1A', border:'1.5px solid rgba(255,255,255,0.06)', caretColor:'#FF6B35' }}
                    onFocus={e => e.target.style.borderColor='#FF6B35'}
                    onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.06)'}/>
                </div>
              </motion.div>
            )}

            {/* NUTRITION */}
            {activeTab === 'nutrition' && (
              <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} className="space-y-5">
                <div className="flex items-center justify-center py-4">
                  <div className="relative w-36 h-36">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8"/>
                      <motion.circle cx="50" cy="50" r="40" fill="none" stroke="url(#grad)" strokeWidth="8" strokeLinecap="round"
                        strokeDasharray={`${2*Math.PI*40}`}
                        initial={{ strokeDashoffset:2*Math.PI*40 }}
                        animate={{ strokeDashoffset:2*Math.PI*40*(1-(item.calories/2000)) }}
                        transition={{ duration:1.5, ease:'easeOut' }}/>
                      <defs>
                        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#FF6B35"/><stop offset="100%" stopColor="#F7931E"/>
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="text-3xl font-black text-white">{item.calories}</div>
                      <div className="text-xs" style={{ color:'rgba(255,255,255,0.5)' }}>calories</div>
                    </div>
                  </div>
                </div>
                <p className="text-center text-xs" style={{ color:'rgba(255,255,255,0.4)' }}>
                  {Math.round((item.calories/2000)*100)}% of daily recommended intake
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {nutritionData.map((n,i) => (
                    <div key={i} className="p-4 rounded-2xl flex items-center gap-3"
                      style={{ background:'#1A1A1A', border:'1px solid rgba(255,255,255,0.06)' }}>
                      <span className="text-2xl">{n.icon}</span>
                      <div>
                        <div className="text-xs" style={{ color:'rgba(255,255,255,0.4)' }}>{n.label}</div>
                        <div className="font-black text-white">{n.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-2xl" style={{ background:'rgba(247,147,30,0.08)', border:'1px solid rgba(247,147,30,0.2)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Info size={14} style={{ color:'#F7931E' }}/>
                    <span className="text-sm font-bold" style={{ color:'#F7931E' }}>Allergen Information</span>
                  </div>
                  <p className="text-xs" style={{ color:'rgba(255,255,255,0.5)' }}>
                    May contain: <span className="text-white font-semibold">Gluten, Dairy, Eggs</span>. Prepared in a shared kitchen.
                  </p>
                </div>
              </motion.div>
            )}

            {/* REVIEWS */}
            {activeTab === 'reviews' && (
              <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} className="space-y-4">
                <div className="p-6 rounded-2xl text-center" style={{ background:'#1A1A1A', border:'1px solid rgba(255,255,255,0.06)' }}>
                  <div className="text-6xl font-black text-white mb-2">{item.rating}</div>
                  <div className="flex justify-center gap-1 mb-2">
                    {[...Array(5)].map((_,i) => (
                      <Star key={i} size={20} className={i<Math.floor(item.rating)?'fill-yellow-400 text-yellow-400':'text-gray-600'}/>
                    ))}
                  </div>
                  <div className="text-sm" style={{ color:'rgba(255,255,255,0.4)' }}>Based on {item.reviews?.toLocaleString()} reviews</div>
                </div>
                {reviews.map((r,i) => (
                  <div key={i} className="p-5 rounded-2xl" style={{ background:'#1A1A1A', border:'1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{r.avatar}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-white">{r.name}</span>
                          <span className="text-xs" style={{ color:'rgba(255,255,255,0.3)' }}>{r.date}</span>
                        </div>
                        <div className="flex gap-0.5 mb-2">
                          {[...Array(5)].map((_,j) => (
                            <Star key={j} size={12} className={j<r.rating?'fill-yellow-400 text-yellow-400':'text-gray-600'}/>
                          ))}
                        </div>
                        <p className="text-sm" style={{ color:'rgba(255,255,255,0.6)' }}>{r.comment}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          {/* ── FOOTER ── */}
          <div className="flex-shrink-0 p-5" style={{ borderTop:'1px solid rgba(255,255,255,0.06)', background:'#0A0A0A' }}>

            {/* Price breakdown */}
            <AnimatePresence>
              {(removedIngredients.length > 0 || extraToppings.length > 0) && (
                <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }}
                  className="mb-4 p-4 rounded-2xl overflow-hidden"
                  style={{ background:'#1A1A1A', border:'1px solid rgba(255,255,255,0.06)' }}>
                  <div className="text-xs font-bold mb-2" style={{ color:'rgba(255,255,255,0.5)' }}>PRICE BREAKDOWN</div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span style={{ color:'rgba(255,255,255,0.5)' }}>Base ({selectedSize})</span>
                      <span className="text-white font-semibold">₱{basePrice}</span>
                    </div>
                    {removedIngredients.length > 0 && (
                      <div className="flex justify-between text-sm">
                        <span style={{ color:'#ef4444' }}>Removed ({removedIngredients.length})</span>
                        <span style={{ color:'#10b981' }} className="font-semibold">-₱{removedTotal}</span>
                      </div>
                    )}
                    {extraToppings.length > 0 && (
                      <div className="flex justify-between text-sm">
                        <span style={{ color:'#F7931E' }}>Extras ({extraToppings.length})</span>
                        <span style={{ color:'#FF6B35' }} className="font-semibold">+₱{extraTotal}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-4">
              {/* Qty */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                style={{ background:'#1A1A1A', border:'1px solid rgba(255,255,255,0.06)' }}>
                <motion.button whileHover={{ scale:1.2 }} whileTap={{ scale:0.9 }}
                  onClick={() => setQuantity(q => Math.max(1, q-1))}
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={quantity===1 ? { color:'rgba(255,255,255,0.2)' } : { background:'rgba(255,107,53,0.2)', color:'#FF6B35' }}>
                  <Minus size={14}/>
                </motion.button>
                <span className="text-xl font-black text-white w-6 text-center">{quantity}</span>
                <motion.button whileHover={{ scale:1.2 }} whileTap={{ scale:0.9 }}
                  onClick={() => setQuantity(q => q+1)}
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background:'rgba(255,107,53,0.2)', color:'#FF6B35' }}>
                  <Plus size={14}/>
                </motion.button>
              </div>

              {/* Add & Go */}
              <motion.button
                whileHover={{ scale:1.02, y:-2 }} whileTap={{ scale:0.98 }}
                onClick={handleAddAndOrder}
                disabled={added}
                className="flex-1 py-4 rounded-2xl font-black text-lg text-white flex items-center justify-center gap-3"
                style={added
                  ? { background:'linear-gradient(135deg,#10b981,#059669)', boxShadow:'0 8px 30px rgba(16,185,129,0.3)' }
                  : { background:'linear-gradient(135deg,#FF6B35,#F7931E)', boxShadow:'0 8px 30px rgba(255,107,53,0.35)' }}>
                <AnimatePresence mode="wait">
                  {added ? (
                    <motion.span key="done" initial={{ opacity:0, scale:0.8 }} animate={{ opacity:1, scale:1 }}
                      className="flex items-center gap-2">
                      <Check size={22}/> Going to Order...
                    </motion.span>
                  ) : (
                    <motion.span key="add" initial={{ opacity:0, scale:0.8 }} animate={{ opacity:1, scale:1 }}
                      className="flex items-center gap-2">
                      <ShoppingCart size={22}/>
                      Add & Order · ₱{totalPrice.toLocaleString()}
                      <ArrowRight size={18}/>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ItemModal;