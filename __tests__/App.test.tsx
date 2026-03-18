/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('../src/hooks/useStepTracker', () => ({
  useStepTracker: () => ({
    steps: 4123,
    exerciseMinutes: 25,
    exerciseIntensity: 'moderate',
    waterIntakeMl: 1500,
    sleepHours: 6.5,
    standHours: 8,
    mindfulnessMinutes: 12,
    distanceKm: 2.94,
    paceKmh: 4.6,
    basalMetabolicRate: 1642,
    estimatedDailyBurn: 2430,
    walkingCalories: 182.4,
    exerciseCalories: 175,
    totalCalories: 1728,
    activeMinutes: 41,
    bmi: 24.2,
    bmiLabel: 'Healthy',
    stepProgress: 0.52,
    exerciseProgress: 0.56,
    hydrationProgress: 0.6,
    sleepProgress: 0.81,
    standProgress: 0.67,
    mindfulnessProgress: 1,
    recoveryIndex: 79,
    wellnessScore: 73,
    standGoalHours: 12,
    mindfulnessGoalMinutes: 10,
    sensorDebug: {
      rawMagnitude: 9.8,
      filteredMagnitude: 0.32,
      threshold: 0.42,
      tracking: false,
    },
    profile: {
      age: 28,
      biologicalSex: 'male',
      activityLevel: 'moderate',
      weightKg: 70,
      heightCm: 170,
      strideLengthCm: 70,
      dailyStepGoal: 8000,
      dailyExerciseGoalMinutes: 45,
      dailyWaterGoalMl: 2500,
      sleepGoalHours: 8,
    },
    trackingEnabled: false,
    lastUpdated: new Date('2026-03-17T08:00:00.000Z').toISOString(),
    isLoading: false,
    isSavingProfile: false,
    error: null,
    startTracking: jest.fn(),
    stopTracking: jest.fn(),
    resetToday: jest.fn(),
    updateProfile: jest.fn(),
    setExerciseIntensity: jest.fn(),
    addSteps: jest.fn(),
    addExerciseMinutes: jest.fn(),
    addWaterIntake: jest.fn(),
    addSleepHours: jest.fn(),
    addStandHours: jest.fn(),
    addMindfulnessMinutes: jest.fn(),
  }),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));

jest.mock('react-native-background-actions', () => ({
  isRunning: jest.fn(() => false),
  start: jest.fn(async () => undefined),
  stop: jest.fn(async () => undefined),
}));

jest.mock('@env', () => ({
  OPENROUTER_API_KEY: 'test-key',
}));

jest.mock('axios', () => ({
  post: jest.fn(async () => ({
    data: {
      choices: [
        {
          message: {
            content: 'Mock coach response',
          },
        },
      ],
    },
  })),
}));

jest.mock('react-native-sensors', () => ({
  accelerometer: {
    pipe: jest.fn(() => ({
      subscribe: jest.fn(() => ({
        unsubscribe: jest.fn(),
      })),
    })),
  },
  SensorTypes: {
    accelerometer: 'accelerometer',
  },
  setUpdateIntervalForType: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');

  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
    SafeAreaView: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
  };
});

jest.mock('react-native-gesture-handler', () => ({}));

jest.mock('react-native-screens', () => {
  const { View } = require('react-native');

  return {
    Screen: View,
    ScreenContainer: View,
    enableScreens: jest.fn(),
  };
});

jest.mock('@react-navigation/native', () => {
  const { View } = require('react-native');

  return {
    NavigationContainer: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
    DefaultTheme: {
      dark: false,
      colors: {
        primary: '#000000',
        background: '#ffffff',
        card: '#ffffff',
        text: '#000000',
        border: '#000000',
        notification: '#000000',
      },
      fonts: {},
    },
  };
});

jest.mock('@react-navigation/native-stack', () => {
  const { View } = require('react-native');

  return {
    createNativeStackNavigator: () => ({
      Navigator: ({ children }: { children: React.ReactNode }) => (
        <View>{children}</View>
      ),
      Screen: ({ component: Component }: { component: React.ComponentType }) => (
        <Component />
      ),
    }),
  };
});

jest.mock('@react-navigation/bottom-tabs', () => {
  const { View } = require('react-native');

  return {
    createBottomTabNavigator: () => ({
      Navigator: ({ children }: { children: React.ReactNode }) => (
        <View>{children}</View>
      ),
      Screen: ({ component: Component }: { component: React.ComponentType }) => (
        <Component />
      ),
    }),
  };
});

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
