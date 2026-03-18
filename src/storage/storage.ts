import AsyncStorage from '@react-native-async-storage/async-storage';

const HEALTH_DATA_KEY = 'healthData';

const MIN_WEIGHT_KG = 30;
const MAX_WEIGHT_KG = 250;
const MIN_HEIGHT_CM = 100;
const MAX_HEIGHT_CM = 250;
const MIN_AGE = 13;
const MAX_AGE = 100;
const MIN_DAILY_GOAL = 1000;
const MAX_DAILY_GOAL = 50000;
const MIN_EXERCISE_GOAL = 10;
const MAX_EXERCISE_GOAL = 240;
const MIN_WATER_GOAL = 500;
const MAX_WATER_GOAL = 6000;
const MIN_SLEEP_GOAL = 4;
const MAX_SLEEP_GOAL = 12;
const MIN_STRIDE_CM = 35;
const MAX_STRIDE_CM = 120;

export type BiologicalSex = 'male' | 'female';
export type ActivityLevel =
  | 'low'
  | 'light'
  | 'moderate'
  | 'high'
  | 'athlete';
export type ExerciseIntensity = 'light' | 'moderate' | 'vigorous';

export type HealthProfile = {
  age: number;
  biologicalSex: BiologicalSex;
  activityLevel: ActivityLevel;
  weightKg: number;
  heightCm: number;
  strideLengthCm: number;
  dailyStepGoal: number;
  dailyExerciseGoalMinutes: number;
  dailyWaterGoalMl: number;
  sleepGoalHours: number;
};

export type DailyHealthMetrics = {
  steps: number;
  exerciseMinutes: number;
  exerciseIntensity: ExerciseIntensity;
  waterIntakeMl: number;
  sleepHours: number;
  standHours: number;
  mindfulnessMinutes: number;
};

export type HealthState = {
  date: string;
  trackingEnabled: boolean;
  lastUpdated: string;
  profile: HealthProfile;
  metrics: DailyHealthMetrics;
};

export type IncrementableMetric =
  | 'steps'
  | 'exerciseMinutes'
  | 'waterIntakeMl'
  | 'sleepHours'
  | 'standHours'
  | 'mindfulnessMinutes';

export const DEFAULT_HEALTH_PROFILE: HealthProfile = {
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
};

export const DEFAULT_DAILY_METRICS: DailyHealthMetrics = {
  steps: 0,
  exerciseMinutes: 0,
  exerciseIntensity: 'moderate',
  waterIntakeMl: 0,
  sleepHours: 0,
  standHours: 0,
  mindfulnessMinutes: 0,
};

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

const normalizeNumber = (
  value: unknown,
  fallback: number,
  min: number,
  max: number,
) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return fallback;
  }

  return clamp(Math.round(value), min, max);
};

const normalizeDecimal = (
  value: unknown,
  fallback: number,
  min: number,
  max: number,
) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return fallback;
  }

  const rounded = Math.round(value * 10) / 10;
  return clamp(rounded, min, max);
};

export const getTodayKey = () => {
  return new Date().toISOString().slice(0, 10);
};

const deriveStrideLengthCm = (
  heightCm: number,
  biologicalSex: BiologicalSex,
  savedStrideLengthCm?: number,
) => {
  if (typeof savedStrideLengthCm === 'number' && !Number.isNaN(savedStrideLengthCm)) {
    return clamp(Math.round(savedStrideLengthCm), MIN_STRIDE_CM, MAX_STRIDE_CM);
  }

  const baseRatio = biologicalSex === 'female' ? 0.413 : 0.415;
  return clamp(Math.round(heightCm * baseRatio), MIN_STRIDE_CM, MAX_STRIDE_CM);
};

export const createDefaultHealthState = (
  overrides?: Partial<HealthState>,
): HealthState => {
  const now = new Date().toISOString();

  return {
    date: getTodayKey(),
    trackingEnabled: false,
    lastUpdated: now,
    profile: DEFAULT_HEALTH_PROFILE,
    metrics: DEFAULT_DAILY_METRICS,
    ...overrides,
  };
};

const normalizeProfile = (profile: Partial<HealthProfile> | undefined) => {
  const biologicalSex: BiologicalSex =
    profile?.biologicalSex === 'female' ? 'female' : 'male';
  const activityLevel: ActivityLevel =
    profile?.activityLevel === 'low' ||
    profile?.activityLevel === 'light' ||
    profile?.activityLevel === 'moderate' ||
    profile?.activityLevel === 'high' ||
    profile?.activityLevel === 'athlete'
      ? profile.activityLevel
      : DEFAULT_HEALTH_PROFILE.activityLevel;
  const heightCm = normalizeNumber(
    profile?.heightCm,
    DEFAULT_HEALTH_PROFILE.heightCm,
    MIN_HEIGHT_CM,
    MAX_HEIGHT_CM,
  );

  return {
    age: normalizeNumber(
      profile?.age,
      DEFAULT_HEALTH_PROFILE.age,
      MIN_AGE,
      MAX_AGE,
    ),
    biologicalSex,
    activityLevel,
    weightKg: normalizeNumber(
      profile?.weightKg,
      DEFAULT_HEALTH_PROFILE.weightKg,
      MIN_WEIGHT_KG,
      MAX_WEIGHT_KG,
    ),
    heightCm,
    strideLengthCm: deriveStrideLengthCm(
      heightCm,
      biologicalSex,
      profile?.strideLengthCm,
    ),
    dailyStepGoal: normalizeNumber(
      profile?.dailyStepGoal,
      DEFAULT_HEALTH_PROFILE.dailyStepGoal,
      MIN_DAILY_GOAL,
      MAX_DAILY_GOAL,
    ),
    dailyExerciseGoalMinutes: normalizeNumber(
      profile?.dailyExerciseGoalMinutes,
      DEFAULT_HEALTH_PROFILE.dailyExerciseGoalMinutes,
      MIN_EXERCISE_GOAL,
      MAX_EXERCISE_GOAL,
    ),
    dailyWaterGoalMl: normalizeNumber(
      profile?.dailyWaterGoalMl,
      DEFAULT_HEALTH_PROFILE.dailyWaterGoalMl,
      MIN_WATER_GOAL,
      MAX_WATER_GOAL,
    ),
    sleepGoalHours: normalizeDecimal(
      profile?.sleepGoalHours,
      DEFAULT_HEALTH_PROFILE.sleepGoalHours,
      MIN_SLEEP_GOAL,
      MAX_SLEEP_GOAL,
    ),
  };
};

const normalizeMetrics = (metrics: Partial<DailyHealthMetrics> | undefined) => {
  const exerciseIntensity: ExerciseIntensity =
    metrics?.exerciseIntensity === 'light' ||
    metrics?.exerciseIntensity === 'moderate' ||
    metrics?.exerciseIntensity === 'vigorous'
      ? metrics.exerciseIntensity
      : DEFAULT_DAILY_METRICS.exerciseIntensity;

  return {
    steps: Math.max(0, Math.floor(metrics?.steps ?? DEFAULT_DAILY_METRICS.steps)),
    exerciseMinutes: Math.max(
      0,
      Math.floor(metrics?.exerciseMinutes ?? DEFAULT_DAILY_METRICS.exerciseMinutes),
    ),
    exerciseIntensity,
    waterIntakeMl: Math.max(
      0,
      Math.floor(metrics?.waterIntakeMl ?? DEFAULT_DAILY_METRICS.waterIntakeMl),
    ),
    sleepHours: Math.max(
      0,
      normalizeDecimal(
        metrics?.sleepHours,
        DEFAULT_DAILY_METRICS.sleepHours,
        0,
        24,
      ),
    ),
    standHours: Math.max(
      0,
      Math.floor(metrics?.standHours ?? DEFAULT_DAILY_METRICS.standHours),
    ),
    mindfulnessMinutes: Math.max(
      0,
      Math.floor(
        metrics?.mindfulnessMinutes ?? DEFAULT_DAILY_METRICS.mindfulnessMinutes,
      ),
    ),
  };
};

const normalizeHealthState = (data: Partial<HealthState> | null): HealthState => {
  const now = new Date().toISOString();
  const today = getTodayKey();
  const normalized = createDefaultHealthState({
    date: typeof data?.date === 'string' ? data.date : today,
    trackingEnabled: Boolean(data?.trackingEnabled),
    lastUpdated:
      typeof data?.lastUpdated === 'string' ? data.lastUpdated : now,
    profile: normalizeProfile(data?.profile),
    metrics: normalizeMetrics(data?.metrics),
  });

  if (normalized.date !== today) {
    return {
      ...normalized,
      date: today,
      trackingEnabled: false,
      lastUpdated: now,
      metrics: DEFAULT_DAILY_METRICS,
    };
  }

  return normalized;
};

export const saveHealthState = async (state: HealthState) => {
  await AsyncStorage.setItem(HEALTH_DATA_KEY, JSON.stringify(state));
  return state;
};

export const loadHealthState = async () => {
  const stored = await AsyncStorage.getItem(HEALTH_DATA_KEY);

  if (!stored) {
    const initialState = createDefaultHealthState();
    await saveHealthState(initialState);
    return initialState;
  }

  try {
    const parsed = JSON.parse(stored) as Partial<HealthState>;
    const normalized = normalizeHealthState(parsed);

    if (JSON.stringify(parsed) !== JSON.stringify(normalized)) {
      await saveHealthState(normalized);
    }

    return normalized;
  } catch {
    const fallback = createDefaultHealthState();
    await saveHealthState(fallback);
    return fallback;
  }
};

export const updateStepCount = async (steps: number) => {
  const currentState = await loadHealthState();
  const nextState: HealthState = {
    ...currentState,
    metrics: {
      ...currentState.metrics,
      steps: Math.max(0, Math.floor(steps)),
    },
    lastUpdated: new Date().toISOString(),
  };

  return saveHealthState(nextState);
};

export const incrementHealthMetric = async (
  metric: IncrementableMetric,
  amount: number,
) => {
  const currentState = await loadHealthState();
  const currentValue = currentState.metrics[metric];
  const nextValue =
    metric === 'sleepHours'
      ? Math.max(0, Math.round((currentValue + amount) * 10) / 10)
      : Math.max(0, Math.floor(currentValue + amount));

  const nextState: HealthState = {
    ...currentState,
    metrics: {
      ...currentState.metrics,
      [metric]: nextValue,
    },
    lastUpdated: new Date().toISOString(),
  };

  return saveHealthState(nextState);
};

export const updateExerciseIntensity = async (
  exerciseIntensity: ExerciseIntensity,
) => {
  const currentState = await loadHealthState();
  const nextState: HealthState = {
    ...currentState,
    metrics: {
      ...currentState.metrics,
      exerciseIntensity,
    },
    lastUpdated: new Date().toISOString(),
  };

  return saveHealthState(nextState);
};

export const updateHealthProfile = async (profile: Partial<HealthProfile>) => {
  const currentState = await loadHealthState();
  const nextState: HealthState = {
    ...currentState,
    profile: normalizeProfile({
      ...currentState.profile,
      ...profile,
    }),
    lastUpdated: new Date().toISOString(),
  };

  return saveHealthState(nextState);
};

export const setTrackingEnabled = async (enabled: boolean) => {
  const currentState = await loadHealthState();
  const nextState: HealthState = {
    ...currentState,
    trackingEnabled: enabled,
    lastUpdated: new Date().toISOString(),
  };

  return saveHealthState(nextState);
};

export const resetTodayHealthState = async () => {
  const currentState = await loadHealthState();
  const nextState: HealthState = {
    ...currentState,
    date: getTodayKey(),
    trackingEnabled: false,
    lastUpdated: new Date().toISOString(),
    metrics: DEFAULT_DAILY_METRICS,
  };

  return saveHealthState(nextState);
};

export const saveHealthData = saveHealthState;
export const getHealthData = loadHealthState;
