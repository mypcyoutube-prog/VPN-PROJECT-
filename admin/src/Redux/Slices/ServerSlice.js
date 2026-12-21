import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import serversService from '@/services/servers';
import { errorMessage } from '@/services/api';

const handle = (fn) => async (args, { rejectWithValue }) => {
  try {
    return await fn(args);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
};

export const fetchServers = createAsyncThunk(
  'servers/fetch',
  handle((params) => serversService.list(params))
);
export const createServer = createAsyncThunk(
  'servers/create',
  handle((data) => serversService.create(data))
);
export const updateServer = createAsyncThunk(
  'servers/update',
  handle(({ id, data }) => serversService.update(id, data))
);
export const deleteServer = createAsyncThunk(
  'servers/delete',
  handle((id) => serversService.remove(id).then(() => id))
);
export const setServerActive = createAsyncThunk(
  'servers/setActive',
  handle(({ id, isActive }) => serversService.setActive(id, isActive))
);
export const setServerTier = createAsyncThunk(
  'servers/setTier',
  handle(({ id, tier }) => serversService.setTier(id, tier))
);
export const bulkSetServerActive = createAsyncThunk(
  'servers/bulkActive',
  handle(({ ids, isActive }) =>
    serversService.bulkActive(ids, isActive).then(() => ({ ids, isActive }))
  )
);

const upsertItem = (items, server) => {
  const index = items.findIndex((item) => item.id === server.id);
  if (index === -1) items.unshift(server);
  else items[index] = server;
};

const serverSlice = createSlice({
  name: 'servers',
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
      .addCase(fetchServers.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchServers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.items;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
      })
      .addCase(fetchServers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createServer.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.total += 1;
      })
      .addCase(updateServer.fulfilled, (state, action) => {
        upsertItem(state.items, action.payload);
      })
      .addCase(deleteServer.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
        state.total -= 1;
      })
      .addCase(setServerActive.fulfilled, (state, action) => {
        upsertItem(state.items, action.payload);
      })
      .addCase(setServerTier.fulfilled, (state, action) => {
        upsertItem(state.items, action.payload);
      })
      .addCase(bulkSetServerActive.fulfilled, (state, action) => {
        state.items = state.items.map((item) =>
          action.payload.ids.includes(item.id)
            ? { ...item, isActive: action.payload.isActive }
            : item
        );
      });
  },
});

export default serverSlice.reducer;
