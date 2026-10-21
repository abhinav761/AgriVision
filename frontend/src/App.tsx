import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';

const Landing = lazy(() => import('./pages/Landing'));
const Auth = lazy(() => import('./pages/Auth'));
const History = lazy(() => import('./pages/History'));
const DiseaseDetection = lazy(() => import('./pages/features/DiseaseDetection'));
const CropRecommendation = lazy(() => import('./pages/features/CropRecommendation'));
const Assistant = lazy(() => import('./pages/Assistant'));
const Settings = lazy(() => import('./pages/Settings'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-stone-100 dark:bg-stone-900">
        <div className="w-12 h-12 border-4 border-agri-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="route-loading" role="status"><span className="loading-emblem"><span className="loading-dot" /></span><span>Opening your field desk…</span></div>}>
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Landing />} />
      <Route path="/auth" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Auth mode="login" />} />
      <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <Auth mode="signup" />} />

      <Route element={<ProtectedRoute><AppShell><Outlet /></AppShell></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/disease-detection" element={<DiseaseDetection />} />
        <Route path="/crop-recommendation" element={<CropRecommendation />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/disease" element={<DiseaseDetection />} />
        <Route path="/crop" element={<CropRecommendation />} />
        <Route path="/profile" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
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
