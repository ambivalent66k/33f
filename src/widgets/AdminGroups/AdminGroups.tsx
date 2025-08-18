import { useEffect, useMemo, useState } from 'react';
import {
  Box,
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
  Alert,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import { getAllGroups, deleteGroup, createGroup } from '@app/providers/groupProvider';
import { GroupsEditDialog } from '@widgets/GroupsEditDialog/GroupsEditDialog';
import { Group } from '@shared/types';
import { SearchFilter, IdNameFilter } from '@shared/ui';
import styles from './AdminGroups.module.css';
import adminStyles from '../../pages/AdminPage/AdminPage.module.css';

export const AdminGroups = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState<string>('');
  const [filterValue, setFilterValue] = useState<{ type: string }>({ type: 'all' });
  const [addOpen, setAddOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');

  const loadGroups = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllGroups();
      setGroups(data);
    } catch (err: any) {
      setError(err?.message || 'Ошибка загрузки групп');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<Group | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openDeleteDialog = (group: Group) => {
    setGroupToDelete(group);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    if (deleting) return;
    setDeleteDialogOpen(false);
    setGroupToDelete(null);
  };

  const handleDelete = async () => {
    if (!groupToDelete) return;
    try {
      setDeleting(true);
      await deleteGroup(groupToDelete.id);
      setGroups(prev => prev.filter(g => g.id !== groupToDelete.id));
      closeDeleteDialog();
    } catch (err: any) {
      setError(err?.message || 'Ошибка удаления группы');
    } finally {
      setDeleting(false);
    }
  };

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  const handleEdit = (group: Group) => {
    setSelectedGroup(group);
    setEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    setSelectedGroup(null);
  };

  const handleEditSuccess = () => {
    loadGroups();
    handleEditDialogClose();
  };

  const handleOpenAdd = () => {
    setAddOpen(true);
    setCreateError(null);
  };

  const resetCreateForm = () => {
    setNewGroupTitle('');
    setNewGroupDescription('');
    setCreateError(null);
  };

  const handleCloseAdd = () => {
    setAddOpen(false);
    resetCreateForm();
  };

  const handleCreateGroup = async () => {
    if (!newGroupTitle.trim() || !newGroupDescription.trim()) {
      setCreateError('Заполните название и описание');
      return;
    }
    try {
      setCreating(true);
      setCreateError(null);
      const created = await createGroup({ title: newGroupTitle.trim(), description: newGroupDescription.trim() });
      setGroups(prev => [created, ...prev]);
      handleCloseAdd();
    } catch (err: any) {
      setCreateError(err?.message || 'Не удалось создать группу');
    } finally {
      setCreating(false);
    }
  };

  const filteredGroups = useMemo(() => {
    const searchQuery = searchValue.trim().toLowerCase();
    
    let filtered = groups.filter((g) => {
      const searchMatch = !searchQuery || g.title.toLowerCase().includes(searchQuery);
      return searchMatch;
    });

    if (filterValue.type === 'id') {
      filtered = filtered.sort((a, b) => a.id - b.id);
    } else if (filterValue.type === 'name') {
      filtered = filtered.sort((a, b) => a.title.localeCompare(b.title));
    }
    
    return filtered;
  }, [groups, searchValue, filterValue]);

  if (loading) {
    return (
      <Box className={styles.loadingContainer}>
        <CircularProgress className={styles.loadingSpinner} size={60} />
      </Box>
    );
  }

  return (
    <Box className={styles.container}>
      <Box className={styles.filtersBar}>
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
        <Button
          variant="contained"
          color="primary"
          onClick={handleOpenAdd}
          className={styles.addButton}
          startIcon={<AddIcon />}
        >
          Добавить группу
        </Button>
      </Box>
      {error && (
        <Alert severity="error" className={styles.errorAlert}>
          {error}
        </Alert>
      )}

      {groups.length === 0 && !loading ? (
        <Box className={styles.emptyState}>
          <Typography variant="h6" gutterBottom>
            Группы не найдены
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Создайте первую группу, чтобы начать работу
          </Typography>
        </Box>
      ) : (
        <TableContainer component={Paper} className={styles.tableContainer}>
          <Table className={styles.table}>
            <TableHead className={styles.tableHead}>
              <TableRow>
                <TableCell className={styles.tableHeadCell}>ID</TableCell>
                <TableCell className={styles.tableHeadCell}>Название</TableCell>
                <TableCell className={styles.tableHeadCell}>Описание</TableCell>
                <TableCell className={styles.tableHeadCell}>Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredGroups.map(group => (
                <TableRow key={group.id} className={styles.tableRow}>
                  <TableCell className={`${styles.tableCell} ${styles.idCell}`}>#{group.id}</TableCell>
                  <TableCell className={styles.tableCell}>
                    <Typography variant="subtitle2" fontWeight={600}>
                      {group.title}
                    </Typography>
                  </TableCell>
                  <TableCell className={`${styles.tableCell} ${styles.descriptionCell}`}>
                    {group.description?.length > 80
                      ? `${group.description.substring(0, 80)}...`
                      : group.description}
                  </TableCell>
                  <TableCell className={styles.tableCell}>
                    <Box className={styles.actionsColumn}>
                      <IconButton size="small" onClick={() => handleEdit(group)} className={adminStyles.actionIconButton}>
                        <EditIcon sx={{ color: '#56CCF2' }} />
                      </IconButton>
                      <IconButton size="small" onClick={() => openDeleteDialog(group)} className={adminStyles.deleteIconButton}>
                        <DeleteIcon sx={{ color: '#FF3B30' }} />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Typography component="span" variant="h5" fontWeight={700} fontSize={20}>Удалить группу</Typography>
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Вы собираетесь удалить группу «{groupToDelete?.title}». Это действие повлияет на всех пользователей и необратимо. Продолжить?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} disabled={deleting} className={adminStyles.cancelButton}>Отмена</Button>
          <Button onClick={handleDelete} variant="contained" disabled={deleting} className={adminStyles.deleteButton}>
            {deleting ? 'Удаление...' : 'Удалить'}
          </Button>
        </DialogActions>
      </Dialog>
      {selectedGroup && (
        <GroupsEditDialog
          open={editDialogOpen}
          groupId={selectedGroup.id}
          onClose={handleEditDialogClose}
          onUpdated={handleEditSuccess}
        />
      )}
      <Dialog open={addOpen} onClose={handleCloseAdd} maxWidth="sm" fullWidth>
        <DialogTitle>Добавить группу</DialogTitle>
        <DialogContent>
          {createError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {createError}
            </Alert>
          )}
          <TextField
            autoFocus
            margin="normal"
            label="Название группы"
            fullWidth
            value={newGroupTitle}
            onChange={(e) => setNewGroupTitle(e.target.value)}
          />
          <TextField
            margin="normal"
            label="Описание"
            fullWidth
            multiline
            rows={3}
            value={newGroupDescription}
            onChange={(e) => setNewGroupDescription(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAdd} disabled={creating} className={adminStyles.cancelButton}>Отмена</Button>
          <Button
            onClick={handleCreateGroup}
            variant="contained"
            disabled={creating}
            className={adminStyles.adminButton}
            startIcon={creating ? <CircularProgress size={20} /> : <AddIcon />}
          >
            {creating ? 'Создание...' : 'Создать группу'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};


