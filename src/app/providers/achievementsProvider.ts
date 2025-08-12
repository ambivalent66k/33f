import { api } from "@shared/api/api";
import { Achievement, AchievementRequest } from "@shared/api/types";

export const createAchievement = (data: AchievementRequest) =>
  api.post<Achievement>("/achievements", data).then((res) => res.data);

export const updateAchievement = (id: number, data: AchievementRequest) =>
  api.put<Achievement>(`/achievements/${id}`, data).then((res) => res.data);

export const getAchievement = (id: number) =>
  api.get<Achievement>(`/achievements/${id}`).then((res) => res.data);

export const deleteAchievement = (id: number) =>
  api.delete(`/achievements/${id}`);
