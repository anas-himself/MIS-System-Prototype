import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Provider, useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import theme from './theme';
import store from './store';
import Layout from './components/Layout';
import Login from './pages/Login';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import ProductionPage from './pages/ProductionPage';
import QualityPage from './pages/QualityPage';
import InventoryPage from './pages/InventoryPage';
import SalesPage from './pages/SalesPage';
import HRPage from './pages/HRPage';
import FinancePage from './pages/FinancePage';
import CompliancePage from './pages/CompliancePage';

function ProtectedRoute({ children }) {
  const { token } = useSelector((s) => s.auth);
  if (!token) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

function RoleRoute({ children, roles }) {
  const { user } = useSelector((s) => s.auth);
  if (!roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
}

const defaultDashboard = (role) => {
  switch (role) {
    case 'production_manager': return '/production';
    case 'quality_officer': return '/quality';
    case 'inventory_clerk': return '/inventory';
    case 'hr_manager': return '/hr';
    case 'finance_manager': return '/finance';
    default: return '/';
  }
};

function AppRoutes() {
  const { user, token } = useSelector((s) => s.auth);

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to={defaultDashboard(user?.role)} replace /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><ExecutiveDashboard /></ProtectedRoute>} />
      <Route path="/production" element={<ProtectedRoute><ProductionPage /></ProtectedRoute>} />
      <Route path="/quality" element={<ProtectedRoute><QualityPage /></ProtectedRoute>} />
      <Route path="/inventory" element={<ProtectedRoute><InventoryPage /></ProtectedRoute>} />
      <Route path="/sales" element={<ProtectedRoute><SalesPage /></ProtectedRoute>} />
      <Route path="/hr" element={<ProtectedRoute><HRPage /></ProtectedRoute>} />
      <Route path="/finance" element={<ProtectedRoute><FinancePage /></ProtectedRoute>} />
      <Route path="/compliance" element={<ProtectedRoute><CompliancePage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
        <ToastContainer
          position="top-right" autoClose={3000} theme="dark"
          toastStyle={{ background: '#1E293B', borderRadius: 12, border: '1px solid rgba(148,163,184,0.1)' }}
        />
      </ThemeProvider>
    </Provider>
  );
}
