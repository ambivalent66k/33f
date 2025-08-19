import { useState } from 'react';
import { Button, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Dashboard } from '@widgets/Dashboard/Dashboard';
import { usePermissions } from '@shared/lib/hooks/usePermissions';
import { DashboardButtonProps } from '@shared/types';
import styles from './DashboardButton.module.css';

export const DashboardButton = ({ onDashboardOpened }: DashboardButtonProps) => {
  const { isAdmin } = usePermissions();
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    setOpen(true);
    onDashboardOpened?.();
  };

  const handleClose = () => {
    setOpen(false);
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <>
      <Button
        variant="outlined"
        color="primary"
        onClick={handleOpen}
        className={styles.dashboardButton}
      >
        Дашборд
      </Button>

      <Dialog 
        open={open} 
        onClose={handleClose} 
        maxWidth="lg" 
        fullWidth
        className={styles.dashboardDialog}
      >
        <DialogTitle>Дашборд достижений</DialogTitle>
        <DialogContent>
          <Dashboard />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Закрыть</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DashboardButton;
