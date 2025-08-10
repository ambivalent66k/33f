import { Typography, Link } from "@mui/material";
import {
  EmojiEventsOutlined,
  SchoolOutlined,
  MilitaryTechOutlined,
  WorkspacePremiumOutlined,
} from "@mui/icons-material";
import styles from "./ProfileAchievements.module.css";

export const Achievements = () => (
  <div className={styles.achievementsContainer}>
    <Typography className={styles.header}>Достижения</Typography>
    <div className={styles.iconsRow}>
      <EmojiEventsOutlined className={styles.icon} />
      <SchoolOutlined className={styles.icon} />
      <MilitaryTechOutlined className={styles.icon} />
      <WorkspacePremiumOutlined className={styles.icon} />
    </div>
    <Link href="#" underline="none" className={styles.viewAllLink}>
      Посмотреть все
    </Link>
  </div>
);
