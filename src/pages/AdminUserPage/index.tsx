import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Paper, Avatar, Alert, CircularProgress } from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { Header } from '@widgets/Header/Header';
import { SideMenu } from '@widgets/SideMenu/SideMenu';
import { AdminUserAchievements } from '@widgets/AdminUserAchievements/AdminUserAchievements';
import { getUser } from '@app/providers/userProvider';
import { usePermissions } from '@shared/lib/hooks/usePermissions';
import { getImageUrl } from '@app/providers/imagesProvider';
import { User } from '@shared/types';
import styles from './AdminUserPage.module.css';
import adminStyles from '../AdminPage/AdminPage.module.css';

export const AdminUserPage = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { isAdmin } = usePermissions();
  const userIdNum = Number(userId);
  
  console.log('AdminUserPage: Params received:', { userId, userIdNum, isFinite: Number.isFinite(userIdNum) });
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    console.log('AdminUserPage: userId from params:', userId, 'userIdNum:', userIdNum);
    
    if (!Number.isFinite(userIdNum)) {
      setError('Некорректный идентификатор пользователя');
      setLoading(false);
      return;
    }
    
    let mounted = true;
    setLoading(true);
    setError(null);
    
    (async () => {
      try {
        console.log('AdminUserPage: Fetching user with ID:', userIdNum);
        const data = await getUser(userIdNum);
        console.log('AdminUserPage: User data received:', data);
        
        if (mounted) {
          if (!data) {
            setError('Пользователь не найден');
            return;
          }
          
          setUser(data);
          
          if (data.photoUrl) {
            if (data.photoUrl.startsWith('http://') || data.photoUrl.startsWith('https://')) {
              setAvatarUrl(data.photoUrl);
            } else {
              setAvatarUrl(getImageUrl(data.photoUrl));
            }
          } else {
            setAvatarUrl(undefined);
          }
        }
      } catch (e: any) {
        console.error('AdminUserPage: Error fetching user:', e);
        if (mounted) {
          const errorMessage = e?.response?.data?.message || e?.message || 'Не удалось загрузить пользователя';
          setError(errorMessage);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    
    return () => {
      mounted = false;
    };
  }, [userId, userIdNum]);

  if (!isAdmin) {
    return (
      <div className={styles.page}>
        <Header />
        <div className={styles.content}>
          <Typography variant="h4" sx={{ p: 4, textAlign: 'center' }}>
            Доступ запрещен. Требуются права администратора.
          </Typography>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Header />
      <div className={styles.content}>
        <div className={styles.sideMenu}>
          <SideMenu />
        </div>
        <div className={styles.mainContent}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h3" fontWeight={700} fontSize={24}>Профиль пользователя</Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/admin?tab=users', { state: { tab: 'users' } })}
              className={adminStyles.adminButton}
            >
              Назад
            </Button>
          </Box>

          {loading && (
            <Box className={styles.loadingContainer}>
              <CircularProgress />
            </Box>
          )}

          {error && (
            <Alert severity="error" className={styles.errorAlert}>
              <Typography variant="h6" gutterBottom>
                Ошибка загрузки профиля
              </Typography>
              <Typography variant="body2">
                {error}
              </Typography>
              <Button 
                variant="outlined" 
                size="small" 
                onClick={() => navigate('/admin?tab=users')}
                sx={{ mt: 1 }}
                className={adminStyles.adminButton}
              >
                Вернуться к списку пользователей
              </Button>
            </Alert>
          )}

          {!loading && !error && user && (
            <>
              <Paper className={styles.userHeader}>
                <Avatar src={avatarUrl} className={styles.avatar} alt={[user.lastName, user.firstName].filter(Boolean).join(' ')}>
                  {!avatarUrl && <PersonOutlineIcon />}
                </Avatar>
                <div className={styles.userMeta}>
                  <Typography variant="h6" className={styles.userName}>
                    {[user.lastName, user.firstName, user.patronymic].filter(Boolean).join(' ')}
                  </Typography>
                  <Typography variant="body2" className={styles.userInfo}>{user.email}</Typography>
                  <Typography variant="body2" className={styles.userInfo}>{user.department} · {user.position}</Typography>
                  <Typography variant="body2" className={styles.userRole}>{user.role === 'ROLE_ADMIN' ? 'Администратор' : 'Пользователь'}</Typography>
                </div>
              </Paper>

              <Box mt={3}>
                <AdminUserAchievements userId={userIdNum} />
              </Box>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUserPage;


