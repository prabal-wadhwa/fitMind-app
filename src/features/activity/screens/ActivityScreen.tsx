import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStepTracker } from '../../../hooks/useStepTracker';
import {
  activitySupportsDistance,
  type ActivityIntensity,
  type ActivityType,
} from '../activityStorage';
import { useManualActivityLog } from '../useManualActivityLog';

const ACTIVITY_OPTIONS: Array<{ label: string; value: ActivityType }> = [
  { label: 'Walk', value: 'walk' },
  { label: 'Run', value: 'run' },
  { label: 'Cycle', value: 'cycle' },
  { label: 'Yoga', value: 'yoga' },
  { label: 'Gym', value: 'gym' },
  { label: 'Swim', value: 'swim' },
  { label: 'Hike', value: 'hike' },
];

const INTENSITY_OPTIONS: Array<{ label: string; value: ActivityIntensity }> = [
  { label: 'Easy', value: 'easy' },
  { label: 'Steady', value: 'steady' },
  { label: 'Hard', value: 'hard' },
];

const formatMinutes = (minutes: number) => {
  return `${minutes} min`;
};

const formatDistance = (value: number) => {
  return `${value.toFixed(1)} km`;
};

const formatClock = (value: string) => {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return 'Saved just now';
  }

  return parsed.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

function MetricTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <View style={styles.metricTile}>
      <View style={[styles.metricAccent, { backgroundColor: accent }]} />
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function OptionChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionChip,
        selected && styles.optionChipSelected,
        pressed && styles.optionChipPressed,
      ]}>
      <Text style={[styles.optionChipText, selected && styles.optionChipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function ActivityScreen() {
  const { steps, exerciseMinutes, activeMinutes, totalCalories } = useStepTracker();
  const { entries, isLoading, isSaving, summary, saveEntry } = useManualActivityLog();

  const [showForm, setShowForm] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>('walk');
  const [activityName, setActivityName] = useState('Morning Walk');
  const [durationInput, setDurationInput] = useState('30');
  const [intensity, setIntensity] = useState<ActivityIntensity>('steady');
  const [distanceInput, setDistanceInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const supportsDistance = activitySupportsDistance(selectedActivity);
  const weeklyTargetProgress = Math.min(1, summary.thisWeekMinutes / 180);

  const insights = useMemo(() => {
    return [
      `${summary.totalActivities} manual sessions logged so far.`,
      summary.totalDistanceKm > 0
        ? `${formatDistance(summary.totalDistanceKm)} captured across your saved cardio sessions.`
        : 'Add a distance-based activity to start building route mileage.',
      `${formatMinutes(exerciseMinutes)} of tracked exercise already recorded in your main dashboard today.`,
    ];
  }, [exerciseMinutes, summary.totalActivities, summary.totalDistanceKm]);

  const resetForm = () => {
    setSelectedActivity('walk');
    setActivityName('Morning Walk');
    setDurationInput('30');
    setIntensity('steady');
    setDistanceInput('');
    setError(null);
  };

  const handleSelectActivity = (value: ActivityType, label: string) => {
    setSelectedActivity(value);
    setActivityName(currentName => {
      if (!currentName.trim() || ACTIVITY_OPTIONS.some(option => option.label === currentName)) {
        return label;
      }

      return currentName;
    });

    if (!activitySupportsDistance(value)) {
      setDistanceInput('');
    }
  };

  const handleSaveActivity = async () => {
    const durationMinutes = Number(durationInput);
    const distanceKm = distanceInput ? Number(distanceInput) : undefined;

    if (!activityName.trim()) {
      setError('Please enter an activity name.');
      return;
    }

    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
      setError('Please enter a valid duration in minutes.');
      return;
    }

    if (
      supportsDistance &&
      (!Number.isFinite(distanceKm) || typeof distanceKm !== 'number' || distanceKm <= 0)
    ) {
      setError('Please enter a valid distance in kilometers.');
      return;
    }

    await saveEntry({
      name: activityName.trim(),
      activityType: selectedActivity,
      durationMinutes,
      intensity,
      distanceKm: supportsDistance ? distanceKm : undefined,
    });

    resetForm();
    setShowForm(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroOrbA} />
          <View style={styles.heroOrbB} />
          <Text style={styles.heroEyebrow}>Activity studio</Text>
          <Text style={styles.heroTitle}>Move with intention</Text>
          <Text style={styles.heroBody}>
            Log workouts, track manual sessions, and keep your movement history in
            one warm, focused space.
          </Text>

          <View style={styles.heroStatsRow}>
            <MetricTile label="Steps today" value={steps.toLocaleString()} accent="#8ee8c2" />
            <MetricTile label="Exercise" value={formatMinutes(exerciseMinutes)} accent="#ffb56b" />
          </View>
        </View>

        <View style={styles.metricsGrid}>
          <MetricTile label="Active minutes" value={formatMinutes(activeMinutes)} accent="#0f766e" />
          <MetricTile
            label="Burn today"
            value={`${Math.round(totalCalories)} kcal`}
            accent="#dc6b2f"
          />
          <MetricTile
            label="Manual sessions"
            value={String(summary.totalActivities)}
            accent="#2563eb"
          />
          <MetricTile
            label="Distance saved"
            value={formatDistance(summary.totalDistanceKm)}
            accent="#7c3aed"
          />
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Weekly rhythm</Text>
              <Text style={styles.sectionSubtitle}>
                Aim for 180 minutes of intentional movement this week.
              </Text>
            </View>
            <Text style={styles.sectionBadge}>
              {Math.round(weeklyTargetProgress * 100)}%
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(8, Math.round(weeklyTargetProgress * 100))}%` },
              ]}
            />
          </View>

          <View style={styles.highlightRow}>
            <View style={styles.highlightCard}>
              <Text style={styles.highlightValue}>{formatMinutes(summary.thisWeekMinutes)}</Text>
              <Text style={styles.highlightLabel}>Manual this week</Text>
            </View>
            <View style={styles.highlightCard}>
              <Text style={styles.highlightValue}>{formatMinutes(summary.totalMinutes)}</Text>
              <Text style={styles.highlightLabel}>Total saved</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Manual activity log</Text>
              <Text style={styles.sectionSubtitle}>
                Add a workout with name, timing, intensity, and distance when needed.
              </Text>
            </View>

          </View>
          <Pressable
            onPress={() => {
              setShowForm(value => !value);
              setError(null);
            }}
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.optionChipPressed,
            ]}>
            <Text style={styles.addButtonText}>
              {showForm ? 'Close' : 'Add Activity'}
            </Text>
          </Pressable>

          {showForm ? (
            <View style={styles.formCard}>
              <Text style={styles.inputLabel}>Activity Name</Text>
              <TextInput
                onChangeText={setActivityName}
                placeholder="Morning Walk"
                placeholderTextColor="#8b8e8a"
                style={styles.input}
                value={activityName}
              />

              <Text style={styles.inputLabel}>Choose Activity</Text>
              <View style={styles.chipRow}>
                {ACTIVITY_OPTIONS.map(option => (
                  <OptionChip
                    key={option.value}
                    label={option.label}
                    onPress={() => handleSelectActivity(option.value, option.label)}
                    selected={selectedActivity === option.value}
                  />
                ))}
              </View>

              <View style={styles.inputGrid}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Timing (minutes)</Text>
                  <TextInput
                    keyboardType="numeric"
                    onChangeText={setDurationInput}
                    placeholder="30"
                    placeholderTextColor="#8b8e8a"
                    style={styles.input}
                    value={durationInput}
                  />
                </View>

                {supportsDistance ? (
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Distance (km)</Text>
                    <TextInput
                      keyboardType="decimal-pad"
                      onChangeText={setDistanceInput}
                      placeholder="4.5"
                      placeholderTextColor="#8b8e8a"
                      style={styles.input}
                      value={distanceInput}
                    />
                  </View>
                ) : null}
              </View>

              <Text style={styles.inputLabel}>Intensity</Text>
              <View style={styles.chipRow}>
                {INTENSITY_OPTIONS.map(option => (
                  <OptionChip
                    key={option.value}
                    label={option.label}
                    onPress={() => setIntensity(option.value)}
                    selected={intensity === option.value}
                  />
                ))}
              </View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <View style={styles.formActions}>
                <Pressable
                  onPress={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.optionChipPressed,
                  ]}>
                  <Text style={styles.secondaryButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleSaveActivity}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.optionChipPressed,
                  ]}>
                  <Text style={styles.primaryButtonText}>
                    {isSaving ? 'Saving...' : 'Save Activity'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Recent manual activities</Text>
          <Text style={styles.sectionSubtitle}>
            Stored locally on this device using a dedicated activity log key.
          </Text>

          {isLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="small" color="#0f766e" />
              <Text style={styles.emptyText}>Loading your saved activities...</Text>
            </View>
          ) : entries.length ? (
            entries.map(entry => (
              <View key={entry.id} style={styles.activityCard}>
                <View style={styles.activityMain}>
                  <Text style={styles.activityName}>{entry.name}</Text>
                  <Text style={styles.activityMeta}>
                    {entry.activityType.toUpperCase()} · {formatClock(entry.createdAt)}
                  </Text>
                </View>
                <View style={styles.activityStats}>
                  <Text style={styles.activityDuration}>{formatMinutes(entry.durationMinutes)}</Text>
                  <Text style={styles.activityMeta}>
                    {entry.intensity}
                    {typeof entry.distanceKm === 'number'
                      ? ` · ${formatDistance(entry.distanceKm)}`
                      : ''}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No manual activity yet</Text>
              <Text style={styles.emptyText}>
                Use the add button above to save your first custom session locally.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Insights</Text>
          <View style={styles.insightStack}>
            {insights.map(message => (
              <View key={message} style={styles.insightCard}>
                <Text style={styles.insightText}>{message}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4efe6',
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 18,
  },
  heroCard: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 30,
    padding: 22,
    backgroundColor: '#17352d',
  },
  heroOrbA: {
    position: 'absolute',
    top: -42,
    right: -12,
    width: 152,
    height: 152,
    borderRadius: 76,
    backgroundColor: 'rgba(94, 224, 169, 0.18)',
  },
  heroOrbB: {
    position: 'absolute',
    bottom: -54,
    left: -28,
    width: 172,
    height: 172,
    borderRadius: 86,
    backgroundColor: 'rgba(255, 186, 73, 0.14)',
  },
  heroEyebrow: {
    color: '#8ee8c2',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  heroTitle: {
    marginTop: 10,
    color: '#fffaf1',
    fontSize: 34,
    fontWeight: '900',
  },
  heroBody: {
    marginTop: 10,
    color: '#caefe1',
    fontSize: 15,
    lineHeight: 22,
    maxWidth: '90%',
  },
  heroStatsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  metricTile: {
    flexGrow: 1,
    minWidth: '45%',
    borderRadius: 22,
    padding: 18,
    backgroundColor: '#fffaf1',
  },
  metricAccent: {
    width: 36,
    height: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  metricValue: {
    color: '#14212f',
    fontSize: 24,
    fontWeight: '800',
  },
  metricLabel: {
    marginTop: 6,
    color: '#667085',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: 26,
    padding: 20,
    backgroundColor: '#fffaf1',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sectionTitle: {
    color: '#14212f',
    fontSize: 22,
    fontWeight: '800',
  },
  sectionSubtitle: {
    marginTop: 6,
    color: '#667085',
    fontSize: 14,
    lineHeight: 20,
  },
  sectionBadge: {
    color: '#17352d',
    fontSize: 16,
    fontWeight: '800',
  },
  progressTrack: {
    height: 12,
    borderRadius: 999,
    backgroundColor: '#ece6d8',
    overflow: 'hidden',
    marginTop: 18,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#0f766e',
  },
  highlightRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  highlightCard: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#fffcf7',
  },
  highlightValue: {
    color: '#14212f',
    fontSize: 22,
    fontWeight: '800',
  },
  highlightLabel: {
    marginTop: 6,
    color: '#667085',
    fontSize: 13,
  },
  addButton: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#17352d',
    marginTop: 10,
    width: '40%'
  },
  addButtonText: {
    color: '#fffaf1',
    fontSize: 13,
    fontWeight: '800',
  },
  formCard: {
    marginTop: 18,
    borderRadius: 22,
    padding: 16,
    backgroundColor: '#fffcf7',
    gap: 12,
  },
  inputLabel: {
    color: '#344054',
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd2c1',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#14212f',
    backgroundColor: '#ffffff',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionChip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#ede7da',
  },
  optionChipSelected: {
    backgroundColor: '#16362e',
  },
  optionChipPressed: {
    opacity: 0.86,
  },
  optionChipText: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '700',
  },
  optionChipTextSelected: {
    color: '#ffffff',
  },
  inputGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
    gap: 8,
  },
  errorText: {
    color: '#b42318',
    fontSize: 14,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  secondaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    minHeight: 52,
    backgroundColor: '#efe5d6',
  },
  secondaryButtonText: {
    color: '#17352d',
    fontSize: 14,
    fontWeight: '800',
  },
  primaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    minHeight: 52,
    backgroundColor: '#dc6b2f',
  },
  primaryButtonText: {
    color: '#fffaf1',
    fontSize: 14,
    fontWeight: '800',
  },
  activityCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#fffcf7',
    marginTop: 12,
  },
  activityMain: {
    flex: 1,
  },
  activityName: {
    color: '#14212f',
    fontSize: 16,
    fontWeight: '800',
  },
  activityStats: {
    alignItems: 'flex-end',
  },
  activityDuration: {
    color: '#17352d',
    fontSize: 15,
    fontWeight: '800',
  },
  activityMeta: {
    marginTop: 4,
    color: '#667085',
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    paddingVertical: 28,
    paddingHorizontal: 16,
    backgroundColor: '#fffcf7',
    marginTop: 12,
  },
  emptyTitle: {
    color: '#14212f',
    fontSize: 16,
    fontWeight: '800',
  },
  emptyText: {
    marginTop: 8,
    color: '#667085',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  insightStack: {
    marginTop: 12,
    gap: 10,
  },
  insightCard: {
    borderRadius: 16,
    padding: 14,
    backgroundColor: '#fffcf7',
  },
  insightText: {
    color: '#445164',
    fontSize: 14,
    lineHeight: 20,
  },
});
