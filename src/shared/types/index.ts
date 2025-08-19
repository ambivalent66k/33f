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
  role: "ROLE_ADMIN" | "ROLE_USER";
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  photoUrl?: string;
  photoName?: string;
  requiredProgress: number;
  groups: Group[];
  locked: boolean;
}

export interface UserAchievement {
  id: number;
  title: string;
  description: string;
  photoName?: string;
  requiredProgress: number;
  groups: Group[];
  locked: boolean;
}

export interface AchievementRequest {
  title: string;
  description: string;
  photoName?: string;
  locked: boolean;
  requiredProgress: number;
  groupIds: number[];
}

export interface Group {
  id: number;
  title: string;
  description: string;
}

export interface GroupWithAchievements {
  id: number;
  title: string;
  description: string;
  achievements: Achievement[];
}

export interface GroupWithAchievementsWithProgress {
  id: number;
  title: string;
  description: string;
  achievements: AchievementWithProgress[];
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

export interface GroupUpdateRequest {
  title: string;
  description: string;
}

export interface GroupCreateRequest {
  title: string;
  description: string;
}

export interface UserListResponse {
  users: User[];
  totalCount: number;
}

export interface UserUpdateRequest {
  firstName?: string;
  lastName?: string;
  patronymic?: string;
  email?: string;
  department?: string;
  position?: string;
  role?: "ROLE_ADMIN" | "ROLE_USER";
}

export interface PaginatedResponse<T> {
  total: number;
  last: boolean;
  content: T[];
}

export type CompletionStatus = "COMPLETED" | "IN_PROCESS" | "NOT_STARTED";

export type AchievementWithProgress = Achievement & Partial<Pick<AchievementProgress, 'progressValue' | 'requiredProgress' | 'startedAt' | 'completedAt' | 'isCompleted'>>;

export interface EntityAchievement {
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
  achievements: EntityAchievement[];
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

export interface UiAchievement {
  id: string;
  name: string;
  status: "earned" | "in_progress" | "not_earned";
  progress: number;
  photoUrl?: string;
  description: string;
  obtainedDate: string | null;
  requiredProgress: number;
  currentValue: number | null;
  locked?: boolean;
}

export interface UiCategory {
  category: string;
  description?: string;
  achievements: UiAchievement[];
}

export interface TestAddButtonProps {
  onAchievementCreated?: (payload: any) => void;
}

export interface AchievementEditDialogProps {
  open: boolean;
  achievementId: number;
  onClose: () => void;
  onUpdated?: () => void;
}

export interface GroupEditDialogProps {
  open: boolean;
  groupId: number;
  onClose: () => void;
  onUpdated?: () => void;
}

export interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

export interface DashboardButtonProps {
  onDashboardOpened?: () => void;
}

export interface DashboardProps {
  initialData?: DashboardStats;
}

export interface AdminPanelButtonProps {
  onAdminPanelOpened?: () => void;
}

export interface TaskRowProps {
  title: string;
  icon?: React.ReactNode;
}

export interface PermissionGuardProps {
  children: React.ReactNode;
  permission: keyof ReturnType<typeof import('@shared/lib/hooks/usePermissions').usePermissions>;
  fallback?: React.ReactNode;
}

export interface StoreProviderProps {
  children: React.ReactNode;
}

export interface AuthGuardProps {
  children: React.ReactNode;
}

export interface LoginOverlayProps {
  onSuccess?: () => void;
}

export interface AchievementsFilterProps {
  value: "all" | "earned" | "in_progress" | "not_earned";
  onFilterChange: (value: "all" | "earned" | "in_progress" | "not_earned") => void;
}

export interface AchievementsState {
  categories: AchievementCategory[];
  loading: boolean;
  error: string | null;
  filters: AchievementFilter;
  stats: AchievementStats;
}

export interface UserState {
  profile: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

export interface AchievementModalState {
  isOpen: boolean;
  achievementId: string | null;
}

export interface AchievementSortState {
  field: 'name' | 'progress' | 'obtainedDate' | 'category';
  direction: 'asc' | 'desc';
}

export interface UIState {
  modal: AchievementModalState;
  sort: AchievementSortState;
  viewMode: 'grid' | 'list';
  selectedAchievements: string[];
  isLoading: boolean;
}

export interface FilterState {
  filters: AchievementFilter;
  availableCategories: string[];
}

export type RootState = ReturnType<typeof import('@app/store').store.getState>;
export type AppDispatch = typeof import('@app/store').store.dispatch;
