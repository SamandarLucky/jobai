import { lazy, Suspense, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { Box, CircularProgress, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { store } from './app/store';
import { useAppSelector } from './app/hooks';

const AppLayout = lazy(() => import('./components/AppLayout').then((module) => ({ default: module.AppLayout })));
const AuthPage = lazy(() => import('./pages/AuthPage').then((module) => ({ default: module.AuthPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const OfferDetailPage = lazy(() => import('./pages/OfferDetailPage').then((module) => ({ default: module.OfferDetailPage })));
const OfferFormPage = lazy(() => import('./pages/OfferFormPage').then((module) => ({ default: module.OfferFormPage })));

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#4355d8' },
    secondary: { main: '#0e8a76' },
    background: { default: '#f6f7fb', paper: '#ffffff' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h4: { letterSpacing: '-0.035em' },
  },
});

function RequireAuth({ children }: { children: ReactNode }) {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  return accessToken ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const accessToken = useAppSelector((state) => state.auth.accessToken);

  return (
    <BrowserRouter>
      <Suspense fallback={<Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>}>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/offers/new" element={<OfferFormPage />} />
            <Route path="/offers/:id" element={<OfferDetailPage />} />
          </Route>
          <Route path="*" element={<Navigate to={accessToken ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppRoutes />
      </ThemeProvider>
    </Provider>
  );
}

export default App;
