import  { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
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
import AddIcon from '@mui/icons-material/Add';
import { createAchievement } from '@app/providers/achievementsProvider';
import { getAllGroups } from '@app/providers/groupProvider';
import { uploadImage } from '@app/providers/imagesProvider';
import { getAchievement } from '@app/providers/achievementsProvider';
import { AchievementRequest, Group, TestAddButtonProps } from '@shared/types';
import { usePermissions } from '@shared/lib/hooks/usePermissions';
import styles from './AddButton.module.css';
import adminStyles from '../../pages/AdminPage/AdminPage.module.css';

export const AddButton = ({ onAchievementCreated }: TestAddButtonProps) => {
  const { canCreateAchievement } = usePermissions();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [groups, setGroups] = useState<Group[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<AchievementRequest>({
    title: '',
    description: '',
    locked: false,
    requiredProgress: 1,
    groupIds: []
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const groupsData = await getAllGroups();
      setGroups(groupsData);
    } catch {}
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      locked: false,
      requiredProgress: 1,
      groupIds: []
    });
    setSelectedFile(null);
    setError(null);
  };

  const handleInputChange = (field: keyof typeof formData) => (
    event: React.ChangeEvent<HTMLInputElement | { value: unknown }>
  ) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: field === 'requiredProgress'
        ? Math.max(0, Math.floor(Number(value)))
        : value
    }));
  };

  const handleGroupChange = (event: any) => {
    setFormData(prev => ({
      ...prev,
      groupIds: event.target.value as number[]
    }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Пожалуйста, заполните все обязательные поля');
      return;
    }

    if (formData.groupIds.length === 0) {
      setError('Пожалуйста, выберите хотя бы одну группу');
      return;
    }

    setLoading(true);
    setError(null);
    

    try {
      if (!selectedFile) {
        setError('Добавьте изображение (файл jpg/jpeg)');
        setLoading(false);
        return;
      }

      const imageResponse = await uploadImage(selectedFile);
      const achievementData: AchievementRequest = { ...formData, photoName: imageResponse.photoName };

      const newAchievement = await createAchievement(achievementData);

      let createdAchievement: any = null;
      try {
        createdAchievement = await getAchievement(newAchievement.id);
      } catch {}

      handleClose();
      // Для заблокированных ачивок устанавливаем начальный прогресс как 100%
      const initialProgressValue = formData.locked ? formData.requiredProgress : 0;
      onAchievementCreated?.({ achievement: createdAchievement || newAchievement, initialProgressValue });
      
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Произошла ошибка при создании ачивки';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!canCreateAchievement) {
    return null;
  }

  return (
    <>
      <Button
        variant="contained"
        onClick={handleOpen}
        className={adminStyles.adminButton}
        startIcon={<AddIcon />}
      >
        Добавить ачивку
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Добавить новую ачивку</DialogTitle>
        <DialogContent>
          <Box className={styles.form}>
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
                {groups.map((group) => (
                  <MenuItem key={group.id} value={group.id}>
                    {group.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box sx={{ mt: 2 }}>
              <input
                accept="image/jpeg,image/jpg"
                style={{ display: 'none' }}
                id="image-upload"
                type="file"
                onChange={handleFileChange}
              />
              <label htmlFor="image-upload">
                <Button variant="outlined" component="span">
                  {selectedFile ? selectedFile.name : 'Выбрать изображение'}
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
                  onChange={(e) => setFormData(prev => ({ ...prev, locked: e.target.checked }))}
                />
              }
              label="Заблокировано"
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading} className={adminStyles.cancelButton}>
            Отмена
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <AddIcon />}
            className={adminStyles.adminButton}
          >
            {loading ? 'Создание...' : 'Создать ачивку'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AddButton;


