import type { Meta, StoryObj } from '@storybook/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { AdminPage } from './index';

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

const meta: Meta<typeof AdminPage> = {
  title: 'Pages/AdminPage',
  component: AdminPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Страница администратора с табами для управления системой достижений'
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
        story: 'Стандартное состояние страницы администратора с правами администратора'
      }
    }
  }
};
