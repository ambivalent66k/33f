import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '@app/store';
import { Achievement, AchievementCategory, AchievementFilter } from './types';

export const selectAchievementsState = (state: RootState) => state.achievements;
export const selectFiltersState = (state: RootState) => state.filters;
export const selectUIState = (state: RootState) => state.ui;
export const selectUserState = (state: RootState) => state.user;

export const selectAllCategories = createSelector(
  [selectAchievementsState],
  (achievements) => achievements.categories
);

export const selectAchievementsLoading = createSelector(
  [selectAchievementsState],
  (achievements) => achievements.loading
);

export const selectAchievementsError = createSelector(
  [selectAchievementsState],
  (achievements) => achievements.error
);

export const selectAchievementsStats = createSelector(
  [selectAchievementsState],
  (achievements) => achievements.stats
);

export const selectCurrentFilters = createSelector(
  [selectFiltersState],
  (filters) => filters.filters
);

export const selectAvailableCategories = createSelector(
  [selectFiltersState],
  (filters) => filters.availableCategories
);

export const selectModalState = createSelector(
  [selectUIState],
  (ui) => ui.modal
);

export const selectSortState = createSelector(
  [selectUIState],
  (ui) => ui.sort
);

export const selectViewMode = createSelector(
  [selectUIState],
  (ui) => ui.viewMode
);

export const selectSelectedAchievements = createSelector(
  [selectUIState],
  (ui) => ui.selectedAchievements
);

export const selectUserProfile = createSelector(
  [selectUserState],
  (user) => user.profile
);

export const selectIsAuthenticated = createSelector(
  [selectUserState],
  (user) => user.isAuthenticated
);

export const selectFilteredAchievements = createSelector(
  [selectAllCategories, selectCurrentFilters],
  (categories, filters) => {
    if (!filters.status && !filters.category && !filters.search) {
      return categories;
    }

    return categories.map(category => {
      const filteredAchievements = category.achievements.filter(achievement => {
        if (filters.status && achievement.status !== filters.status) {
          return false;
        }

        if (filters.category && category.category !== filters.category) {
          return false;
        }

        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          const nameMatch = achievement.name.toLowerCase().includes(searchLower);
          const descriptionMatch = achievement.description.toLowerCase().includes(searchLower);
          const categoryMatch = category.category.toLowerCase().includes(searchLower);
          
          if (!nameMatch && !descriptionMatch && !categoryMatch) {
            return false;
          }
        }

        return true;
      });

      return {
        ...category,
        achievements: filteredAchievements,
      };
    }).filter(category => category.achievements.length > 0);
  }
);

export const selectAllAchievements = createSelector(
  [selectAllCategories],
  (categories) => {
    return categories.flatMap(category => 
      category.achievements.map(achievement => ({
        ...achievement,
        category: category.category,
      }))
    );
  }
);

export const selectAchievementsByStatus = createSelector(
  [selectAllAchievements],
  (achievements) => {
    return achievements.reduce((acc, achievement) => {
      if (!acc[achievement.status]) {
        acc[achievement.status] = [];
      }
      acc[achievement.status].push(achievement);
      return acc;
    }, {} as Record<string, typeof achievements>);
  }
);
