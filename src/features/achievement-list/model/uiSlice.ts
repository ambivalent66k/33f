import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AchievementModalState, AchievementSortState, UIState } from '@shared/types';

const initialState: UIState = {
  modal: {
    isOpen: false,
    achievementId: null,
  },
  sort: {
    field: 'name',
    direction: 'asc',
  },
  viewMode: 'grid',
  selectedAchievements: [],
  isLoading: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openModal: (state, action: PayloadAction<string>) => {
      state.modal.isOpen = true;
      state.modal.achievementId = action.payload;
    },
    closeModal: (state) => {
      state.modal.isOpen = false;
      state.modal.achievementId = null;
    },
    setSortField: (state, action: PayloadAction<AchievementSortState['field']>) => {
      if (state.sort.field === action.payload) {
        state.sort.direction = state.sort.direction === 'asc' ? 'desc' : 'asc';
      } else {
        state.sort.field = action.payload;
        state.sort.direction = 'asc';
      }
    },
    setSortDirection: (state, action: PayloadAction<AchievementSortState['direction']>) => {
      state.sort.direction = action.payload;
    },
    setViewMode: (state, action: PayloadAction<'grid' | 'list'>) => {
      state.viewMode = action.payload;
    },
    toggleAchievementSelection: (state, action: PayloadAction<string>) => {
      const index = state.selectedAchievements.indexOf(action.payload);
      if (index > -1) {
        state.selectedAchievements.splice(index, 1);
      } else {
        state.selectedAchievements.push(action.payload);
      }
    },
    clearSelection: (state) => {
      state.selectedAchievements = [];
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    resetUI: (state) => {
      state.modal = initialState.modal;
      state.sort = initialState.sort;
      state.viewMode = initialState.viewMode;
      state.selectedAchievements = [];
      state.isLoading = false;
    },
  },
});

export const selectViewMode = (state: any) => state.ui.viewMode;
export const selectSortState = (state: any) => state.ui.sort;
export const selectModalState = (state: any) => state.ui.modal;
export const selectSelectedAchievements = (state: any) => state.ui.selectedAchievements;
export const selectIsLoading = (state: any) => state.ui.isLoading;

export const {
  openModal,
  closeModal,
  setSortField,
  setSortDirection,
  setViewMode,
  toggleAchievementSelection,
  clearSelection,
  setLoading,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
