import { useState } from "react";
import { Tabs, Tab, Box, Typography } from "@mui/material";
import styles from "./ProfileMenu.module.css";
import { AchievementsTab } from "@widgets/AchievementsTab/AchievementsTab";
import { Padding } from "@mui/icons-material";

const tabLabels = [
  "Профиль",
  "Активность",
  "Сервисы",
  "Agile-биржа",
  "Достижения",
];

function TabPanel({ children, value, index }) {
  return (
    <div role="tabpanel" hidden={value !== index} className={styles.tabPanel}>
      {value === index && <Typography component="div">{children}</Typography>}
    </div>
  );
}

export default function ProfileMenu() {
  const [activeTab, setActiveTab] = useState(4);

  const handleChange = (_event, newValue) => {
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
        Здесь будет информация о профиле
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
