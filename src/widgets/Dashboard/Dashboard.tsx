import { useEffect, useState } from "react";
import styles from "./Dashboard.module.css";
import { getAchievementsDashboard } from "@app/providers/dashBoardProvider";
import { DashboardStats } from "@shared/api/types";

type DashboardProps = {
  initialData?: DashboardStats;
};

export const Dashboard = ({ initialData }: DashboardProps) => {
  const [data, setData] = useState<DashboardStats | null>(initialData || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) return;
    let isMounted = true;
    setLoading(true);
    setError(null);
    getAchievementsDashboard()
      .then((d) => { if (isMounted) setData(d); })
      .catch((e) => {
        const msg = (e && e.message) || "Не удалось загрузить статистику";
        if (isMounted) setError(msg);
      })
      .then(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, [initialData]);

  return (
    <div className={styles.container}>
      <div className={styles.title}>Дашборд ачивок</div>
      {loading ? (
        <div className={styles.loading}>Загрузка…</div>
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : data ? (
        <div className={styles.grid}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Всего ачивок</div>
            <div className={styles.cardValue}>{data.totalCountAchievements}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Доступных (не заблокировано)</div>
            <div className={styles.cardValue}>{data.totalNotLockedAchievements}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Заблокированных</div>
            <div className={styles.cardValue}>{data.totalLockedAchievements}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Активных пользователей</div>
            <div className={styles.cardValue}>{data.totalActiveUsers}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Выдано за месяц</div>
            <div className={styles.cardValue}>{data.countAchievementsIssuedByMonth}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Групп ачивок</div>
            <div className={styles.cardValue}>{data.countAchievementGroups}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};


