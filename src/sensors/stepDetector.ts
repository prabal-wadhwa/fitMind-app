import * as Sensors from 'react-native-sensors';
import type { Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  loadHealthState,
  setTrackingEnabled,
  updateStepCount,
} from '../storage/storage';

const SENSOR_INTERVAL_MS = 100;
const LOW_PASS_ALPHA = 0.8;
const STEP_THRESHOLD = 0.42;
const RESET_THRESHOLD = 0.1;
const MIN_STEP_INTERVAL_MS = 300;

type StepListener = (steps: number) => void;
type DebugSnapshot = {
  rawMagnitude: number;
  filteredMagnitude: number;
  threshold: number;
  tracking: boolean;
};
type DebugListener = (snapshot: DebugSnapshot) => void;

let sensorSubscription: Subscription | null = null;
let stepCount = 0;
let gravity = 0;
let lastStepTime = 0;
let canCountStep = true;
const sensorModuleAvailable =
  typeof Sensors.setUpdateIntervalForType === 'function' &&
  typeof Sensors.SensorTypes?.accelerometer !== 'undefined' &&
  Boolean(Sensors.accelerometer);
let latestDebug: DebugSnapshot = {
  rawMagnitude: 0,
  filteredMagnitude: 0,
  threshold: STEP_THRESHOLD,
  tracking: false,
};
const listeners = new Set<StepListener>();
const debugListeners = new Set<DebugListener>();

if (sensorModuleAvailable) {
  Sensors.setUpdateIntervalForType(
    Sensors.SensorTypes.accelerometer,
    SENSOR_INTERVAL_MS,
  );
}

const notifyListeners = () => {
  listeners.forEach(listener => listener(stepCount));
};

const notifyDebugListeners = () => {
  debugListeners.forEach(listener => listener(latestDebug));
};

const lowPass = (value: number) => {
  gravity = LOW_PASS_ALPHA * gravity + (1 - LOW_PASS_ALPHA) * value;
  return gravity;
};

const resetFilterState = () => {
  gravity = 0;
  lastStepTime = 0;
  canCountStep = true;
  latestDebug = {
    rawMagnitude: 0,
    filteredMagnitude: 0,
    threshold: STEP_THRESHOLD,
    tracking: sensorSubscription !== null,
  };
};

const persistStepCount = async () => {
  await updateStepCount(stepCount);
};

const attachSensor = () => {
  if (!sensorModuleAvailable || !Sensors.accelerometer) {
    latestDebug = {
      ...latestDebug,
      tracking: false,
    };
    notifyDebugListeners();
    return;
  }

  sensorSubscription = Sensors.accelerometer
    .pipe(map(({ x, y, z }) => Math.sqrt(x * x + y * y + z * z)))
    .subscribe({
      next: magnitude => {
        const filteredMagnitude = Math.abs(magnitude - lowPass(magnitude));
        const now = Date.now();

        latestDebug = {
          rawMagnitude: magnitude,
          filteredMagnitude,
          threshold: STEP_THRESHOLD,
          tracking: true,
        };
        notifyDebugListeners();

        if (
          canCountStep &&
          filteredMagnitude >= STEP_THRESHOLD &&
          now - lastStepTime >= MIN_STEP_INTERVAL_MS
        ) {
          stepCount += 1;
          lastStepTime = now;
          canCountStep = false;
          notifyListeners();
          persistStepCount().catch(() => undefined);
        }

        if (!canCountStep && filteredMagnitude <= RESET_THRESHOLD) {
          canCountStep = true;
        }
      },
      error: error => {
        console.warn('Step detector sensor error:', error);
      },
    });
};

export const startStepTracking = async () => {
  if (sensorSubscription) {
    return stepCount;
  }

  const state = await loadHealthState();
  stepCount = Math.max(0, Math.floor(state.metrics.steps));
  resetFilterState();
  if (!sensorModuleAvailable) {
    await setTrackingEnabled(false);
    notifyListeners();
    notifyDebugListeners();
    throw new Error('Accelerometer module is not available');
  }

  await setTrackingEnabled(true);
  attachSensor();
  latestDebug = {
    ...latestDebug,
    tracking: true,
  };
  notifyListeners();
  notifyDebugListeners();
  return stepCount;
};

export const stopStepTracking = async () => {
  sensorSubscription?.unsubscribe();
  sensorSubscription = null;
  resetFilterState();
  latestDebug = {
    ...latestDebug,
    tracking: false,
  };
  notifyDebugListeners();
  await setTrackingEnabled(false);
};

export const addStepListener = (listener: StepListener) => {
  listeners.add(listener);
  listener(stepCount);

  return () => {
    listeners.delete(listener);
  };
};

export const addSensorDebugListener = (listener: DebugListener) => {
  debugListeners.add(listener);
  listener(latestDebug);

  return () => {
    debugListeners.delete(listener);
  };
};

export const hydrateTrackedSteps = async () => {
  const state = await loadHealthState();
  stepCount = Math.max(0, Math.floor(state.metrics.steps));
  notifyListeners();
  return stepCount;
};

export const isStepTrackingActive = () => sensorSubscription !== null;
