import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { BudgetProvider } from './context/BudgetContext';
import { PrivateRoute, PublicRoute } from './components/PrivateRoute';
import Layout from './components/Layout';
import { ChartSkeleton } from './components/LoadingSkeleton';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import NotFound from './pages/NotFound';

const Reports = lazy(() => import('./pages/Reports'));

const ReportsFallback = () => (
  <div className="space-y-6">
    <div className="h-16 animate-pulse border-b border-[#E4E4DF]" />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <ChartSkeleton />
      <ChartSkeleton />
    </div>
  </div>
);

const App = () => (
  <BrowserRouter>
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 3200,
        style: {
          background: '#141413',
          color: '#FFFFFF',
          fontSize: '13px',
          borderRadius: '8px',
          padding: '10px 14px',
        },
        success: {
          iconTheme: { primary: '#22C55E', secondary: '#141413' },
        },
        error: {
          iconTheme: { primary: '#FB7185', secondary: '#141413' },
        },
      }}
    />
    <AuthProvider>
      <BudgetProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/budgets" element={<Budgets />} />
              <Route
                path="/reports"
                element={
                  <Suspense fallback={<ReportsFallback />}>
                    <Reports />
                  </Suspense>
                }
              />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BudgetProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
