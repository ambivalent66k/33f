import { Typography, Link } from "@mui/material";
import CardMembershipOutlinedIcon from "@mui/icons-material/CardMembershipOutlined";
import styles from "./ProfileCertificates.module.css";

export const Certificates = () => (
  <div className={styles.certificatesContainer}>
    <div className={styles.headerRow}>
      <Typography className={styles.header}>Грамоты</Typography>
    </div>
    <div className={styles.certificatesList}>
      <CardMembershipOutlinedIcon className={styles.certificateIcon} />
      <CardMembershipOutlinedIcon className={styles.certificateIcon} />
      <CardMembershipOutlinedIcon className={styles.certificateIcon} />
    </div>
    <Link href="#" underline="none" className={styles.viewAllLink}>
      Посмотреть все
    </Link>
  </div>
);
