import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AchievementFilter, FilterState } from '@shared/types';

const initialState: FilterState = {
  filters: {},
  availableCategories: [],
};

const filterSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setStatusFilter: (state, action: PayloadAction<'earned' | 'in_progress' | 'not_earned' | undefined>) => {
      if (action.payload === undefined) {
        delete state.filters.status;
      } else {
        state.filters.status = action.payload;
      }
    },
    setCategoryFilter: (state, action: PayloadAction<string | undefined>) => {
      if (action.payload === undefined) {
        delete state.filters.category;
      } else {
        state.filters.category = action.payload;
      }
    },
    setSearchFilter: (state, action: PayloadAction<string | undefined>) => {
      if (action.payload === undefined || action.payload.trim() === '') {
        delete state.filters.search;
      } else {
        state.filters.search = action.payload.trim();
      }
    },
    setAvailableCategories: (state, action: PayloadAction<string[]>) => {
      state.availableCategories = action.payload;
    },
    clearAllFilters: (state) => {
      state.filters = {};
    },
    resetFilters: (state) => {
      state.filters = {};
      state.availableCategories = [];
    },
  },
});

export const selectCurrentFilters = (state: any) => state.filters.filters;
export const selectAvailableCategories = (state: any) => state.filters.availableCategories;

export const {
  setStatusFilter,
  setCategoryFilter,
  setSearchFilter,
  setAvailableCategories,
  clearAllFilters,
  resetFilters,
} = filterSlice.actions;

export default filterSlice.reducer;
