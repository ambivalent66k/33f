export interface AchievementProgress {
  progressValue: number;
  requiredProgress: number;
  startedAt: string;
  completedAt: string | null;
  isCompleted: boolean;
  userId: number;
  achievementId: number;
}

export interface ProgressRequest {
  progressValue: number;
  userId: number;
  achievementId: number;
}

export interface LoginRequest {
  email: string;
  password: string;
  confirmationPassword: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  patronymic: string;
  email: string;
  photoUrl: string;
  department: string;
  position: string;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  photoUrl?: string;
  requiredProgress: number;
  groups: Group[];
  locked: boolean;
}

export interface AchievementRequest {
  title: string;
  description: string;
  photoName: string;
  locked: boolean;
  requiredProgress: number;
  groupIds: number[];
}

export interface Group {
  id: number;
  title: string;
  description: string;
}

export interface GroupRequest {
  title: string;
  description: string;
}

export interface ImageResponse {
  photoName: string;
  url: string;
}

export interface DashboardStats {
  totalCountAchievements: number;
  totalNotLockedAchievements: number;
  totalLockedAchievements: number;
  totalActiveUsers: number;
  countAchievementsIssuedByMonth: number;
  countAchievementGroups: number;
}
