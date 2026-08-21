import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Flame, AlertCircle, User, Phone, MapPin, CheckCircle } from 'lucide-react';

const SignupPage = () => {
  const navigate = useNavigate();
  const { signup, currentUser } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (currentUser) navigate('/');
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validation
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    const result = await signup({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      password: formData.password,
    });

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Signup failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a0f0a 50%, #0A0A0A 100%)' }}>
      
      {/* Background */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `linear-gradient(rgba(255,107,53,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,107,53,0.4) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}/>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-15"
        style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }}/>

      {/* Card */}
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
            Join CrustBurger
          </h1>
          <p className="text-center mb-8" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Create your account to start ordering
          </p>

          {/* Error */}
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
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Full Name *</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}/>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Juan Dela Cruz"
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-white font-medium focus:outline-none transition-all"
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

            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Email Address *</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}/>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-white font-medium focus:outline-none transition-all"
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

            {/* Phone */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}/>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+63 917 123 4567"
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-white font-medium focus:outline-none transition-all"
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

            {/* Address */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Address</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 w-5 h-5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}/>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street, City"
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-white font-medium focus:outline-none transition-all"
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
              <label className="block text-sm font-bold text-white mb-2">Password *</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}/>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-3.5 rounded-2xl text-white font-medium focus:outline-none transition-all"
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

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Confirm Password *</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}/>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-white font-medium focus:outline-none transition-all"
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

            {/* Submit */}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl font-black text-lg text-white flex items-center justify-center gap-3 disabled:opacity-60 mt-6"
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
                  Creating Account...
                </>
              ) : (
                <>
                  <Flame size={20}/>
                  Sign Up
                  <CheckCircle size={20}/>
                </>
              )}
            </motion.button>
          </form>

          {/* Login Link */}
          <div className="mt-8 text-center">
            <p style={{ color: 'rgba(255,255,255,0.5)' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-bold"
                style={{ color: '#FF6B35' }}>
                Log in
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

export default SignupPage;