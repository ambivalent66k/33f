import { api } from "@shared/api/api";
import { AchievementProgress, ProgressRequest } from "@shared/api/types";

export const getAchievementsProgress = () =>
  api
    .get<AchievementProgress>("/achievements/progress")
    .then((res) => res.data);

export const updateAchievementsProgress = (data: ProgressRequest) =>
  api
    .put<AchievementProgress>("/achievements/progress", data)
    .then((res) => res.data);

export const createAchievementsProgress = (data: ProgressRequest) =>
  api
    .post<AchievementProgress>("/achievements/progress", data)
    .then((res) => res.data);

export const deleteAchievementsProgress = () =>
  api.delete("/achievements/progress");
