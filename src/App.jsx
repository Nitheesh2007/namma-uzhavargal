import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Home from './pages/Home';

const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminResetPassword = lazy(() => import('./pages/AdminResetPassword'));

function PageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
    </div>
  );
}

function ProtectedAdminRoute({ children }) {
  const { session, isAdmin, loading } = useAuth();

  if (loading) {
    return <PageSpinner />;
  }

  if (!session || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Suspense fallback={<PageSpinner />}>{children}</Suspense>;
}

function PublicAdminLoginRoute() {
  const { session, isAdmin, loading } = useAuth();

  if (loading) {
    return <PageSpinner />;
  }

  if (session && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <Suspense fallback={<PageSpinner />}>
      <AdminLogin />
    </Suspense>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin/login" element={<PublicAdminLoginRoute />} />
            <Route
              path="/admin/reset-password"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <AdminResetPassword />
                </Suspense>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboard />
                </ProtectedAdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
