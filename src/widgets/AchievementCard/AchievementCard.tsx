import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import styles from "./AchievementCard.module.css";

export const AchievementCard = ({ achievement, onClick }) => {
  const { name, progress, status, photoUrl } = achievement;

  return (
    <div className={styles.card} data-status={status} onClick={onClick}>
      <div className={styles.iconWrapper} data-status={status}>
        {photoUrl ? (
          <img className={styles.image} src={photoUrl} alt={name} />
        ) : (
          <HelpOutlineIcon fontSize="inherit" />
        )}
      </div>

      <h3 className={styles.title}>{name}</h3>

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
  );
};
