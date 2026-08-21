import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Flame, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, currentUser } = useAuth();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'admin') navigate('/admin');
      else if (currentUser.role === 'rider') navigate('/rider');
      else navigate('/');
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      // Redirect based on role
      if (result.user.role === 'admin') navigate('/admin');
      else if (result.user.role === 'rider') navigate('/rider');
      else navigate('/');
    } else {
      setError(result.error || 'Login failed');
      setLoading(false);
    }
  };

  const demoCredentials = [
    { label: 'Admin', email: 'admin@crustburger.com', password: 'admin123' },
    { label: 'Customer', email: 'demo@example.com', password: 'demo123' },
    { label: 'Rider', email: 'rider@crustburger.com', password: 'password123' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a0f0a 50%, #0A0A0A 100%)' }}>
      
      {/* Background elements */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `linear-gradient(rgba(255,107,53,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,107,53,0.4) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}/>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-15"
        style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }}/>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-10"
        style={{ background: 'radial-gradient(circle, #F7931E, transparent)' }}/>

      {/* Floating emojis */}
      {['🍕','🍔','🔐','✨','⭐','🔥'].map((e,i) => (
        <motion.div key={i}
          animate={{ y:[0,-18,0], opacity:[0.15,0.3,0.15] }}
          transition={{ duration:4+i, repeat:Infinity, delay:i*0.6 }}
          className="absolute text-4xl pointer-events-none select-none"
          style={{ left:`${8+i*15}%`, top:`${20+(i%3)*22}%` }}>
          {e}
        </motion.div>
      ))}

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10">
        
        <div className="rounded-3xl p-8 md:p-10"
          style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.08)' }}>
          
          {/* Logo */}
          <Link to="/" className="flex items-center justify-center gap-3 mb-8">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{ background: 'linear-gradient(135deg, #FF6B35, #F7931E)' }}>
              🍕
            </motion.div>
          </Link>

          <h1 className="text-4xl font-black text-white text-center mb-2"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Welcome Back!
          </h1>
          <p className="text-center mb-8" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Log in to your CrustBurger account
          </p>

          {/* Error Alert */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl flex items-center gap-3"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
              <AlertCircle size={18} style={{ color: '#ef4444' }}/>
              <span className="text-sm font-semibold" style={{ color: '#ef4444' }}>{error}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}/>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
                  style={{
                    background: '#1A1A1A',
                    border: '2px solid rgba(255,255,255,0.06)',
                    caretColor: '#FF6B35'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}/>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-4 rounded-2xl text-white font-medium focus:outline-none transition-all"
                  style={{
                    background: '#1A1A1A',
                    border: '2px solid rgba(255,255,255,0.06)',
                    caretColor: '#FF6B35'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
              </div>
            </div>

            {/* Submit */}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl font-black text-lg text-white flex items-center justify-center gap-3 disabled:opacity-60"
              style={{
                background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                boxShadow: '0 8px 30px rgba(255,107,53,0.35)'
              }}>
              {loading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 rounded-full border-2"
                    style={{ borderColor: 'white', borderTopColor: 'transparent' }}/>
                  Logging in...
                </>
              ) : (
                <>
                  <Flame size={20}/>
                  Log In
                  <ArrowRight size={20}/>
                </>
              )}
            </motion.button>
          </form>

          {/* Demo Accounts */}
          <div className="mt-6">
            <div className="text-xs font-bold text-center mb-3"
              style={{ color: 'rgba(255,255,255,0.4)' }}>
              Quick Login (Demo Accounts)
            </div>
            <div className="flex gap-3">
              {demoCredentials.map((cred, i) => (
                <button
                  key={i}
                  onClick={() => setFormData({ email: cred.email, password: cred.password })}
                  className="flex-1 p-3 rounded-xl text-xs font-bold transition-all"
                  style={{
                    background: 'rgba(255,107,53,0.1)',
                    border: '1px solid rgba(255,107,53,0.3)',
                    color: '#FF6B35'
                  }}>
                  {cred.label === 'Admin' ? '👑' : cred.label === 'Rider' ? '🏍️' : '👤'} {cred.label}
                </button>
              ))}
            </div>
          </div>

          {/* Signup Link */}
          <div className="mt-8 text-center">
            <p style={{ color: 'rgba(255,255,255,0.5)' }}>
              Don't have an account?{' '}
              <Link to="/signup" className="font-bold"
                style={{ color: '#FF6B35' }}>
                Sign up
              </Link>
            </p>
          </div>

          {/* Back to Home */}
          <Link to="/">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-4 py-3 rounded-xl font-bold text-sm transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.6)',
                border: '1px solid rgba(255,255,255,0.08)'
              }}>
              ← Back to Home
            </motion.button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;