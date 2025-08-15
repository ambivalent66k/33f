import { api } from "@shared/api/api";
import { AchievementProgress, ProgressRequest } from "@shared/api/types";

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
