import { useEffect } from "react";
import * as MuiIcons from "@mui/icons-material";
import styles from "./AchievementsModal.module.css";

export const AchievementsModal = ({ achievement, onClose }) => {
  if (!achievement) return null;

  const { name, progress, icon, status, description, obtainedDate } =
    achievement;

  const IconComponent =
    icon && MuiIcons[icon] ? MuiIcons[icon] : MuiIcons["HelpOutline"];

  const formattedDate = obtainedDate
    ? new Date(obtainedDate).toLocaleDateString("ru-RU", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Не получено";

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        data-status={status}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="modal-title"
      >
        <button
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрыть модальное окно"
        >
          <MuiIcons.Close fontSize="inherit" />
        </button>

        <div className={styles.iconWrapper} data-status={status}>
          <IconComponent fontSize="inherit" />
        </div>

        <h2 className={styles.title} id="modal-title">
          {name}
        </h2>

        <p className={styles.description}>{description}</p>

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
      </div>
    </div>
  );
};
