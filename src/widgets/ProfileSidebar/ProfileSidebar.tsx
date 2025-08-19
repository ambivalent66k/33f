import styles from "./ProfileSidebar.module.css";
import { UserProfileInfo } from "@entities/user";
import { Achievements } from "./ProfileAchievements";
import { Certificates } from "./ProfileCertificates";
import { TaskRow } from "./ProfileTaskRow";
import TravelExploreOutlinedIcon from "@mui/icons-material/TravelExploreOutlined";

export const ProfileSidebar = () => {
  return (
    <div className={styles.sidebar}>
      <UserProfileInfo />
      <Achievements />
      <Certificates />
      <TaskRow title="Мои задачи" />
      <TaskRow
        title="Мои командировки"
        icon={<TravelExploreOutlinedIcon fontSize="small" />}
      />
    </div>
  );
};
