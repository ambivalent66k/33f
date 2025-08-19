import { useEffect, useMemo, useState } from "react";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import LockIcon from "@mui/icons-material/Lock";
import styles from "./AchievementCard.module.css";


export const AchievementCard = ({ achievement, onClick }: { achievement: any; onClick: () => void }) => {
  const { name, progress, status, photoUrl, locked } = achievement;

  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgSrc(photoUrl || null);
  }, [photoUrl]);

  const handleImgError = () => {
    setImgError(true);
    setImgSrc(null);
  };

  const handleImgLoad = () => {
    setImgError(false);
  };

  return (
    <div className={styles.card} data-status={locked ? "locked" : status} onClick={onClick}>
      <div className={styles.iconWrapper} data-status={locked ? "locked" : status}>
        {locked ? (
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
