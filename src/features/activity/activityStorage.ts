import AsyncStorage from '@react-native-async-storage/async-storage';

export const MANUAL_ACTIVITY_LOG_KEY = 'manualActivityLog';

export type ActivityIntensity = 'easy' | 'steady' | 'hard';
export type ActivityType =
  | 'walk'
  | 'run'
  | 'cycle'
  | 'yoga'
  | 'gym'
  | 'swim'
  | 'hike';

export type ManualActivityEntry = {
  id: string;
  name: string;
  activityType: ActivityType;
  durationMinutes: number;
  intensity: ActivityIntensity;
  distanceKm?: number;
  createdAt: string;
};

export type NewManualActivityEntry = {
  name: string;
  activityType: ActivityType;
  durationMinutes: number;
  intensity: ActivityIntensity;
  distanceKm?: number;
};

export type ActivitySummary = {
  totalActivities: number;
  totalMinutes: number;
  totalDistanceKm: number;
  thisWeekMinutes: number;
};

const DISTANCE_ACTIVITY_TYPES: ActivityType[] = [
  'walk',
  'run',
  'cycle',
  'swim',
  'hike',
];

const isValidActivityType = (value: unknown): value is ActivityType => {
  return (
    value === 'walk' ||
    value === 'run' ||
    value === 'cycle' ||
    value === 'yoga' ||
    value === 'gym' ||
    value === 'swim' ||
    value === 'hike'
  );
};

const isValidIntensity = (value: unknown): value is ActivityIntensity => {
  return value === 'easy' || value === 'steady' || value === 'hard';
};

export const activitySupportsDistance = (activityType: ActivityType) => {
  return DISTANCE_ACTIVITY_TYPES.includes(activityType);
};

const normalizeActivityEntry = (
  value: Partial<ManualActivityEntry>,
): ManualActivityEntry | null => {
  if (
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    !isValidActivityType(value.activityType) ||
    !isValidIntensity(value.intensity) ||
    typeof value.createdAt !== 'string'
  ) {
    return null;
  }

  const durationMinutes = Math.max(
    1,
    Math.min(600, Math.floor(value.durationMinutes ?? 0)),
  );

  const distanceKm = activitySupportsDistance(value.activityType)
    ? Math.max(0, Math.min(300, Math.round((value.distanceKm ?? 0) * 10) / 10))
    : undefined;

  return {
    id: value.id,
    name: value.name.trim() || 'Activity',
    activityType: value.activityType,
    durationMinutes,
    intensity: value.intensity,
    distanceKm,
    createdAt: value.createdAt,
  };
};

export const loadManualActivityLog = async () => {
  const stored = await AsyncStorage.getItem(MANUAL_ACTIVITY_LOG_KEY);

  if (!stored) {
    return [] as ManualActivityEntry[];
  }

  try {
    const parsed = JSON.parse(stored) as Partial<ManualActivityEntry>[];

    return parsed
      .map(item => normalizeActivityEntry(item))
      .filter((item): item is ManualActivityEntry => item !== null)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  } catch {
    return [] as ManualActivityEntry[];
  }
};

export const saveManualActivityLog = async (entries: ManualActivityEntry[]) => {
  await AsyncStorage.setItem(MANUAL_ACTIVITY_LOG_KEY, JSON.stringify(entries));
  return entries;
};

export const addManualActivity = async (entry: NewManualActivityEntry) => {
  const currentEntries = await loadManualActivityLog();
  const normalizedEntry = normalizeActivityEntry({
    id: `${Date.now()}-${entry.activityType}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });

  if (!normalizedEntry) {
    throw new Error('Unable to save activity');
  }

  const nextEntries = [normalizedEntry, ...currentEntries];
  await saveManualActivityLog(nextEntries);
  return nextEntries;
};

export const selectActivitySummary = (
  entries: ManualActivityEntry[],
): ActivitySummary => {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  return entries.reduce<ActivitySummary>(
    (summary, entry) => {
      const entryDate = new Date(entry.createdAt);
      const isThisWeek = !Number.isNaN(entryDate.getTime()) && entryDate >= weekAgo;

      return {
        totalActivities: summary.totalActivities + 1,
        totalMinutes: summary.totalMinutes + entry.durationMinutes,
        totalDistanceKm:
          summary.totalDistanceKm + Math.max(0, entry.distanceKm ?? 0),
        thisWeekMinutes: summary.thisWeekMinutes + (isThisWeek ? entry.durationMinutes : 0),
      };
    },
    {
      totalActivities: 0,
      totalMinutes: 0,
      totalDistanceKm: 0,
      thisWeekMinutes: 0,
    },
  );
};
