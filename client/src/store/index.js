import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// ─── Auth Slice ─────────────────────────────────────────
const savedUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
const savedToken = localStorage.getItem('token');

export const login = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Login failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: savedUser, token: savedToken, loading: false, error: null },
  reducers: {
    logout: (state) => {
      state.user = null; state.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(login.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload.user; state.token = payload.token; })
      .addCase(login.rejected, (state, { payload }) => { state.loading = false; state.error = payload; });
  },
});

export const { logout, clearError } = authSlice.actions;

// ─── UI Slice ───────────────────────────────────────────
const uiSlice = createSlice({
  name: 'ui',
  initialState: { sidebarOpen: true, currentModule: 'dashboard' },
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setModule: (state, { payload }) => { state.currentModule = payload; },
  },
});

export const { toggleSidebar, setModule } = uiSlice.actions;

const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    ui: uiSlice.reducer,
  },
});

export default store;
