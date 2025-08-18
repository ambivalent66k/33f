import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material';
import { getAchievement, updateAchievement } from '@app/providers/achievementsProvider';
import { getAllGroups } from '@app/providers/groupProvider';
import { uploadImage, getImageUrl } from '@app/providers/imagesProvider';
import { AchievementRequest, Group, AchievementEditDialogProps } from '@shared/types';
import { usePermissions } from '@shared/lib/hooks/usePermissions';
import styles from './AchievementEditDialog.module.css';
import adminStyles from '../../pages/AdminPage/AdminPage.module.css';

export const AchievementEditDialog = ({ open, achievementId, onClose, onUpdated }: AchievementEditDialogProps) => {
  const { canEditAchievement } = usePermissions();
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentPhotoUrl, setCurrentPhotoUrl] = useState<string | undefined>(undefined);
  const [displayPhotoUrl, setDisplayPhotoUrl] = useState<string | undefined>(undefined);

  const [formData, setFormData] = useState<AchievementRequest>({
    title: '',
    description: '',
    locked: false,
    requiredProgress: 1,
    groupIds: []
  });

  useEffect(() => {
    if (!open) return;
    setError(null);
    setLoading(true);
    Promise.all([
      getAchievement(achievementId),
      getAllGroups()
    ])
      .then(function ([ach, groupsData]) {
        setGroups(groupsData);
        setCurrentPhotoUrl(ach.photoUrl);
        
        if (ach.photoUrl) {
          if (ach.photoUrl.startsWith('http://') || ach.photoUrl.startsWith('https://')) {
            setDisplayPhotoUrl(ach.photoUrl);
          } else {
            setDisplayPhotoUrl(getImageUrl(ach.photoUrl));
          }
        } else {
          setDisplayPhotoUrl(undefined);
        }
        
        setFormData({
          title: ach.title,
          description: ach.description,
          locked: !!ach.locked,
          requiredProgress: ach.requiredProgress,
          groupIds: (ach.groups || []).map(function (g) { return g.id; })
        });
        
      })
      .catch(function (e: any) {
        var serverMessage = e && e.response && e.response.data && e.response.data.message ? e.response.data.message : null;
        var msg = serverMessage || (e && e.message) || 'Не удалось загрузить данные ачивки';
        setError(msg);
      })
      .then(function () { setLoading(false); });
  }, [open, achievementId]);

  const handleInputChange = (field: keyof AchievementRequest) => (
    event: React.ChangeEvent<HTMLInputElement | { value: unknown }>
  ) => {
    const value: any = (event.target as any).value;
    setFormData(function (prev) {
      return {
        ...prev,
        [field]: field === 'requiredProgress' ? Math.max(0, Math.floor(Number(value))) : value
      };
    });
  };

  const handleGroupChange = (event: any) => {
    setFormData(function (prev) { return { ...prev, groupIds: event.target.value as number[] }; });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files && event.target.files[0];
    if (file) setSelectedFile(file);
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Пожалуйста, заполните все обязательные поля');
      return;
    }
    if (formData.groupIds.length === 0) {
      setError('Пожалуйста, выберите хотя бы одну группу');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (!selectedFile && !currentPhotoUrl) {
        setError('Добавьте изображение (файл jpg/jpeg)');
        setSaving(false);
        return;
      }

      let payload: AchievementRequest;
      if (selectedFile) {
        const imageResponse = await uploadImage(selectedFile);
        payload = { ...formData, photoName: imageResponse.photoName };
      } else {
        payload = { ...formData } as any;
      }
      await updateAchievement(achievementId, payload);
      onUpdated && onUpdated();
      onClose();
    } catch (e: any) {
      const msg = (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось сохранить изменения';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!canEditAchievement) {
    return null;
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle className={styles.dialogTitle}>Редактировать ачивку</DialogTitle>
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
              label="Название ачивки"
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

            <TextField
              fullWidth
              label="Требуемый прогресс"
              type="number"
              value={formData.requiredProgress}
              onChange={handleInputChange('requiredProgress')}
              margin="normal"
              inputProps={{ min: 0, step: 1 }}
            />

            <FormControl fullWidth margin="normal">
              <InputLabel>Группы</InputLabel>
              <Select
                multiple
                value={formData.groupIds}
                onChange={handleGroupChange}
                label="Группы"
              >
                {groups.map(function (group) {
                  return (
                    <MenuItem key={group.id} value={group.id}>
                      {group.title}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>

            <Box sx={{ mt: 2 }}>
              {displayPhotoUrl && (
                <Box sx={{ mb: 1 }}>
                  <Typography variant="caption" display="block">Текущее изображение</Typography>
                  <img src={displayPhotoUrl} alt="achievement" style={{ maxWidth: '100%', borderRadius: 4 }} />
                </Box>
              )}
              <input
                accept="image/jpeg,image/jpg"
                style={{ display: 'none' }}
                id="image-upload-edit"
                type="file"
                onChange={handleFileChange}
              />
              <label htmlFor="image-upload-edit">
                <Button variant="outlined" component="span">
                  {selectedFile ? selectedFile.name : 'Выбрать новое изображение'}
                </Button>
              </label>
              {selectedFile && (
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  Выбрано: {selectedFile.name}
                </Typography>
              )}
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={formData.locked}
                  onChange={(e) => setFormData(function (prev) { return { ...prev, locked: e.target.checked }; })}
                />
              }
              label="Заблокировано"
              sx={{ mt: 2 }}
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

export default AchievementEditDialog;


