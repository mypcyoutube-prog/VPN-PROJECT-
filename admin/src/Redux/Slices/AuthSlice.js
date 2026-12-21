import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from '@/services/auth';
import { errorMessage } from '@/services/api';

let storedUser = null;
try {
  storedUser = JSON.parse(localStorage.getItem('adminUser') || 'null');
} catch {
  storedUser = null;
}

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedUser,
    accessToken: localStorage.getItem('accessToken'),
    status: 'idle',
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.status = 'idle';
      state.error = null;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('adminUser');
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.admin;
        state.accessToken = action.payload.tokens.accessToken;
        localStorage.setItem('accessToken', action.payload.tokens.accessToken);
        localStorage.setItem('adminUser', JSON.stringify(action.payload.admin));
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
