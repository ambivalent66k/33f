// import { createSlice, PayloadAction } from "@reduxjs/toolkit";
// import { Achievement } from "./types";
// import mockData from "@shared/mocks/achievements.json";

// interface AchievementsState {
//   items: Achievement[];
// }
// const initialState: AchievementsState = {
//   items: mockData.achievements,
// };

// const achievementSlice = createSlice({
//   name: "achievements",
//   initialState,
//   reducers: {
//     updateStatus(state, action: PayloadAction<{ id: number; status: string }>) {
//       const ach = state.items.find((a) => a.id === action.payload.id);
//       if (ach) ach.status = action.payload.status;
//     },
//   },
// });
// export const { updateStatus } = achievementSlice.actions;
// export default achievementSlice.reducer;
