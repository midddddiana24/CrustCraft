import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Pizza, Instagram, Facebook, Twitter, Mail, Phone, MapPin, Flame, ArrowRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{ background: '#0A0A0A', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      
      {/* Newsletter Strip */}
      <div style={{ background: '#111111', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-black text-white mb-1">Get exclusive deals! 🔥</h3>
              <p className="text-muted">Subscribe for special offers on pizzas & burgers</p>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="input-dark flex-1 md:w-72 py-3"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn btn-primary flex items-center gap-2 py-3"
              >
                Subscribe <ArrowRight size={18} />
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid md:grid-cols-4 gap-12">
          
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
                🍕
              </div>
              <div>
                <div className="text-2xl font-black text-white">
                  Crust<span className="gradient-text">Burger</span>
                </div>
                <div className="text-xs text-muted">Pizza & Grill</div>
              </div>
            </Link>
            <p className="text-muted leading-relaxed mb-6">
              Premium pizzas and gourmet burgers crafted with love. 
              Delivering happiness since 2019.
            </p>
            <div className="flex gap-3">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <motion.a
                  key={i}
                  href="#"
                  whileHover={{ scale: 1.1, y: -3 }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-muted hover:text-white transition-colors"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <Icon size={18} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-black text-white text-lg mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {['Home', 'Menu', 'Order Now', 'Track Order', 'About Us'].map((item) => (
                <li key={item}>
                  <Link to="/"
                    className="text-muted hover:text-primary transition-colors flex items-center gap-2 group"
                  >
                    <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Menu Categories */}
          <div>
            <h4 className="font-black text-white text-lg mb-6">Our Menu</h4>
            <ul className="space-y-3">
              {['🍕 Pizzas', '🍔 Burgers', '🍟 Sides', '🥤 Drinks', '🍰 Desserts'].map((item) => (
                <li key={item}>
                  <Link to="/menu"
                    className="text-muted hover:text-primary transition-colors flex items-center gap-2"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-black text-white text-lg mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Phone size={18} className="text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-white font-semibold">+63 917 123 4567</div>
                  <div className="text-muted text-sm">Mon-Sun, 10AM-11PM</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={18} className="text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-white font-semibold">hello@crustburger.com</div>
                  <div className="text-muted text-sm">24/7 Support</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-white font-semibold">Makati City, Philippines</div>
                  <div className="text-muted text-sm">Multiple branches</div>
                </div>
              </li>
            </ul>

            {/* Status */}
            <div className="mt-6 flex items-center gap-3 px-4 py-3 rounded-xl"
              style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-green-400 font-semibold text-sm">Open Now · Until 11PM</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-muted text-sm">
              © 2024 CrustBurger. All rights reserved. | Built for Educational Purpose 🎓
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-muted hover:text-primary text-sm transition-colors">Privacy Policy</a>
              <a href="#" className="text-muted hover:text-primary text-sm transition-colors">Terms of Service</a>
              <a href="#" className="text-muted hover:text-primary text-sm transition-colors">FAQ</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;