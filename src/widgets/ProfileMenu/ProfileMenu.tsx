import { useState } from "react";
import { Tabs, Tab, Box, Typography } from "@mui/material";
import styles from "./ProfileMenu.module.css";
import { AchievementsTab } from "@widgets/AchievementsTab/AchievementsTab";
import { useSelector } from "react-redux";
import { RootState } from "@shared/types";
import { Padding } from "@mui/icons-material";

const tabLabels = [
  "Профиль",
  "Активность",
  "Сервисы",
  "Agile-биржа",
  "Достижения",
];

function TabPanel({ children, value, index }: { children: React.ReactNode; value: number; index: number }) {
  return (
    <div role="tabpanel" hidden={value !== index} className={styles.tabPanel}>
      {value === index && <Typography component="div">{children}</Typography>}
    </div>
  );
}

export function ProfileMenu() {
  const user = useSelector((state: RootState) => state.user.profile);
  const [activeTab, setActiveTab] = useState(4);

  const handleChange = (_event: any, newValue: number) => {
    setActiveTab(newValue);
  };

  return (
    <Box className={styles.container}>
      <Tabs
        value={activeTab}
        onChange={handleChange}
        variant="fullWidth"
        TabIndicatorProps={{ style: { display: "none" } }}
        className={styles.tabs}
      >
        {tabLabels.map((label, index) => (
          <Tab
            key={label}
            label={label}
            className={`${styles.tab} ${
              activeTab === index ? styles.activeTab : ""
            }`}
          />
        ))}
      </Tabs>

      <TabPanel value={activeTab} index={0}>
        {user ? (
          <div className={styles.profileTab}>
            <div className={styles.profileRow}>
              <strong>ФИО</strong>
              <span>{`${user.lastName} ${user.firstName} ${user.patronymic}`}</span>
            </div>
            <div className={styles.profileRow}>
              <strong>Email</strong>
              <span>{user.email}</span>
            </div>
            <div className={styles.profileRow}>
              <strong>Должность</strong>
              <span>{user.position}</span>
            </div>
            <div className={styles.profileRow}>
              <strong>Отдел</strong>
              <span>{user.department}</span>
            </div>
            {user.role === 'ROLE_ADMIN' && (
              <div className={styles.profileRow}>
                <strong>Role</strong>
                <span>Admin</span>
              </div>
            )}
          </div>
        ) : (
          "Нет данных пользователя"
        )}
      </TabPanel>
      <TabPanel value={activeTab} index={1}>
        Лента активности
      </TabPanel>
      <TabPanel value={activeTab} index={2}>
        Список доступных сервисов
      </TabPanel>
      <TabPanel value={activeTab} index={3}>
        Agile-биржа заданий
      </TabPanel>
      <TabPanel value={activeTab} index={4}>
        <AchievementsTab />
      </TabPanel>
    </Box>
  );
}
