import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { AuthResponse, LoginInput, PublicUser, RegisterInput } from '@job-offer-ai/shared';

import { apiClient, getErrorMessage } from '../../api/client';

interface AuthState {
  accessToken: string | null;
  user: PublicUser | null;
  loading: boolean;
  error: string | null;
}

function readUser(): PublicUser | null {
  const serialized = sessionStorage.getItem('user');
  if (!serialized) return null;
  try {
    return JSON.parse(serialized) as PublicUser;
  } catch {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('accessToken');
    return null;
  }
}

const storedUser = readUser();

const initialState: AuthState = {
  accessToken: storedUser ? sessionStorage.getItem('accessToken') : null,
  user: storedUser,
  loading: false,
  error: null,
};

export const login = createAsyncThunk<AuthResponse, LoginInput, { rejectValue: string }>(
  'auth/login',
  async (input, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', input);
      sessionStorage.setItem('accessToken', data.accessToken);
      sessionStorage.setItem('user', JSON.stringify(data.user));
      return data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const register = createAsyncThunk<AuthResponse, RegisterInput, { rejectValue: string }>(
  'auth/register',
  async (input, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/register', input);
      sessionStorage.setItem('accessToken', data.accessToken);
      sessionStorage.setItem('user', JSON.stringify(data.user));
      return data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    if (sessionStorage.getItem('accessToken')) {
      await apiClient.post('/auth/logout');
    }
  } catch {
    // Clear the local session even if the API is temporarily unavailable.
  } finally {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('user');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unable to sign in';
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unable to create account';
      })
      .addCase(logout.fulfilled, (state) => {
        state.accessToken = null;
        state.user = null;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export const authReducer = authSlice.reducer;
