import React, { useEffect, useState } from 'react';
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
import { useStepTracker } from '../../hooks/useStepTracker';
import type {
  ActivityLevel,
  BiologicalSex,
} from '../../storage/storage';

const formatLastUpdated = (value: string) => {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return 'Waiting for updates';
  }

  return parsed.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatStepCount = (steps: number) => {
  return new Intl.NumberFormat().format(steps);
};

type MetricCardProps = {
  eyebrow: string;
  value: string;
  helper: string;
  accent: string;
};

function MetricCard({ eyebrow, value, helper, accent }: MetricCardProps) {
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricAccent, { backgroundColor: accent }]} />
      <Text style={styles.metricEyebrow}>{eyebrow}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricHelper}>{helper}</Text>
    </View>
  );
}

type ProgressRowProps = {
  title: string;
  value: string;
  progress: number;
  tint: string;
};

function ProgressRow({ title, value, progress, tint }: ProgressRowProps) {
  return (
    <View style={styles.progressRow}>
      <View style={styles.progressHeading}>
        <Text style={styles.progressTitle}>{title}</Text>
        <Text style={styles.progressValue}>{value}</Text>
      </View>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.max(5, Math.round(progress * 100))}%`, backgroundColor: tint },
          ]}
        />
      </View>
    </View>
  );
}

type ActionButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
};

function ActionButton({
  title,
  onPress,
  variant = 'primary',
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        variant === 'primary' ? styles.primaryButton : styles.secondaryButton,
        pressed && styles.pressedButton,
      ]}>
      <Text style={styles.actionButtonText}>{title}</Text>
    </Pressable>
  );
}

type QuickAddCardProps = {
  title: string;
  value: string;
  tint: string;
  buttons: Array<{
    label: string;
    onPress: () => void;
  }>;
};

function QuickAddCard({ title, value, tint, buttons }: QuickAddCardProps) {
  return (
    <View style={styles.quickAddCard}>
      <View style={[styles.quickAddMarker, { backgroundColor: tint }]} />
      <Text style={styles.quickAddTitle}>{title}</Text>
      <Text style={styles.quickAddValue}>{value}</Text>
      <View style={styles.quickAddButtons}>
        {buttons.map(button => (
          <Pressable
            key={button.label}
            onPress={button.onPress}
            style={({ pressed }) => [
              styles.quickAddButton,
              pressed && styles.pressedButton,
            ]}>
            <Text style={styles.quickAddButtonText}>{button.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

type ChipOptionProps<T extends string> = {
  label: string;
  value: T;
  selectedValue: T;
  onSelect: (value: T) => void;
};

function ChipOption<T extends string>({
  label,
  value,
  selectedValue,
  onSelect,
}: ChipOptionProps<T>) {
  const selected = value === selectedValue;

  return (
    <Pressable
      onPress={() => onSelect(value)}
      style={({ pressed }) => [
        styles.choiceChip,
        selected && styles.choiceChipSelected,
        pressed && styles.pressedButton,
      ]}>
      <Text
        style={[styles.choiceChipText, selected && styles.choiceChipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const {
    steps,
    exerciseMinutes,
    exerciseIntensity,
    waterIntakeMl,
    sleepHours,
    standHours,
    mindfulnessMinutes,
    distanceKm,
    paceKmh,
    basalMetabolicRate,
    estimatedDailyBurn,
    walkingCalories,
    exerciseCalories,
    totalCalories,
    activeMinutes,
    bmi,
    bmiLabel,
    stepProgress,
    exerciseProgress,
    hydrationProgress,
    sleepProgress,
    standProgress,
    mindfulnessProgress,
    recoveryIndex,
    wellnessScore,
    standGoalHours,
    mindfulnessGoalMinutes,
    sensorDebug,
    profile,
    trackingEnabled,
    lastUpdated,
    isLoading,
    isSavingProfile,
    error,
    startTracking,
    stopTracking,
    resetToday,
    updateProfile,
    setExerciseIntensity,
    addSteps,
    addExerciseMinutes,
    addWaterIntake,
    addSleepHours,
    addStandHours,
    addMindfulnessMinutes,
  } = useStepTracker();

  const [ageInput, setAgeInput] = useState(String(profile.age));
  const [weightInput, setWeightInput] = useState(String(profile.weightKg));
  const [heightInput, setHeightInput] = useState(String(profile.heightCm));
  const [strideInput, setStrideInput] = useState(String(profile.strideLengthCm));
  const [goalInput, setGoalInput] = useState(String(profile.dailyStepGoal));
  const [exerciseGoalInput, setExerciseGoalInput] = useState(
    String(profile.dailyExerciseGoalMinutes),
  );
  const [waterGoalInput, setWaterGoalInput] = useState(
    String(profile.dailyWaterGoalMl),
  );
  const [sleepGoalInput, setSleepGoalInput] = useState(
    String(profile.sleepGoalHours),
  );
  const [biologicalSex, setBiologicalSex] = useState<BiologicalSex>(
    profile.biologicalSex,
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile.activityLevel,
  );

  useEffect(() => {
    setAgeInput(String(profile.age));
    setWeightInput(String(profile.weightKg));
    setHeightInput(String(profile.heightCm));
    setStrideInput(String(profile.strideLengthCm));
    setGoalInput(String(profile.dailyStepGoal));
    setExerciseGoalInput(String(profile.dailyExerciseGoalMinutes));
    setWaterGoalInput(String(profile.dailyWaterGoalMl));
    setSleepGoalInput(String(profile.sleepGoalHours));
    setBiologicalSex(profile.biologicalSex);
    setActivityLevel(profile.activityLevel);
  }, [profile]);

  const handleSaveProfile = () => {
    updateProfile({
      age: Number(ageInput),
      biologicalSex,
      activityLevel,
      weightKg: Number(weightInput),
      heightCm: Number(heightInput),
      strideLengthCm: Number(strideInput),
      dailyStepGoal: Number(goalInput),
      dailyExerciseGoalMinutes: Number(exerciseGoalInput),
      dailyWaterGoalMl: Number(waterGoalInput),
      sleepGoalHours: Number(sleepGoalInput),
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroOrbA} />
          <View style={styles.heroOrbB} />
          <Text style={styles.heroKicker}>Own-source health dashboard</Text>
          <View style={styles.heroHeader}>
            <View>
              <Text style={styles.heroLabel}>Wellness score</Text>
              <Text style={styles.heroScore}>{wellnessScore}</Text>
              <Text style={styles.heroSubtext}>
                Recovery {recoveryIndex} · Updated {formatLastUpdated(lastUpdated)}
              </Text>
            </View>
            <View
              style={[
                styles.liveBadge,
                trackingEnabled ? styles.liveBadgeOn : styles.liveBadgeOff,
              ]}>
              <Text style={styles.liveBadgeText}>
                {trackingEnabled ? 'Sensor live' : 'Manual ready'}
              </Text>
            </View>
          </View>

          <View style={styles.heroStatGrid}>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Steps</Text>
              <Text style={styles.heroStatValue}>{formatStepCount(steps)}</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Exercise</Text>
              <Text style={styles.heroStatValue}>{exerciseMinutes} min</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Water</Text>
              <Text style={styles.heroStatValue}>{waterIntakeMl} ml</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Sleep</Text>
              <Text style={styles.heroStatValue}>{sleepHours.toFixed(1)} hr</Text>
            </View>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#0f766e" />
            <Text style={styles.loadingText}>Building your health snapshot...</Text>
          </View>
        ) : (
          <>
            <View style={styles.metricsGrid}>
              <MetricCard
                eyebrow="Distance"
                value={`${distanceKm.toFixed(2)} km`}
                helper={`${paceKmh.toFixed(1)} km/h walking pace`}
                accent="#0f766e"
              />
              <MetricCard
                eyebrow="Calories"
                value={`${totalCalories.toFixed(0)} kcal`}
                helper={`${walkingCalories.toFixed(0)} move + ${exerciseCalories.toFixed(0)} exercise`}
                accent="#ea580c"
              />
              <MetricCard
                eyebrow="Active time"
                value={`${activeMinutes} min`}
                helper={`${exerciseMinutes} min logged exercise`}
                accent="#0284c7"
              />
              <MetricCard
                eyebrow="BMR"
                value={`${basalMetabolicRate.toFixed(0)} kcal`}
                helper={`${estimatedDailyBurn.toFixed(0)} est daily burn`}
                accent="#be123c"
              />
              <MetricCard
                eyebrow="Body"
                value={`${bmi.toFixed(1)} BMI`}
                helper={`${bmiLabel} range`}
                accent="#7c3aed"
              />
            </View>

            <View style={styles.actionRow}>
              <ActionButton
                title={trackingEnabled ? 'Stop Tracking' : 'Start Tracking'}
                onPress={trackingEnabled ? stopTracking : startTracking}
              />
              <ActionButton
                title="Reset Day"
                onPress={resetToday}
                variant="secondary"
              />
            </View>

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Sensor Debug</Text>
              <Text style={styles.panelSubtitle}>
                Use this to confirm the accelerometer is sending movement into the
                app.
              </Text>
              <View style={styles.metricsGrid}>
                <MetricCard
                  eyebrow="Sensor state"
                  value={sensorDebug.tracking ? 'Live' : 'Stopped'}
                  helper="Tracking should say Live after pressing Start Tracking"
                  accent="#0f766e"
                />
                <MetricCard
                  eyebrow="Raw motion"
                  value={sensorDebug.rawMagnitude.toFixed(2)}
                  helper="Overall accelerometer magnitude"
                  accent="#2563eb"
                />
                <MetricCard
                  eyebrow="Filtered motion"
                  value={sensorDebug.filteredMagnitude.toFixed(2)}
                  helper={`Step threshold ${sensorDebug.threshold.toFixed(2)}`}
                  accent="#ea580c"
                />
              </View>
            </View>

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Progress Engine</Text>
              <Text style={styles.panelSubtitle}>
                Every score below comes only from the data you enter or measure in
                this app.
              </Text>
              <ProgressRow
                title="Steps"
                value={`${formatStepCount(steps)} / ${formatStepCount(profile.dailyStepGoal)}`}
                progress={stepProgress}
                tint="#0f766e"
              />
              <ProgressRow
                title="Exercise"
                value={`${exerciseMinutes} / ${profile.dailyExerciseGoalMinutes} min`}
                progress={exerciseProgress}
                tint="#ea580c"
              />
              <ProgressRow
                title="Hydration"
                value={`${waterIntakeMl} / ${profile.dailyWaterGoalMl} ml`}
                progress={hydrationProgress}
                tint="#0284c7"
              />
              <ProgressRow
                title="Sleep"
                value={`${sleepHours.toFixed(1)} / ${profile.sleepGoalHours} hr`}
                progress={sleepProgress}
                tint="#4f46e5"
              />
              <ProgressRow
                title="Stand"
                value={`${standHours} / ${standGoalHours} hr`}
                progress={standProgress}
                tint="#16a34a"
              />
              <ProgressRow
                title="Mindfulness"
                value={`${mindfulnessMinutes} / ${mindfulnessGoalMinutes} min`}
                progress={mindfulnessProgress}
                tint="#a21caf"
              />
            </View>

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Exercise Intensity</Text>
              <Text style={styles.panelSubtitle}>
                This changes the calorie estimate for your manual exercise minutes.
              </Text>
              <View style={styles.choiceRow}>
                <ChipOption
                  label="Light"
                  value="light"
                  selectedValue={exerciseIntensity}
                  onSelect={setExerciseIntensity}
                />
                <ChipOption
                  label="Moderate"
                  value="moderate"
                  selectedValue={exerciseIntensity}
                  onSelect={setExerciseIntensity}
                />
                <ChipOption
                  label="Vigorous"
                  value="vigorous"
                  selectedValue={exerciseIntensity}
                  onSelect={setExerciseIntensity}
                />
              </View>
            </View>

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Quick Log</Text>
              <Text style={styles.panelSubtitle}>
                Add health events manually when sensors cannot capture them well.
              </Text>
              <View style={styles.quickAddGrid}>
                <QuickAddCard
                  title="Steps"
                  value={formatStepCount(steps)}
                  tint="#0f766e"
                  buttons={[
                    { label: '+100', onPress: () => addSteps(100) },
                    { label: '+500', onPress: () => addSteps(500) },
                    { label: '+1000', onPress: () => addSteps(1000) },
                  ]}
                />
                <QuickAddCard
                  title="Exercise"
                  value={`${exerciseMinutes} min`}
                  tint="#ea580c"
                  buttons={[
                    { label: '+10m', onPress: () => addExerciseMinutes(10) },
                    { label: '+20m', onPress: () => addExerciseMinutes(20) },
                    { label: '+30m', onPress: () => addExerciseMinutes(30) },
                  ]}
                />
                <QuickAddCard
                  title="Water"
                  value={`${waterIntakeMl} ml`}
                  tint="#0284c7"
                  buttons={[
                    { label: '+250', onPress: () => addWaterIntake(250) },
                    { label: '+500', onPress: () => addWaterIntake(500) },
                    { label: '+750', onPress: () => addWaterIntake(750) },
                  ]}
                />
                <QuickAddCard
                  title="Sleep"
                  value={`${sleepHours.toFixed(1)} hr`}
                  tint="#4f46e5"
                  buttons={[
                    { label: '+0.5h', onPress: () => addSleepHours(0.5) },
                    { label: '+1h', onPress: () => addSleepHours(1) },
                    { label: '+2h', onPress: () => addSleepHours(2) },
                  ]}
                />
                <QuickAddCard
                  title="Stand"
                  value={`${standHours} hr`}
                  tint="#16a34a"
                  buttons={[
                    { label: '+1h', onPress: () => addStandHours(1) },
                    { label: '+2h', onPress: () => addStandHours(2) },
                    { label: '+4h', onPress: () => addStandHours(4) },
                  ]}
                />
                <QuickAddCard
                  title="Mindfulness"
                  value={`${mindfulnessMinutes} min`}
                  tint="#a21caf"
                  buttons={[
                    { label: '+5m', onPress: () => addMindfulnessMinutes(5) },
                    { label: '+10m', onPress: () => addMindfulnessMinutes(10) },
                    { label: '+20m', onPress: () => addMindfulnessMinutes(20) },
                  ]}
                />
              </View>
            </View>

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Profile Inputs</Text>
              <Text style={styles.panelSubtitle}>
                These inputs power all own-source estimates for calories, distance,
                wellness, and activity.
              </Text>

              <View style={styles.choiceBlock}>
                <Text style={styles.inputLabel}>Biological sex</Text>
                <View style={styles.choiceRow}>
                  <ChipOption
                    label="Male"
                    value="male"
                    selectedValue={biologicalSex}
                    onSelect={setBiologicalSex}
                  />
                  <ChipOption
                    label="Female"
                    value="female"
                    selectedValue={biologicalSex}
                    onSelect={setBiologicalSex}
                  />
                </View>
              </View>

              <View style={styles.choiceBlock}>
                <Text style={styles.inputLabel}>Lifestyle activity</Text>
                <View style={styles.choiceRow}>
                  <ChipOption
                    label="Low"
                    value="low"
                    selectedValue={activityLevel}
                    onSelect={setActivityLevel}
                  />
                  <ChipOption
                    label="Light"
                    value="light"
                    selectedValue={activityLevel}
                    onSelect={setActivityLevel}
                  />
                  <ChipOption
                    label="Moderate"
                    value="moderate"
                    selectedValue={activityLevel}
                    onSelect={setActivityLevel}
                  />
                  <ChipOption
                    label="High"
                    value="high"
                    selectedValue={activityLevel}
                    onSelect={setActivityLevel}
                  />
                  <ChipOption
                    label="Athlete"
                    value="athlete"
                    selectedValue={activityLevel}
                    onSelect={setActivityLevel}
                  />
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Age</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={ageInput}
                    onChangeText={setAgeInput}
                    style={styles.input}
                    placeholder="28"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Weight (kg)</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={weightInput}
                    onChangeText={setWeightInput}
                    style={styles.input}
                    placeholder="70"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Height (cm)</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={heightInput}
                    onChangeText={setHeightInput}
                    style={styles.input}
                    placeholder="170"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Stride (cm)</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={strideInput}
                    onChangeText={setStrideInput}
                    style={styles.input}
                    placeholder="70"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Step goal</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={goalInput}
                    onChangeText={setGoalInput}
                    style={styles.input}
                    placeholder="8000"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Exercise goal</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={exerciseGoalInput}
                    onChangeText={setExerciseGoalInput}
                    style={styles.input}
                    placeholder="45"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Water goal (ml)</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={waterGoalInput}
                    onChangeText={setWaterGoalInput}
                    style={styles.input}
                    placeholder="2500"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Sleep goal (hours)</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={sleepGoalInput}
                    onChangeText={setSleepGoalInput}
                    style={styles.input}
                    placeholder="8"
                    placeholderTextColor="#94a3b8"
                  />
                </View>
              </View>

              <ActionButton
                title={isSavingProfile ? 'Saving...' : 'Save Inputs'}
                onPress={handleSaveProfile}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f2eee5',
  },
  scrollContent: {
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
    backgroundColor: '#112b24',
  },
  heroOrbA: {
    position: 'absolute',
    top: -40,
    right: -10,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(91, 224, 170, 0.18)',
  },
  heroOrbB: {
    position: 'absolute',
    bottom: -55,
    left: -25,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 186, 73, 0.12)',
  },
  heroKicker: {
    color: '#8ee8c2',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroLabel: {
    color: '#dffaf0',
    fontSize: 18,
    fontWeight: '600',
  },
  heroScore: {
    color: '#ffffff',
    fontSize: 58,
    fontWeight: '800',
    marginTop: 6,
  },
  heroSubtext: {
    color: '#caefe1',
    fontSize: 14,
    marginTop: 2,
  },
  liveBadge: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  liveBadgeOn: {
    backgroundColor: 'rgba(142, 232, 194, 0.14)',
  },
  liveBadgeOff: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  liveBadgeText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  heroStatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 20,
  },
  heroStatTile: {
    flexGrow: 1,
    minWidth: '45%',
    borderRadius: 18,
    padding: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroStatLabel: {
    color: '#b7ebd7',
    fontSize: 13,
  },
  heroStatValue: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '700',
    marginTop: 6,
  },
  loadingCard: {
    borderRadius: 24,
    paddingVertical: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fffaf1',
  },
  loadingText: {
    marginTop: 12,
    color: '#526070',
    fontSize: 15,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  metricCard: {
    position: 'relative',
    flexGrow: 1,
    minWidth: '45%',
    borderRadius: 22,
    padding: 18,
    backgroundColor: '#fffaf1',
  },
  metricAccent: {
    width: 38,
    height: 5,
    borderRadius: 999,
    marginBottom: 14,
  },
  metricEyebrow: {
    color: '#667085',
    fontSize: 13,
    fontWeight: '600',
  },
  metricValue: {
    color: '#14212f',
    fontSize: 28,
    fontWeight: '800',
    marginTop: 6,
  },
  metricHelper: {
    color: '#6b7280',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryButton: {
    backgroundColor: '#0f766e',
  },
  secondaryButton: {
    backgroundColor: '#dc6b2f',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  pressedButton: {
    opacity: 0.86,
  },
  panel: {
    borderRadius: 26,
    padding: 20,
    backgroundColor: '#fffaf1',
  },
  panelTitle: {
    color: '#14212f',
    fontSize: 22,
    fontWeight: '800',
  },
  panelSubtitle: {
    color: '#667085',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 18,
  },
  progressRow: {
    marginBottom: 14,
  },
  progressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressTitle: {
    color: '#344054',
    fontSize: 15,
    fontWeight: '700',
  },
  progressValue: {
    color: '#14212f',
    fontSize: 14,
    fontWeight: '700',
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  choiceBlock: {
    marginBottom: 16,
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choiceChip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#ede7da',
  },
  choiceChipSelected: {
    backgroundColor: '#16362e',
  },
  choiceChipText: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '700',
  },
  choiceChipTextSelected: {
    color: '#ffffff',
  },
  quickAddGrid: {
    gap: 12,
  },
  quickAddCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: '#fffcf6',
  },
  quickAddMarker: {
    width: 32,
    height: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  quickAddTitle: {
    color: '#667085',
    fontSize: 14,
    fontWeight: '700',
  },
  quickAddValue: {
    color: '#14212f',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 6,
    marginBottom: 14,
  },
  quickAddButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickAddButton: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#efe9dc',
  },
  quickAddButtonText: {
    color: '#17332c',
    fontSize: 13,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
    marginBottom: 14,
  },
  inputLabel: {
    color: '#344054',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d8d3c8',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: '#14212f',
    backgroundColor: '#ffffff',
  },
  errorText: {
    color: '#b42318',
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 4,
  },
});
