import { SystemSearchOutline } from "@admiral-ds/icons";
import styles from "./Header.module.css";

export const Header = () => {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <img src="../public/assets/logo.png" alt="T1 logo" />
      </div>

      <div className={styles.searchWrapper}>
        <SystemSearchOutline className={styles.searchIcon} />
        <input
          type="text"
          placeholder="Что найти или сделать"
          className={styles.searchInput}
        />
      </div>
    </header>
  );
};
