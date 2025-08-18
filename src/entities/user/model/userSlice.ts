import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { User, UserState } from '@shared/types';
import { getMe } from '@app/providers/userProvider';

export const fetchUserProfile = createAsyncThunk(
  'user/fetchProfile',
  async () => {
    return {
      id: 1,
      firstName: 'Иван',
      lastName: 'Иванов',
      patronymic: 'Иванович',
      email: 'ivan.ivanov@company.com',
      photoUrl: '/assets/avatar.jpg',
      department: 'IT отдел',
      position: 'Разработчик',
      role: 'ROLE_ADMIN' as const,
    } as User;
  }
);

export const fetchUserFromServer = createAsyncThunk(
  'user/fetchFromServer',
  async () => {
    const user = await getMe();
    return user;
  }
);

export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async (userData: Partial<User>) => {
    return userData;
  }
);



const initialState: UserState = {
  profile: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    clearUser: (state) => {
      state.profile = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    setUserError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
    clearUserError: (state) => {
      state.error = null;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.profile = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка загрузки профиля';
        state.isAuthenticated = false;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile = { ...state.profile, ...action.payload };
        }
      })
      .addCase(fetchUserFromServer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserFromServer.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchUserFromServer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка загрузки профиля';
        state.isAuthenticated = false;
      });
  },
});

export const {
  setAuthenticated,
  clearUser,
  setUserError,
  clearUserError,
  setUser,
} = userSlice.actions;

export default userSlice.reducer;
