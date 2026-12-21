import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import usersService from '@/services/users';
import { errorMessage } from '@/services/api';

const handle = (fn) => async (args, { rejectWithValue }) => {
  try {
    return await fn(args);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
};

export const fetchUsers = createAsyncThunk(
  'users/fetch',
  handle((params) => usersService.list(params))
);
export const setUserTier = createAsyncThunk(
  'users/setTier',
  handle(({ id, data }) => usersService.setTier(id, data))
);

const userSlice = createSlice({
  name: 'users',
  initialState: {
    items: [],
    total: 0,
    page: 1,
    limit: 20,
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.items;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(setUserTier.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) state.items[index] = { ...state.items[index], ...action.payload };
      });
  },
});

export default userSlice.reducer;
