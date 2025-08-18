import React from 'react';
import { Provider } from 'react-redux';
import { store } from '../store';
import { StoreProviderProps } from '@shared/types';

export const StoreProvider: React.FC<StoreProviderProps> = ({ children }) => {
  return <Provider store={store}>{children}</Provider>;
};
