import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Alert,
  CircularProgress,
  LinearProgress,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import DeleteIcon from '@mui/icons-material/Delete';
import styles from './AdminUserAchievements.module.css';
import adminStyles from '../../pages/AdminPage/AdminPage.module.css';
import { Achievement, AchievementWithProgress, Group, GroupWithAchievementsWithProgress } from '@shared/types';
import { createAchievementsProgress, deleteAchievementsProgress, updateAchievementsProgress, getUserAssignedAchievements, getAchievementProgress } from '@app/providers/avhievementsProgressProvider';
import { getAllAchievementsPaginated } from '@app/providers/achievementsProvider';
import { AchievementsFilter } from '@widgets/AchievementsFilter/AchievementsFilter';

interface AdminUserAchievementsProps {
  userId: number;
}

type FilterValue = 'all' | 'earned' | 'in_progress' | 'not_earned';

export const AdminUserAchievements = ({ userId }: AdminUserAchievementsProps) => {
  const [groups, setGroups] = useState<GroupWithAchievementsWithProgress[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [opError, setOpError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<FilterValue>('all');
  const [savingId, setSavingId] = useState<number | null>(null);
  const [inputValuesById, setInputValuesById] = useState<Record<number, number>>({});
  const [assignOpen, setAssignOpen] = useState<boolean>(false);
  const [assignLoading, setAssignLoading] = useState<boolean>(false);
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [initialProgress, setInitialProgress] = useState<number>(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const load = async () => {
    console.log('AdminUserAchievements: Loading achievements for userId:', userId);
    setLoading(true);
    setError(null);
    try {
      const baseAssigned = await getUserAssignedAchievements(userId).catch((e) => {
        console.warn('AdminUserAchievements: Failed to get assigned achievements:', e);
        return [] as Achievement[];
      });
      console.log('AdminUserAchievements: Base assigned achievements:', baseAssigned);
      
      const progresses = await Promise.all(
        baseAssigned.map(async (a) => {
          try {
            const p = await getAchievementProgress(userId, a.id);
            return { id: a.id, data: p } as { id: number; data: any | null };
          } catch (e) {
            console.warn(`AdminUserAchievements: Failed to get progress for achievement ${a.id}:`, e);
            return { id: a.id, data: null } as { id: number; data: any | null };
          }
        })
      );
      const progressById = new Map<number, any | null>(progresses.map((x) => [x.id, x.data]));

      const list: AchievementWithProgress[] = baseAssigned.map((a) => {
        console.log('AdminUserAchievements: Processing achievement:', a);
        const p = progressById.get(a.id);
        const progressValue = p && typeof p.progressValue === 'number' ? p.progressValue : undefined;
        const startedAt = p && p.startedAt ? p.startedAt : undefined;
        const completedAt = p && p.completedAt ? p.completedAt : undefined;
        const isCompleted = !!(p && p.isCompleted);
        const result = {
          id: a.id,
          title: a.title,
          description: a.description,
          photoUrl: a.photoUrl,
          requiredProgress: a.requiredProgress,
          groups: a.groups,
          locked: a.locked,
          progressValue,
          startedAt: startedAt as any,
          completedAt: completedAt as any,
          isCompleted,
        } as AchievementWithProgress;
        console.log('AdminUserAchievements: Final achievement result:', result);
        return result;
      });

      const grouped = groupByGroups(list);
      console.log('AdminUserAchievements: Grouped achievements:', grouped);
      setGroups(grouped);
    } catch (e: any) {
      console.error('AdminUserAchievements: Error loading achievements:', e);
      setError(e?.message || 'Не удалось загрузить достижения пользователя');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId && userId > 0) {
      load();
    }
  }, [userId, filter]);

  useEffect(() => {
    const next: Record<number, number> = {};
    for (const group of groups) {
      for (const a of group.achievements) {
        const current = typeof a.progressValue === 'number' ? a.progressValue : 0;
        next[a.id] = current;
      }
    }
    setInputValuesById(next);
  }, [groups]);

  const assignedIds = useMemo(() => {
    const set = new Set<number>();
    for (const group of groups) {
      for (const a of group.achievements) set.add(a.id);
    }
    return set;
  }, [groups]);

  const availableForAssign = useMemo(() => {
    if (!allAchievements || allAchievements.length === 0) return [] as Achievement[];
    return allAchievements.filter((a) => !assignedIds.has(a.id));
  }, [allAchievements, assignedIds]);

  const openAssign = async () => {
    setOpError(null);
    setAssignOpen(true);
    if (allAchievements.length === 0) {
      try {
        setAssignLoading(true);
        const list = await getAllAchievementsPaginated();
        setAllAchievements(list);
      } catch (e: any) {
        setOpError(e?.message || 'Не удалось загрузить список достижений');
      } finally {
        setAssignLoading(false);
      }
    }
  };

  const closeAssign = () => {
    setAssignOpen(false);
    setSelectedAchievement(null);
    setInitialProgress(0);
  };

  const handleConfirmAssign = async () => {
    if (!selectedAchievement) return;
    const required = selectedAchievement.requiredProgress || 0;
    const safe = Math.max(0, Math.min(Math.floor(initialProgress || 0), required));
    setOpError(null);
    setAssignLoading(true);
    try {
      await createAchievementsProgress({ userId, achievementId: selectedAchievement.id, progressValue: safe });
      await load();
      closeAssign();
    } catch (e: any) {
      setOpError(
        (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось назначить достижение'
      );
    } finally {
      setAssignLoading(false);
    }
  };

  function groupByGroups(list: AchievementWithProgress[]): GroupWithAchievementsWithProgress[] {
    const groupsMap = new Map<number | string, GroupWithAchievementsWithProgress>();
    const seenByGroup = new Map<number | string, Set<number>>();
    const ensureGroup = (g: Group | null) => {
      const key = g ? g.id : 'nogroup';
      if (!groupsMap.has(key)) {
        groupsMap.set(key, {
          id: g ? g.id : -1,
          title: g ? g.title : 'Без группы',
          description: g ? g.description : undefined,
          achievements: [],
        });
        seenByGroup.set(key, new Set<number>());
      }
      return key;
    };
    for (const a of list) {
      if (Array.isArray(a.groups) && a.groups.length > 0) {
        for (const g of a.groups) {
          const key = ensureGroup(g);
          const seen = seenByGroup.get(key)!;
          if (!seen.has(a.id)) {
            seen.add(a.id);
            groupsMap.get(key)!.achievements.push(a);
          }
        }
      } else {
        const key = ensureGroup(null);
        const seen = seenByGroup.get(key)!;
        if (!seen.has(a.id)) {
          seen.add(a.id);
          groupsMap.get(key)!.achievements.push(a);
        }
      }
    }
    return Array.from(groupsMap.values());
  }

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groups
      .map((g) => ({
        ...g,
        achievements: g.achievements.filter((a) => {
          const byTitle = q ? a.title.toLowerCase().includes(q) : true;
          const status: 'earned' | 'in_progress' | 'not_earned' = a.isCompleted
            ? 'earned'
            : typeof a.progressValue === 'number' && a.progressValue > 0
            ? 'in_progress'
            : 'not_earned';
          const byFilter =
            filter === 'all' ? true : status === filter;
          return byTitle && byFilter;
        }),
      }))
      .filter((g) => g.achievements.length > 0);
  }, [groups, search, filter]);

  const handleSaveProgress = async (
    achievementId: number,
    value: number,
    required: number,
    hadProgress: boolean
  ) => {
    const safe = Math.max(0, Math.min(Math.floor(value), required));
    setOpError(null);
    setSavingId(achievementId);
    try {
      if (hadProgress) {
        await updateAchievementsProgress({ userId, achievementId, progressValue: safe });
      } else {
        await createAchievementsProgress({ userId, achievementId, progressValue: safe });
      }
      setGroups((prev) => prev.map((g) => ({
        ...g,
        achievements: g.achievements.map((a) => {
          if (a.id !== achievementId) return a;
          const completedNow = required > 0 && safe >= required;
          return {
            ...a,
            progressValue: safe,
            isCompleted: completedNow,
            startedAt: safe > 0 ? (a.startedAt || new Date().toISOString()) : a.startedAt,
            completedAt: completedNow ? (a.completedAt || new Date().toISOString()) : null,
          } as AchievementWithProgress;
        }),
      })));
    } catch (e: any) {
      setOpError(
        (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось сохранить прогресс'
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleResetProgress = async (achievementId: number) => {
    setOpError(null);
    setSavingId(achievementId);
    try {
      await updateAchievementsProgress({ userId, achievementId, progressValue: 0 });
      setGroups((prev) => prev.map((g) => ({
        ...g,
        achievements: g.achievements.map((a) => {
          if (a.id !== achievementId) return a;
          return {
            ...a,
            progressValue: 0,
            isCompleted: false,
            startedAt: null,
            completedAt: null,
          } as AchievementWithProgress;
        }),
      })));
    } catch (e: any) {
      setOpError(
        (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось сбросить прогресс'
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteProgress = async (achievementId: number) => {
    setOpError(null);
    setSavingId(achievementId);
    try {
      await deleteAchievementsProgress(userId, achievementId).catch((e: any) => {
        if (e && e.response && e.response.status === 404) return;
        throw e;
      });
      await load();
    } catch (e: any) {
      setOpError(
        (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось удалить назначение'
      );
    } finally {
      setSavingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <Box className={styles.container}>
      <Box className={styles.filters}>
        <TextField
          size="small"
          label="Поиск достижений"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <AchievementsFilter value={filter as any} onFilterChange={setFilter as any} />
        <Button variant="contained" onClick={openAssign} style={{ marginLeft: 'auto' }} className={adminStyles.adminButton}>
          Назначить достижение
        </Button>
      </Box>

      {error && <Alert severity="error" className={styles.error}>{error}</Alert>}
      {opError && <Alert severity="error" className={styles.error}>{opError}</Alert>}

      {loading ? (
        <Box className={styles.loading}><CircularProgress /></Box>
      ) : filteredGroups.length === 0 ? (
        <Paper className={styles.empty}>
          <Typography variant="body1">Достижения не найдены</Typography>
        </Paper>
      ) : (
        filteredGroups.map((group) => (
          <Paper key={group.id} className={styles.group}>
            <Typography variant="h6" className={styles.groupTitle}>{group.title}</Typography>
            {group.description && (
              <Typography variant="body2" className={styles.groupDesc}>{group.description}</Typography>
            )}
            <TableContainer className={styles.tableContainer}>
              <Table className={`${styles.table} ${styles.tableFixed}`}>
                <colgroup>
                  <col className={styles.colTitle} />
                  <col className={styles.colProgress} />
                  <col className={styles.colActions} />
                </colgroup>
                <TableHead className={styles.tableHead}>
                  <TableRow>
                    <TableCell className={`${styles.tableHeadCell} ${styles.colTitle}`}>Название</TableCell>
                    <TableCell className={`${styles.tableHeadCell} ${styles.colProgress}`}>Прогресс</TableCell>
                    <TableCell className={`${styles.tableHeadCell} ${styles.colActions}`}>Управление</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {group.achievements.map((a) => {
                    const current = typeof a.progressValue === 'number' ? a.progressValue : 0;
                    const required = a.requiredProgress || 0;
                    const progressPercent = required > 0 ? Math.min(100, Math.round((current / required) * 100)) : 0;
                    const hadProgress = (typeof a.progressValue === 'number') || !!a.startedAt || !!a.completedAt || !!a.isCompleted;
                    const inputValue = inputValuesById[a.id] ?? current;
                    return (
                      <TableRow key={`${group.id}-${a.id}`} className={styles.tableRow}>
                        <TableCell className={styles.tableCell}>
                          <Typography variant="subtitle2" fontWeight={600}>{a.title}</Typography>
                          {a.description && (
                            <Typography variant="body2" className={styles.achDesc}>{a.description}</Typography>
                          )}
                        </TableCell>
                        <TableCell className={styles.tableCell} align="right">
                          <Box display="flex" flexDirection="column" alignItems="flex-end" gap={0.5}>
                            <Typography variant="body2">{current} / {required}</Typography>
                            <Box className={styles.progressWrap}>
                              <LinearProgress variant="determinate" value={progressPercent} />
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell className={styles.tableCell} align="right">
                          <Box display="flex" gap={1} justifyContent="flex-end" alignItems="center">
                            <TextField
                              size="small"
                              type="number"
                              label="Прогресс"
                              value={inputValue}
                              onChange={(e) => {
                                const raw = e.target.value;
                                const parsed = Number.isFinite(Number(raw)) ? Math.floor(Number(raw)) : 0;
                                const clamped = Math.max(0, Math.min(parsed, required));
                                setInputValuesById((prev) => ({ ...prev, [a.id]: clamped }));
                              }}
                              inputProps={{ min: 0, max: required, step: 1 }}
                              style={{ width: 120 }}
                            />
                            <Button
                              variant="contained"
                              disabled={savingId === a.id}
                              onClick={() => handleSaveProgress(a.id, inputValuesById[a.id] ?? current, required, hadProgress)}
                            >
                              Сохранить
                            </Button>
                            {hadProgress && (
                              <IconButton
                                size="small"
                                className={adminStyles.deleteIconButton}
                                disabled={savingId === a.id}
                                onClick={() => setConfirmDeleteId(a.id)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        ))
      )}

      <Dialog open={assignOpen} onClose={closeAssign} fullWidth maxWidth="sm">
        <DialogTitle>Назначить достижение</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <Autocomplete
              options={availableForAssign}
              loading={assignLoading}
              value={selectedAchievement}
              onChange={(_, v) => {
                setSelectedAchievement(v);
                setInitialProgress(0);
              }}
              getOptionLabel={(o) => o?.title || ''}
              renderInput={(params) => (
                <TextField {...params} label="Достижение" placeholder="Начните вводить название" />
              )}
            />
            <TextField
              size="small"
              type="number"
              label="Начальный прогресс"
              value={initialProgress}
              onChange={(e) => {
                const raw = e.target.value;
                const parsed = Number.isFinite(Number(raw)) ? Math.floor(Number(raw)) : 0;
                const required = selectedAchievement?.requiredProgress || 0;
                const clamped = Math.max(0, Math.min(parsed, required));
                setInitialProgress(clamped);
              }}
              inputProps={{ min: 0, max: selectedAchievement?.requiredProgress || 0, step: 1 }}
              disabled={!selectedAchievement}
            />
            {selectedAchievement && (
              <Typography variant="body2" color="text.secondary">
                Требуется прогресс: {selectedAchievement.requiredProgress}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAssign} disabled={assignLoading} className={adminStyles.cancelButton}>Отмена</Button>
          <Button onClick={handleConfirmAssign} variant="contained" disabled={!selectedAchievement || assignLoading} className={adminStyles.adminButton}>
            Назначить
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!confirmDeleteId} onClose={() => setConfirmDeleteId(null)}>
        <DialogTitle>Удалить назначение ачивки?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Ачивка будет снята у пользователя. Действие необратимо.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteId(null)} disabled={savingId != null} className={adminStyles.cancelButton}>Отмена</Button>
          <Button
            variant="contained"
            disabled={savingId != null || confirmDeleteId == null}
            onClick={() => confirmDeleteId != null && handleDeleteProgress(confirmDeleteId)}
            className={adminStyles.deleteButton}
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminUserAchievements;


