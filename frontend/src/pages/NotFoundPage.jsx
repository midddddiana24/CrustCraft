import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowRight } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center px-6" style={{ background: '#0A0A0A' }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-lg"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-9xl mb-6"
        >
          🍕
        </motion.div>
        <h1 className="text-8xl font-black mb-4" style={{ color: '#FF6B35' }}>404</h1>
        <h2 className="text-3xl font-black text-white mb-4">Page Not Found</h2>
        <p className="text-lg mb-10" style={{ color: 'rgba(255,255,255,0.5)' }}>
          Looks like this page got eaten! Let's get you back to ordering.
        </p>
        <Link to="/">
          <motion.button
            whileHover={{ scale: 1.05, y: -3 }}
            whileTap={{ scale: 0.97 }}
            className="px-10 py-4 rounded-2xl font-bold text-white text-lg flex items-center gap-3 mx-auto"
            style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)', boxShadow: '0 8px 30px rgba(255,107,53,0.35)' }}
          >
            <Home size={20} />
            Back to Home
            <ArrowRight size={20} />
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
