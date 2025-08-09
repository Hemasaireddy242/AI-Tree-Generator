import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  roadmapData: null, // Initialize as null or an empty object
};

const roadmapSlice = createSlice({
  name: 'roadmap',
  initialState,
  reducers: {
    setRoadmapData: (state, action) => {
      state.roadmapData = action.payload;
    },
  },
});

export const { setRoadmapData } = roadmapSlice.actions;
export const selectRoadmapData = (state) => state.roadmap.roadmapData;
export default roadmapSlice.reducer;