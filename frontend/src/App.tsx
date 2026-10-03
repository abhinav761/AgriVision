import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

import Landing from './pages/Landing';
import Auth from './pages/Auth';
import History from './pages/History';
import DiseaseDetection from './pages/features/DiseaseDetection';
import CropRecommendation from './pages/features/CropRecommendation';
import Assistant from './pages/Assistant';
import Settings from './pages/Settings';
import Dashboard from './pages/Dashboard';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';

// Wrapper component to handle the "Landing" vs "App" view logic
function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-premium-light dark:bg-premium-dark">
        <div className="w-12 h-12 border-4 border-premium-emerald border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      {/* 
          If the user is authenticated and hits the landing page (/), 
          we redirect them immediately to /dashboard.
      */}
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Landing />} />
      <Route path="/auth" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Auth mode="login" />} />
      <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <Auth mode="signup" />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute><WorkspaceLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/disease" element={<DiseaseDetection />} />
        <Route path="/crop" element={<CropRecommendation />} />
        <Route path="/history" element={<History />} />
        <Route path="/profile" element={<Settings />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/disease-detection" element={<DiseaseDetection />} />
        <Route path="/crop-recommendation" element={<CropRecommendation />} />
        <Route path="/assistant" element={<Assistant />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function WorkspaceLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const navigation = [
    ['/dashboard', 'Dashboard'], ['/crop-recommendation', 'Crop recommendation'],
    ['/disease-detection', 'Disease detection'], ['/assistant', 'AI Assistant'], ['/history', 'History'], ['/settings', 'Profile / settings'],
  ];
  return <div className="min-h-screen bg-premium-light dark:bg-premium-dark text-current">
    <header className="sticky top-0 z-30 border-b border-white/10 bg-white/70 dark:bg-black/30 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 md:px-8 min-h-16 flex flex-wrap items-center justify-between gap-3 py-3">
        <Link to="/dashboard" className="font-bold text-premium-emerald">AgriVision AI</Link>
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1 md:gap-2">{navigation.map(([path, title]) => <NavLink key={path} to={path} className={({ isActive }) => `px-3 py-2 rounded-lg text-sm transition-colors focus-visible:outline focus-visible:outline-2 ${isActive ? 'bg-premium-emerald text-white' : 'hover:bg-white/10 opacity-80'}`}>{title}</NavLink>)}</nav>
        <button onClick={() => void signOut().then(() => navigate('/login', { replace: true })).catch((error) => console.error('Unable to sign out:', error))} aria-label={`Sign out ${user?.email ?? ''}`} className="p-2 rounded-lg hover:bg-red-500/10 text-red-500 focus-visible:outline focus-visible:outline-2"><LogOut size={18} /></button>
      </div>
    </header>
    <Outlet />
  </div>;
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <AppContent />
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
