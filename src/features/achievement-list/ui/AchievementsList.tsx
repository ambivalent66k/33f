import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@shared/lib/hooks/redux';
import {
  selectAllCategories,
  selectAchievementsLoading,
  selectAchievementsError,
  selectAchievementsStats,
  fetchAchievements,
} from '@entities/achievement';
import {
  selectCurrentFilters,
  setStatusFilter,
  setCategoryFilter,
  setSearchFilter,
  clearAllFilters,
} from '../model/filterSlice';
import {
  selectViewMode,
  setViewMode,
  selectSortState,
  setSortField,
} from '../model/uiSlice';

export const AchievementsList: React.FC = () => {
  const dispatch = useAppDispatch();
  
  const categories = useAppSelector(selectAllCategories);
  const loading = useAppSelector(selectAchievementsLoading);
  const error = useAppSelector(selectAchievementsError);
  const stats = useAppSelector(selectAchievementsStats);
  const filters = useAppSelector(selectCurrentFilters);
  const viewMode = useAppSelector(selectViewMode);
  const sortState = useAppSelector(selectSortState);

  useEffect(() => {
    dispatch(fetchAchievements());
  }, [dispatch]);

  const handleStatusFilterChange = (status: 'earned' | 'in_progress' | 'not_earned' | undefined) => {
    dispatch(setStatusFilter(status));
  };

  const handleCategoryFilterChange = (category: string | undefined) => {
    dispatch(setCategoryFilter(category));
  };

  const handleSearchChange = (search: string) => {
    dispatch(setSearchFilter(search));
  };

  const handleClearFilters = () => {
    dispatch(clearAllFilters());
  };

  const handleViewModeChange = (mode: 'grid' | 'list') => {
    dispatch(setViewMode(mode));
  };

  const handleSortChange = (field: 'name' | 'progress' | 'obtainedDate' | 'category') => {
    dispatch(setSortField(field));
  };

  if (loading) {
    return <div>Загрузка достижений...</div>;
  }

  if (error) {
    return <div>Ошибка: {error}</div>;
  }

  return (
    <div className="achievements-list">
      <div className="achievements-stats">
        <h3>Статистика достижений</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">Всего:</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Получено:</span>
            <span className="stat-value">{stats.earned}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">В процессе:</span>
            <span className="stat-value">{stats.inProgress}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Не получено:</span>
            <span className="stat-value">{stats.notEarned}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Общий прогресс:</span>
            <span className="stat-value">{stats.overallProgress}%</span>
          </div>
        </div>
      </div>

      <div className="achievements-filters">
        <h3>Фильтры</h3>
        <div className="filters-row">
          <select
            value={filters.status || ''}
            onChange={(e) => handleStatusFilterChange(e.target.value as any || undefined)}
          >
            <option value="">Все статусы</option>
            <option value="earned">Получено</option>
            <option value="in_progress">В процессе</option>
            <option value="not_earned">Не получено</option>
          </select>

          <select
            value={filters.category || ''}
            onChange={(e) => handleCategoryFilterChange(e.target.value || undefined)}
          >
            <option value="">Все категории</option>
            {categories.map(category => (
              <option key={category.category} value={category.category}>
                {category.category}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Поиск по названию или описанию..."
            value={filters.search || ''}
            onChange={(e) => handleSearchChange(e.target.value)}
          />

          <button onClick={handleClearFilters}>Очистить фильтры</button>
        </div>
      </div>

      <div className="achievements-controls">
        <div className="view-mode-controls">
          <button
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => handleViewModeChange('grid')}
          >
            Сетка
          </button>
          <button
            className={viewMode === 'list' ? 'active' : ''}
            onClick={() => handleViewModeChange('list')}
          >
            Список
          </button>
        </div>

        <div className="sort-controls">
          <span>Сортировка:</span>
          <select
            value={sortState.field}
            onChange={(e) => handleSortChange(e.target.value as any)}
          >
            <option value="name">По названию</option>
            <option value="progress">По прогрессу</option>
            <option value="obtainedDate">По дате получения</option>
            <option value="category">По категории</option>
          </select>
          <button
            onClick={() => handleSortChange(sortState.field)}
            className={sortState.direction === 'desc' ? 'desc' : 'asc'}
          >
            {sortState.direction === 'desc' ? '↓' : '↑'}
          </button>
        </div>
      </div>

      <div className={`achievements-grid ${viewMode}`}>
        {categories.map(category => (
          <div key={category.category} className="category-section">
            <h4 className="category-title">{category.category}</h4>
            <div className="achievements-in-category">
              {category.achievements.map(achievement => (
                <div key={achievement.id} className="achievement-card">
                  <div className="achievement-header">
                    <span className="achievement-name">{achievement.name}</span>
                    <span className={`achievement-status ${achievement.status}`}>
                      {achievement.status === 'earned' && '✓'}
                      {achievement.status === 'in_progress' && '⟳'}
                      {achievement.status === 'not_earned' && '○'}
                    </span>
                  </div>
                  <div className="achievement-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${achievement.progress}%` }}
                      />
                    </div>
                    <span className="progress-text">{achievement.progress}%</span>
                  </div>
                  <div className="achievement-description">
                    {achievement.description}
                  </div>
                  {achievement.obtainedDate && (
                    <div className="achievement-date">
                      Получено: {new Date(achievement.obtainedDate).toLocaleDateString('ru-RU')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
