import React from 'react';
import SignInScreen from '../features/auth/screens/SignInScreen';
import SignUpScreen from '../features/auth/screens/SignUpScreen';
import type { AuthStackParamList } from './types';

export default function AuthNavigator() {
  const [activeScreen, setActiveScreen] =
    React.useState<keyof AuthStackParamList>('SignIn');

  if (activeScreen === 'SignUp') {
    return <SignUpScreen onNavigateToSignIn={() => setActiveScreen('SignIn')} />;
  }

  return <SignInScreen onNavigateToSignUp={() => setActiveScreen('SignUp')} />;
}
