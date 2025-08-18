import { api } from "@shared/api/api";
import { AchievementProgress, ProgressRequest, AchievementWithProgress, CompletionStatus, PaginatedResponse, Achievement } from "@shared/types";
import { getImageUrl, normalizeAchievementImage } from "./imagesProvider";

export const getAchievementProgress = (userId: number, achievementId: number) =>
  api
    .get<AchievementProgress>("/achievements/progress", {
      params: { userId, achievementId },
    })
    .then((res) => res.data);

export const updateAchievementsProgress = (data: ProgressRequest) =>
  api
    .put<AchievementProgress>("/achievements/progress", data)
    .then((res) => res.data);

export const createAchievementsProgress = (data: ProgressRequest) =>
  api
    .post<AchievementProgress>("/achievements/progress", data)
    .then((res) => res.data);

export const deleteAchievementsProgress = (userId: number, achievementId: number) =>
  api.delete("/achievements/progress", { params: { userId, achievementId } });

const mapUserAchievementDto = (dto: any): AchievementWithProgress | null => {
  const base = dto?.achievement ?? dto ?? {};
  const achievementId = Number(
    (dto && dto.achievement && dto.achievement.id != null ? dto.achievement.id : undefined) ??
      (dto && dto.achievementId != null ? dto.achievementId : undefined) ??
      (base && base.id != null ? base.id : undefined) ??
      dto?.id
  );
  const title = base.title ?? base.name ?? dto.title ?? dto.name ?? '';
  const description = base.description ?? dto.description ?? '';
  
  const normalized = normalizeAchievementImage(base);
  const photoUrl = normalized.photoUrl;
  
  const requiredProgress =
    base.requiredProgress ?? base.required ?? base.requiredValue ?? dto.requiredProgress ?? dto.required ?? 0;
  const groups = base.groups ?? dto.groups ?? [];
  const locked = typeof base.isLocked === 'boolean' ? base.isLocked : (typeof base.locked === 'boolean' ? base.locked : (typeof dto.isLocked === 'boolean' ? dto.isLocked : !!dto.locked));
  const progressValue = dto.progressValue ?? dto.progress ?? dto.currentValue ?? 0;
  const startedAt = dto.startedAt ?? dto.startDate ?? null;
  const completedAt = dto.completedAt ?? dto.obtainedAt ?? dto.finishDate ?? null;
  const isCompleted = typeof dto.isCompleted === 'boolean'
    ? dto.isCompleted
    : (typeof progressValue === 'number' && typeof requiredProgress === 'number' && requiredProgress > 0 && progressValue >= requiredProgress);

  if (!Number.isFinite(achievementId)) return null;

  return {
    id: achievementId,
    title,
    description,
    photoUrl,
    requiredProgress: Number(requiredProgress) || 0,
    groups,
    locked: !!locked,
    progressValue: typeof progressValue === 'number' ? progressValue : 0,
    startedAt: startedAt || null,
    completedAt: completedAt || null,
    isCompleted: !!isCompleted,
  } as AchievementWithProgress;
};

export const getUserAchievementsPage = async (
  userId: number,
  page: number = 1,
  size: number = 20,
  completionStatus?: CompletionStatus
): Promise<PaginatedResponse<AchievementWithProgress>> => {
  const res = await api.get<any>(`/achievements/user/${userId}`, {
    params: { page, size, completionStatus },
  });

  const raw = Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
  const normalizedContent: AchievementWithProgress[] = (raw as any[])
    .map(mapUserAchievementDto)
    .filter(Boolean) as AchievementWithProgress[];

  const total = Array.isArray(res.data) ? normalizedContent.length : (res.data.total ?? normalizedContent.length);
  const last = Array.isArray(res.data) ? true : !!res.data.last;

  return {
    total: total as any,
    last: last as any,
    content: normalizedContent,
  } as PaginatedResponse<AchievementWithProgress>;
};

export const getUserAssignedAchievements = async (userId: number): Promise<Achievement[]> => {
  const res = await api.get<any[]>(`/users/${userId}/achievements`);
  const list = res.data || [];
  console.log('getUserAssignedAchievements: Raw data from API:', list);
  
  const normalized: Achievement[] = list.map((dto: any) => {
    console.log('getUserAssignedAchievements: Processing DTO:', dto);
    const normalizedImage = normalizeAchievementImage(dto);
    console.log('getUserAssignedAchievements: Normalized image data:', normalizedImage);
    
    const result = {
      id: dto.id,
      title: dto.title,
      description: dto.description,
      photoUrl: normalizedImage.photoUrl,
      requiredProgress: dto.requiredProgress,
      groups: dto.groups,
      locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
    };
    console.log('getUserAssignedAchievements: Final result:', result);
    return result;
  });
  return normalized;
};
