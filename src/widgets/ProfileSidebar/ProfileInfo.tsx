import { SystemUserRoleFromSolid } from "@admiral-ds/icons";
import { Avatar, Button, SvgIcon, Typography } from "@mui/material";
import styles from "./ProfileInfo.module.css";

export const ProfileInfo = () => (
  <div className={styles.profileBlock}>
    <Avatar
      alt="Дружинин Матвей Дмитриевич"
      src="../assets/avatar.jpg"
      className={styles.avatar}
    />
    <Typography className={styles.profileName}>
      Дружинин Матвей Дмитриевич
    </Typography>
    <Typography className={styles.profileRole}>Frontend Developer</Typography>
    <Typography className={styles.profileDept}>
      Отдел разработки решений для управления персоналом
    </Typography>
    <Button
      variant="contained"
      size="medium"
      className={styles.feedbackBtn}
      startIcon={
        <SvgIcon className={styles.buttonIcon}>
          <SystemUserRoleFromSolid />
        </SvgIcon>
      }
    >
      Обратная связь
    </Button>
  </div>
);
