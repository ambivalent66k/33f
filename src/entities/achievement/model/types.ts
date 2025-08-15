export interface Achievement {
  id: string;
  name: string;
  status: 'earned' | 'in_progress' | 'not_earned';
  progress: number;
  icon: string;
  description: string;
  obtainedDate: string | null;
}

export interface AchievementCategory {
  category: string;
  achievements: Achievement[];
}

export interface AchievementStatus {
  id: string;
  status: 'earned' | 'in_progress' | 'not_earned';
  progress: number;
}

export interface AchievementFilter {
  status?: 'earned' | 'in_progress' | 'not_earned';
  category?: string;
  search?: string;
}

export interface AchievementStats {
  total: number;
  earned: number;
  inProgress: number;
  notEarned: number;
  overallProgress: number;
}

