import React from 'react';
import { useAuth } from '../features/auth/context/AuthContext';
import AppTabsNavigator from './AppTabsNavigator';
import AuthNavigator from './AuthNavigator';

export default function RootNavigator() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <AppTabsNavigator /> : <AuthNavigator />;
}
