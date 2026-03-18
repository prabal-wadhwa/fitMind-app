import React from 'react';
import AppProviders from './src/app/AppProviders';
import AppShell from './src/app/AppShell';

export default function App() {
  return (
    <AppProviders>
      <AppShell />
    </AppProviders>
  );
}
