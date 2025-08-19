import { useMemo, useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  FormControlLabel,
  Switch,
  Alert,
  CircularProgress
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
 
import { getAllAchievementsPaginated, deleteAchievement } from '@app/providers/achievementsProvider';
import { getAllGroups, getGroupsWithAchievementsPage } from '@app/providers/groupProvider';
 
import { Achievement, Group, AchievementRequest, GroupWithAchievements } from '@shared/types';
import { AchievementEditDialog } from '@widgets/AchievementEditDialog/AchievementEditDialog';
import { AchievementsModal } from '@widgets/AchievementsModal/AchievementsModal';
import { AddButton } from '@widgets/AddButton/AddButton';
import { SearchFilter, IdNameFilter } from '@shared/ui';
import styles from './AdminAchievements.module.css';
import adminStyles from '../../pages/AdminPage/AdminPage.module.css';

export const AdminAchievements = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [groupsWithAchievements, setGroupsWithAchievements] = useState<GroupWithAchievements[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [previewAchievement, setPreviewAchievement] = useState<Achievement | null>(null);
  const [searchValue, setSearchValue] = useState<string>('');
  const [filterValue, setFilterValue] = useState<{ type: string }>({ type: 'all' });
  const [groupedView, setGroupedView] = useState<boolean>(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [achievementToDelete, setAchievementToDelete] = useState<Achievement | null>(null);
  const [deleting, setDeleting] = useState(false);
  

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [achievementsData, groupsData, groupsWithAchs] = await Promise.all([
        getAllAchievementsPaginated(),
        getAllGroups(),
        getGroupsWithAchievementsPage(1, 100).then(r => r.content)
      ]);
      setAchievements(achievementsData);
      setGroups(groupsData);
      setGroupsWithAchievements(groupsWithAchs);
    } catch (err: any) {
      setError(err?.message || 'Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEdit = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
    setEditDialogOpen(true);
  };

  const filteredAchievements = useMemo(() => {
    const searchQuery = searchValue.trim().toLowerCase();
    
    let filtered = achievements.filter((a) => {
      const searchMatch = !searchQuery || a.title.toLowerCase().includes(searchQuery);
      return searchMatch;
    });

    if (filterValue.type === 'id') {
      filtered = filtered.sort((a, b) => a.id - b.id);
    } else if (filterValue.type === 'name') {
      filtered = filtered.sort((a, b) => a.title.localeCompare(b.title));
    }
    
    return filtered;
  }, [achievements, searchValue, filterValue]);

  const filteredGroupsWithAchievements = useMemo(() => {
    const searchQuery = searchValue.trim().toLowerCase();
    
    if (!searchQuery) return groupsWithAchievements;
    
    return groupsWithAchievements
      .map((g) => ({
        ...g,
        achievements: g.achievements.filter((a) => {
          const searchMatch = !searchQuery || a.title.toLowerCase().includes(searchQuery);
          return searchMatch;
        }).sort((a, b) => {
          if (filterValue.type === 'id') {
            return a.id - b.id;
          } else if (filterValue.type === 'name') {
            return a.title.localeCompare(b.title);
          }
          return 0;
        })
      }))
      .filter((g) => g.achievements.length > 0);
  }, [groupsWithAchievements, searchValue, filterValue]);

  const openDeleteDialog = (achievement: Achievement) => {
    setAchievementToDelete(achievement);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    if (deleting) return;
    setDeleteDialogOpen(false);
    setAchievementToDelete(null);
  };

  const handleDelete = async () => {
    if (!achievementToDelete) return;
    try {
      setDeleting(true);
      await deleteAchievement(achievementToDelete.id);
      setAchievements(prev => prev.filter(ach => ach.id !== achievementToDelete.id));
      setGroupsWithAchievements(prev => prev
        .map(g => ({ ...g, achievements: g.achievements.filter(a => a.id !== achievementToDelete.id) }))
        .filter(g => g.achievements.length > 0)
      );
      closeDeleteDialog();
    } catch (err: any) {
      setError(err?.message || 'Ошибка удаления достижения');
    } finally {
      setDeleting(false);
    }
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    setSelectedAchievement(null);
  };

  const handleEditSuccess = () => {
    loadData();
    handleEditDialogClose();
  };

  const handleAddSuccess = () => {
    loadData();
  };
  

  if (loading) {
    return (
      <Box className={styles.loadingContainer}>
        <CircularProgress className={styles.loadingSpinner} size={60} />
      </Box>
    );
  }

  return (
    <Box className={styles.container}>
      <Box className={styles.headerBar}>
        <SearchFilter
          onFilterChange={setSearchValue}
          placeholder="Поиск..."
          label="Поиск"
        />
        <IdNameFilter
          onFilterChange={setFilterValue}
          filterTypes={[
            { value: 'all', label: 'Все' },
            { value: 'id', label: 'По ID' },
            { value: 'name', label: 'По названию' }
          ]}
        />
        <AddButton onAchievementCreated={handleAddSuccess} />
        <FormControlLabel
          control={<Switch checked={groupedView} onChange={(e) => setGroupedView(e.target.checked)} />}
          label="По группам"
          sx={{ marginLeft: 'auto' }}
        />
      </Box>

      {error && (
        <Alert severity="error" className={styles.errorAlert}>
          {error}
        </Alert>
      )}

      

      {(!groupedView ? achievements.length === 0 : groupsWithAchievements.length === 0) && !loading ? (
        <Box className={styles.emptyState}>
          <EmojiEventsIcon className={styles.emptyStateIcon} />
          <Typography variant="h6" gutterBottom>
            Достижения не найдены
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Создайте первое достижение, чтобы начать работу
          </Typography>
        </Box>
      ) : (
        !groupedView ? (
          <TableContainer className={styles.tableContainer}>
            <Table className={styles.table}>
              <TableHead className={styles.tableHead}>
                <TableRow>
                  <TableCell className={styles.tableHeadCell}>ID</TableCell>
                  <TableCell className={styles.tableHeadCell}>Название</TableCell>
                  <TableCell className={styles.tableHeadCell}>Описание</TableCell>
                  <TableCell className={styles.tableHeadCell}>Прогресс</TableCell>
                  <TableCell className={styles.tableHeadCell}>Группы</TableCell>
                  <TableCell className={styles.tableHeadCell}>Статус</TableCell>
                  <TableCell className={styles.tableHeadCell}>Действия</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAchievements.map((achievement) => (
                  <TableRow
                    key={achievement.id}
                    className={`${styles.tableRow} ${styles.tableRowClickable}`}
                    hover
                    onClick={() => setPreviewAchievement(achievement)}
                  >
                    <TableCell className={`${styles.tableCell} ${styles.idCell}`}>
                      #{achievement.id}
                    </TableCell>
                    <TableCell className={styles.tableCell}>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {achievement.title}
                      </Typography>
                    </TableCell>
                    <TableCell className={`${styles.tableCell} ${styles.descriptionCell}`}>
                      {achievement.description.length > 50
                        ? `${achievement.description.substring(0, 50)}...`
                        : achievement.description}
                    </TableCell>
                    <TableCell className={`${styles.tableCell} ${styles.progressCell}`}>
                      {achievement.requiredProgress}
                    </TableCell>
                    <TableCell className={`${styles.tableCell} ${styles.groupsCell}`}>
                      {Array.isArray(achievement.groups) ? achievement.groups.map(group => group.title).join(', ') : 'Нет групп'}
                    </TableCell>
                    <TableCell className={styles.tableCell}>
                      <Box className={styles.statusCell}>
                        <Box
                          className={`${styles.statusBadge} ${
                            achievement.locked ? styles.statusLocked : styles.statusAvailable
                          }`}
                        >
                          {achievement.locked ? 'Заблокировано' : 'Доступно'}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell className={styles.tableCell}>
                      <IconButton
                        size="small"
                        onClick={(e) => { e.stopPropagation(); handleEdit(achievement); }}
                        className={adminStyles.actionIconButton}
                      >
                        <EditIcon sx={{ color: '#56CCF2' }} />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => { e.stopPropagation(); openDeleteDialog(achievement); }}
                        className={adminStyles.deleteIconButton}
                      >
                        <DeleteIcon sx={{ color: '#FF3B30' }} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box>
            {filteredGroupsWithAchievements.map((group) => (
              <Box key={group.id} className={styles.groupSection}>
                <Typography variant="h6" className={styles.groupTitle}>{group.title}</Typography>
                <TableContainer className={styles.tableContainer}>
                  <Table className={styles.table}>
                    <TableHead className={styles.tableHead}>
                      <TableRow>
                        <TableCell className={styles.tableHeadCell}>ID</TableCell>
                        <TableCell className={styles.tableHeadCell}>Название</TableCell>
                        <TableCell className={styles.tableHeadCell}>Описание</TableCell>
                        <TableCell className={styles.tableHeadCell}>Прогресс</TableCell>
                        <TableCell className={styles.tableHeadCell}>Статус</TableCell>
                        <TableCell className={styles.tableHeadCell}>Действия</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {group.achievements.map((achievement) => (
                        <TableRow
                          key={achievement.id}
                          className={`${styles.tableRow} ${styles.tableRowClickable}`}
                          hover
                                                     onClick={() => {
                             setPreviewAchievement(achievement as any);
                           }}
                        >
                          <TableCell className={`${styles.tableCell} ${styles.idCell}`}>#{achievement.id}</TableCell>
                          <TableCell className={styles.tableCell}>
                            <Typography variant="subtitle2" fontWeight={600}>{achievement.title}</Typography>
                          </TableCell>
                          <TableCell className={`${styles.tableCell} ${styles.descriptionCell}`}>
                            {achievement.description.length > 50 ? `${achievement.description.substring(0, 50)}...` : achievement.description}
                          </TableCell>
                          <TableCell className={`${styles.tableCell} ${styles.progressCell}`}>{achievement.requiredProgress}</TableCell>
                          <TableCell className={styles.tableCell}>
                            <Box className={styles.statusCell}>
                              <Box className={`${styles.statusBadge} ${achievement.locked ? styles.statusLocked : styles.statusAvailable}`}>
                                {achievement.locked ? 'Заблокировано' : 'Доступно'}
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell className={styles.tableCell}>
                            <IconButton
                              size="small"
                              onClick={(e) => { e.stopPropagation(); handleEdit(achievement as any); }}
                              className={adminStyles.actionIconButton}
                            >
                              <EditIcon sx={{ color: '#56CCF2' }} />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={(e) => { e.stopPropagation(); openDeleteDialog(achievement as any); }}
                              className={adminStyles.deleteIconButton}
                            >
                              <DeleteIcon sx={{ color: '#FF3B30' }} />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            ))}
          </Box>
        )
      )}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Typography component="span" variant="h5" fontWeight={700} fontSize={20}>Удалить достижение</Typography>
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Вы собираетесь удалить достижение «{achievementToDelete?.title}». Это действие повлияет на всех пользователей и необратимо. Продолжить?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} disabled={deleting} className={adminStyles.cancelButton}>Отмена</Button>
          <Button onClick={handleDelete} variant="contained" disabled={deleting} className={adminStyles.deleteButton}>
            {deleting ? 'Удаление...' : 'Удалить'}
          </Button>
        </DialogActions>
      </Dialog>

      {selectedAchievement && (
        <AchievementEditDialog
          open={editDialogOpen}
          achievementId={selectedAchievement.id}
          onClose={handleEditDialogClose}
          onUpdated={handleEditSuccess}
        />
      )}
                                                     {previewAchievement && (
           <AchievementsModal
              achievement={{
                id: String(previewAchievement.id),
                name: previewAchievement.title,
                status: 'earned',
                progress: 100,
                icon: '',
                description: previewAchievement.description,
                obtainedDate: new Date().toISOString(),
                photoUrl: previewAchievement.photoUrl,
                requiredProgress: previewAchievement.requiredProgress,
                currentValue: previewAchievement.requiredProgress,
                locked: previewAchievement.locked,
              }}
              onClose={() => setPreviewAchievement(null)}
              onChanged={() => null}
              disableAdminControls={true}
            />
          )}
    </Box>
  );
};
