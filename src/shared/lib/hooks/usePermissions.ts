import { useSelector } from 'react-redux';
import { RootState } from '@app/store';

export const usePermissions = () => {
  const user = useSelector((state: RootState) => state.user.profile);

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isUser = user?.role === 'ROLE_USER';

  const canCreateAchievement = isAdmin;
  const canEditAchievement = isAdmin;
  const canDeleteAchievement = isAdmin;
  const canUpdateBalance = isAdmin;
  const canViewAchievements = true;
  const canViewProgress = true;
  const canViewGroups = true;
  const canViewAchievementInfo = true;

  return {
    isAdmin,
    isUser,
    canCreateAchievement,
    canEditAchievement,
    canDeleteAchievement,
    canUpdateBalance,
    canViewAchievements,
    canViewProgress,
    canViewGroups,
    canViewAchievementInfo,
  };
};
