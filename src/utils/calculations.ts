import type {
  ActivityLevel,
  BiologicalSex,
  ExerciseIntensity,
} from '../storage/storage';

const DEFAULT_STEP_LENGTH_RATIO = 0.414;
const STEPS_PER_ACTIVE_MINUTE = 100;
const WATER_SCORE_WEIGHT = 0.13;
const SLEEP_SCORE_WEIGHT = 0.18;

const activityMultipliers: Record<ActivityLevel, number> = {
  low: 1.2,
  light: 1.32,
  moderate: 1.48,
  high: 1.64,
  athlete: 1.8,
};

const intensityMet: Record<ExerciseIntensity, number> = {
  light: 3.5,
  moderate: 6,
  vigorous: 8.5,
};

export const roundTo = (value: number, digits = 2) => {
  const multiplier = 10 ** digits;
  return Math.round(value * multiplier) / multiplier;
};

export const calculateStepLengthMeters = (
  heightCm: number,
  strideLengthCm?: number,
) => {
  const strideCm =
    typeof strideLengthCm === 'number' && !Number.isNaN(strideLengthCm)
      ? Math.max(strideLengthCm, 1)
      : Math.max(heightCm * DEFAULT_STEP_LENGTH_RATIO, 1);
  return strideCm / 100;
};

export const calculateDistance = (
  steps: number,
  heightCm: number,
  strideLengthCm?: number,
) => {
  const stepLengthMeters = calculateStepLengthMeters(heightCm, strideLengthCm);
  return (Math.max(steps, 0) * stepLengthMeters) / 1000;
};

export const calculateWalkingPaceKmh = (
  steps: number,
  activeMinutes: number,
  heightCm: number,
  strideLengthCm?: number,
) => {
  if (activeMinutes <= 0) {
    return 0;
  }

  const distanceKm = calculateDistance(steps, heightCm, strideLengthCm);
  return roundTo(distanceKm / (activeMinutes / 60), 1);
};

export const calculateBasalMetabolicRate = ({
  biologicalSex,
  weightKg,
  heightCm,
  age,
}: {
  biologicalSex: BiologicalSex;
  weightKg: number;
  heightCm: number;
  age: number;
}) => {
  const sexAdjustment = biologicalSex === 'female' ? -161 : 5;
  return roundTo(10 * weightKg + 6.25 * heightCm - 5 * age + sexAdjustment, 0);
};

export const calculateEstimatedDailyBurn = (
  bmr: number,
  activityLevel: ActivityLevel,
) => {
  return roundTo(bmr * activityMultipliers[activityLevel], 0);
};

export const calculateWalkingCalories = (
  steps: number,
  weightKg: number,
  heightCm: number,
  strideLengthCm?: number,
) => {
  const distanceKm = calculateDistance(steps, heightCm, strideLengthCm);
  const caloriesPerKm = 0.75 * Math.max(weightKg, 1);
  return distanceKm * caloriesPerKm;
};

export const calculateExerciseCalories = ({
  exerciseMinutes,
  weightKg,
  intensity,
}: {
  exerciseMinutes: number;
  weightKg: number;
  intensity: ExerciseIntensity;
}) => {
  const hours = Math.max(exerciseMinutes, 0) / 60;
  return hours * intensityMet[intensity] * Math.max(weightKg, 1);
};

export const calculateTotalCalories = ({
  basalMetabolicRate,
  walkingCalories,
  exerciseCalories,
  sleepHours,
}: {
  basalMetabolicRate: number;
  walkingCalories: number;
  exerciseCalories: number;
  sleepHours: number;
}) => {
  const wakingHours = Math.max(0, 24 - Math.min(Math.max(sleepHours, 0), 24));
  const restingCaloriesAwake = (basalMetabolicRate / 24) * wakingHours;
  return restingCaloriesAwake + walkingCalories + exerciseCalories;
};

export const calculateActiveMinutes = (
  steps: number,
  exerciseMinutes: number,
) => {
  return Math.max(
    0,
    Math.round(steps / STEPS_PER_ACTIVE_MINUTE) + Math.max(exerciseMinutes, 0),
  );
};

export const calculateGoalProgress = (value: number, goal: number) => {
  if (goal <= 0) {
    return 0;
  }

  return Math.min(value / goal, 1);
};

export const calculateHydrationProgress = (
  waterIntakeMl: number,
  dailyWaterGoalMl: number,
) => {
  return calculateGoalProgress(waterIntakeMl, dailyWaterGoalMl);
};

export const calculateSleepProgress = (
  sleepHours: number,
  sleepGoalHours: number,
) => {
  return calculateGoalProgress(sleepHours, sleepGoalHours);
};

export const calculateStandProgress = (standHours: number, standGoalHours: number) => {
  return calculateGoalProgress(standHours, standGoalHours);
};

export const calculateMindfulnessProgress = (
  mindfulnessMinutes: number,
  mindfulnessGoalMinutes: number,
) => {
  return calculateGoalProgress(mindfulnessMinutes, mindfulnessGoalMinutes);
};

export const calculateBodyMassIndex = (weightKg: number, heightCm: number) => {
  const heightM = Math.max(heightCm, 1) / 100;
  return weightKg / (heightM * heightM);
};

export const getBodyMassIndexLabel = (bmi: number) => {
  if (bmi < 18.5) {
    return 'Underweight';
  }
  if (bmi < 25) {
    return 'Healthy';
  }
  if (bmi < 30) {
    return 'Overweight';
  }
  return 'Obese';
};

export const calculateRecoveryIndex = ({
  sleepProgress,
  hydrationProgress,
  mindfulnessProgress,
}: {
  sleepProgress: number;
  hydrationProgress: number;
  mindfulnessProgress: number;
}) => {
  return Math.round(
    sleepProgress * 55 + hydrationProgress * 30 + mindfulnessProgress * 15,
  );
};

export const calculateWellnessScore = (inputs: {
  steps: number;
  stepGoal: number;
  exerciseMinutes: number;
  exerciseGoal: number;
  waterIntakeMl: number;
  waterGoal: number;
  sleepHours: number;
  sleepGoal: number;
  standHours: number;
  standGoal: number;
  mindfulnessMinutes: number;
  mindfulnessGoal: number;
}) => {
  const score =
    calculateGoalProgress(inputs.steps, inputs.stepGoal) * 0.28 +
    calculateGoalProgress(inputs.exerciseMinutes, inputs.exerciseGoal) * 0.24 +
    calculateHydrationProgress(inputs.waterIntakeMl, inputs.waterGoal) *
      WATER_SCORE_WEIGHT +
    calculateSleepProgress(inputs.sleepHours, inputs.sleepGoal) *
      SLEEP_SCORE_WEIGHT +
    calculateStandProgress(inputs.standHours, inputs.standGoal) * 0.09 +
    calculateMindfulnessProgress(
      inputs.mindfulnessMinutes,
      inputs.mindfulnessGoal,
    ) * 0.08;

  return Math.round(score * 100);
};
