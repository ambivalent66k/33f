import { useEffect, useMemo, useState } from "react";
import { Box, Button, TextField, Typography, Alert, IconButton, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { getMe } from "@app/providers/userProvider";
import { createAchievementsProgress, deleteAchievementsProgress, updateAchievementsProgress } from "@app/providers/avhievementsProgressProvider";
import { deleteAchievement } from "@app/providers/achievementsProvider";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import LockIcon from "@mui/icons-material/Lock";

import { AchievementEditDialog } from "@widgets/AchievementEditDialog/AchievementEditDialog";
import { usePermissions } from "@shared/lib/hooks/usePermissions";
import styles from "./AchievementsModal.module.css";

export const AchievementsModal = ({ achievement, onClose, onChanged, disableAdminControls = false }: { achievement: any; onClose: () => void; onChanged: (payload: any) => void; disableAdminControls?: boolean }) => {
  if (!achievement) return null;

  const { canEditAchievement, canDeleteAchievement, canUpdateBalance, isAdmin } = usePermissions();
  const { name, progress, status, description, obtainedDate, requiredProgress, currentValue, photoUrl, locked } =
    achievement as any;
  
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgSrc(photoUrl || null);
  }, [photoUrl]);

  const [value, setValue] = useState<number>(currentValue ?? 0);
  const [opError, setOpError] = useState<string | null>(null);
  const [opLoading, setOpLoading] = useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);
  const [editOpen, setEditOpen] = useState<boolean>(false);
  const remaining = Math.max(0, requiredProgress - (value || 0));

  const handleImgError = () => {
    setImgError(true);
    setImgSrc(null);
  };

  const handleImgLoad = () => {
    setImgError(false);
  };

  const formattedDate = obtainedDate
    ? new Date(obtainedDate).toLocaleDateString("ru-RU", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Не получено";

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const showAdmin = !disableAdminControls && (canEditAchievement || canDeleteAchievement || canUpdateBalance);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        data-status={locked && !isAdmin ? "locked" : status}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="modal-title"
      >
        <button
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрыть модальное окно"
        >
          <CloseIcon fontSize="inherit" />
        </button>

        <div className={styles.iconWrapper} data-status={locked && !isAdmin ? "locked" : status}>
          {locked && !isAdmin ? (
            <LockIcon fontSize="inherit" />
          ) : imgSrc && !imgError ? (
            <img
              src={imgSrc}
              alt={name}
              className={styles.image}
              onError={handleImgError}
              onLoad={handleImgLoad}
            />
          ) : (
            <HelpOutlineIcon fontSize="inherit" />
          )}
        </div>

        <h2 className={styles.title} id="modal-title">
          {name}
        </h2>

        <p className={styles.description}>
          {locked && !isAdmin ? "Секретно" : description}
        </p>

        <div className={styles.progressSection}>
          <div className={styles.progressBarWrapper}>
            <div
              className={styles.progressBar}
              data-progress={progress}
              style={{ width: `${progress}%` }}
            >
              <span className={styles.progressTextInside}>{progress}%</span>
            </div>
          </div>
        </div>

        <div className={styles.dateSection}>
          <span className={styles.dateLabel}>Дата получения:</span>
          <span className={styles.dateValue}>{formattedDate}</span>
        </div>

        {showAdmin && (
          <div className={styles.adminControls}>
            {canUpdateBalance && (
              <div className={styles.adminField}>
                <TextField
                  fullWidth
                  size="medium"
                  type="number"
                  label="Прогресс"
                  value={value}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const parsed = Number.isFinite(Number(raw)) ? Math.floor(Number(raw)) : 0;
                    const clamped = Math.max(0, Math.min(parsed, requiredProgress));
                    setValue(clamped);
                  }}
                  inputProps={{ min: 0, max: requiredProgress, step: 1 }}
                  InputLabelProps={{ shrink: true }}
                  helperText={`Требуется: ${requiredProgress} · Осталось: ${remaining}`}
                />
              </div>
            )}
            <div className={styles.adminActions}>
              {canEditAchievement && (
                <IconButton
                  className={styles.adminIconEdit}
                  aria-label="Редактировать ачивку"
                  title="Редактировать ачивку"
                  disabled={opLoading}
                  onClick={() => setEditOpen(true)}
                >
                  <EditOutlinedIcon />
                </IconButton>
              )}
              {canUpdateBalance && (
                <>
                  <Button
                    className={styles.adminButton + ' ' + styles.adminButtonSave}
                    variant="contained"
                    disabled={opLoading}
                    onClick={async () => {
                      setOpError(null);
                      setOpLoading(true);
                      try {
                        const me = await getMe();
                        const safe = Math.max(0, Math.min(Math.floor(value), requiredProgress));
                        await updateAchievementsProgress({
                          progressValue: safe,
                          userId: me.id,
                          achievementId: Number((achievement as any).id)
                        });
                        onChanged && onChanged({ type: 'progress', id: Number((achievement as any).id), value: safe, required: requiredProgress });
                        onClose();
                      } catch (e: any) {
                        const msg = (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось сохранить прогресс';
                        setOpError(msg);
                      } finally {
                        setOpLoading(false);
                      }
                    }}
                  >
                    Сохранить
                  </Button>
                  <Button
                    className={styles.adminButton + ' ' + styles.adminButtonReset}
                    variant="outlined"
                    disabled={opLoading}
                    onClick={() => setConfirmResetOpen(true)}
                  >
                    Сбросить
                  </Button>
                </>
              )}
              {canDeleteAchievement && (
                <IconButton
                  className={styles.adminIconDelete}
                  aria-label="Удалить ачивку"
                  title="Удалить ачивку для всех пользователей"
                  disabled={opLoading}
                  onClick={() => setConfirmOpen(true)}
                >
                  <DeleteOutlineIcon />
                </IconButton>
              )}
            </div>
          </div>
        )}

        {opError && (
          <Box width="100%" marginTop={1}>
            <Alert severity="error">{opError}</Alert>
          </Box>
        )}

        {showAdmin && canDeleteAchievement && (
          <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
            <DialogTitle>Удалить ачивку?</DialogTitle>
            <DialogContent>
              <Typography variant="body2">
                Эта ачивка будет удалена у всех пользователей. Действие необратимо.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setConfirmOpen(false)}>Отмена</Button>
              <Button
                color="error"
                variant="contained"
                disabled={opLoading}
                onClick={async () => {
                  setOpError(null);
                  setOpLoading(true);
                  try {
                    await deleteAchievement(Number((achievement as any).id));
                    setConfirmOpen(false);
                    onChanged && onChanged({ type: 'deleteAchievement', id: Number((achievement as any).id) });
                    onClose();
                  } catch (e: any) {
                    const msg = (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось удалить ачивку';
                    setOpError(msg);
                  } finally {
                    setOpLoading(false);
                  }
                }}
              >
                Удалить
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {showAdmin && canUpdateBalance && (
          <Dialog open={confirmResetOpen} onClose={() => setConfirmResetOpen(false)}>
            <DialogTitle>Сбросить прогресс?</DialogTitle>
            <DialogContent>
              <Typography variant="body2">
                Прогресс этой ачивки будет установлен в 0% для текущего пользователя.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setConfirmResetOpen(false)}>Отмена</Button>
              <Button
                variant="contained"
                disabled={opLoading}
                onClick={async () => {
                  setOpError(null);
                  setOpLoading(true);
                  try {
                    const me = await getMe();
                    await updateAchievementsProgress({
                      progressValue: 0,
                      userId: me.id,
                      achievementId: Number((achievement as any).id)
                    });
                    setValue(0);
                    setConfirmResetOpen(false);
                    onChanged && onChanged({ type: 'progress', id: Number((achievement as any).id), value: 0, required: requiredProgress });
                    onClose();
                  } catch (e: any) {
                    const msg = (e && e.response && e.response.data && e.response.data.message) || e.message || 'Не удалось сбросить прогресс';
                    setOpError(msg);
                  } finally {
                    setOpLoading(false);
                  }
                }}
              >
                Сбросить
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {showAdmin && canEditAchievement && (
          <AchievementEditDialog
            open={editOpen}
            achievementId={Number((achievement as any).id)}
            onClose={() => setEditOpen(false)}
            onUpdated={() => {
              onChanged && onChanged(null);
            }}
          />
        )}
      </div>
    </div>
  );
};
