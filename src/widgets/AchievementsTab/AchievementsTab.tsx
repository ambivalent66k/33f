import { useEffect, useMemo, useState } from "react";
import { Box, Typography, Grid, CircularProgress, Button, Collapse } from "@mui/material";
import { AchievementsFilter } from "@widgets/AchievementsFilter/AchievementsFilter";
import { AchievementCard } from "@widgets/AchievementCard/AchievementCard";
import { AchievementsModal } from "@widgets/AchievementsModal/AchievementsModal";
import { getMe, getUserAchievements } from "@app/providers/userProvider";
import { getAchievementProgress } from "@app/providers/avhievementsProgressProvider";
import { AdminPanelButton } from "@widgets/AdminPanelButton";
import { getImageUrl } from "@app/providers/imagesProvider";
import { usePermissions } from "@shared/lib/hooks/usePermissions";
import { getAchievement } from "@app/providers/achievementsProvider";
import styles from "./AchievementsTab.module.css";

import { UiAchievement, UiCategory } from '@shared/types';

export const AchievementsTab = () => {
  const { isAdmin } = usePermissions();
  const [filter, setFilter] = useState("all");
  const [selectedAchievement, setSelectedAchievement] = useState<UiAchievement | null>(null);
  const [categories, setCategories] = useState<UiCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meCache, setMeCache] = useState<{ id: number } | null>(null);
  const [expandedByCategory, setExpandedByCategory] = useState<Record<string, boolean>>({});
  
  const loadUserAchievements = () => {
    setIsLoading(true);
    setError(null);
    const mePromise = meCache ? Promise.resolve(meCache) : getMe().then((m) => { setMeCache({ id: m.id }); return m; });
    mePromise
      .then(function (me) { return getUserAchievements(me.id); })
      .then(async function (userAchievements) {
        if (!Array.isArray(userAchievements)) {
          console.warn('getUserAchievements вернул не массив:', userAchievements);
          userAchievements = [];
        }
        
        var groupedDict: { [category: string]: { description?: string; achievements: UiAchievement[] } } = {};
        const me = meCache || await getMe();
        for (var i = 0; i < userAchievements.length; i++) {
          var ach: any = userAchievements[i];
          var progressInfo: any | null = null;
          try {
            progressInfo = await getAchievementProgress(me.id, Number(ach.id));
          } catch (e) {
            progressInfo = null;
          }
          var baseUnlocked = (typeof ach.locked === 'boolean') ? !ach.locked : ((typeof ach.isLocked === 'boolean') ? !ach.isLocked : true);
          var basePercent = baseUnlocked ? 100 : 0;
          var required = (typeof ach.requiredProgress === 'number') ? ach.requiredProgress : ((progressInfo && progressInfo.requiredProgress) || 1);
          var current = (progressInfo && typeof progressInfo.progressValue === 'number') ? progressInfo.progressValue : null;
          var percent = (current === null)
            ? basePercent
            : (required <= 0
                ? 100
                : Math.max(0, Math.min(100, Math.round((current / required) * 100))));
          var isCompleted = (progressInfo && typeof progressInfo.isCompleted === 'boolean') ? progressInfo.isCompleted : (percent >= 100);
          if (isCompleted) {
            percent = 100;
          }
          var statusVal = isCompleted ? 'earned' : (baseUnlocked ? 'in_progress' : 'not_earned');

          var uiItem: UiAchievement = {
            id: String(ach.id),
            name: ach.title,
            status: statusVal as any,
            progress: percent,
            photoUrl: ach.photoUrl,
            description: ach.description,
            obtainedDate: isCompleted ? new Date().toISOString() : null,
            requiredProgress: required,
            currentValue: (current === null ? null : current),
          };
          var groupsInfo = Array.isArray(ach.groups) && ach.groups.length > 0
            ? ach.groups.map(function (g: any) { return { title: g.title, description: g.description }; })
            : [{ title: "Другое", description: undefined }];
          for (var k = 0; k < groupsInfo.length; k++) {
            var ginfo = groupsInfo[k];
            var bucket = groupedDict[ginfo.title] || { description: ginfo.description, achievements: [] };
            if (bucket.description == null && ginfo.description != null) {
              bucket.description = ginfo.description;
            }
            bucket.achievements.push(uiItem);
            groupedDict[ginfo.title] = bucket;
          }
        }
        var uiCategories: UiCategory[] = Object.keys(groupedDict)
          .sort(function (a, b) { return a.localeCompare(b, 'ru'); })
          .map(function (category) {
            var achs = groupedDict[category].achievements.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); });
            return { category: category, description: groupedDict[category].description, achievements: achs };
          });
        setCategories(uiCategories);
      })
      .catch(function (e) {
        var serverMessage = e && e.response && e.response.data && e.response.data.message ? e.response.data.message : null;
        var msg = serverMessage || (e && e.message) || "Не удалось загрузить ачивки";
        setError(msg);
      })
      .then(function () { setIsLoading(false); });
  };

  useEffect(() => {
    if (selectedAchievement) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [selectedAchievement]);

  useEffect(() => {
    loadUserAchievements();
  }, []);

  useEffect(() => {
    const handleFocus = () => {
      loadUserAchievements();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    setExpandedByCategory((previous) => {
      const next: Record<string, boolean> = { ...previous };
      categories.forEach((cat) => {
        if (next[cat.category] == null) {
          next[cat.category] = true;
        }
      });
      Object.keys(next).forEach((key) => {
        if (!categories.find((c) => c.category === key)) {
          delete next[key];
        }
      });
      return next;
    });
  }, [categories]);

  const filteredData = useMemo(() => {
    const applyFilter = (items: UiAchievement[]) =>
      filter === "all" ? items : items.filter((ach) => ach.status === filter);
    return categories
      .map((category) => ({
        ...category,
        achievements: applyFilter(category.achievements),
      }))
      .filter((category) => category.achievements.length > 0);
  }, [categories, filter]);

  const handleCardClick = async (achievement: UiAchievement) => {
    setSelectedAchievement(achievement);
    try {
      const full = await getAchievement(Number(achievement.id));
      const updated: UiAchievement = {
        id: String(full.id),
        name: full.title,
        status: achievement.status,
        progress: achievement.progress,
        photoUrl: full.photoUrl ? getImageUrl(full.photoUrl) : achievement.photoUrl,
        description: full.description || achievement.description,
        obtainedDate: achievement.obtainedDate || null,
        requiredProgress: full.requiredProgress ?? achievement.requiredProgress,
        currentValue: achievement.currentValue,
      };
      setSelectedAchievement(updated);
    } catch {}
  };

  const handleCloseModal = () => {
    setSelectedAchievement(null);
  };

  const areAllVisibleExpanded = useMemo(() => {
    if (filteredData.length === 0) return false;
    return filteredData.every((c) => !!expandedByCategory[c.category]);
  }, [filteredData, expandedByCategory]);

  const toggleCategoryExpanded = (categoryName: string) => {
    setExpandedByCategory((prev) => ({
      ...prev,
      [categoryName]: !prev[categoryName],
    }));
  };

  const handleToggleAllVisible = () => {
    const expand = !areAllVisibleExpanded;
    setExpandedByCategory((prev) => {
      const next = { ...prev };
      filteredData.forEach((c) => {
        next[c.category] = expand;
      });
      return next;
    });
  };

  return (
    <Box className={styles.container}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" alignItems="center" gap={1.5}>
          <AchievementsFilter value={filter as any} onFilterChange={setFilter as any} />
          <Button variant="outlined" size="small" onClick={handleToggleAllVisible}>
            {areAllVisibleExpanded ? "Свернуть все" : "Развернуть все"}
          </Button>
        </Box>
        {isAdmin && <AdminPanelButton />}
      </Box>
      <Box className={styles.categories}>
        {isLoading ? (
          <Box display="flex" justifyContent="center" alignItems="center" padding={2}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography variant="body1" color="error" className={styles.noAchievements}>
            {error}
          </Typography>
        ) : filteredData.length > 0 ? (
          filteredData.map((category) => {
            const isExpanded = !!expandedByCategory[category.category];
            return (
              <Box
                key={category.category}
                className={`${styles.category} ${!isExpanded ? styles.collapsed : ''}`}
              >
                <Box
                  className={styles.categoryHeader}
                  onClick={() => toggleCategoryExpanded(category.category)}
                >
                  <Typography variant="h6" className={styles.categoryTitle}>
                    <span className={styles.categoryChevron}>{isExpanded ? "▼" : "▶"}</span>
                    {category.category}
                  </Typography>
                </Box>
                <Collapse in={isExpanded} timeout="auto">
                  {category.description ? (
                    <Typography variant="body2" className={styles.categoryDescription}>
                      {category.description}
                    </Typography>
                  ) : null}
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
                </Collapse>
              </Box>
            );
          })
        ) : (
          <Typography variant="body1" className={styles.noAchievements}>
            Нет ачивок по выбранному фильтру
          </Typography>
        )}
      </Box>

      {selectedAchievement && (
        <AchievementsModal
          achievement={selectedAchievement}
          onClose={handleCloseModal}
          onChanged={(payload: any) => {
            if (!payload) { loadUserAchievements(); return; }
            if (payload.type === 'progress') {
              const { id, value, required } = payload;
              setCategories((prev) => {
                const next = prev.map((cat) => ({
                  ...cat,
                  achievements: cat.achievements.map((a) => {
                    if (a.id !== String(id)) return a;
                    const percent = required <= 0 ? (value > 0 ? 100 : 0) : Math.max(0, Math.min(100, Math.round((value / required) * 100)));
                    const isCompleted = percent >= 100;
                    const nextStatus = value <= 0 ? 'not_earned' : (isCompleted ? 'earned' : 'in_progress');
                    return {
                      ...a,
                      progress: isCompleted ? 100 : percent,
                      status: nextStatus as any,
                      currentValue: value,
                      requiredProgress: required,
                      obtainedDate: isCompleted ? new Date().toISOString() : null,
                    };
                  }),
                }));
                return next;
              });
              return;
            }
            if (payload.type === 'deleteAchievement') {
              const { id } = payload;
              setCategories((prev) => prev.map((cat) => ({
                ...cat,
                achievements: cat.achievements.filter((a) => a.id !== String(id))
              })).filter((cat) => cat.achievements.length > 0));
              return;
            }
            loadUserAchievements();
          }}
          disableAdminControls
        />
      )}
    </Box>
  );
};
