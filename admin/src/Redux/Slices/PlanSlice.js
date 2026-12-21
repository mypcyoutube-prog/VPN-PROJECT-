import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import plansService from '@/services/plans';
import { errorMessage } from '@/services/api';

const handle = (fn) => async (args, { rejectWithValue }) => {
  try {
    return await fn(args);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
};

export const fetchPlans = createAsyncThunk(
  'plans/fetch',
  handle(() => plansService.list())
);
export const createPlan = createAsyncThunk(
  'plans/create',
  handle((data) => plansService.create(data))
);
export const updatePlan = createAsyncThunk(
  'plans/update',
  handle(({ id, data }) => plansService.update(id, data))
);
export const deletePlan = createAsyncThunk(
  'plans/delete',
  handle((id) => plansService.remove(id).then(() => id))
);

const planSlice = createSlice({
  name: 'plans',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlans.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchPlans.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createPlan.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updatePlan.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(deletePlan.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  },
});

export default planSlice.reducer;
