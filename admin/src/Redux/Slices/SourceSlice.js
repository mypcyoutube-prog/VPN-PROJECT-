import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import sourcesService from '@/services/sources';
import { errorMessage } from '@/services/api';

const handle = (fn) => async (args, { rejectWithValue }) => {
  try {
    return await fn(args);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
};

export const fetchSources = createAsyncThunk(
  'sources/fetch',
  handle(() => sourcesService.list())
);
export const updateSource = createAsyncThunk(
  'sources/update',
  handle(({ id, data }) => sourcesService.update(id, data))
);
export const syncSourcesNow = createAsyncThunk(
  'sources/syncNow',
  handle((sourceId) => sourcesService.syncNow(sourceId))
);

const sourceSlice = createSlice({
  name: 'sources',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    syncing: false,
    syncResult: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSources.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchSources.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchSources.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(updateSource.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(syncSourcesNow.pending, (state) => {
        state.syncing = true;
        state.syncResult = null;
      })
      .addCase(syncSourcesNow.fulfilled, (state, action) => {
        state.syncing = false;
        state.syncResult = action.payload;
      })
      .addCase(syncSourcesNow.rejected, (state, action) => {
        state.syncing = false;
        state.error = action.payload;
      });
  },
});

export default sourceSlice.reducer;
