import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const Sidebar = () => {
  const { user } = useContext(AuthContext);

  const navItems = user?.role === 'Caregiver' 
    ? [
        { name: 'Dashboard', path: '/', icon: '📊' },
      ]
    : [
        { name: 'Dashboard', path: '/', icon: '🏠' },
        { name: 'Daily Connect', path: '/test', icon: '🧠' },
      ];

  return (
    <aside className="w-64 bg-white/95 backdrop-blur-md border-r border-gray-100 hidden md:flex flex-col shadow-sm h-full rounded-r-3xl z-10 transition-all duration-300">
      <div className="p-8 pb-6 border-b border-gray-50 text-center">
        <h1 className="text-3xl font-display font-bold text-health-600 tracking-tight">
          Neuro<span className="text-health-400">Care</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-semibold">Support System</p>
      </div>
      
      <nav className="flex-1 p-6 space-y-3">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 font-medium ${
                isActive
                  ? 'bg-health-50 text-health-700 shadow-sm border border-health-100 scale-105'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 border border-transparent'
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-6">
        <div className="bg-gradient-to-br from-health-100 to-health-50 rounded-2xl p-4 text-center border border-health-200">
           <span className="text-health-700 font-bold text-sm block mb-1">Need help?</span>
           <span className="text-gray-600 text-xs">Contact your caregiver or trigger the SOS below.</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
