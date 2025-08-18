import { api } from "@shared/api/api";
import { Achievement, PaginatedResponse, User, UserUpdateRequest } from "@shared/types";
import { getImageUrl } from "./imagesProvider";

export const getUser = (id: number) =>
  api.get<User>(`/users/${id}`).then((res) => res.data);

export const getUserAchievements = (id: number) =>
  api.get<any>(`/users/${id}/achievements`).then((res) => {
    const list = Array.isArray(res.data) ? res.data : (res.data?.content || res.data?.achievements || []);
    
    const normalized: Achievement[] = list.map((dto: any) => {
      const photoUrl = dto.photoName ? getImageUrl(dto.photoName) : dto.photoUrl;
      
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
    return normalized;
  });

export const getMe = () => api.get<User>("/users/me").then((res) => res.data);

export const getUsersPage = (
  page: number = 1,
  size: number = 20
) => api.get<PaginatedResponse<User>>("/users", { params: { page, size } }).then((res) => {
  console.log('Users API response:', res.data);
  
  if (!res.data) {
    console.warn('getUsersPage: res.data is null or undefined');
    return {
      content: [],
      total: 0,
      last: true
    };
  }
  
  const content = Array.isArray(res.data.content) ? res.data.content : [];
  
  console.log('Processed users content:', content);
  
  return {
    content,
    total: res.data.total || content.length,
    last: res.data.last || false
  };
});

export const updateUser = (id: number, data: UserUpdateRequest) =>
  api.put<User>(`/users/${id}`, data).then((res) => res.data);

export const deleteUser = (id: number) =>
  api.delete(`/users/${id}`);
