import { Header } from "@widgets/Header/Header";
import { SideMenu } from "@widgets/SideMenu/SideMenu";
import { ProfileSidebar } from "@widgets/ProfileSidebar/ProfileSidebar";
import { AchievementsTab } from "@widgets/AchievementsTab/AchievementsTab";

import styles from "./ProfilePage.module.css";
import { ProfileMenu } from "@widgets/ProfileMenu/ProfileMenu";

export const ProfilePage = () => {
  return (
    <div className={styles.page}>
      <Header />
      <div className={styles.content}>
        <div className={styles.sideMenu}>
          <SideMenu />
        </div>
        <div className={styles.profileSidebar}>
          <ProfileSidebar />
        </div>
        <div className={styles.achievements}>
          <ProfileMenu />
        </div>
      </div>
    </div>
  );
};
