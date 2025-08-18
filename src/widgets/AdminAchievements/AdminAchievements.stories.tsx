import type { Meta, StoryObj } from '@storybook/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { AdminAchievements } from './AdminAchievements';

const createMockStore = (userState: any) => {
  return configureStore({
    reducer: {
      achievements: (state = {}) => state,
      filters: (state = {}) => state,
      ui: (state = {}) => state,
      user: (state = userState) => state,
    },
  });
};

const adminUserState = {
  profile: {
    id: 1,
    firstName: 'Admin',
    lastName: 'User',
    patronymic: 'Adminovich',
    email: 'admin@example.com',
    photoUrl: '',
    department: 'IT',
    position: 'Administrator',
    role: 'ROLE_ADMIN' as const
  },
  loading: false,
  error: null,
  isAuthenticated: true,
};

const meta: Meta<typeof AdminAchievements> = {
  title: 'Widgets/AdminAchievements',
  component: AdminAchievements,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Компонент для управления достижениями в админ панели. Позволяет просматривать, редактировать и удалять достижения.'
      }
    }
  },
  decorators: [
    (Story) => (
      <BrowserRouter>
        <Provider store={createMockStore(adminUserState)}>
          <Story />
        </Provider>
      </BrowserRouter>
    )
  ],
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'Стандартное состояние компонента с загруженными достижениями'
      }
    }
  }
};
