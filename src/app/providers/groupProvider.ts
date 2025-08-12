import { api } from "@shared/api/api";
import { Group, GroupRequest } from "@shared/api/types";

export const createGroup = (data: GroupRequest) =>
  api.post<Group>("/group/create", data).then((res) => res.data);

export const updateGroup = (id: number, data: GroupRequest) =>
  api.put<Group>(`/group/update/${id}`, data).then((res) => res.data);

export const getGroup = (id: number) =>
  api.get<Group>(`/group/${id}`).then((res) => res.data);

export const getAllGroups = () =>
  api.get<Group[]>("/group/groups").then((res) => res.data);

export const deleteGroup = (id: number) => api.delete(`/group/delete/${id}`);
