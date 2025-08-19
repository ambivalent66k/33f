import { Button } from '@mui/material';
import Settings from '@mui/icons-material/Settings';
import { useNavigate } from 'react-router-dom';
import { usePermissions } from '@shared/lib/hooks/usePermissions';
import { AdminPanelButtonProps } from '@shared/types';
import styles from './AdminPanelButton.module.css';

export const AdminPanelButton = ({ onAdminPanelOpened }: AdminPanelButtonProps) => {
  const { isAdmin } = usePermissions();
  const navigate = useNavigate();

  const handleClick = () => {
    onAdminPanelOpened?.();
    navigate('/admin');
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <Button
      variant="contained"
      onClick={handleClick}
      className={styles.adminPanelButton}
      startIcon={<Settings />}
      sx={{
        backgroundColor: '#2F80ED',
        textTransform: 'none',
        '&:hover': { backgroundColor: '#2a72d4' },
      }}
    >
      Админ панель
    </Button>
  );
};


