import React, { useState, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Lazy load pages to prevent blocking
const HomePage = React.lazy(() => import('./pages/HomePage'));
const MenuPage = React.lazy(() => import('./pages/MenuPage'));
const OrderPage = React.lazy(() => import('./pages/OrderPage'));
const TrackOrderPage = React.lazy(() => import('./pages/TrackOrderPage'));
const OrderHistoryPage = React.lazy(() => import('./pages/OrderHistoryPage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));
const FavoritesPage = React.lazy(() => import('./pages/FavoritesPage'));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const SignupPage = React.lazy(() => import('./pages/SignupPage'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const RiderDashboard = React.lazy(() => import('./pages/RiderDashboard'));

const LoadingFallback = () => (
  <div style={{ color: 'white', padding: '40px', textAlign: 'center' }}>
    Loading page...
  </div>
);

function AppContent({ notifications, removeNotification }) {
  const location = useLocation();
  const isAdminRoute = location.pathname === '/admin';
  
  if (isAdminRoute) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </Suspense>
    );
  }

  const isRiderRoute = location.pathname === '/rider';
  
  if (isRiderRoute) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/rider" element={<RiderDashboard />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div style={{ backgroundColor: '#0A0A0A', color: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{flex: 1}}>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/"          element={<HomePage />} />
            <Route path="/menu"      element={<MenuPage />} />
            <Route path="/order"     element={<OrderPage />} />
            <Route path="/track"     element={<TrackOrderPage />} />
            <Route path="/history"   element={<OrderHistoryPage />} />
            <Route path="/about"     element={<AboutPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/profile"   element={<ProfilePage />} />
            <Route path="/login"     element={<LoginPage />} />
            <Route path="/signup"    element={<SignupPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  const [notifications, setNotifications] = useState([]);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <AuthProvider>
      <Router>
        <AppContent notifications={notifications} removeNotification={removeNotification} />
      </Router>
    </AuthProvider>
  );
}

export default App;