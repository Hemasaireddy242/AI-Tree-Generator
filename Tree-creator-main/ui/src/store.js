import { configureStore } from '@reduxjs/toolkit';
import roadmapReducer from './roadmapSlice';

export const store = configureStore({
  reducer: {
    roadmap: roadmapReducer,
  },
});