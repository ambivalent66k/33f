import { api } from "@shared/api/api";
import { Achievement, User } from "@shared/api/types";

export const getUser = (id: number) =>
  api.get<User>(`/users/${id}`).then((res) => res.data);

export const getUserAchievements = (id: number) =>
  api.get<Achievement[]>(`/users/${id}/achievements`).then((res) => res.data);

export const getMe = () => api.get<User>("/users/me").then((res) => res.data);
