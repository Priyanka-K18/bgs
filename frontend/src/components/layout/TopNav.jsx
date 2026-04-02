import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { SoundContext } from '../../context/SoundContext';

const TopNav = () => {
  const { user, logout } = useContext(AuthContext);
  const { soundEnabled, setSoundEnabled } = useContext(SoundContext);

  if (!user) return null;

  return (
    <header className="w-full bg-white/90 backdrop-blur-md shadow-sm border-b border-gray-100 flex items-center justify-between px-8 py-4 z-20 sticky top-0">
      
      <div className="flex items-center gap-3 md:hidden">
        <span className="text-2xl font-bold font-display text-health-600">NeuroCare</span>
      </div>
      <div className="hidden md:block text-gray-500 font-medium text-sm">
        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </div>

      <div className="flex items-center gap-6">
        
        <button 
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`px-3 py-2 rounded-lg text-xl transition-colors hidden sm:block ${soundEnabled ? 'text-health-500 hover:bg-health-50' : 'text-gray-400 hover:bg-gray-100'}`}
          title="Toggle Global Sounds"
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>

        <div className="text-right hidden sm:block">
          <p className="text-sm font-bold text-gray-800">{user.name}</p>
          <p className="text-xs text-health-500 font-medium uppercase tracking-wider">{user.role}</p>
        </div>
        
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-health-400 to-health-600 text-white flex items-center justify-center font-bold text-lg shadow-sm border-2 border-white ring-2 ring-health-100">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <button 
          onClick={logout} 
          className="bg-red-50 hover:bg-red-100 text-red-600 px-5 py-2 rounded-xl text-sm font-semibold transition-colors border border-red-200 shadow-sm"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default TopNav;
