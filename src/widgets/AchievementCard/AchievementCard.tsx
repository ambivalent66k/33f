import * as MuiIcons from "@mui/icons-material";
import styles from "./AchievementCard.module.css";

export const AchievementCard = ({ achievement, onClick }) => {
  const { name, progress, icon, status } = achievement;

  const IconComponent =
    icon && MuiIcons[icon] ? MuiIcons[icon] : MuiIcons["HelpOutline"];

  return (
    <div className={styles.card} data-status={status} onClick={onClick}>
      <div className={styles.iconWrapper} data-status={status}>
        <IconComponent fontSize="inherit" />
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
