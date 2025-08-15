import { useEffect, useMemo, useState } from "react";
import { Box, Typography, Grid, CircularProgress } from "@mui/material";
import { AchievementsFilter } from "@widgets/AchievementsFilter/AchievementsFilter";
import { AchievementCard } from "@widgets/AchievementCard/AchievementCard";
import { AchievementsModal } from "@widgets/AchievementsModal/AchievementsModal";
import TestAddButton from "@widgets/TestAddButton/TestAddButton";
import { getMe, getUserAchievements } from "@app/providers/userProvider";
import { getAchievementProgress } from "@app/providers/avhievementsProgressProvider";
import styles from "./AchievementsTab.module.css";

type UiAchievement = {
  id: string;
  name: string;
  status: "earned" | "in_progress" | "not_earned";
  progress: number;
  photoUrl?: string;
  description: string;
  obtainedDate: string | null;
  requiredProgress: number;
  currentValue: number | null;
};

type UiCategory = {
  category: string;
  description?: string;
  achievements: UiAchievement[];
};

export const AchievementsTab = () => {
  const [filter, setFilter] = useState("all");
  const [selectedAchievement, setSelectedAchievement] = useState<UiAchievement | null>(null);
  const [categories, setCategories] = useState<UiCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meCache, setMeCache] = useState<{ id: number } | null>(null);
  
  const loadUserAchievements = () => {
    setIsLoading(true);
    setError(null);
    const mePromise = meCache ? Promise.resolve(meCache) : getMe().then((m) => { setMeCache({ id: m.id }); return m; });
    mePromise
      .then(function (me) { return getUserAchievements(me.id); })
      .then(async function (userAchievements) {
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
          var baseUnlocked = (typeof ach.locked === 'boolean')
            ? !ach.locked
            : ((typeof ach.isLocked === 'boolean') ? !ach.isLocked : true);
          var basePercent = baseUnlocked ? 100 : 0;
          var baseStatus = baseUnlocked ? 'earned' : 'not_earned';

          var required = (typeof ach.requiredProgress === 'number')
            ? ach.requiredProgress
            : ((progressInfo && progressInfo.requiredProgress) || 1);
          var current = (progressInfo && typeof progressInfo.progressValue === 'number')
            ? progressInfo.progressValue
            : null;
          var percent = (current === null)
            ? basePercent
            : (required <= 0
                ? 100
                : Math.max(0, Math.min(100, Math.round((current / required) * 100))));
          var isCompleted = (progressInfo && typeof progressInfo.isCompleted === 'boolean')
            ? progressInfo.isCompleted
            : (percent >= 100);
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
          var groupsInfo = ach.groups && ach.groups.length > 0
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

  const handleCardClick = (achievement: UiAchievement) => {
    setSelectedAchievement(achievement);
  };

  const handleCloseModal = () => {
    setSelectedAchievement(null);
  };

  return (
    <Box className={styles.container}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <AchievementsFilter value={filter as any} onFilterChange={setFilter as any} />
        <TestAddButton
          onAchievementCreated={async (payload) => {
            try {
              const me = meCache || await getMe();
              const ach = payload && payload.achievement ? payload.achievement : null;
              if (!ach) {
                loadUserAchievements();
                return;
              }
              let progressInfo: any = null;
              try { progressInfo = await getAchievementProgress(me.id, Number(ach.id)); } catch {}
              var required = typeof ach.requiredProgress === 'number' ? ach.requiredProgress : (progressInfo && progressInfo.requiredProgress) || 1;
              var current = progressInfo && typeof progressInfo.progressValue === 'number' ? progressInfo.progressValue : 0;
              var percent = required <= 0 ? 100 : Math.max(0, Math.min(100, Math.round((current / required) * 100)));
              var isCompleted = (progressInfo && typeof progressInfo.isCompleted === 'boolean') ? progressInfo.isCompleted : (percent >= 100);
              if (isCompleted) percent = 100;
              var baseUnlocked = (typeof ach.locked === 'boolean') ? !ach.locked : ((typeof ach.isLocked === 'boolean') ? !ach.isLocked : true);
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
                currentValue: current,
              };
              var groupsInfo = ach.groups && ach.groups.length > 0
                ? ach.groups.map(function (g: any) { return { title: g.title, description: g.description }; })
                : [{ title: "Другое", description: undefined }];
              setCategories((prev) => {
                const next = [...prev];
                const existingCats = new Set(next.map((c) => c.category));
                for (var k = 0; k < groupsInfo.length; k++) {
                  const info = groupsInfo[k];
                  const title = info.title;
                  const idx = next.findIndex((c) => c.category === title);
                  if (idx >= 0) {
                    var merged = [uiItem, ...next[idx].achievements];
                    merged = merged.sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); });
                    const descr = next[idx].description != null ? next[idx].description : info.description;
                    next[idx] = { ...next[idx], description: descr, achievements: merged };
                  } else {
                    next.push({ category: title, description: info.description, achievements: [uiItem] });
                  }
                }
                next.sort(function (a, b) { return a.category.localeCompare(b.category, 'ru'); });
                return next;
              });
            } catch {
              loadUserAchievements();
            }
          }}
        />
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
          filteredData.map((category) => (
            <Box key={category.category} className={styles.category}>
              <Typography variant="h6" className={styles.categoryTitle}>
                {category.category}
              </Typography>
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
      />
    </Box>
  );
};
