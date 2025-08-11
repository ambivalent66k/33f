import { useEffect, useState } from "react";
import { Box, Typography, Grid } from "@mui/material";
import { AchievementsFilter } from "@widgets/AchievementsFilter/AchievementsFilter";
import { mockData } from "@entities/achievement/mockData";
import { AchievementCard } from "@widgets/AchievementCard/AchievementCard";
import { AchievementsModal } from "@widgets/AchievementsModal/AchievementsModal";
import styles from "./AchievementsTab.module.css";

export const AchievementsTab = () => {
  const [filter, setFilter] = useState("all");
  const [selectedAchievement, setSelectedAchievement] = useState(null);

  useEffect(() => {
    if (selectedAchievement) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [selectedAchievement]);
  const filteredData = mockData
    .map((category) => ({
      ...category,
      achievements:
        filter === "all"
          ? category.achievements
          : category.achievements.filter((ach) => ach.status === filter),
    }))
    .filter((category) => category.achievements.length > 0);

  const handleCardClick = (achievement) => {
    setSelectedAchievement(achievement);
  };

  const handleCloseModal = () => {
    setSelectedAchievement(null);
  };

  return (
    <Box className={styles.container}>
      <AchievementsFilter onFilterChange={setFilter} />
      <Box className={styles.categories}>
        {filteredData.length > 0 ? (
          filteredData.map((category) => (
            <Box key={category.category} className={styles.category}>
              <Typography variant="h6" className={styles.categoryTitle}>
                {category.category}
              </Typography>
              <Grid container spacing={2} className={styles.achievements}>
                {category.achievements.map((achievement) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={achievement.id}>
                    <AchievementCard
                      achievement={achievement}
                      onClick={() => handleCardClick(achievement)}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>
          ))
        ) : (
          <Typography variant="body1" className={styles.noAchievements}>
            Нет ачивок по выбранному фильтру
          </Typography>
        )}
      </Box>

      <AchievementsModal
        achievement={selectedAchievement}
        onClose={handleCloseModal}
      />
    </Box>
  );
};
