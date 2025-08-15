import { configureStore } from '@reduxjs/toolkit';
import achievementsReducer from '@entities/achievement/model/achievementSlice';
import filterReducer from '@features/achievement-list/model/filterSlice';
import uiReducer from '@features/achievement-list/model/uiSlice';
import userReducer from '@entities/user/model/userSlice';

export const store = configureStore({
  reducer: {
    achievements: achievementsReducer,
    filters: filterReducer,
    ui: uiReducer,
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
        ignoredPaths: ['ui.modal.achievementId'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
