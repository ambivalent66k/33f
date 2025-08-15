import { api } from "@shared/api/api";
import { DashboardStats } from "@shared/api/types";

export const getAchievementsDashboard = () =>
  api.get<DashboardStats>("/stats/achievements/dashboard").then((res) => res.data);


