import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, Container, Link as MuiLink, Paper, Stack, TextField, Typography } from '@mui/material';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { clearAuthError, login, register } from '../features/auth/authSlice';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === 'register';
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { accessToken, loading, error } = useAppSelector((state) => state.auth);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (accessToken) return <Navigate to="/dashboard" replace />;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(clearAuthError());
    try {
      if (isRegister) {
        await dispatch(register({ fullName, email, password })).unwrap();
      } else {
        await dispatch(login({ email, password })).unwrap();
      }
      navigate('/dashboard', { replace: true });
    } catch {
      // The rejected thunk stores a user-facing message in Redux state.
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'grey.50', px: 2 }}>
      <Container maxWidth="sm">
        <Paper component="form" onSubmit={submit} elevation={0} sx={{ p: { xs: 3, sm: 5 }, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800 }} gutterBottom>
                {isRegister ? 'Create your account' : 'Welcome back'}
              </Typography>
              <Typography color="text.secondary">
                Keep job offers together and review an AI analysis when you need it.
              </Typography>
            </Box>
            {error && <Alert severity="error">{error}</Alert>}
            {isRegister && (
              <TextField label="Full name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} required slotProps={{ htmlInput: { maxLength: 100 } }} />
            )}
            <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required slotProps={{ htmlInput: { maxLength: 254 } }} />
            <TextField label="Password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required slotProps={{ htmlInput: { minLength: isRegister ? 8 : 1, maxLength: 128 } }} />
            <Button type="submit" variant="contained" size="large" disabled={loading}>
              {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
            </Button>
            <Typography variant="body2" sx={{ textAlign: 'center' }}>
              {isRegister ? 'Already have an account? ' : 'New to OfferLens? '}
              <MuiLink component={Link} to={isRegister ? '/login' : '/register'}>
                {isRegister ? 'Sign in' : 'Create an account'}
              </MuiLink>
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
