import { Typography, IconButton } from "@mui/material";
import { ArrowForwardIos } from "@mui/icons-material";
import { TaskRowProps } from "@shared/types";
import styles from "./ProfileTaskRow.module.css";

export const TaskRow = ({ title, icon }: TaskRowProps) => (
  <div className={styles.taskRow}>
    <Typography className={styles.taskTitle}>{title}</Typography>
    <IconButton size="small" className={styles.taskIconButton}>
      <ArrowForwardIos fontSize="small" />
    </IconButton>
  </div>
);
