import { api } from "@shared/api/api";
import { Group, GroupRequest, PaginatedResponse, GroupWithAchievements, GroupWithAchievementsWithProgress, Achievement, AchievementWithProgress } from "@shared/types";
import { getImageUrl } from "./imagesProvider";

export const createGroup = (data: GroupRequest) =>
  api.post<Group>("/group/create", data).then((res) => res.data);

export const updateGroup = (id: number, data: GroupRequest) => 
  api.put<Group>(`/group/update/${id}`, data).then((res) => res.data);

export const getGroup = (id: number) =>
  api.get<Group>(`/group/${id}`).then((res) => res.data);

export const getAllGroups = async (): Promise<Group[]> => {
  let page = 1;
  const size = 50;
  let all: Group[] = [];
  let last = false;
  const maxPages = 100;

  while (!last && page <= maxPages) {
    console.log(`Fetching groups page ${page}...`);
    const res = await api.get<PaginatedResponse<any>>("/group/groups", {
      params: { page, size },
    });
    
    console.log('Groups API response:', res.data);
    
    const content: Group[] = (res.data.content as any[] || []).map((dto) => ({
      id: dto.id,
      title: dto.title,
      description: dto.description,
    }));
    
    console.log(`Page ${page} content:`, content);
    
    all = all.concat(content);
    
    last = res.data.last || 
           content.length < size || 
           !res.data.content || 
           res.data.content.length === 0;
    
    console.log(`Page ${page} last:`, last, 'content.length:', content.length);
    
    page += 1;
  }

  console.log('Total groups loaded:', all.length);
  return all;
};

export const deleteGroup = (id: number) => api.delete(`/group/delete/${id}`);

export const getGroupsPage = async (
  page: number = 1,
  size: number = 20
): Promise<PaginatedResponse<Group>> => {
  const res = await api.get<PaginatedResponse<any>>("/group/groups", {
    params: { page, size },
  });

  return {
    total: res.data.total as any,
    last: res.data.last as any,
    content: (res.data.content as any[]).map((dto) => ({
      id: dto.id,
      title: dto.title,
      description: dto.description,
    })) as Group[],
  };
};

export const getGroupsWithAchievementsPage = async (
  page?: number,
  size?: number
): Promise<PaginatedResponse<GroupWithAchievements>> => {
  const params: any = {};
  if (typeof page === "number") params.page = page;
  if (typeof size === "number") params.size = size;

  const res = await api.get<any>("/group/groups/full", {
    params: Object.keys(params).length ? params : undefined,
  });

  const rawContent: any[] = Array.isArray(res.data) ? res.data : (res.data && res.data.content) || [];
  const content: GroupWithAchievements[] = rawContent.map((dto) => ({
    id: dto.id,
    title: dto.title,
    description: dto.description,
    achievements: (dto.achievements || []).map((a: any): Achievement => ({
      id: a.id,
      title: a.title,
      description: a.description,
      photoUrl: a.photoName ? getImageUrl(a.photoName) : undefined,
      requiredProgress: a.requiredProgress,
      groups: a.groups,
      locked: typeof a.isLocked === "boolean" ? a.isLocked : a.locked,
    })),
  }));

  const total = Array.isArray(res.data) ? content.length : (res.data && (res.data.total as any));
  const last = Array.isArray(res.data) ? true : (res.data && (res.data.last as any));

  return {
    total: (typeof total === "number" ? total : content.length) as any,
    last: (typeof last === "boolean" ? last : true) as any,
    content,
  } as PaginatedResponse<GroupWithAchievements>;
};

export const getUserGroupsWithAchievementsPage = async (
  userId: number,
  page: number = 1,
  size: number = 20
): Promise<PaginatedResponse<GroupWithAchievementsWithProgress>> => {
  const res = await api.get<PaginatedResponse<any>>(`/group/groups/full/user/${userId}`, {
    params: { page, size },
  });

  const content: GroupWithAchievementsWithProgress[] = (res.data.content as any[]).map((dto) => ({
    id: dto.id,
    title: dto.title,
    description: dto.description,
    achievements: (dto.achievements || []).map((a: any): AchievementWithProgress => ({
      id: a.id,
      title: a.title,
      description: a.description,
      photoUrl: a.photoName ? getImageUrl(a.photoName) : undefined,
      requiredProgress: a.requiredProgress,
      groups: a.groups,
      locked: typeof a.isLocked === "boolean" ? a.isLocked : a.locked,
      progressValue: a.progressValue,
      startedAt: a.startedAt,
      completedAt: a.completedAt,
      isCompleted: a.isCompleted,
    })),
  }));

  return {
    total: res.data.total,
    last: res.data.last,
    content,
  } as PaginatedResponse<GroupWithAchievementsWithProgress>;
};
