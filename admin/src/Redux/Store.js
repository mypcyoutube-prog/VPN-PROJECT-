import { configureStore } from '@reduxjs/toolkit';
import authReducer from './Slices/AuthSlice';
import serverReducer from './Slices/ServerSlice';
import sourceReducer from './Slices/SourceSlice';
import adsConfigReducer from './Slices/AdsConfigSlice';
import userReducer from './Slices/UserSlice';
import planReducer from './Slices/PlanSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    servers: serverReducer,
    sources: sourceReducer,
    adsConfig: adsConfigReducer,
    users: userReducer,
    plans: planReducer,
  },
});
