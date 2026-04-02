import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Elder');
  const [caregiverEmail, setCaregiverEmail] = useState('');
  const { register } = useContext(AuthContext);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const combinedName = `${firstName} ${lastName}`.trim();
      await register(combinedName, email, password, role, caregiverEmail, phoneNumber);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white z-50 overflow-hidden">
      
      {/* LEFT FORM HALF */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative overflow-y-auto custom-scrollbar">
        {/* Subtle background blob */}
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse pointer-events-none"></div>

        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md relative z-10 my-auto py-8"
        >
          <div className="mb-8 text-center lg:text-left">
             <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm border border-blue-100">
               🌿
             </div>
             <h2 className="text-4xl font-display font-bold text-gray-900 mb-2">Create an account</h2>
             <p className="text-gray-500 font-medium tracking-wide">Enter your details to join NeuroCare.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">First Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-lg">👤</span>
                  <input type="text" placeholder="John" className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-medium text-sm" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Last Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-lg">🏷️</span>
                  <input type="text" placeholder="Doe" className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-medium text-sm" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-lg">📱</span>
                  <input type="tel" placeholder="(555) 123-4567" className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-medium text-sm" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-lg">📧</span>
                  <input type="email" placeholder="name@domain.com" className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-medium text-sm" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-lg">🔒</span>
                <input type="password" placeholder="••••••••" className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-medium text-sm" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
            </div>

            <div>
               <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Account Type</label>
               <select className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-bold cursor-pointer text-sm" value={role} onChange={(e) => setRole(e.target.value)}>
                 <option value="Elder">Patient (Elderly Care)</option>
                 <option value="Caregiver">Caregiver / Guardian</option>
               </select>
            </div>

            <AnimatePresence>
              {role === 'Elder' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 mt-1">Caregiver's Email (Optional)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-lg">👨‍⚕️</span>
                    <input type="email" placeholder="caregiver@family.com" className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 font-medium text-sm" value={caregiverEmail} onChange={(e) => setCaregiverEmail(e.target.value)} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:bg-blue-300 text-white font-bold py-4 rounded-xl text-lg transition-all shadow-md hover:shadow-lg mt-2 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
              ) : 'Start your journey'}
            </button>
          </form>

          <div className="mt-8 text-center lg:text-left text-gray-500 font-medium group pb-4">
            Already have an account? <Link to="/login" className="text-blue-600 font-bold ml-1 relative">
               Sign in instead
               <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* RIGHT IMAGE HALF */}
      <div className="hidden lg:flex w-1/2 relative bg-gray-900 overflow-hidden">
        {/* Dynamic Background Image isolated directly to the right side */}
        <motion.div 
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-cover bg-center opacity-80"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1559757175-5700dde675bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900/60 to-transparent mix-blend-multiply"></div>
        
        <div className="relative z-10 flex flex-col items-end justify-start p-16 w-full text-white pt-32 text-right">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-6 flex items-center justify-center text-3xl shadow-float ml-auto"
          >
            🧠
          </motion.div>
          <motion.h1 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-5xl font-display font-extrabold tracking-tight mb-4 leading-tight drop-shadow-md"
          >
            Peace of mind for families.<br />Independence for elders.
          </motion.h1>
          <motion.p 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xl text-blue-100 font-medium max-w-md leading-relaxed drop-shadow-md"
          >
            Join NeuroCare AI today to monitor cognitive health and ensure ultimate safety with real-time tracking streams.
          </motion.p>
        </div>
      </div>
    </div>
  );
};

export default Register;
