import type { Meta, StoryObj } from '@storybook/react';
import { AchievementEditDialog } from './AchievementEditDialog';

const meta: Meta<typeof AchievementEditDialog> = {
  title: 'Widgets/AchievementEditDialog',
  component: AchievementEditDialog,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    open: {
      control: 'boolean',
      description: 'Открыт ли диалог',
    },
    achievementId: {
      control: { type: 'number', min: 1 },
      description: 'ID ачивки для редактирования',
    },
    onClose: {
      action: 'closed',
      description: 'Callback при закрытии диалога',
    },
    onUpdated: {
      action: 'updated',
      description: 'Callback при успешном обновлении',
    },
  },
};

export default meta;

type Story = StoryObj<typeof AchievementEditDialog>;

export const Default: Story = {
  args: {
    open: true,
    achievementId: 1,
  },
};
