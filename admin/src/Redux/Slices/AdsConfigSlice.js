import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import adsConfigService from '@/services/adsConfig';
import { errorMessage } from '@/services/api';

const handle = (fn) => async (args, { rejectWithValue }) => {
  try {
    return await fn(args);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
};

export const fetchAdsConfigs = createAsyncThunk(
  'adsConfig/fetch',
  handle(() => adsConfigService.list())
);
export const updateAdsConfig = createAsyncThunk(
  'adsConfig/update',
  handle((data) => adsConfigService.update(data))
);

const toPlatformMap = (items) => ({
  ANDROID: items.find((item) => item.platform === 'ANDROID') || null,
  IOS: items.find((item) => item.platform === 'IOS') || null,
});

const adsConfigSlice = createSlice({
  name: 'adsConfig',
  initialState: {
    android: null,
    ios: null,
    status: 'idle',
    error: null,
    saving: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdsConfigs.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAdsConfigs.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const mapped = toPlatformMap(action.payload);
        state.android = mapped.ANDROID;
        state.ios = mapped.IOS;
      })
      .addCase(fetchAdsConfigs.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(updateAdsConfig.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateAdsConfig.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload.platform === 'ANDROID') state.android = action.payload;
        else state.ios = action.payload;
      })
      .addCase(updateAdsConfig.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export default adsConfigSlice.reducer;
