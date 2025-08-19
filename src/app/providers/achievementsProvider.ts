import { api } from "@shared/api/api";
import { Achievement, AchievementRequest, PaginatedResponse, AchievementWithProgress, CompletionStatus } from "@shared/types";
import { getImageUrl } from "./imagesProvider";

export const getAllAchievements = () =>
  api.get<any>("/users/achievements").then((res) => {
    const list = Array.isArray(res.data) ? res.data : (res.data?.content || res.data?.achievements || []);
    return list.map((dto: any): Achievement => {
      return {
        id: dto.id,
        title: dto.title,
        description: dto.description,
        photoUrl: dto.photoName ? getImageUrl(dto.photoName) : (dto.photoUrl || undefined),
        requiredProgress: dto.requiredProgress,
        groups: Array.isArray(dto.groups) ? dto.groups : [],
        locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
      };
    });
  });

export const createAchievement = (data: AchievementRequest) => {
  const payload = {
    title: data.title,
    description: data.description,
    photoName: data.photoName,
    isLocked: data.locked,
    requiredProgress: data.requiredProgress,
    groupIds: data.groupIds,
  };
  return api.post<any>("/achievements", payload).then((res) => {
    const dto = res.data as any;
    return {
      id: dto.id,
      title: dto.title,
      description: dto.description,
      photoUrl: dto.photoName ? getImageUrl(dto.photoName) : (dto.photoUrl || undefined),
      requiredProgress: dto.requiredProgress,
      groups: Array.isArray(dto.groups) ? dto.groups : [],
      locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
    };
  });
};

export const updateAchievement = (id: number, data: AchievementRequest) => {
  const payload = {
    title: data.title,
    description: data.description,
    photoName: data.photoName,
    isLocked: data.locked,
    requiredProgress: data.requiredProgress,
    groupIds: data.groupIds,
  };
  
  console.log('updateAchievement payload:', payload);
  console.log('updateAchievement data:', data);
  console.log('updateAchievement groupIds:', data.groupIds);
  
  return api.put<any>(`/achievements/${id}`, payload).then((res) => {
    console.log('updateAchievement response:', res.data);
    const dto = res.data as any;
    return {
      id: dto.id,
      title: dto.title,
      description: dto.description,
      photoUrl: dto.photoName ? getImageUrl(dto.photoName) : (dto.photoUrl || undefined),
      requiredProgress: dto.requiredProgress,
      groups: Array.isArray(dto.groups) ? dto.groups : [],
      locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
    };
  }).catch((error) => {
    console.error('updateAchievement error:', error);
    console.error('updateAchievement error response:', error.response);
    console.error('updateAchievement error data:', error.response?.data);
    throw error;
  });
};

export const getAchievement = (id: number) =>
  api.get<any>(`/achievements/${id}`).then((res) => {
    const dto = res.data as any;
    return {
      id: dto.id,
      title: dto.title,
      description: dto.description,
      photoUrl: dto.photoName ? getImageUrl(dto.photoName) : (dto.photoUrl || undefined),
      requiredProgress: dto.requiredProgress,
      groups: Array.isArray(dto.groups) ? dto.groups : [],
      locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
    };
  });

export const deleteAchievement = (id: number) =>
  api.delete(`/achievements/${id}`);


export const getAllAchievementsPaginated = async (): Promise<Achievement[]> => {
  let page = 1;
  const size = 50;
  let allAchievements: Achievement[] = [];
  let lastPage = false;
  const maxPages = 100;

  while (!lastPage && page <= maxPages) {
    console.log(`Fetching achievements page ${page}...`);
    const res = await api.get<PaginatedResponse<any>>("/achievements", {
      params: { page, size },
    });

    console.log('Achievements API response:', res.data);

    const content = (res.data.content || []).map((dto: any): Achievement => {
      const photoUrl = dto.photoName ? getImageUrl(dto.photoName) : (dto.photoUrl || undefined);
      
      return {
        id: dto.id,
        title: dto.title,
        description: dto.description,
        photoUrl: photoUrl,
        requiredProgress: dto.requiredProgress,
        groups: Array.isArray(dto.groups) ? dto.groups : [],
        locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
      };
    });

    console.log(`Page ${page} content:`, content);

    allAchievements = [...allAchievements, ...content];
    
    lastPage = res.data.last || 
               content.length < size || 
               !res.data.content || 
               res.data.content.length === 0;
    
    console.log(`Page ${page} lastPage:`, lastPage, 'content.length:', content.length);
    
    page += 1;
  }

  console.log('Total achievements loaded:', allAchievements.length);
  return allAchievements;
};

export const getAchievementsPage = async (
  page: number = 1,
  size: number = 20
): Promise<PaginatedResponse<Achievement>> => {
  const res = await api.get<PaginatedResponse<any>>("/achievements", {
    params: { page, size },
  });

  const normalizedContent: Achievement[] = (res.data.content || []).map((dto: any): Achievement => ({
    id: dto.id,
    title: dto.title,
    description: dto.description,
    photoUrl: dto.photoName ? getImageUrl(dto.photoName) : (dto.photoUrl || undefined),
    requiredProgress: dto.requiredProgress,
    groups: Array.isArray(dto.groups) ? dto.groups : [],
    locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
  }));

  return {
    total: res.data.total as any,
    last: res.data.last as any,
    content: normalizedContent,
  } as PaginatedResponse<Achievement>;
};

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
  const photoUrl = base.photoName ? getImageUrl(base.photoName) : (base.photoUrl || dto.photoUrl);
  const requiredProgress =
    base.requiredProgress ?? base.required ?? base.requiredValue ?? dto.requiredProgress ?? dto.required ?? 0;
  const groups = Array.isArray(base.groups) ? base.groups : (Array.isArray(dto.groups) ? dto.groups : []);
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

  const raw = Array.isArray(res.data) ? res.data : (res.data?.content ?? res.data?.achievements ?? []);
  const normalizedContent: AchievementWithProgress[] = (raw as any[])
    .map(mapUserAchievementDto)
    .filter(Boolean) as AchievementWithProgress[];

  const total = Array.isArray(res.data) ? normalizedContent.length : (res.data?.total ?? normalizedContent.length);
  const last = Array.isArray(res.data) ? true : !!res.data?.last;

  return {
    total: total as any,
    last: last as any,
    content: normalizedContent,
  } as PaginatedResponse<AchievementWithProgress>;
};