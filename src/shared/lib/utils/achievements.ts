import { EntityAchievement, AchievementCategory } from '@shared/types';

export const sortAchievements = (
  achievements: EntityAchievement[],
  field: 'name' | 'progress' | 'obtainedDate',
  direction: 'asc' | 'desc'
): EntityAchievement[] => {
  return [...achievements].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (field) {
      case 'name':
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case 'progress':
        aValue = a.progress;
        bValue = b.progress;
        break;
      case 'obtainedDate':
        aValue = a.obtainedDate ? new Date(a.obtainedDate).getTime() : 0;
        bValue = b.obtainedDate ? new Date(b.obtainedDate).getTime() : 0;
        break;
      default:
        return 0;
    }

    if (aValue < bValue) {
      return direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
};

export const sortCategories = (
  categories: AchievementCategory[],
  field: 'name' | 'progress' | 'obtainedDate',
  direction: 'asc' | 'desc'
): AchievementCategory[] => {
  return [...categories].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (field) {
      case 'name':
        aValue = a.category.toLowerCase();
        bValue = b.category.toLowerCase();
        break;
      case 'progress':
        aValue = a.achievements.reduce((sum, ach) => sum + ach.progress, 0) / a.achievements.length;
        bValue = b.achievements.reduce((sum, ach) => sum + ach.progress, 0) / b.achievements.length;
        break;
      case 'obtainedDate':
        aValue = a.achievements.filter(ach => ach.status === 'earned').length;
        bValue = b.achievements.filter(ach => ach.status === 'earned').length;
        break;
      default:
        return 0;
    }

    if (aValue < bValue) {
      return direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
};

export const getCategoryStats = (category: AchievementCategory) => {
  const total = category.achievements.length;
  const earned = category.achievements.filter(ach => ach.status === 'earned').length;
  const inProgress = category.achievements.filter(ach => ach.status === 'in_progress').length;
  const notEarned = category.achievements.filter(ach => ach.status === 'not_earned').length;
  const totalProgress = category.achievements.reduce((sum, ach) => sum + ach.progress, 0);
  const averageProgress = total > 0 ? Math.round(totalProgress / total) : 0;

  return {
    total,
    earned,
    inProgress,
    notEarned,
    averageProgress,
    completionRate: total > 0 ? Math.round((earned / total) * 100) : 0,
  };
};

export const getStatusColor = (status: EntityAchievement['status']) => {
  switch (status) {
    case 'earned':
      return '#4caf50';
    case 'in_progress':
      return '#ff9800';
    case 'not_earned':
      return '#9e9e9e';
    default:
      return '#9e9e9e';
  }
};

export const getStatusIcon = (status: EntityAchievement['status']) => {
  switch (status) {
    case 'earned':
      return '✓';
    case 'in_progress':
      return '⟳';
    case 'not_earned':
      return '○';
    default:
      return '○';
  }
};

export const formatDate = (dateString: string | null): string => {
  if (!dateString) return 'Не получено';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return 'Неверная дата';
  }
};

export const canEarnAchievement = (achievement: EntityAchievement): boolean => {
  return achievement.progress >= 100 && achievement.status !== 'earned';
};

export const getNextLevel = (achievement: EntityAchievement): string | null => {
  if (achievement.status === 'not_earned' && achievement.progress > 0) {
    return 'in_progress';
  }
  if (achievement.status === 'in_progress' && achievement.progress >= 100) {
    return 'earned';
  }
  return null;
};
