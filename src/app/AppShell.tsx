import React from 'react';
import { StatusBar } from 'react-native';
import RootNavigator from '../navigation/RootNavigator';

export default function AppShell() {
  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#f4efe6" />
      <RootNavigator />
    </>
  );
}
