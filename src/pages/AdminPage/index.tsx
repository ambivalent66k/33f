import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Box, Tabs, Tab, Typography, Button } from '@mui/material';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import { Header } from '@widgets/Header/Header';
import { SideMenu } from '@widgets/SideMenu/SideMenu';
import { Dashboard } from '@widgets/Dashboard/Dashboard';
import { AdminAchievements } from '@widgets/AdminAchievements/AdminAchievements';
import { AdminGroups } from '@widgets/AdminGroups/AdminGroups';
import { AdminUsers } from '@widgets/AdminUsers/AdminUsers';
import { usePermissions } from '@shared/lib/hooks/usePermissions';
import { TabPanelProps } from '@shared/types';
import styles from './AdminPage.module.css';

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 2 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export const AdminPage = () => {
  const navigate = useNavigate();
  const { isAdmin } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const tabKeyToIndex = useMemo(() => ({
    dashboard: 0,
    achievements: 1,
    groups: 2,
    users: 3,
  } as const), []);

  const indexToTabKey = useMemo(() => ['dashboard', 'achievements', 'groups', 'users'] as const, []);

  const stateTabKey = (location.state as any)?.tab as keyof typeof tabKeyToIndex | undefined;
  const initialTab = (() => {
    if (stateTabKey && stateTabKey in tabKeyToIndex) return tabKeyToIndex[stateTabKey];
    const key = searchParams.get('tab') as keyof typeof tabKeyToIndex | null;
    if (key && key in tabKeyToIndex) return tabKeyToIndex[key];
    return 0;
  })();
  const [tabValue, setTabValue] = useState<number>(initialTab);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    const key = indexToTabKey[newValue];
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tab', key);
      return next;
    }, { replace: true });
  };

  useEffect(() => {
    const key = searchParams.get('tab') as keyof typeof tabKeyToIndex | null;
    if (key && key in tabKeyToIndex) {
      const idx = tabKeyToIndex[key];
      if (idx !== tabValue) setTabValue(idx);
    }
  }, [searchParams]);

  useEffect(() => {
    if (stateTabKey && stateTabKey in tabKeyToIndex) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', stateTabKey);
        return next;
      }, { replace: true });
    }
  }, []);

  const handleExitAdmin = () => {
    navigate('/');
  };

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
            <Typography variant="h3" fontWeight={700} fontSize={24}>
              Панель администратора
            </Typography>
            <Button
              variant="contained"
              startIcon={<ExitToAppIcon />}
              onClick={handleExitAdmin}
              className={styles.adminButton}
            >
              Выход
            </Button>
          </Box>
          
          <div className={styles.tabsContainer}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={handleTabChange} aria-label="admin tabs" sx={{ '& .MuiTab-root': { textTransform: 'none' } }}>
                <Tab label="Дашборд" />
                <Tab label="Достижения" />
                <Tab label="Группы" />
                <Tab label="Пользователи" />
              </Tabs>
            </Box>

            <div className={styles.tabContent}>
              <TabPanel value={tabValue} index={0}>
                <Dashboard />
              </TabPanel>

              <TabPanel value={tabValue} index={1}>
                <AdminAchievements />
              </TabPanel>

              <TabPanel value={tabValue} index={2}>
                <AdminGroups />
              </TabPanel>

              <TabPanel value={tabValue} index={3}>
                <AdminUsers />
              </TabPanel>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
