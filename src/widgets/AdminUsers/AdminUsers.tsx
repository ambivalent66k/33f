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
  TextField,
  Alert,
  CircularProgress,
  Button,
} from '@mui/material';
import { getUsersPage } from '@app/providers/userProvider';
import { User } from '@shared/types';
import styles from './AdminUsers.module.css';
import adminStyles from '../../pages/AdminPage/AdminPage.module.css';
import { useNavigate } from 'react-router-dom';

export const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState<number>(1);
  const [isLast, setIsLast] = useState<boolean>(false);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterFio, setFilterFio] = useState<string>('');
  const navigate = useNavigate();

  const pageSize = 20;

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getUsersPage(page, pageSize);
      setUsers(data.content);
      setIsLast(Boolean(data.last));
      setTotal(Number(data.total ?? 0));
    } catch (err: any) {
      setError(err?.message || 'Ошибка загрузки пользователей');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page]);

  const handleRowClick = (userId: number) => {
    navigate(`/admin/users/${userId}`);
  };

  const filteredUsers = useMemo(() => {
    const query = filterFio.trim().toLowerCase();
    if (!query) return users;
    return users.filter((u) => {
      const fullName = [u.lastName, u.firstName, u.patronymic].filter(Boolean).join(' ').toLowerCase();
      return fullName.includes(query);
    });
  }, [users, filterFio]);

  const canPrev = page > 1;
  const canNext = !isLast && users.length === pageSize;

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
        <TextField
          size="small"
          label="Поиск по ФИО"
          value={filterFio}
          onChange={(e) => setFilterFio(e.target.value)}
        />
      </Box>

      {error && (
        <Alert severity="error" className={styles.errorAlert}>
          {error}
        </Alert>
      )}

      {users.length === 0 && !loading ? (
        <Box className={styles.emptyState}>
          <Typography variant="h6" gutterBottom>
            Пользователи не найдены
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Добавьте пользователей, чтобы начать работу
          </Typography>
        </Box>
      ) : (
        <>
          <TableContainer component={Paper} className={styles.tableContainer}>
            <Table className={styles.table}>
              <TableHead className={styles.tableHead}>
                <TableRow>
                  <TableCell className={styles.tableHeadCell}>ID</TableCell>
                  <TableCell className={styles.tableHeadCell}>ФИО</TableCell>
                  <TableCell className={styles.tableHeadCell}>Email</TableCell>
                  <TableCell className={styles.tableHeadCell}>Департамент</TableCell>
                  <TableCell className={styles.tableHeadCell}>Должность</TableCell>
                  <TableCell className={styles.tableHeadCell}>Роль</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsers.map(user => (
                  <TableRow key={user.id} className={styles.tableRow} hover onClick={() => handleRowClick(user.id)} style={{ cursor: 'pointer' }}>
                    <TableCell className={`${styles.tableCell} ${styles.idCell}`}>#{user.id}</TableCell>
                    <TableCell className={styles.tableCell}>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {[user.lastName, user.firstName, user.patronymic].filter(Boolean).join(' ')}
                      </Typography>
                    </TableCell>
                    <TableCell className={styles.tableCell}>{user.email}</TableCell>
                    <TableCell className={styles.tableCell}>{user.department}</TableCell>
                    <TableCell className={styles.tableCell}>{user.position}</TableCell>
                    <TableCell className={styles.tableCell}>{user.role === 'ROLE_ADMIN' ? 'Администратор' : 'Пользователь'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box className={styles.paginationBar}>
            <Button variant="outlined" size="small" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={!canPrev} className={adminStyles.adminButton}>
              Назад
            </Button>
            <Typography variant="body2" className={styles.pageInfo}>
              Стр. {page}
            </Typography>
            <Button variant="outlined" size="small" onClick={() => setPage(p => p + 1)} disabled={!canNext} className={adminStyles.adminButton}>
              Вперед
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
};

export default AdminUsers;


