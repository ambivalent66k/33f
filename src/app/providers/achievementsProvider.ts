import { api } from "@shared/api/api";
import { Achievement, AchievementRequest } from "@shared/api/types";

export const getAllAchievements = () =>
  api.get<any[]>("/users/achievements").then((res) =>
    res.data as Achievement[]
  );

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
    const normalized: Achievement = {
      id: dto.id,
      title: dto.title,
      description: dto.description,
      photoUrl: dto.photoUrl,
      requiredProgress: dto.requiredProgress,
      groups: dto.groups,
      locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
    };
    return normalized;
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
  return api.put<any>(`/achievements/${id}`, payload).then((res) => {
    const dto = res.data as any;
    const normalized: Achievement = {
      id: dto.id,
      title: dto.title,
      description: dto.description,
      photoUrl: dto.photoUrl,
      requiredProgress: dto.requiredProgress,
      groups: dto.groups,
      locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
    };
    return normalized;
  });
};

export const getAchievement = (id: number) =>
  api.get<any>(`/achievements/${id}`).then((res) => {
    const dto = res.data as any;
    const normalized: Achievement = {
      id: dto.id,
      title: dto.title,
      description: dto.description,
      photoUrl: dto.photoUrl,
      requiredProgress: dto.requiredProgress,
      groups: dto.groups,
      locked: typeof dto.isLocked === "boolean" ? dto.isLocked : dto.locked,
    };
    return normalized;
  });

export const deleteAchievement = (id: number) =>
  api.delete(`/achievements/${id}`);
