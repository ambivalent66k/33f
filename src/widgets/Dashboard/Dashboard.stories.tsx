import type { Meta, StoryObj } from '@storybook/react';
import { Dashboard } from './Dashboard';

const meta: Meta<typeof Dashboard> = {
  title: 'Widgets/Dashboard',
  component: Dashboard,
};

export default meta;

type Story = StoryObj<typeof Dashboard>;

export const Default: Story = {
  args: {
    initialData: {
      totalCountAchievements: 111,
      totalNotLockedAchievements: 85,
      totalLockedAchievements: 15,
      totalActiveUsers: 0,
      countAchievementsIssuedByMonth: 0,
      countAchievementGroups: 0,
    },
  },
};


