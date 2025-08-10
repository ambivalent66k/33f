import styles from "./SideMenu.module.css";
import {
  DocumentsDescriptionOutline,
  SystemCalendarOkOutline,
  SystemHierarchyOutline,
  CategoryTrophyOutline,
  CategoryBookOutline,
  CategoryDesktopOutline,
  CategoryLightningOutline,
  SystemPeopleOutline,
  CategoryStudyOutline,
  CategoryBonusOutline,
  CategoryProductsOutline,
} from "@admiral-ds/icons";

const menuItems = [
  { label: "Новости", icon: DocumentsDescriptionOutline },
  { label: "События", icon: SystemCalendarOkOutline },
  { label: "Активность", icon: CategoryLightningOutline },
  { label: "База знаний", icon: CategoryBookOutline },
  { label: "Оргструктура", icon: SystemHierarchyOutline },
  { label: "Обучение и развитие", icon: CategoryStudyOutline },
  { label: "Сообщества", icon: SystemPeopleOutline },
  { label: "Бенефиты", icon: CategoryBonusOutline },
  { label: "Сервисы", icon: CategoryProductsOutline },
  { label: "Мое рабочее пространство", icon: CategoryDesktopOutline },
  { label: "Формула Т1", icon: CategoryTrophyOutline },
];

export const SideMenu = () => {
  return (
    <nav className={styles.nav}>
      <ul className={styles.list}>
        {menuItems.map(({ label, icon: Icon }) => (
          <li key={label} className={styles.listItem}>
            <Icon className={styles.icon} />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </nav>
  );
};
