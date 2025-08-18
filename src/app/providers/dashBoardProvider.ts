import { api } from "@shared/api/api";
import { DashboardStats } from "@shared/types";

export const getAchievementsDashboard = () =>
  api.get<DashboardStats>("/stats/achievements/dashboard").then((res) => res.data);


