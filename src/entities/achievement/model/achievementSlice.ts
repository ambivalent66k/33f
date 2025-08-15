import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { Achievement, AchievementCategory, AchievementStatus, AchievementFilter, AchievementStats } from './types';
import { mockData } from '../mockData';

export const fetchAchievements = createAsyncThunk(
  'achievements/fetchAchievements',
  async () => {
    return mockData;
  }
);

export const updateAchievementStatus = createAsyncThunk(
  'achievements/updateStatus',
  async (payload: AchievementStatus) => {
    return payload;
  }
);

interface AchievementsState {
  categories: AchievementCategory[];
  loading: boolean;
  error: string | null;
  filters: AchievementFilter;
  stats: AchievementStats;
}

const initialState: AchievementsState = {
  categories: [],
  loading: false,
  error: null,
  filters: {},
  stats: {
    total: 0,
    earned: 0,
    inProgress: 0,
    notEarned: 0,
    overallProgress: 0,
  },
};

const calculateStats = (categories: AchievementCategory[]): AchievementStats => {
  let total = 0;
  let earned = 0;
  let inProgress = 0;
  let notEarned = 0;
  let totalProgress = 0;

  categories.forEach(category => {
    category.achievements.forEach(achievement => {
      total++;
      totalProgress += achievement.progress;

      switch (achievement.status) {
        case 'earned':
          earned++;
          break;
        case 'in_progress':
          inProgress++;
          break;
        case 'not_earned':
          notEarned++;
          break;
      }
    });
  });

  return {
    total,
    earned,
    inProgress,
    notEarned,
    overallProgress: total > 0 ? Math.round(totalProgress / total) : 0,
  };
};

const achievementSlice = createSlice({
  name: 'achievements',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<AchievementFilter>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    resetState: (state) => {
      state.categories = [];
      state.loading = false;
      state.error = null;
      state.stats = initialState.stats;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAchievements.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAchievements.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
        state.stats = calculateStats(action.payload);
      })
      .addCase(fetchAchievements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка загрузки достижений';
      })
      .addCase(updateAchievementStatus.fulfilled, (state, action) => {
        const { id, status, progress } = action.payload;
        
        state.categories.forEach(category => {
          const achievement = category.achievements.find(a => a.id === id);
          if (achievement) {
            achievement.status = status;
            achievement.progress = progress;
            if (status === 'earned' && !achievement.obtainedDate) {
              achievement.obtainedDate = new Date().toISOString().split('T')[0];
            }
          }
        });

        state.stats = calculateStats(state.categories);
      });
  },
});

export const { setFilters, clearFilters, resetState } = achievementSlice.actions;
export default achievementSlice.reducer;
