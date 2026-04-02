import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white z-50 overflow-hidden">
      
      {/* LEFT FORM HALF */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        {/* Subtle background blob for the form side */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse pointer-events-none"></div>

        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md relative z-10"
        >
          <div className="mb-10 text-center lg:text-left">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm border border-blue-100">
               🏥
            </div>
            <h2 className="text-4xl font-display font-bold text-gray-900 mb-2">Welcome Back</h2>
            <p className="text-gray-500 font-medium tracking-wide">Sign in to your NeuroCare dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-danger-50 border-l-4 border-danger-500 text-danger-700 p-4 rounded-r-lg font-medium shadow-sm flex items-center justify-between"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center text-gray-400 text-xl">📧</span>
                <input 
                  type="email" 
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-medium" 
                  placeholder="name@example.com"
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center text-gray-400 text-xl">🔒</span>
                <input 
                  type="password" 
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-medium" 
                  placeholder="••••••••"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:bg-blue-300 text-white font-bold py-4 rounded-xl text-lg transition-all shadow-md hover:shadow-lg mt-2 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
              ) : 'Access Dashboard'}
            </button>
          </form>

          <div className="mt-8 text-center lg:text-left text-gray-500 font-medium group">
            New to this platform? <Link to="/register" className="text-blue-600 font-bold ml-1 relative">
               Register completely free
               <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* RIGHT IMAGE HALF */}
      <div className="hidden lg:flex w-1/2 relative bg-gray-900 overflow-hidden">
        {/* Dynamic Background Image placed deliberately on the right */}
        <motion.div 
          animate={{ x: ["0%", "-5%", "0%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -inset-10 bg-cover bg-center opacity-80"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1620712948343-0036ca5a1148?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-gray-900/40 mix-blend-multiply"></div>
        
        <div className="relative z-10 flex flex-col items-start justify-end p-16 w-full text-white pb-32">
          <motion.h1 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-6xl font-display font-extrabold tracking-tight mb-4 drop-shadow-md"
          >
            Neuro<span className="text-blue-400">Care</span> AI
          </motion.h1>
          <motion.p 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xl text-blue-100 font-medium max-w-lg leading-relaxed drop-shadow-md"
          >
            Advanced monitoring, real-time dispatch logic, and seamless caregiver integration, all housed in a beautifully accessible interface.
          </motion.p>
        </div>
      </div>
    </div>
  );
};

export default Login;
