import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Alert,
  CircularProgress
} from '@mui/material';
import { getGroup, updateGroup } from '@app/providers/groupProvider';
import { GroupEditDialogProps, GroupRequest } from '@shared/types';
import { usePermissions } from '@shared/lib/hooks/usePermissions';
import styles from './GroupsEditDialog.module.css';
import adminStyles from '../../pages/AdminPage/AdminPage.module.css';

export const GroupsEditDialog = ({ open, groupId, onClose, onUpdated }: GroupEditDialogProps) => {
  const { isAdmin } = usePermissions();
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<GroupRequest>({
    title: '',
    description: ''
  });

  useEffect(() => {
    if (!open) return;
    setError(null);
    setLoading(true);
    getGroup(groupId)
      .then(function (group) {
        setFormData({ title: group.title, description: group.description });
      })
      .catch(function (e: any) {
        var msg = (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось загрузить данные группы';
        setError(msg);
      })
      .then(function () { setLoading(false); });
  }, [open, groupId]);

  const handleInputChange = (field: keyof GroupRequest) => (event: React.ChangeEvent<HTMLInputElement>) => {
    var value = event.target.value;
    setFormData(function (prev) { return { ...prev, [field]: value }; });
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Пожалуйста, заполните все обязательные поля');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateGroup(groupId, { title: formData.title.trim(), description: formData.description.trim() });
      if (onUpdated) onUpdated();
      onClose();
    } catch (e: any) {
      var msg = (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось сохранить изменения';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle className={styles.dialogTitle}>Редактировать группу</DialogTitle>
      <DialogContent>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" padding={2}>
            <CircularProgress />
          </Box>
        ) : (
          <Box>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              label="Название группы"
              value={formData.title}
              onChange={handleInputChange('title')}
              margin="normal"
              required
            />

            <TextField
              fullWidth
              label="Описание"
              value={formData.description}
              onChange={handleInputChange('description')}
              margin="normal"
              multiline
              rows={3}
              required
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions className={styles.dialogActions}>
        <Button onClick={handleSave} variant="contained" disabled={saving || loading} startIcon={saving ? <CircularProgress size={20} /> : null} className={adminStyles.adminButton}>
          {saving ? 'Сохранение...' : 'Сохранить'}
        </Button>
        <Button onClick={onClose} disabled={saving} className={adminStyles.cancelButton}>Отмена</Button>
      </DialogActions>
    </Dialog>
  );
};

export default GroupsEditDialog;


