// src/widgets/ProfileSidebar/TaskRow.tsx
import { Typography, IconButton } from "@mui/material";
import { ArrowForwardIos } from "@mui/icons-material";
import styles from "./ProfileTaskRow.module.css";

interface TaskRowProps {
  title: string;
  icon?: React.ReactNode;
}

export const TaskRow = ({ title, icon }: TaskRowProps) => (
  <div className={styles.taskRow}>
    <Typography className={styles.taskTitle}>{title}</Typography>
    <IconButton size="small" className={styles.taskIconButton}>
      <ArrowForwardIos fontSize="small" />
    </IconButton>
  </div>
);
