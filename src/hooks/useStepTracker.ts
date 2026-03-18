import { AppState, PermissionsAndroid, Platform } from 'react-native';
import { useEffect, useState } from 'react';
import {
  isTrackingServiceRunning,
  startTrackingService,
  stopTrackingService,
} from '../services/backgroundService';
import {
  addSensorDebugListener,
  addStepListener,
  hydrateTrackedSteps,
} from '../sensors/stepDetector';
import {
  createDefaultHealthState,
  incrementHealthMetric,
  type ExerciseIntensity,
  type HealthProfile,
  loadHealthState,
  resetTodayHealthState,
  setTrackingEnabled,
  updateExerciseIntensity,
  updateHealthProfile,
} from '../storage/storage';
import {
  calculateActiveMinutes,
  calculateBasalMetabolicRate,
  calculateBodyMassIndex,
  calculateDistance,
  calculateEstimatedDailyBurn,
  calculateExerciseCalories,
  calculateGoalProgress,
  calculateHydrationProgress,
  calculateMindfulnessProgress,
  calculateRecoveryIndex,
  calculateSleepProgress,
  calculateStandProgress,
  calculateTotalCalories,
  calculateWalkingCalories,
  calculateWalkingPaceKmh,
  calculateWellnessScore,
  getBodyMassIndexLabel,
  roundTo,
} from '../utils/calculations';

const STAND_GOAL_HOURS = 12;
const MINDFULNESS_GOAL_MINUTES = 10;

export const useStepTracker = () => {
  const [healthState, setHealthState] = useState(createDefaultHealthState());
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sensorDebug, setSensorDebug] = useState({
    rawMagnitude: 0,
    filteredMagnitude: 0,
    threshold: 0,
    tracking: false,
  });

  const refreshState = async () => {
    const nextState = await loadHealthState();
    setHealthState(nextState);
    return nextState;
  };

  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      try {
        await hydrateTrackedSteps();
        const nextState = await loadHealthState();

        if (mounted) {
          setHealthState(nextState);
        }
      } catch {
        if (mounted) {
          setError('Unable to load your health data.');
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    hydrate().catch(() => {
      if (mounted) {
        setError('Unable to load your health data.');
        setIsLoading(false);
      }
    });

    const pollInterval = setInterval(() => {
      if (isTrackingServiceRunning()) {
        refreshState().catch(() => {
          if (mounted) {
            setError('Unable to refresh tracking data.');
          }
        });
      }
    }, 1500);

    const appStateSubscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        hydrateTrackedSteps().catch(() => undefined);
        refreshState().catch(() => {
          if (mounted) {
            setError('Unable to refresh tracking data.');
          }
        });
      }
    });

    const removeStepListener = addStepListener(steps => {
      if (!mounted) {
        return;
      }

      setHealthState(currentState => ({
        ...currentState,
        metrics: {
          ...currentState.metrics,
          steps,
        },
        trackingEnabled: isTrackingServiceRunning(),
        lastUpdated: new Date().toISOString(),
      }));
    });

    const removeDebugListener = addSensorDebugListener(snapshot => {
      if (mounted) {
        setSensorDebug(snapshot);
      }
    });

    return () => {
      mounted = false;
      clearInterval(pollInterval);
      removeStepListener();
      removeDebugListener();
      appStateSubscription.remove();
    };
  }, []);

  const requestTrackingPermissions = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    const androidVersion =
      typeof Platform.Version === 'number' ? Platform.Version : 0;

    if (androidVersion < 29) {
      return true;
    }

    const activityPermission =
      PermissionsAndroid.PERMISSIONS.ACTIVITY_RECOGNITION;
    const activityStatus = await PermissionsAndroid.check(activityPermission);

    if (activityStatus) {
      return true;
    }

    await PermissionsAndroid.request(activityPermission, {
      title: 'Physical activity permission',
      message:
        'Step Tracker needs access to physical activity so it can count your steps.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    }).catch(() => undefined);

    return true;
  };

  const handleStartTracking = async () => {
    setError(null);

    try {
      await requestTrackingPermissions();
      await startTrackingService();
      await refreshState();
    } catch {
      await setTrackingEnabled(false).catch(() => undefined);
      setError('Tracking could not be started. Please try again.');
    }
  };

  const handleStopTracking = async () => {
    setError(null);

    try {
      await stopTrackingService();
      await refreshState();
    } catch {
      setError('Tracking could not be stopped cleanly.');
    }
  };

  const handleReset = async () => {
    setError(null);

    try {
      const nextState = await resetTodayHealthState();
      setHealthState(nextState);
    } catch {
      setError("Unable to reset today's activity.");
    }
  };

  const handleUpdateProfile = async (profile: Partial<HealthProfile>) => {
    setIsSavingProfile(true);
    setError(null);

    try {
      const nextState = await updateHealthProfile(profile);
      setHealthState(nextState);
    } catch {
      setError('Unable to save profile settings.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAddMetric = async (
    metric:
      | 'steps'
      | 'exerciseMinutes'
      | 'waterIntakeMl'
      | 'sleepHours'
      | 'standHours'
      | 'mindfulnessMinutes',
    amount: number,
  ) => {
    setError(null);

    try {
      const nextState = await incrementHealthMetric(metric, amount);
      setHealthState(nextState);
    } catch {
      setError('Unable to add manual health data.');
    }
  };

  const handleSetExerciseIntensity = async (intensity: ExerciseIntensity) => {
    setError(null);

    try {
      const nextState = await updateExerciseIntensity(intensity);
      setHealthState(nextState);
    } catch {
      setError('Unable to update exercise intensity.');
    }
  };

  const { trackingEnabled, profile, metrics } = healthState;
  const activeMinutes = calculateActiveMinutes(
    metrics.steps,
    metrics.exerciseMinutes,
  );
  const distanceKm = calculateDistance(
    metrics.steps,
    profile.heightCm,
    profile.strideLengthCm,
  );
  const paceKmh = calculateWalkingPaceKmh(
    metrics.steps,
    Math.max(1, activeMinutes - metrics.exerciseMinutes),
    profile.heightCm,
    profile.strideLengthCm,
  );
  const basalMetabolicRate = calculateBasalMetabolicRate({
    biologicalSex: profile.biologicalSex,
    weightKg: profile.weightKg,
    heightCm: profile.heightCm,
    age: profile.age,
  });
  const estimatedDailyBurn = calculateEstimatedDailyBurn(
    basalMetabolicRate,
    profile.activityLevel,
  );
  const walkingCalories = calculateWalkingCalories(
    metrics.steps,
    profile.weightKg,
    profile.heightCm,
    profile.strideLengthCm,
  );
  const exerciseCalories = calculateExerciseCalories({
    exerciseMinutes: metrics.exerciseMinutes,
    weightKg: profile.weightKg,
    intensity: metrics.exerciseIntensity,
  });
  const totalCalories = calculateTotalCalories({
    basalMetabolicRate,
    walkingCalories,
    exerciseCalories,
    sleepHours: metrics.sleepHours,
  });
  const bmi = calculateBodyMassIndex(profile.weightKg, profile.heightCm);
  const bmiLabel = getBodyMassIndexLabel(bmi);
  const stepProgress = calculateGoalProgress(
    metrics.steps,
    profile.dailyStepGoal,
  );
  const exerciseProgress = calculateGoalProgress(
    metrics.exerciseMinutes,
    profile.dailyExerciseGoalMinutes,
  );
  const hydrationProgress = calculateHydrationProgress(
    metrics.waterIntakeMl,
    profile.dailyWaterGoalMl,
  );
  const sleepProgress = calculateSleepProgress(
    metrics.sleepHours,
    profile.sleepGoalHours,
  );
  const standProgress = calculateStandProgress(
    metrics.standHours,
    STAND_GOAL_HOURS,
  );
  const mindfulnessProgress = calculateMindfulnessProgress(
    metrics.mindfulnessMinutes,
    MINDFULNESS_GOAL_MINUTES,
  );
  const recoveryIndex = calculateRecoveryIndex({
    sleepProgress,
    hydrationProgress,
    mindfulnessProgress,
  });
  const wellnessScore = calculateWellnessScore({
    steps: metrics.steps,
    stepGoal: profile.dailyStepGoal,
    exerciseMinutes: metrics.exerciseMinutes,
    exerciseGoal: profile.dailyExerciseGoalMinutes,
    waterIntakeMl: metrics.waterIntakeMl,
    waterGoal: profile.dailyWaterGoalMl,
    sleepHours: metrics.sleepHours,
    sleepGoal: profile.sleepGoalHours,
    standHours: metrics.standHours,
    standGoal: STAND_GOAL_HOURS,
    mindfulnessMinutes: metrics.mindfulnessMinutes,
    mindfulnessGoal: MINDFULNESS_GOAL_MINUTES,
  });

  return {
    ...metrics,
    activeMinutes,
    distanceKm: roundTo(distanceKm, 2),
    paceKmh,
    basalMetabolicRate,
    estimatedDailyBurn,
    walkingCalories: roundTo(walkingCalories, 1),
    exerciseCalories: roundTo(exerciseCalories, 1),
    totalCalories: roundTo(totalCalories, 1),
    bmi: roundTo(bmi, 1),
    bmiLabel,
    stepProgress,
    exerciseProgress,
    hydrationProgress,
    sleepProgress,
    standProgress,
    mindfulnessProgress,
    recoveryIndex,
    wellnessScore,
    standGoalHours: STAND_GOAL_HOURS,
    mindfulnessGoalMinutes: MINDFULNESS_GOAL_MINUTES,
    sensorDebug,
    profile,
    trackingEnabled,
    lastUpdated: healthState.lastUpdated,
    isLoading,
    isSavingProfile,
    error,
    startTracking: handleStartTracking,
    stopTracking: handleStopTracking,
    resetToday: handleReset,
    updateProfile: handleUpdateProfile,
    setExerciseIntensity: handleSetExerciseIntensity,
    addSteps: (amount: number) => handleAddMetric('steps', amount),
    addExerciseMinutes: (amount: number) =>
      handleAddMetric('exerciseMinutes', amount),
    addWaterIntake: (amount: number) => handleAddMetric('waterIntakeMl', amount),
    addSleepHours: (amount: number) => handleAddMetric('sleepHours', amount),
    addStandHours: (amount: number) => handleAddMetric('standHours', amount),
    addMindfulnessMinutes: (amount: number) =>
      handleAddMetric('mindfulnessMinutes', amount),
  };
};
