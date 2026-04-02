import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { SoundProvider } from './context/SoundContext';
import { Toaster } from 'react-hot-toast';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import ElderDashboard from './pages/ElderDashboard';
import CaregiverDashboard from './pages/CaregiverDashboard';
import CognitiveTest from './pages/CognitiveTest';

const PrivateRoute = ({ children, allowedRole }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/register" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
      <Route path="/" element={
        <PrivateRoute>
          {user?.role === 'Caregiver' ? <CaregiverDashboard /> : <ElderDashboard />}
        </PrivateRoute>
      } />
      <Route path="/test" element={
        <PrivateRoute allowedRole="Elder">
          <CognitiveTest />
        </PrivateRoute>
      } />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <SoundProvider>
          <Toaster 
            position="top-right" 
            toastOptions={{
              className: 'font-display font-medium rounded-xl shadow-float',
              duration: 4000,
            }}
          />
          <Router>
            <DashboardLayout>
              <AppRoutes />
            </DashboardLayout>
          </Router>
        </SoundProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
