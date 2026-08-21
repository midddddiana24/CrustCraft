import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame, Star, Clock, Award, Heart,
  ChefHat, Users, MapPin, Phone, Mail,
  Instagram, Facebook, Twitter, ArrowRight,
  Sparkles, Shield, Leaf, Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutPage = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [activeValue, setActiveValue] = useState(null);

  const stats = [
    { value: '10K+', label: 'Happy Customers', emoji: '😊' },
    { value: '4.9★', label: 'Average Rating',  emoji: '⭐' },
    { value: '50+',  label: 'Menu Items',       emoji: '🍕' },
    { value: '5yrs', label: 'In Business',      emoji: '🏆' },
  ];

  const team = [
    { name: 'Marco Reyes',     role: 'Head Chef & Founder',  emoji: '👨‍🍳', specialty: 'Neapolitan Pizzas', years: '15 yrs exp' },
    { name: 'Sofia Cruz',      role: 'Burger Specialist',    emoji: '👩‍🍳', specialty: 'Smash Burgers',     years: '10 yrs exp' },
    { name: 'Diego Santos',    role: 'Pastry & Desserts',    emoji: '👨‍🍳', specialty: 'Sweet Creations',   years: '8 yrs exp'  },
    { name: 'Lena Villanueva', role: 'Operations Manager',   emoji: '👩‍💼', specialty: 'Quality Control',   years: '12 yrs exp' },
  ];

  const values = [
    { icon: <Flame size={28}/>,  title: 'Cooked with Passion', color: '#FF6B35', emoji: '🔥', desc: 'Every item is made to order with real love and dedication. We never compromise on flavor or quality.' },
    { icon: <Leaf size={28}/>,   title: 'Fresh Ingredients',   color: '#10b981', emoji: '🌿', desc: 'We source only the freshest ingredients daily from trusted local suppliers and premium importers.' },
    { icon: <Zap size={28}/>,    title: 'Fast Delivery',       color: '#F7931E', emoji: '⚡', desc: 'Our optimized delivery network ensures your food arrives hot and fresh in 30 minutes or less.' },
    { icon: <Shield size={28}/>, title: 'Quality Guaranteed',  color: '#6366f1', emoji: '🛡️', desc: 'Strict food safety standards and quality checks at every stage from kitchen to your doorstep.' },
    { icon: <Heart size={28}/>,  title: 'Customer First',      color: '#ef4444', emoji: '❤️', desc: "Your satisfaction is our #1 priority. Not happy? We'll make it right — always and every time." },
    { icon: <Users size={28}/>,  title: 'Community Focused',   color: '#f59e0b', emoji: '🤝', desc: 'Proudly Filipino. We support local farmers, suppliers, and give back to our community.' },
  ];

  const milestones = [
    { year: '2019', title: 'CrustBurger Founded',        emoji: '🌱', desc: 'Started as a small pizza stall in Makati with just 5 menu items and a big dream.' },
    { year: '2020', title: 'Burgers Introduced',         emoji: '🍔', desc: 'Added our signature smash burgers to the menu. The Classic Smash became an instant hit!' },
    { year: '2021', title: '1,000 Orders Milestone',     emoji: '🎉', desc: 'Reached our first 1,000 orders and opened our second branch in BGC.' },
    { year: '2022', title: 'Best Food App Award',        emoji: '🏆', desc: 'Won the Best Local Food Brand award at the Philippine Food Excellence Awards.' },
    { year: '2023', title: '5,000+ Happy Customers',     emoji: '⭐', desc: 'Our loyal customer base grew to over 5,000 with a 4.9-star average rating.' },
    { year: '2024', title: 'Going Digital & Nationwide', emoji: '🚀', desc: 'Launched our online ordering system and started nationwide delivery partnerships.' },
  ];

  const faqs = [
    { q: 'What are your operating hours?',       a: 'We are open daily from 10:00 AM to 11:00 PM, including holidays.' },
    { q: 'How long does delivery take?',          a: 'Most deliveries arrive within 30-45 minutes depending on your location and order volume.' },
    { q: 'Do you offer vegetarian options?',      a: 'Yes! We have a full Veggie Garden pizza and Veggie Smash burger, plus several veg-friendly sides.' },
    { q: 'Can I customize my order?',             a: 'Absolutely! Use our Customize feature on any menu item to remove or add ingredients to your liking.' },
    { q: 'What payment methods do you accept?',  a: 'We accept Cash on Delivery (COD), GCash, Maya, and major credit/debit cards.' },
    { q: 'Do you cater for events?',             a: 'Yes! We offer catering for parties and corporate events. Contact us for a custom quote.' },
  ];

  return (
    <div style={{ background: '#0A0A0A', minHeight: '100vh' }}>

      {/* ══ HERO ══ */}
      <section className="relative py-28 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a0f0a 50%, #0A0A0A 100%)' }}>
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `linear-gradient(rgba(255,107,53,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,107,53,0.4) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}/>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-15"
          style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }}/>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-10"
          style={{ background: 'radial-gradient(circle, #F7931E, transparent)' }}/>

        {['🍕','🍔','🏆','❤️','⭐','🔥'].map((e,i) => (
          <motion.div key={i}
            animate={{ y:[0,-18,0], opacity:[0.15,0.3,0.15] }}
            transition={{ duration:4+i, repeat:Infinity, delay:i*0.6 }}
            className="absolute text-4xl pointer-events-none select-none"
            style={{ left:`${8+i*15}%`, top:`${20+(i%3)*22}%` }}>
            {e}
          </motion.div>
        ))}

        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-8"
            style={{ background:'rgba(255,107,53,0.1)', border:'1px solid rgba(255,107,53,0.3)' }}>
            <Sparkles size={14} style={{ color:'#FF6B35' }}/>
            <span className="text-sm font-bold" style={{ color:'#FF6B35' }}>Our Story Since 2019</span>
          </motion.div>

          <motion.h1 initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
            className="text-7xl md:text-9xl font-black text-white mb-6 leading-none"
            style={{ fontFamily:'Space Grotesk, sans-serif' }}>
            About
            <span style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', display:'block' }}>
              CrustBurger
            </span>
          </motion.h1>

          <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.2 }}
            className="text-xl max-w-3xl mx-auto mb-12 leading-relaxed"
            style={{ color:'rgba(255,255,255,0.5)' }}>
            We started with a simple dream — to serve the most delicious pizza and burgers in the Philippines.
            Today, we're proud to be the go-to spot for food lovers who demand nothing but the best. 🍕❤️🍔
          </motion.p>

          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((s,i) => (
              <motion.div key={i} whileHover={{ y:-8 }}
                className="p-6 rounded-3xl text-center"
                style={{ background:'#111111', border:'1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-4xl mb-3">{s.emoji}</div>
                <div className="text-3xl font-black mb-1"
                  style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                  {s.value}
                </div>
                <div className="text-sm" style={{ color:'rgba(255,255,255,0.4)' }}>{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ OUR STORY ══ */}
      <section className="py-24" style={{ background:'#111111' }}>
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity:0, x:-40 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }}>
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
                style={{ background:'rgba(255,107,53,0.1)', border:'1px solid rgba(255,107,53,0.3)' }}>
                <Flame size={14} style={{ color:'#FF6B35' }}/>
                <span className="text-sm font-bold" style={{ color:'#FF6B35' }}>Our Story</span>
              </div>
              <h2 className="text-5xl font-black text-white mb-6" style={{ fontFamily:'Space Grotesk, sans-serif' }}>
                Born from a
                <span style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}> Passion </span>
                for Food
              </h2>
              <div className="space-y-4" style={{ color:'rgba(255,255,255,0.6)' }}>
                <p className="text-lg leading-relaxed">
                  CrustBurger started in 2019 when Chef Marco Reyes decided to turn his lifelong passion
                  for Neapolitan pizza into something bigger. Operating from a small stall in Makati,
                  he perfected his dough recipe over hundreds of test batches.
                </p>
                <p className="text-lg leading-relaxed">
                  In 2020, we added our now-famous smash burgers — the combination was an instant hit.
                  Customers loved having premium pizza AND gourmet burgers, all made fresh to order.
                </p>
                <p className="text-lg leading-relaxed">
                  Today, CrustBurger serves thousands of happy customers every month. But our heart
                  remains the same — great food, made with love, served fast. 🔥
                </p>
              </div>
              <Link to="/menu">
                <motion.button whileHover={{ scale:1.05, y:-3 }} whileTap={{ scale:0.97 }}
                  className="mt-8 px-10 py-5 rounded-2xl font-black text-white flex items-center gap-3"
                  style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow:'0 8px 30px rgba(255,107,53,0.35)' }}>
                  <Flame size={20}/> Explore Our Menu <ArrowRight size={20}/>
                </motion.button>
              </Link>
            </motion.div>

            <motion.div initial={{ opacity:0, x:40 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }}
              className="relative flex items-center justify-center min-h-80">
              <div className="absolute w-80 h-80 rounded-full blur-3xl opacity-20"
                style={{ background:'radial-gradient(circle, #FF6B35, transparent)' }}/>
              <motion.div animate={{ rotate:360 }} transition={{ duration:20, repeat:Infinity, ease:'linear' }}
                className="absolute w-72 h-72 rounded-full"
                style={{ border:'1px dashed rgba(255,107,53,0.2)' }}/>
              <motion.div animate={{ rotate:-360 }} transition={{ duration:15, repeat:Infinity, ease:'linear' }}
                className="absolute w-56 h-56 rounded-full"
                style={{ border:'1px dashed rgba(247,147,30,0.15)' }}/>
              <motion.div animate={{ y:[0,-20,0] }} transition={{ duration:3, repeat:Infinity }} className="z-10 text-center">
                <div className="text-[130px] leading-none" style={{ filter:'drop-shadow(0 20px 40px rgba(255,107,53,0.5))' }}>🍕</div>
                <div className="text-[90px] leading-none -mt-4" style={{ filter:'drop-shadow(0 20px 40px rgba(247,147,30,0.5))' }}>🍔</div>
              </motion.div>
              {[
                { emoji:'🔥', label:'#1 Pizza',  sub:'in Makati',     pos:'-top-4 -left-4' },
                { emoji:'⭐', label:'4.9 Stars', sub:'2,400 reviews', pos:'-bottom-4 -right-4' },
              ].map((card,i) => (
                <motion.div key={i} animate={{ y:[0,-10,0] }} transition={{ duration:3+i, repeat:Infinity, delay:i }}
                  className={`absolute ${card.pos} p-4 rounded-2xl`}
                  style={{ background:'#1A1A1A', border:'1px solid rgba(255,255,255,0.08)' }}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{card.emoji}</span>
                    <div>
                      <div className="font-black text-white">{card.label}</div>
                      <div className="text-xs" style={{ color:'rgba(255,255,255,0.4)' }}>{card.sub}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ VALUES ══ */}
      <section className="py-24" style={{ background:'#0A0A0A' }}>
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
            className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
              style={{ background:'rgba(255,107,53,0.1)', border:'1px solid rgba(255,107,53,0.3)' }}>
              <Heart size={14} style={{ color:'#FF6B35' }}/>
              <span className="text-sm font-bold" style={{ color:'#FF6B35' }}>What We Stand For</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-white mb-4" style={{ fontFamily:'Space Grotesk, sans-serif' }}>
              Our <span style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Core Values</span>
            </h2>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((v,i) => (
              <motion.div key={i}
                initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
                transition={{ delay:i*0.1 }} whileHover={{ y:-10 }}
                onClick={() => setActiveValue(activeValue===i ? null : i)}
                className="p-8 rounded-3xl cursor-pointer transition-all duration-500"
                style={{
                  background: activeValue===i ? `${v.color}12` : '#111111',
                  border: activeValue===i ? `1px solid ${v.color}40` : '1px solid rgba(255,255,255,0.06)'
                }}>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
                  style={{ background:`${v.color}18`, border:`1px solid ${v.color}30` }}>
                  <span style={{ color:v.color }}>{v.icon}</span>
                </div>
                <div className="text-3xl mb-3">{v.emoji}</div>
                <h3 className="text-xl font-black text-white mb-3" style={{ fontFamily:'Space Grotesk, sans-serif' }}>{v.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color:'rgba(255,255,255,0.5)' }}>{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TIMELINE ══ */}
      <section className="py-24" style={{ background:'#111111' }}>
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
            className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
              style={{ background:'rgba(255,107,53,0.1)', border:'1px solid rgba(255,107,53,0.3)' }}>
              <Clock size={14} style={{ color:'#FF6B35' }}/>
              <span className="text-sm font-bold" style={{ color:'#FF6B35' }}>Our Journey</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-white mb-4" style={{ fontFamily:'Space Grotesk, sans-serif' }}>
              Our <span style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Milestones</span>
            </h2>
          </motion.div>
          <div className="max-w-3xl mx-auto relative">
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 hidden md:block"
              style={{ background:'linear-gradient(180deg, #FF6B35, #F7931E, rgba(255,255,255,0.04))' }}/>
            <div className="space-y-8">
              {milestones.map((m,i) => (
                <motion.div key={i}
                  initial={{ opacity:0, x:i%2===0?-40:40 }}
                  whileInView={{ opacity:1, x:0 }} viewport={{ once:true }}
                  transition={{ delay:i*0.1 }}
                  className={`flex items-center gap-6 ${i%2===0?'md:flex-row':'md:flex-row-reverse'}`}>
                  <div className="flex-1">
                    <motion.div whileHover={{ y:-6 }} className="p-6 rounded-3xl"
                      style={{ background:'#1A1A1A', border:'1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-3xl">{m.emoji}</span>
                        <span className="px-3 py-1.5 rounded-full text-xs font-black"
                          style={{ background:'rgba(255,107,53,0.15)', color:'#FF6B35', border:'1px solid rgba(255,107,53,0.3)' }}>
                          {m.year}
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-white mb-2">{m.title}</h3>
                      <p className="text-sm leading-relaxed" style={{ color:'rgba(255,255,255,0.5)' }}>{m.desc}</p>
                    </motion.div>
                  </div>
                  <motion.div whileInView={{ scale:[0,1.2,1] }} viewport={{ once:true }} transition={{ delay:i*0.1 }}
                    className="w-5 h-5 rounded-full flex-shrink-0 hidden md:block"
                    style={{ background:'linear-gradient(135deg,#FF6B35,#F7931E)', boxShadow:'0 0 20px rgba(255,107,53,0.5)' }}/>
                  <div className="flex-1 hidden md:block"/>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ TEAM ══ */}
      <section className="py-24" style={{ background:'#0A0A0A' }}>
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
            className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
              style={{ background:'rgba(255,107,53,0.1)', border:'1px solid rgba(255,107,53,0.3)' }}>
              <Users size={14} style={{ color:'#FF6B35' }}/>
              <span className="text-sm font-bold" style={{ color:'#FF6B35' }}>The People Behind</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-white mb-4" style={{ fontFamily:'Space Grotesk, sans-serif' }}>
              Meet the <span style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Team</span>
            </h2>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member,i) => (
              <motion.div key={i}
                initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
                transition={{ delay:i*0.1 }} whileHover={{ y:-10 }}
                className="p-8 rounded-3xl text-center relative overflow-hidden group"
                style={{ background:'#111111', border:'1px solid rgba(255,255,255,0.06)' }}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background:'radial-gradient(circle at 50% 0%, rgba(255,107,53,0.06), transparent 70%)' }}/>
                <motion.div whileHover={{ rotate:15, scale:1.1 }} transition={{ duration:0.3 }}
                  className="text-7xl mb-5 inline-block"
                  style={{ filter:'drop-shadow(0 8px 20px rgba(255,107,53,0.3))' }}>
                  {member.emoji}
                </motion.div>
                <h3 className="text-xl font-black text-white mb-1" style={{ fontFamily:'Space Grotesk, sans-serif' }}>{member.name}</h3>
                <div className="text-sm font-bold mb-3" style={{ color:'#FF6B35' }}>{member.role}</div>
                <div className="px-3 py-1.5 rounded-full text-xs font-bold mb-2 inline-block"
                  style={{ background:'rgba(255,107,53,0.1)', color:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,107,53,0.2)' }}>
                  {member.specialty}
                </div>
                <div className="text-xs" style={{ color:'rgba(255,255,255,0.3)' }}>{member.years}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FAQ ══ */}
      <section className="py-24" style={{ background:'#111111' }}>
        <div className="container mx-auto px-6 max-w-3xl">
          <motion.div initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
            className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-6"
              style={{ background:'rgba(255,107,53,0.1)', border:'1px solid rgba(255,107,53,0.3)' }}>
              <Sparkles size={14} style={{ color:'#FF6B35' }}/>
              <span className="text-sm font-bold" style={{ color:'#FF6B35' }}>Got Questions?</span>
            </div>
            <h2 className="text-5xl font-black text-white mb-4" style={{ fontFamily:'Space Grotesk, sans-serif' }}>
              Frequently <span style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Asked</span>
            </h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((faq,i) => (
              <motion.div key={i}
                initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
                transition={{ delay:i*0.08 }}
                className="rounded-2xl overflow-hidden cursor-pointer"
                style={{
                  background: openFaq===i ? 'rgba(255,107,53,0.08)' : '#1A1A1A',
                  border: openFaq===i ? '1px solid rgba(255,107,53,0.3)' : '1px solid rgba(255,255,255,0.06)'
                }}
                onClick={() => setOpenFaq(openFaq===i ? null : i)}>
                <div className="flex items-center justify-between p-6">
                  <span className="font-bold text-white pr-4">{faq.q}</span>
                  <motion.div animate={{ rotate: openFaq===i ? 45 : 0 }} transition={{ duration:0.2 }}
                    className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background:'rgba(255,107,53,0.1)', color:'#FF6B35' }}>
                    <span className="text-xl font-black leading-none">+</span>
                  </motion.div>
                </div>
                <AnimatePresence>
                  {openFaq===i && (
                    <motion.div
                      initial={{ opacity:0, height:0 }}
                      animate={{ opacity:1, height:'auto' }}
                      exit={{ opacity:0, height:0 }}
                      className="px-6 pb-6 overflow-hidden">
                      <p className="leading-relaxed" style={{ color:'rgba(255,255,255,0.6)' }}>{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CONTACT ══ */}
      <section className="py-24" style={{ background:'#0A0A0A' }}>
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
            className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4" style={{ fontFamily:'Space Grotesk, sans-serif' }}>
              Get in <span style={{ background:'linear-gradient(135deg, #FF6B35, #F7931E)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Touch</span>
            </h2>
            <p className="text-xl" style={{ color:'rgba(255,255,255,0.5)' }}>We'd love to hear from you!</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
            {[
              { icon:<Phone size={24}/>,  title:'Call Us',  value:'+63 917 123 4567',      sub:'Mon-Sun, 10AM–11PM', color:'#FF6B35' },
              { icon:<Mail size={24}/>,   title:'Email Us', value:'hello@crustburger.com', sub:'24/7 Support',       color:'#F7931E' },
              { icon:<MapPin size={24}/>, title:'Find Us',  value:'Makati City, PH',       sub:'Multiple Branches',  color:'#FF6B35' },
            ].map((c,i) => (
              <motion.div key={i}
                initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
                transition={{ delay:i*0.1 }} whileHover={{ y:-8 }}
                className="p-8 rounded-3xl text-center"
                style={{ background:'#111111', border:'1px solid rgba(255,255,255,0.06)' }}>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                  style={{ background:`${c.color}15`, border:`1px solid ${c.color}30` }}>
                  <span style={{ color:c.color }}>{c.icon}</span>
                </div>
                <div className="text-sm font-bold mb-2" style={{ color:'rgba(255,255,255,0.4)' }}>{c.title}</div>
                <div className="font-black text-white text-lg mb-1">{c.value}</div>
                <div className="text-sm" style={{ color:'rgba(255,255,255,0.4)' }}>{c.sub}</div>
              </motion.div>
            ))}
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 flex-wrap">
            <div className="flex items-center gap-3">
              {[Instagram, Facebook, Twitter].map((Icon,i) => (
                <motion.a key={i} href="#" whileHover={{ scale:1.1, y:-3 }}
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background:'#111111', border:'1px solid rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.5)' }}>
                  <Icon size={20}/>
                </motion.a>
              ))}
            </div>
            <div className="flex items-center gap-3 px-6 py-3 rounded-xl"
              style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.3)' }}>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"/>
              <span className="text-green-400 font-bold">Open Now · Closes at 11PM</span>
            </div>
          </div>
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section className="py-24 relative overflow-hidden"
        style={{ background:'linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FF6B35 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage:'radial-gradient(circle, rgba(0,0,0,0.4) 1px, transparent 1px)', backgroundSize:'25px 25px' }}/>
        {['🍕','🍔','🍟','🧀','🥤'].map((e,i) => (
          <motion.div key={i}
            animate={{ y:[0,-25,0], rotate:[0,15,-15,0] }}
            transition={{ duration:4+i, repeat:Infinity, delay:i*0.4 }}
            className="absolute text-5xl opacity-20 pointer-events-none"
            style={{ left:`${5+i*20}%`, top:`${20+(i%2)*40}%` }}>
            {e}
          </motion.div>
        ))}
        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div initial={{ opacity:0, scale:0.9 }} whileInView={{ opacity:1, scale:1 }} viewport={{ once:true }}
            transition={{ type:'spring', bounce:0.4 }}>
            <div className="text-8xl mb-6">🍕🍔</div>
            <h2 className="text-6xl font-black text-white mb-4 leading-tight" style={{ fontFamily:'Space Grotesk, sans-serif' }}>
              Ready to Order?
            </h2>
            <p className="text-xl text-white/80 mb-10 max-w-xl mx-auto">
              Experience the best pizza and burgers in the Philippines. Taste the CrustBurger difference!
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/order">
                <motion.button whileHover={{ scale:1.05, y:-3 }} whileTap={{ scale:0.97 }}
                  className="px-12 py-5 rounded-2xl font-black text-xl flex items-center gap-3"
                  style={{ background:'#0A0A0A', color:'#FF6B35', boxShadow:'0 8px 40px rgba(0,0,0,0.3)' }}>
                  <Flame size={24}/> Order Now <ArrowRight size={22}/>
                </motion.button>
              </Link>
              <Link to="/menu">
                <motion.button whileHover={{ scale:1.05, y:-3 }} whileTap={{ scale:0.97 }}
                  className="px-12 py-5 rounded-2xl font-black text-xl text-white flex items-center gap-3"
                  style={{ background:'rgba(255,255,255,0.2)', backdropFilter:'blur(10px)' }}>
                  <Sparkles size={24}/> View Menu
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;