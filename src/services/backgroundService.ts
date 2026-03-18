import { isStepTrackingActive, startStepTracking, stopStepTracking } from '../sensors/stepDetector';

export const startTrackingService = async () => {
  await startStepTracking();
};

export const stopTrackingService = async () => {
  await stopStepTracking();
};

export const isTrackingServiceRunning = () => {
  return isStepTrackingActive();
};
