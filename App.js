import React from 'react';
import { AuthProvider, ProgressProvider } from './src/context';
import { AppNavigator } from './src/navigation';

export default function App() {
  return (
    <AuthProvider>
      <ProgressProvider>
        <AppNavigator />
      </ProgressProvider>
    </AuthProvider>
  );
}
